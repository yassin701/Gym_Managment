"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Dumbbell, Bell, LogOut, LayoutDashboard, Database, Loader2 } from "lucide-react";
import { DashboardStats } from "@/components/DashboardStats";
import { RevenueChart } from "@/components/RevenueChart";
import { NewMemberForm } from "@/components/NewMemberForm";
import { MonthlyPaymentForm } from "@/components/MonthlyPaymentForm";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { 
  getMembers, 
  getPayments, 
  insertMember, 
  updateMemberDetails, 
  processMonthlyPayment 
} from "@/lib/db";
import { calculateExpirationDate, getBillingMonthString } from "@/lib/utils";

function DashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editMemberId = searchParams.get("editMemberId");
  const payMemberId = searchParams.get("payMemberId");

  const [isAuthenticated, setIsAuthenticated] = React.useState(false);
  const [members, setMembers] = React.useState([]);
  const [payments, setPayments] = React.useState([]);
  const [editingMember, setEditingMember] = React.useState(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [dbError, setDbError] = React.useState(null);

  // References for smooth scrolling
  const registerFormRef = React.useRef(null);
  const paymentFormRef = React.useRef(null);

  // Notification state
  const [notifications, setNotifications] = React.useState([
    { id: 1, message: "Dashboard terminal online.", time: "Just now", read: false }
  ]);
  const [isNotifOpen, setIsNotifOpen] = React.useState(false);
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = React.useState(false);

  // Auth Protection
  React.useEffect(() => {
    const session = sessionStorage.getItem("admin_session");
    if (!session) {
      router.push("/login");
    } else {
      setIsAuthenticated(true);
    }
  }, [router]);

  const playNotificationSound = React.useCallback(() => {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.type = "sine";
      const now = ctx.currentTime;
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.15);

      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);

      osc.start(now);
      osc.stop(now + 0.4);
    } catch (e) {
      console.warn("Audio playback blocked or unsupported:", e);
    }
  }, []);

  const addNotification = React.useCallback((message) => {
    const timeString = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setNotifications((prev) => [
      { id: Date.now(), message, time: timeString, read: false },
      ...prev
    ]);
    playNotificationSound();
  }, [playNotificationSound]);

  const refreshData = React.useCallback(async () => {
    try {
      setIsLoading(true);
      const membersData = await getMembers();
      const paymentsData = await getPayments();

      const formattedMembers = membersData.map((m) => ({
        id: m.id,
        name: m.name,
        phone: m.phone,
        location: m.location,
        price: Number(m.price),
        paymentDate: m.payment_date,
        expirationDate: m.expiration_date,
        status: m.status,
      }));

      setMembers(formattedMembers);
      setPayments(paymentsData);
      setDbError(null);
    } catch (err) {
      console.warn("Supabase fetch failed, fallback to local state:", err.message);
      setDbError("Database offline.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    if (isAuthenticated) {
      refreshData();
    }
  }, [isAuthenticated, refreshData]);

  // Listen to query parameters for actions
  React.useEffect(() => {
    if (editMemberId && members.length > 0) {
      const match = members.find((m) => m.id.toString() === editMemberId);
      if (match) {
        setEditingMember(match);
        setTimeout(() => {
          registerFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 100);
      }
    }
  }, [editMemberId, members]);

  React.useEffect(() => {
    if (payMemberId && members.length > 0) {
      setTimeout(() => {
        paymentFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        const selectEl = document.getElementById("pay-member");
        if (selectEl) {
          selectEl.value = payMemberId;
          selectEl.dispatchEvent(new Event("change", { bubbles: true }));
        }
      }, 100);
    }
  }, [payMemberId, members]);

  // Form Handlers
  const handleSaveMember = async (memberData) => {
    try {
      if (editingMember) {
        await updateMemberDetails(editingMember.id, memberData);
        addNotification(`Updated member: ${memberData.name}`);
        // Clear params URL on edit complete
        router.replace("/");
      } else {
        await insertMember(memberData);
        addNotification(`Registered member: ${memberData.name}`);
      }
      setEditingMember(null);
      await refreshData();
    } catch (err) {
      console.warn("Supabase write failed, syncing locally:", err);
      if (editingMember) {
        setMembers((prev) =>
          prev.map((m) =>
            m.id === editingMember.id
              ? {
                  ...m,
                  ...memberData,
                  expirationDate: calculateExpirationDate(memberData.paymentDate),
                }
              : m
          )
        );
        setEditingMember(null);
        addNotification(`Updated member (Offline): ${memberData.name}`);
        router.replace("/");
      } else {
        const newId = Date.now();
        const expirationDate = calculateExpirationDate(memberData.paymentDate);
        const newMember = {
          id: newId,
          ...memberData,
          expirationDate,
          status: "Active",
        };
        setMembers((prev) => [newMember, ...prev]);

        const newPayment = {
          id: `TXN-${Math.floor(1000 + Math.random() * 9000)}`,
          memberName: memberData.name,
          paymentDate: memberData.paymentDate,
          amount: memberData.price,
          month: getBillingMonthString(memberData.paymentDate),
          status: "Cleared",
          memberId: newId,
        };
        setPayments((prev) => [newPayment, ...prev]);
        addNotification(`Registered member (Offline): ${memberData.name}`);
      }
    }
  };

  const handleConfirmPayment = async (paymentDetails) => {
    try {
      await processMonthlyPayment(
        paymentDetails.memberId,
        paymentDetails.paymentDate,
        paymentDetails.amount
      );
      addNotification(`Processed payment: ${paymentDetails.amount} DH`);
      await refreshData();
      router.replace("/");
    } catch (err) {
      console.warn("Supabase payment processing failed, syncing locally:", err);
      const targetMember = members.find((m) => m.id === paymentDetails.memberId);
      if (!targetMember) return;

      const expirationDate = calculateExpirationDate(paymentDetails.paymentDate);

      setMembers((prev) =>
        prev.map((m) =>
          m.id === paymentDetails.memberId
            ? {
                ...m,
                status: "Active",
                paymentDate: paymentDetails.paymentDate,
                expirationDate,
                price: paymentDetails.amount,
              }
            : m
        )
      );

      const newTxn = {
        id: `TXN-${Math.floor(1000 + Math.random() * 9000)}`,
        memberName: targetMember.name,
        paymentDate: paymentDetails.paymentDate,
        amount: paymentDetails.amount,
        month: getBillingMonthString(paymentDetails.paymentDate),
        status: "Cleared",
        memberId: targetMember.id,
      };
      setPayments((prev) => [newTxn, ...prev]);
      addNotification(`Processed payment (Offline): ${paymentDetails.amount} DH`);
      router.replace("/");
    }
  };

  const handleCancelEdit = () => {
    setEditingMember(null);
    router.replace("/");
  };

  const handleLogout = () => {
    sessionStorage.removeItem("admin_session");
    router.push("/login");
  };

  if (!isAuthenticated) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <Dumbbell className="h-8 w-8 text-primary animate-bounce" />
      </div>
    );
  }

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-background/50">
      {/* Top Navbar */}
      <header className="h-16 border-b border-border bg-card flex items-center justify-between px-6 md:px-8 sticky top-0 z-40">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-primary flex items-center justify-center text-primary-foreground shadow-sm shadow-primary/30 shrink-0">
              <Dumbbell className="h-5 w-5" />
            </div>
            <span className="font-bold text-lg tracking-tight text-foreground">
              Atlas<span className="text-primary">Gym</span>
            </span>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-1.5 border-l border-border pl-6">
            <Link
              href="/"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-primary bg-primary/10 border border-primary/10 duration-200"
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              Dashboard
            </Link>
            <Link
              href="/directory"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-muted-foreground hover:text-foreground hover:bg-muted/40 duration-200"
            >
              <Database className="h-3.5 w-3.5" />
              Members & Ledger
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          {/* Notifications Trigger */}
          <div className="relative">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    onClick={() => {
                      setIsNotifOpen(!isNotifOpen);
                      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
                    }}
                    variant="outline"
                    size="icon"
                    className="relative rounded-full h-9 w-9 border-border bg-background hover:bg-muted/50"
                  >
                    <Bell className="h-4.5 w-4.5 text-muted-foreground" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 h-4 w-4 bg-primary text-[8px] font-bold text-primary-foreground flex items-center justify-center rounded-full ring-2 ring-card animate-pulse">
                        {unreadCount}
                      </span>
                    )}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Notifications</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            {/* Notification List Dropdown */}
            {isNotifOpen && (
              <div className="absolute right-[-16px] sm:right-0 mt-2 w-[calc(100vw-2rem)] sm:w-80 bg-card border border-border rounded-xl shadow-xl z-50 p-4 animate-in slide-in-from-top-2 duration-200">
                <div className="flex items-center justify-between pb-2.5 border-b border-border/50">
                  <span className="text-xs font-bold text-foreground">Operational Alerts</span>
                  {notifications.length > 0 && (
                    <button
                      onClick={() => setNotifications([])}
                      className="text-[10px] font-semibold text-muted-foreground hover:text-rose-500 duration-200"
                    >
                      Clear All
                    </button>
                  )}
                </div>
                <div className="mt-2.5 max-h-60 overflow-y-auto space-y-2 pr-1">
                  {notifications.length === 0 ? (
                    <p className="text-[11px] text-muted-foreground text-center py-6">No new alerts logged.</p>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        className="flex flex-col gap-0.5 p-2 bg-muted/20 hover:bg-muted/40 rounded-lg border border-border/30 duration-150 text-left"
                      >
                        <p className="text-[11px] font-medium text-foreground leading-tight">{n.message}</p>
                        <span className="text-[9px] text-muted-foreground font-medium">{n.time}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Profile Details */}
          <div className="flex items-center gap-2.5 border-l border-border pl-4">
            <Avatar className="h-9 w-9 border border-border shadow-sm">
              <AvatarImage
                src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80"
                alt="Director Avatar"
              />
              <AvatarFallback className="font-bold text-sm bg-primary/10 text-primary">YH</AvatarFallback>
            </Avatar>
            <div className="hidden sm:block text-left">
              <p className="text-xs font-bold text-foreground leading-tight">Yassine Hamdoune</p>
              <p className="text-[10px] text-muted-foreground leading-none font-medium">Gym Director</p>
            </div>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    onClick={() => setIsLogoutConfirmOpen(true)}
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-rose-500 rounded-lg hover:bg-rose-500/5 duration-200 ml-1"
                  >
                    <LogOut className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Logout Session</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>
      </header>

      {/* Main Body */}
      <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto space-y-8 animate-in fade-in duration-500">
        
        {/* Title */}
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Operational Terminal</h1>
          <p className="text-sm text-muted-foreground">
            Complete management terminal for subscriber status, revenue collection, and analytics.
          </p>
        </div>

        {/* Mobile Navigation Navigation tabs */}
        <div className="flex md:hidden items-center gap-2 pb-2">
          <Link
            href="/"
            className="flex-1 text-center py-2 bg-primary/10 border border-primary/20 text-xs font-bold text-primary rounded-lg duration-200"
          >
            Dashboard
          </Link>
          <Link
            href="/directory"
            className="flex-1 text-center py-2 bg-muted/30 border border-border text-xs font-bold text-muted-foreground rounded-lg duration-200"
          >
            Directory
          </Link>
        </div>

        {/* Stats Cards Section */}
        <DashboardStats members={members} />

        {/* Chart Section */}
        <div className="grid gap-6 lg:grid-cols-5 items-start">
          <div className="lg:col-span-5">
            <RevenueChart payments={payments} />
          </div>
        </div>

        {/* Forms Card Grid */}
        <div className="grid gap-6 md:grid-cols-2 items-start">
          {/* New Member Registration Card */}
          <div ref={registerFormRef}>
            <NewMemberForm
              onSave={handleSaveMember}
              editingMember={editingMember}
              onCancel={handleCancelEdit}
            />
          </div>

          {/* Monthly Payment Confirmation Card */}
          <div ref={paymentFormRef}>
            <MonthlyPaymentForm
              members={members}
              onConfirm={handleConfirmPayment}
            />
          </div>
        </div>

      </main>

      {/* Custom Logout Confirmation Modal */}
      {isLogoutConfirmOpen && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-card border border-border/80 w-full max-w-sm rounded-2xl shadow-2xl p-6 space-y-6 animate-in zoom-in-95 duration-200">
            <div className="flex items-start gap-4">
              <div className="h-10 w-10 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
                <LogOut className="h-5 w-5" />
              </div>
              <div className="space-y-1.5 text-left">
                <h3 className="text-base font-bold text-foreground">Sign Out Session</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Are you sure you want to end your active session and sign out of the operational controls?
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-border/40">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsLogoutConfirmOpen(false)}
                className="text-xs font-semibold px-4 h-9 border-border bg-background hover:bg-muted/50 text-foreground rounded-lg"
              >
                Cancel
              </Button>
              <Button
                onClick={handleLogout}
                className="text-xs font-bold px-4 h-9 bg-primary hover:bg-primary/95 text-primary-foreground rounded-lg shadow-sm shadow-primary/20"
              >
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Home() {
  return (
    <React.Suspense fallback={
      <div className="flex h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 text-primary animate-spin" />
      </div>
    }>
      <DashboardContent />
    </React.Suspense>
  );
}
