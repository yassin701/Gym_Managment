import * as React from "react";
import { Users, UserCheck, UserX, Landmark } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function DashboardStats({ members }) {
  const totalMembers = members.length;
  const activeMembers = members.filter((m) => m.status === "Active").length;
  const unpaidMembers = members.filter((m) => m.status === "Unpaid").length;
  const monthlyRevenue = members
    .filter((m) => m.status === "Active")
    .reduce((sum, m) => sum + m.price, 0);

  const stats = [
    {
      title: "Total Members",
      value: totalMembers,
      description: "Total registered files",
      icon: Users,
      colorClass: "text-blue-600 bg-blue-500/10 border-blue-500/20",
    },
    {
      title: "Active Members",
      value: activeMembers,
      description: "Completed subscriptions",
      icon: UserCheck,
      colorClass: "text-emerald-600 bg-emerald-500/10 border-emerald-500/20",
    },
    {
      title: "Unpaid Members",
      value: unpaidMembers,
      description: "Renewal dues outstanding",
      icon: UserX,
      colorClass: "text-rose-600 bg-rose-500/10 border-rose-500/20",
    },
    {
      title: "Monthly Revenue",
      value: `${monthlyRevenue.toLocaleString()} DH`,
      description: "Revenue from active members",
      icon: Landmark,
      colorClass: "text-violet-600 bg-violet-500/10 border-violet-500/20",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <Card key={stat.title} className="hover:shadow-md transition-shadow duration-300">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-semibold text-muted-foreground">{stat.title}</CardTitle>
              <div className={`p-2 rounded-lg border ${stat.colorClass}`}>
                <Icon className="h-4.5 w-4.5" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold tracking-tight text-foreground">{stat.value}</div>
              <p className="text-xs text-muted-foreground mt-1">{stat.description}</p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
export default DashboardStats;
