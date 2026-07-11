import * as React from "react";
import { CreditCard, Edit2, Trash2, Check, X } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export function RecentPaymentsTable({ payments, onEditPayment, onDeletePayment }) {
  const [editingId, setEditingId] = React.useState(null);
  const [editDate, setEditDate] = React.useState("");
  const [editAmount, setEditAmount] = React.useState("");
  const [editStatus, setEditStatus] = React.useState("");
  const [editMonth, setEditMonth] = React.useState("");

  // Map to track the selected transaction ID for each member group
  const [selectedTxnIds, setSelectedTxnIds] = React.useState({});

  // Group payments by member
  const groupedPayments = React.useMemo(() => {
    const groups = {};
    payments.forEach((p) => {
      const key = p.memberId || p.memberName;
      if (!groups[key]) {
        groups[key] = {
          memberId: p.memberId,
          memberName: p.memberName,
          transactions: [],
        };
      }
      groups[key].transactions.push(p);
    });

    return Object.values(groups).map((group) => {
      // Sort transactions descending by paymentDate so newest is first
      group.transactions.sort((a, b) => new Date(b.paymentDate) - new Date(a.paymentDate));
      return group;
    });
  }, [payments]);

  // Generate 12 months for editing selection
  const monthOptions = React.useMemo(() => {
    const currentYear = new Date().getFullYear();
    const years = [currentYear - 1, currentYear, currentYear + 1];
    const months = [
      "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"
    ];
    const list = [];
    years.forEach((y) => {
      months.forEach((m) => {
        list.push(`${m} ${y}`);
      });
    });
    return list;
  }, []);

  const getActiveTransaction = (group) => {
    const key = group.memberId || group.memberName;
    const selectedId = selectedTxnIds[key];
    if (selectedId) {
      const txn = group.transactions.find((t) => t.id === selectedId);
      if (txn) return txn;
    }
    return group.transactions[0]; // default to newest
  };

  const handleStartEdit = (txn) => {
    setEditingId(txn.id);
    setEditDate(txn.paymentDate);
    setEditAmount(txn.amount);
    setEditStatus(txn.status);
    setEditMonth(txn.month);
  };

  const handleCancel = () => {
    setEditingId(null);
  };

  const handleSave = async (id) => {
    if (!editDate || !editAmount || Number(editAmount) <= 0 || !editMonth) return;
    
    if (onEditPayment) {
      await onEditPayment(id, {
        paymentDate: editDate,
        amount: Number(editAmount),
        month: editMonth,
        status: editStatus,
      });
    }
    setEditingId(null);
  };

  return (
    <Card className="hover:shadow-md transition-shadow duration-300">
      <CardHeader className="border-b border-border/50 pb-4">
        <div className="space-y-1">
          <CardTitle className="text-base font-bold flex items-center gap-2 text-foreground">
            <CreditCard className="h-4.5 w-4.5 text-primary" />
            Recent Payments Activity
          </CardTitle>
          <CardDescription className="text-xs text-muted-foreground">
            Live operational ledger grouped by subscriber file.
          </CardDescription>
        </div>
      </CardHeader>
      
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Member</TableHead>
              <TableHead className="w-[180px]">Paid Months</TableHead>
              <TableHead>Payment Date</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Invoice Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {groupedPayments.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-32 text-center text-muted-foreground font-semibold">
                  No payment invoices processed yet.
                </TableCell>
              </TableRow>
            ) : (
              groupedPayments.map((group) => {
                const activeTxn = getActiveTransaction(group);
                if (!activeTxn) return null; // safety guard

                const isEditing = activeTxn.id === editingId;
                const memberKey = group.memberId || group.memberName;

                return (
                  <TableRow key={memberKey} className="hover:bg-muted/30 duration-200 h-16">
                    {/* Member Column */}
                    <TableCell className="font-bold text-foreground text-sm align-middle">
                      {group.memberName}
                    </TableCell>

                    {/* Paid Months Select Dropdown */}
                    <TableCell className="align-middle">
                      {isEditing ? (
                        /* When editing this payment, let them override its Billing Month */
                        <select
                          value={editMonth}
                          onChange={(e) => setEditMonth(e.target.value)}
                          className="h-8 w-full px-2 bg-background border border-border rounded-md text-xs font-semibold focus:ring-1 focus:ring-primary focus:border-primary text-foreground outline-none cursor-pointer"
                        >
                          {monthOptions.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      ) : (
                        /* Otherwise, show the list of months already paid */
                        <select
                          value={activeTxn.id}
                          onChange={(e) => {
                            const val = e.target.value;
                            setSelectedTxnIds((prev) => ({
                              ...prev,
                              [memberKey]: val,
                            }));
                          }}
                          className="h-8 w-full px-2 bg-card border border-border/80 rounded-md text-xs font-bold text-foreground focus:ring-1 focus:ring-primary focus:border-primary outline-none cursor-pointer shadow-sm hover:bg-muted/30 duration-150"
                        >
                          {group.transactions.map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.month} ({t.status === "Cleared" ? "Paid" : "Failed"})
                            </option>
                          ))}
                        </select>
                      )}
                    </TableCell>

                    {/* Payment Date */}
                    <TableCell className="align-middle">
                      {isEditing ? (
                        <input
                          type="date"
                          value={editDate}
                          onChange={(e) => setEditDate(e.target.value)}
                          className="h-8 px-2 bg-background border border-border rounded-md text-xs font-medium focus:ring-1 focus:ring-primary focus:border-primary text-foreground outline-none"
                        />
                      ) : (
                        <span className="text-muted-foreground text-sm font-medium">{activeTxn.paymentDate}</span>
                      )}
                    </TableCell>

                    {/* Amount */}
                    <TableCell className="align-middle">
                      {isEditing ? (
                        <input
                          type="number"
                          value={editAmount}
                          onChange={(e) => setEditAmount(e.target.value)}
                          className="h-8 w-24 px-2 bg-background border border-border rounded-md text-xs font-semibold focus:ring-1 focus:ring-primary focus:border-primary text-foreground outline-none"
                        />
                      ) : (
                        <span className="font-bold text-foreground">{activeTxn.amount} DH</span>
                      )}
                    </TableCell>

                    {/* Status Badge */}
                    <TableCell className="align-middle">
                      {isEditing ? (
                        <select
                          value={editStatus}
                          onChange={(e) => setEditStatus(e.target.value)}
                          className="h-8 px-2 bg-background border border-border rounded-md text-xs font-semibold focus:ring-1 focus:ring-primary focus:border-primary text-foreground outline-none cursor-pointer"
                        >
                          <option value="Cleared">Cleared</option>
                          <option value="Failed">Failed</option>
                        </select>
                      ) : (
                        <Badge variant={activeTxn.status === "Cleared" ? "success" : "error"}>
                          {activeTxn.status}
                        </Badge>
                      )}
                    </TableCell>

                    {/* Actions Column */}
                    <TableCell className="text-right align-middle">
                      <div className="flex items-center justify-end gap-1.5">
                        {isEditing ? (
                          <>
                            <button
                              onClick={() => handleSave(activeTxn.id)}
                              title="Save Changes"
                              className="text-emerald-500 hover:text-emerald-600 hover:bg-emerald-500/10 p-1.5 rounded-lg border border-transparent hover:border-emerald-500/20 duration-200"
                            >
                              <Check className="h-4 w-4" />
                            </button>
                            <button
                              onClick={handleCancel}
                              title="Cancel"
                              className="text-zinc-400 hover:text-zinc-500 hover:bg-zinc-500/10 p-1.5 rounded-lg border border-transparent hover:border-zinc-500/20 duration-200"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => handleStartEdit(activeTxn)}
                              title="Edit Selected Transaction"
                              className="text-primary hover:text-primary/80 hover:bg-primary/10 p-1.5 rounded-lg border border-transparent hover:border-primary/20 duration-200"
                            >
                              <Edit2 className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => onDeletePayment && onDeletePayment(activeTxn.id)}
                              title="Delete Selected Transaction"
                              className="text-rose-500 hover:text-rose-600 hover:bg-rose-500/10 p-1.5 rounded-lg border border-transparent hover:border-rose-500/20 duration-200"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
export default RecentPaymentsTable;
