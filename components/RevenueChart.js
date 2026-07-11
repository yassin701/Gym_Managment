import * as React from "react";
import { TrendingUp, Landmark } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function RevenueChart({ payments = [] }) {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  
  // Calculate dynamic monthly revenue totals
  const revenueData = months.map((m, index) => {
    const monthTotal = payments.reduce((acc, p) => {
      if (!p.paymentDate) return acc;
      const date = new Date(p.paymentDate);
      if (isNaN(date.getTime())) return acc;
      if (date.getMonth() === index) {
        return acc + Number(p.amount);
      }
      return acc;
    }, 0);

    return {
      month: m,
      revenue: monthTotal,
      label: `${monthTotal.toLocaleString()} DH`,
    };
  });

  const maxRevenue = Math.max(...revenueData.map((d) => d.revenue), 1000);
  const totalRevenue = revenueData.reduce((acc, d) => acc + d.revenue, 0);

  return (
    <Card className="hover:shadow-md transition-shadow duration-300">
      <CardHeader className="flex flex-row items-center justify-between pb-4 border-b border-border/50">
        <div className="space-y-1">
          <CardTitle className="text-base font-bold flex items-center gap-2 text-foreground">
            <Landmark className="h-4.5 w-4.5 text-primary" />
            Annual Revenue Stream
          </CardTitle>
          <CardDescription className="text-xs text-muted-foreground">
            Operational collections timeline from January to December.
          </CardDescription>
        </div>
        <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20">
          <TrendingUp className="h-3.5 w-3.5" />
          Total: {totalRevenue.toLocaleString()} DH
        </div>
      </CardHeader>
      
      <CardContent className="pt-6">
        {/* Bars Container */}
        <div className="flex items-end justify-between h-56 pt-6 px-1 sm:px-4 overflow-x-auto gap-1 xs:gap-1.5 sm:gap-2 no-scrollbar">
          {revenueData.map((data) => {
            const heightPercentage = (data.revenue / maxRevenue) * 100;
            return (
              <div key={data.month} className="flex flex-col items-center gap-2.5 min-w-[20px] xs:min-w-[28px] sm:min-w-[40px] group cursor-pointer">
                {/* Visual Bar element */}
                <div className="relative w-4 xs:w-5 sm:w-8 bg-muted/65 rounded-md overflow-hidden h-40 flex items-end">
                  <div
                    style={{ height: `${heightPercentage}%` }}
                    className="w-full bg-gradient-to-t from-primary/80 to-primary rounded-t-sm group-hover:from-primary group-hover:to-primary/90 transition-all duration-300 relative"
                  >
                    {/* Tooltip Overlay */}
                    <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-zinc-900 text-zinc-50 text-[9px] py-1 px-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap pointer-events-none shadow-md border border-zinc-800 z-10 font-bold">
                      {data.label}
                    </div>
                  </div>
                </div>
                
                {/* Month Name */}
                <span className="text-[9px] xs:text-[10px] sm:text-xs font-bold text-muted-foreground group-hover:text-foreground transition-colors duration-200">
                  {data.month}
                </span>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

export default RevenueChart;
