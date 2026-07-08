import * as React from "react";
import { CreditCard } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export function RecentPaymentsTable({ payments }) {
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
              <TableHead className="text-right">Invoice Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {payments.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-32 text-center text-muted-foreground font-semibold">
                  No payment invoices processed yet.
                </TableCell>
              </TableRow>
            ) : (
              payments.map((payment) => (
                <TableRow key={payment.id} className="hover:bg-muted/30 duration-200">
                  <TableCell className="font-bold text-foreground text-sm">{payment.memberName}</TableCell>
                  <TableCell className="text-muted-foreground text-sm">{payment.paymentDate}</TableCell>
                  <TableCell className="font-bold text-foreground">{payment.amount} DH</TableCell>
                  <TableCell className="text-muted-foreground text-sm font-medium">{payment.month}</TableCell>
                  <TableCell className="text-right">
                    <Badge variant={payment.status === "Cleared" ? "success" : "error"}>
                      {payment.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
export default RecentPaymentsTable;
