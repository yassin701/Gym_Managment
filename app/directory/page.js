"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search, Dumbbell, Bell, Trash2, LogOut, LayoutDashboard, Database } from "lucide-react";
import { MembersTable } from "@/components/MembersTable";
import { RecentPaymentsTable } from "@/components/RecentPaymentsTable";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { 
  getMembers, 
  getPayments, 
  deleteMemberRecord, 
  updatePaymentRecord, 
  deletePaymentRecord 
} from "@/lib/db";
import { getBillingMonthString } from "@/lib/utils";

export default function Directory() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = React.useState(false);
  const [members, setMembers] = React.useState([]);
  const [payments, setPayments] = React.useState([]);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(true);
  const [dbError, setDbError] = React.useState(null);

  // Modal and Notifications state
  const [deleteConfirm, setDeleteConfirm] = React.useState({ isOpen: false, type: "", id: null, title: "" });
  const [notifications, setNotifications] = React.useState([
    { id: 1, message: "Directory Ledger Loaded.", time: "Just now", read: false }
  ]);
  const [isNotifOpen, setIsNotifOpen] = React.useState(false);
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = React.useState(false);

  // Authentication Wall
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

  // Search Filter
  const filteredMembers = React.useMemo(() => {
    const query = searchQuery.toLowerCase();
    return members.filter(
      (m) =>
        m.name.toLowerCase().includes(query) ||
        m.location.toLowerCase().includes(query) ||
        m.phone.toLowerCase().includes(query)
    );
  }, [members, searchQuery]);

  // Handlers
  const handleEditTrigger = (member) => {
    // Redirect to home with editing details in URL query parameters
    router.push(`/?editMemberId=${member.id}`);
  };

  const handlePaymentTrigger = (memberId) => {
    // Redirect to home and trigger pay query parameters
    router.push(`/?payMemberId=${memberId}`);
  };

  const handleDeleteMember = async (id) => {
    try {
      const target = members.find(m => m.id === id);
      const name = target ? target.name : "Member";
      await deleteMemberRecord(id);
      addNotification(`Deleted member: ${name}`);
      await refreshData();
    } catch (err) {
      console.warn("Supabase deletion failed, syncing locally:", err);
      setMembers((prev) => prev.filter((m) => m.id !== id));
      addNotification("Deleted member (Offline).");
    }
  };

  const handleEditPayment = async (id, paymentDetails) => {
    try {
      await updatePaymentRecord(id, paymentDetails);
      addNotification(`Updated payment transaction: ${paymentDetails.amount} DH`);
      await refreshData();
    } catch (err) {
      console.warn("Supabase payment update failed, fallback to local state:", err);
      setPayments((prev) =>
        prev.map((p) =>
          p.id === id
            ? {
                ...p,
                paymentDate: paymentDetails.paymentDate,
                amount: paymentDetails.amount,
                month: paymentDetails.month || getBillingMonthString(paymentDetails.paymentDate),
                status: paymentDetails.status,
              }
            : p
        )
      );
      addNotification(`Updated payment transaction (Offline): ${paymentDetails.amount} DH`);
    }
  };

  const handleDeletePayment = async (id) => {
    try {
      await deletePaymentRecord(id);
      addNotification("Deleted payment transaction log.");
      await refreshData();
    } catch (err) {
      console.warn("Supabase payment deletion failed, fallback to local state:", err);
      setPayments((prev) => prev.filter((p) => p.id !== id));
      addNotification("Deleted payment transaction log (Offline).");
    }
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
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-muted-foreground hover:text-foreground hover:bg-muted/40 duration-200"
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              Dashboard
            </Link>
            <Link
              href="/directory"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-primary bg-primary/10 border border-primary/10 duration-200"
            >
              <Database className="h-3.5 w-3.5" />
              Members & Ledger
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          {/* Notifications Trigger & Dropdown */}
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

            {/* Floating Dropdown Card */}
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

          {/* Profile Card */}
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
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Database Ledger</h1>
          <p className="text-sm text-muted-foreground">
            Complete database records index for members and payment transaction receipts.
          </p>
        </div>

        {/* Mobile Navigation fallback */}
        <div className="flex md:hidden items-center gap-2 pb-2">
          <Link
            href="/"
            className="flex-1 text-center py-2 bg-muted/30 border border-border text-xs font-bold text-muted-foreground rounded-lg duration-200"
          >
            Dashboard
          </Link>
          <Link
            href="/directory"
            className="flex-1 text-center py-2 bg-primary/10 border border-primary/20 text-xs font-bold text-primary rounded-lg duration-200"
          >
            Directory
          </Link>
        </div>

        {/* Members Directory Section */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3">
              <h2 className="text-lg font-bold text-foreground">Members Directory</h2>
              <span className="text-xs font-semibold text-muted-foreground bg-muted px-2.5 py-0.5 rounded-full border border-border/50">
                {filteredMembers.length} active records
              </span>
            </div>
            
            {/* Search Input bar */}
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name, location..."
                className="pl-9 h-9 bg-card shadow-sm border-border"
              />
            </div>
          </div>

          {/* Members Table */}
          <MembersTable
            filteredMembers={filteredMembers}
            onEdit={handleEditTrigger}
            onDelete={(id) => setDeleteConfirm({ isOpen: true, type: "member", id, title: "Delete Gym Member" })}
            onPayment={handlePaymentTrigger}
          />
        </div>

        {/* Recent Transactions Section */}
        <div className="pt-4 border-t border-border/40">
          <RecentPaymentsTable 
            payments={payments} 
            onEditPayment={handleEditPayment}
            onDeletePayment={(id) => setDeleteConfirm({ isOpen: true, type: "payment", id, title: "Delete Payment Transaction" })}
          />
        </div>

      </main>

      {/* Custom Delete Confirmation Modal */}
      {deleteConfirm.isOpen && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-card border border-border/80 w-full max-w-md rounded-2xl shadow-2xl p-6 space-y-6 animate-in zoom-in-95 duration-200">
            <div className="flex items-start gap-4">
              <div className="h-10 w-10 rounded-full bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-500 shrink-0">
                <Trash2 className="h-5 w-5" />
              </div>
              <div className="space-y-1.5 text-left">
                <h3 className="text-base font-bold text-foreground">{deleteConfirm.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  This action is irreversible and will permanently purge this record from your database ledger. Are you sure you want to proceed?
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-border/40">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setDeleteConfirm({ isOpen: false, type: "", id: null, title: "" })}
                className="text-xs font-semibold px-4 h-9 border-border bg-background hover:bg-muted/50 text-foreground rounded-lg"
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={async () => {
                  const { type, id } = deleteConfirm;
                  setDeleteConfirm({ isOpen: false, type: "", id: null, title: "" });
                  if (type === "member") {
                    await handleDeleteMember(id);
                  } else if (type === "payment") {
                    await handleDeletePayment(id);
                  }
                }}
                className="text-xs font-bold px-4 h-9 bg-rose-600 hover:bg-rose-500 text-rose-50 rounded-lg shadow-sm shadow-rose-600/20"
              >
                Permanently Delete
              </Button>
            </div>
          </div>
        </div>
      )}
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
