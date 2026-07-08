"use client";

import * as React from "react";
import { Search, Dumbbell, Bell } from "lucide-react";
import { DashboardStats } from "@/components/DashboardStats";
import { RevenueChart } from "@/components/RevenueChart";
import { NewMemberForm } from "@/components/NewMemberForm";
import { MonthlyPaymentForm } from "@/components/MonthlyPaymentForm";
import { MembersTable } from "@/components/MembersTable";
import { MonthlyHistoryTable } from "@/components/MonthlyHistoryTable";
import { RecentPaymentsTable } from "@/components/RecentPaymentsTable";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

const initialMembers = [
  {
    id: 1,
    name: "Yassine El Amrani",
    phone: "+212 612-345678",
    location: "Casablanca",
    price: 300,
    paymentDate: "2026-07-05",
    expirationDate: "2026-08-05",
    status: "Active",
  },
  {
    id: 2,
    name: "Amina Mansouri",
    phone: "+212 623-456789",
    location: "Rabat",
    price: 250,
    paymentDate: "2026-07-02",
    expirationDate: "2026-08-02",
    status: "Active",
  },
  {
    id: 3,
    name: "Khalid Benjelloun",
    phone: "+212 634-567890",
    location: "Marrakech",
    price: 400,
    paymentDate: "2026-05-28",
    expirationDate: "2026-06-28",
    status: "Unpaid",
  },
  {
    id: 4,
    name: "Fatim-Zahra Alaoui",
    phone: "+212 645-678901",
    location: "Fez",
    price: 200,
    paymentDate: "2026-07-04",
    expirationDate: "2026-08-04",
    status: "Active",
  },
  {
    id: 5,
    name: "Mourad Belkhayat",
    phone: "+212 656-789012",
    location: "Tangier",
    price: 350,
    paymentDate: "2026-07-06",
    expirationDate: "2026-08-06",
    status: "Active",
  },
  {
    id: 6,
    name: "Sofia Naciri",
    phone: "+212 667-890123",
    location: "Agadir",
    price: 250,
    paymentDate: "2026-06-10",
    expirationDate: "2026-07-10",
    status: "Unpaid",
  },
  {
    id: 7,
    name: "Reda Berrada",
    phone: "+212 678-901234",
    location: "Casablanca",
    price: 300,
    paymentDate: "2026-07-01",
    expirationDate: "2026-08-01",
    status: "Active",
  },
  {
    id: 8,
    name: "Layla Tazi",
    phone: "+212 689-012345",
    location: "Rabat",
    price: 400,
    paymentDate: "2026-07-07",
    expirationDate: "2026-08-07",
    status: "Active",
  },
  {
    id: 9,
    name: "Hamza Chraibi",
    phone: "+212 690-123456",
    location: "Oujda",
    price: 200,
    paymentDate: "2026-05-20",
    expirationDate: "2026-06-20",
    status: "Unpaid",
  },
  {
    id: 10,
    name: "Oumaima Fahmi",
    phone: "+212 601-234567",
    location: "Kenitra",
    price: 300,
    paymentDate: "2026-07-03",
    expirationDate: "2026-08-03",
    status: "Active",
  },
];

const initialPayments = [
  {
    id: "TXN-3825",
    memberName: "Layla Tazi",
    paymentDate: "2026-07-07",
    amount: 400,
    month: "July 2026",
    status: "Cleared",
  },
  {
    id: "TXN-3824",
    memberName: "Mourad Belkhayat",
    paymentDate: "2026-07-06",
    amount: 350,
    month: "July 2026",
    status: "Cleared",
  },
  {
    id: "TXN-3823",
    memberName: "Yassine El Amrani",
    paymentDate: "2026-07-05",
    amount: 300,
    month: "July 2026",
    status: "Cleared",
  },
  {
    id: "TXN-3822",
    memberName: "Fatim-Zahra Alaoui",
    paymentDate: "2026-07-04",
    amount: 200,
    month: "July 2026",
    status: "Cleared",
  },
  {
    id: "TXN-3821",
    memberName: "Oumaima Fahmi",
    paymentDate: "2026-07-03",
    amount: 300,
    month: "July 2026",
    status: "Cleared",
  },
];

