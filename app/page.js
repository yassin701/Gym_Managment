"use client";

import * as React from "react";
import { Search, Dumbbell, Bell, Trash2 } from "lucide-react";
import { DashboardStats } from "@/components/DashboardStats";
import { RevenueChart } from "@/components/RevenueChart";
import { NewMemberForm } from "@/components/NewMemberForm";
import { MonthlyPaymentForm } from "@/components/MonthlyPaymentForm";
import { MembersTable } from "@/components/MembersTable";
import { RecentPaymentsTable } from "@/components/RecentPaymentsTable";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { 
  getMembers, 
  getPayments, 
  insertMember, 
  updateMemberDetails, 
  deleteMemberRecord, 
  processMonthlyPayment,
  updatePaymentRecord,
  deletePaymentRecord
} from "@/lib/db";
import { calculateExpirationDate, getBillingMonthString } from "@/lib/utils";

const initialMembers = [];

const initialPayments = [];

export default function Home() {
  const [members, setMembers] = React.useState(initialMembers);
  const [payments, setPayments] = React.useState(initialPayments);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [editingMember, setEditingMember] = React.useState(null);

  // Connection/offline fallback states
  const [isLoading, setIsLoading] = React.useState(true);
  const [dbError, setDbError] = React.useState(null);

  // Operational notification alerts
  const [notifications, setNotifications] = React.useState([
    { id: 1, message: "Operational Terminal Initialized.", time: "Just now", read: false }
  ]);
  const [isNotifOpen, setIsNotifOpen] = React.useState(false);

  // Delete confirmation overlay state
  const [deleteConfirm, setDeleteConfirm] = React.useState({ isOpen: false, type: "", id: null, title: "" });

  const addNotification = React.useCallback((message) => {
    const timeString = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setNotifications((prev) => [
      { id: Date.now(), message, time: timeString, read: false },
      ...prev
    ]);
  }, []);

  // References for smooth scrolling
  const registerFormRef = React.useRef(null);
  const paymentFormRef = React.useRef(null);

  // Refresh data from Supabase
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
      console.warn("Supabase fetch failed, fallback to local mock state:", err.message);
      setDbError("Database offline. Displaying local mock files.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    refreshData();
  }, [refreshData]);

  // Filter members list based on query
  const filteredMembers = React.useMemo(() => {
    const query = searchQuery.toLowerCase();
    return members.filter(
      (m) =>
        m.name.toLowerCase().includes(query) ||
        m.location.toLowerCase().includes(query) ||
        m.phone.toLowerCase().includes(query)
    );
  }, [members, searchQuery]);

  // Handle save member (Add or Edit)
  const handleSaveMember = async (memberData) => {
    try {
      if (editingMember) {
        await updateMemberDetails(editingMember.id, memberData);
        addNotification(`Updated member: ${memberData.name}`);
      } else {
        await insertMember(memberData);
        addNotification(`Registered member: ${memberData.name}`);
      }
      setEditingMember(null);
      await refreshData();
    } catch (err) {
      console.warn("Supabase write failed, syncing locally:", err);
      // Fallback local update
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

        // Add to recent payments ledger
        const newPayment = {
          id: `TXN-${Math.floor(1000 + Math.random() * 9000)}`,
          memberName: memberData.name,
          paymentDate: memberData.paymentDate,
          amount: memberData.price,
          month: getBillingMonthString(memberData.paymentDate),
          status: "Cleared",
        };
        setPayments((prev) => [newPayment, ...prev]);
        addNotification(`Registered member (Offline): ${memberData.name}`);
      }
    }
  };

  // Handle confirm monthly payment
  const handleConfirmPayment = async (paymentDetails) => {
    try {
      await processMonthlyPayment(
        paymentDetails.memberId,
        paymentDetails.paymentDate,
        paymentDetails.amount
      );
      addNotification(`Processed payment: ${paymentDetails.amount} DH`);
      await refreshData();
    } catch (err) {
      console.warn("Supabase payment processing failed, syncing locally:", err);
      // Fallback local update
      const targetMember = members.find((m) => m.id === paymentDetails.memberId);
      if (!targetMember) return;

      const expirationDate = calculateExpirationDate(paymentDetails.paymentDate);

      // Update member details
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

      // Log payment transaction
      const newTxn = {
        id: `TXN-${Math.floor(1000 + Math.random() * 9000)}`,
        memberName: targetMember.name,
        paymentDate: paymentDetails.paymentDate,
        amount: paymentDetails.amount,
        month: getBillingMonthString(paymentDetails.paymentDate),
        status: "Cleared",
      };
      setPayments((prev) => [newTxn, ...prev]);
      addNotification(`Processed payment (Offline): ${paymentDetails.amount} DH`);
    }
  };

  // Trigger edit profile & scroll to card
  const handleEditTrigger = (member) => {
    setEditingMember(member);
    registerFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Delete member file
  const handleDeleteMember = async (id) => {
    try {
      const target = members.find(m => m.id === id);
      const name = target ? target.name : "Member";
      await deleteMemberRecord(id);
      if (editingMember && editingMember.id === id) {
        setEditingMember(null);
      }
      addNotification(`Deleted member: ${name}`);
      await refreshData();
    } catch (err) {
      console.warn("Supabase deletion failed, syncing locally:", err);
      // Fallback local delete
      setMembers((prev) => prev.filter((m) => m.id !== id));
      if (editingMember && editingMember.id === id) {
        setEditingMember(null);
      }
      addNotification("Deleted member (Offline).");
    }
  };

  // Cancel edit mode
  const handleCancelEdit = () => {
    setEditingMember(null);
  };

  // Trigger quick payment scroll
  const handlePaymentTrigger = (memberId) => {
    paymentFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    const selectEl = document.getElementById("pay-member");
    if (selectEl) {
      selectEl.value = memberId.toString();
      selectEl.dispatchEvent(new Event("change", { bubbles: true }));
    }
  };

  // Handle edit payment transaction
  const handleEditPayment = async (id, paymentDetails) => {
    try {
      await updatePaymentRecord(id, paymentDetails);
      addNotification(`Updated payment transaction: ${paymentDetails.amount} DH`);
      await refreshData();
    } catch (err) {
      console.warn("Supabase payment update failed, fallback to local state:", err);
      // Fallback local update
      setPayments((prev) =>
        prev.map((p) =>
          p.id === id
            ? {
                ...p,
                paymentDate: paymentDetails.paymentDate,
                amount: paymentDetails.amount,
                month: getBillingMonthString(paymentDetails.paymentDate),
                status: paymentDetails.status,
              }
            : p
        )
      );
      addNotification(`Updated payment transaction (Offline): ${paymentDetails.amount} DH`);
    }
  };

  // Handle delete payment transaction
  const handleDeletePayment = async (id) => {
    try {
      await deletePaymentRecord(id);
      addNotification("Deleted payment transaction log.");
      await refreshData();
    } catch (err) {
      console.warn("Supabase payment deletion failed, fallback to local state:", err);
      // Fallback local delete
      setPayments((prev) => prev.filter((p) => p.id !== id));
      addNotification("Deleted payment transaction log (Offline).");
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-background/50">
      {/* Top Navbar */}
      <header className="h-16 border-b border-border bg-card flex items-center justify-between px-6 md:px-8 sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-primary flex items-center justify-center text-primary-foreground shadow-sm shadow-primary/30 shrink-0">
            <Dumbbell className="h-5 w-5" />
          </div>
          <div>
            <span className="font-bold text-lg tracking-tight text-foreground">
              Atlas<span className="text-primary">Gym</span>
            </span>
          </div>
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
                      // Clear unread count when opened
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
              <div className="absolute right-0 mt-2 w-80 bg-card border border-border rounded-xl shadow-xl z-50 p-4 animate-in slide-in-from-top-2 duration-200">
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
          </div>
        </div>
      </header>

      {/* Main Body */}
      <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto space-y-8 animate-in fade-in duration-500">
        
        {/* Title */}
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Operational Terminal</h1>
          <p className="text-sm text-muted-foreground">
            Complete management terminal for subscriber status, revenue collection, and chronological payments logging.
          </p>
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

        {/* Members Directory Section */}
        <div className="space-y-4 pt-4 border-t border-border/40">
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
            {/* Header / Warning Icon */}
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

            {/* Buttons */}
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
    </div>
  );
}
