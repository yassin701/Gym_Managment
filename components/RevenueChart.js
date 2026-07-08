import * as React from "react";
import { TrendingUp, Landmark } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const mockRevenueData = [
  { month: "Jan", revenue: 12000, label: "12,000 DH" },
  { month: "Feb", revenue: 14000, label: "14,000 DH" },
  { month: "Mar", revenue: 13500, label: "13,500 DH" },
  { month: "Apr", revenue: 15800, label: "15,800 DH" },
  { month: "May", revenue: 16200, label: "16,200 DH" },
  { month: "Jun", revenue: 18000, label: "18,000 DH" },
  { month: "Jul", revenue: 17500, label: "17,500 DH" },
  { month: "Aug", revenue: 19000, label: "19,000 DH" },
  { month: "Sep", revenue: 21000, label: "21,000 DH" },
  { month: "Oct", revenue: 20500, label: "20,500 DH" },
  { month: "Nov", revenue: 22000, label: "22,000 DH" },
  { month: "Dec", revenue: 24500, label: "24,500 DH" },
];

export function RevenueChart() {
  const maxRevenue = Math.max(...mockRevenueData.map((d) => d.revenue));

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
          +20.4% YoY
        </div>
      </CardHeader>
      
      <CardContent className="pt-6">
        {/* Bars Container */}
        <div className="flex items-end justify-between h-56 pt-6 px-1 sm:px-4 overflow-x-auto gap-2">
          {mockRevenueData.map((data) => {
            const heightPercentage = (data.revenue / maxRevenue) * 100;
            return (
              <div key={data.month} className="flex flex-col items-center gap-3 min-w-[32px] sm:min-w-[40px] group cursor-pointer">
                {/* Visual Bar element */}
                <div className="relative w-6 sm:w-8 bg-muted/65 rounded-md overflow-hidden h-40 flex items-end">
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
                <span className="text-[10px] sm:text-xs font-bold text-muted-foreground group-hover:text-foreground transition-colors duration-200">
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
