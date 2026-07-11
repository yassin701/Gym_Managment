import * as React from "react";
import { CreditCard, Edit2, Trash2, Check, X } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function RecentPaymentsTable({ payments, onEditPayment, onDeletePayment }) {
  const [editingId, setEditingId] = React.useState(null);
  const [editDate, setEditDate] = React.useState("");
  const [editAmount, setEditAmount] = React.useState("");
  const [editStatus, setEditStatus] = React.useState("");

  const handleStartEdit = (payment) => {
    setEditingId(payment.id);
    setEditDate(payment.paymentDate);
    setEditAmount(payment.amount);
    setEditStatus(payment.status);
  };

  const handleCancel = () => {
    setEditingId(null);
  };

  const handleSave = async (id) => {
    if (!editDate || !editAmount || Number(editAmount) <= 0) return;
    
    if (onEditPayment) {
      await onEditPayment(id, {
        paymentDate: editDate,
        amount: Number(editAmount),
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
            Live operational ledger of subscription receipts.
          </CardDescription>
        </div>
      </CardHeader>
      
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Member</TableHead>
              <TableHead>Payment Date</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Billing Month</TableHead>
              <TableHead>Invoice Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {payments.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-32 text-center text-muted-foreground font-semibold">
                  No payment invoices processed yet.
                </TableCell>
              </TableRow>
            ) : (
              payments.map((payment) => {
                const isEditing = payment.id === editingId;
                return (
                  <TableRow key={payment.id} className="hover:bg-muted/30 duration-200 h-16">
                    {/* Member Column */}
                    <TableCell className="font-bold text-foreground text-sm align-middle">
                      {payment.memberName}
                    </TableCell>

                    {/* Date Column */}
                    <TableCell className="align-middle">
                      {isEditing ? (
                        <input
                          type="date"
                          value={editDate}
                          onChange={(e) => setEditDate(e.target.value)}
                          className="h-8 px-2 bg-background border border-border rounded-md text-xs font-medium focus:ring-1 focus:ring-primary focus:border-primary text-foreground outline-none"
                        />
                      ) : (
                        <span className="text-muted-foreground text-sm">{payment.paymentDate}</span>
                      )}
                    </TableCell>

                    {/* Amount Column */}
                    <TableCell className="align-middle">
                      {isEditing ? (
                        <input
                          type="number"
                          value={editAmount}
                          onChange={(e) => setEditAmount(e.target.value)}
                          className="h-8 w-24 px-2 bg-background border border-border rounded-md text-xs font-semibold focus:ring-1 focus:ring-primary focus:border-primary text-foreground outline-none"
                        />
                      ) : (
                        <span className="font-bold text-foreground">{payment.amount} DH</span>
                      )}
                    </TableCell>

                    {/* Month Column */}
                    <TableCell className="text-muted-foreground text-sm font-medium align-middle">
                      {payment.month}
                    </TableCell>

                    {/* Status Column */}
                    <TableCell className="align-middle">
                      {isEditing ? (
                        <select
                          value={editStatus}
                          onChange={(e) => setEditStatus(e.target.value)}
                          className="h-8 px-2 bg-background border border-border rounded-md text-xs font-semibold focus:ring-1 focus:ring-primary focus:border-primary text-foreground outline-none"
                        >
                          <option value="Cleared">Cleared</option>
                          <option value="Failed">Failed</option>
                        </select>
                      ) : (
                        <Badge variant={payment.status === "Cleared" ? "success" : "error"}>
                          {payment.status}
                        </Badge>
                      )}
                    </TableCell>

                    {/* Actions Column */}
                    <TableCell className="text-right align-middle">
                      <div className="flex items-center justify-end gap-1.5">
                        {isEditing ? (
                          <>
                            <button
                              onClick={() => handleSave(payment.id)}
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
                              onClick={() => handleStartEdit(payment)}
                              title="Edit Transaction"
                              className="text-primary hover:text-primary/80 hover:bg-primary/10 p-1.5 rounded-lg border border-transparent hover:border-primary/20 duration-200"
                            >
                              <Edit2 className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => onDeletePayment && onDeletePayment(payment.id)}
                              title="Delete Transaction"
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
