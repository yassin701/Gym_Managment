import * as React from "react";
import { CalendarRange, Download } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";

const mockHistory = [
  { month: "January", paidCount: 25, revenue: 7500 },
  { month: "February", paidCount: 30, revenue: 9000 },
  { month: "March", paidCount: 28, revenue: 8400 },
  { month: "April", paidCount: 35, revenue: 10500 },
  { month: "May", paidCount: 38, revenue: 11400 },
  { month: "June", paidCount: 42, revenue: 12600 },
  { month: "July", paidCount: 40, revenue: 12000 },
  { month: "August", paidCount: 45, revenue: 13500 },
  { month: "September", paidCount: 48, revenue: 14400 },
  { month: "October", paidCount: 50, revenue: 15000 },
  { month: "November", paidCount: 52, revenue: 15600 },
  { month: "December", paidCount: 60, revenue: 18000 },
];

export function MonthlyHistoryTable() {
  return (
    <Card className="hover:shadow-md transition-shadow duration-300">
      <CardHeader className="flex flex-row items-center justify-between pb-4 border-b border-border/50">
        <div className="space-y-1">
          <CardTitle className="text-base font-bold flex items-center gap-2 text-foreground">
            <CalendarRange className="h-4.5 w-4.5 text-primary" />
            Monthly Revenue History
          </CardTitle>
          <CardDescription className="text-xs text-muted-foreground">
            Annual operations archive of subscription counts and collected amounts.
          </CardDescription>
        </div>
        <Button variant="outline" size="sm" className="h-8 border-border bg-card text-xs flex items-center gap-1">
          <Download className="h-3.5 w-3.5" />
          Export Ledger
        </Button>
      </CardHeader>
      
      <CardContent className="p-0 max-h-[360px] overflow-y-auto">
        <Table>
          <TableHeader className="sticky top-0 bg-card z-10">
            <TableRow>
              <TableHead>Month</TableHead>
              <TableHead>Members Paid</TableHead>
              <TableHead className="text-right">Revenue</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mockHistory.map((item) => (
              <TableRow key={item.month} className="hover:bg-muted/30 duration-200">
                <TableCell className="font-bold text-foreground text-sm">{item.month}</TableCell>
                <TableCell className="text-muted-foreground text-sm font-semibold">
                  {item.paidCount} Members
                </TableCell>
                <TableCell className="text-right font-bold text-foreground">
                  {item.revenue.toLocaleString()} DH
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
export default MonthlyHistoryTable;