export default function Home() {
  const [members, setMembers] = React.useState(initialMembers);
  const [payments, setPayments] = React.useState(initialPayments);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [editingMember, setEditingMember] = React.useState(null);

  // References for smooth scrolling
  const registerFormRef = React.useRef(null);
  const paymentFormRef = React.useRef(null);

  // Helper: calculate expiration date (+1 month from date string)
  const calculateExpirationDate = (dateString) => {
    const date = new Date(dateString);
    date.setMonth(date.getMonth() + 1);
    return date.toISOString().split("T")[0];
  };

  // Helper: get month string (e.g. "July 2026")
  const getBillingMonthString = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString("en-US", { month: "long", year: "numeric" });
  };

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
  const handleSaveMember = (memberData) => {
    if (editingMember) {
      // Edit mode
      setMembers((prev) =>
        prev.map((m) =>
          m.id === editingMember.id
            ? {
                ...m,
                ...memberData,
                // Recalculate expiration date relative to updated paymentDate
                expirationDate: calculateExpirationDate(memberData.paymentDate),
              }
            : m
        )
      );
      setEditingMember(null);
    } else {
      // Add mode - defaults to Active since they register with payment date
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
    }
  };

  // Handle confirm monthly payment
  const handleConfirmPayment = (paymentDetails) => {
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
              price: paymentDetails.amount, // update price to match amount paid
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
  };

  // Trigger edit profile & scroll to card
  const handleEditTrigger = (member) => {
    setEditingMember(member);
    registerFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Delete member file
  const handleDeleteMember = (id) => {
    setMembers((prev) => prev.filter((m) => m.id !== id));
    if (editingMember && editingMember.id === id) {
      setEditingMember(null);
    }
  };

  // Cancel edit mode
  const handleCancelEdit = () => {
    setEditingMember(null);
  };

  // Trigger quick payment scroll
  const handlePaymentTrigger = (memberId) => {
    // Scroll to payment form and focus selector
    paymentFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    
    // Find the select element and trigger value select
    const selectEl = document.getElementById("pay-member");
    if (selectEl) {
      selectEl.value = memberId.toString();
      // Dispatch change event to trigger select useEffect
      selectEl.dispatchEvent(new Event("change", { bubbles: true }));
    }
  };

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
            <span className="hidden sm:inline-block ml-3 px-2 py-0.5 text-[10px] font-semibold text-primary bg-primary/10 rounded-full border border-primary/20">
              Operations Center
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="relative rounded-full h-9 w-9 border-border bg-background hover:bg-muted/50"
                >
                  <Bell className="h-4.5 w-4.5 text-muted-foreground" />
                  <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-primary ring-2 ring-card" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Notifications</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <div className="flex items-center gap-2.5 border-l border-border pl-4">
            <Avatar className="h-9 w-9 border border-border shadow-sm">
              <AvatarImage
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80"
                alt="Director Avatar"
              />
              <AvatarFallback className="font-bold text-sm bg-primary/10 text-primary">YM</AvatarFallback>
            </Avatar>
            <div className="hidden sm:block text-left">
              <p className="text-xs font-bold text-foreground leading-tight">Yassin Mansour</p>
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

        {/* Chart & History Grid */}
        <div className="grid gap-6 lg:grid-cols-5 items-start">
          <div className="lg:col-span-3">
            <RevenueChart />
          </div>
          <div className="lg:col-span-2">
            <MonthlyHistoryTable />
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
            onDelete={handleDeleteMember}
            onPayment={handlePaymentTrigger}
          />
        </div>

        {/* Recent Transactions Section */}
        <div className="pt-4 border-t border-border/40">
          <RecentPaymentsTable payments={payments} />
        </div>

      </main>
    </div>
  );
}
