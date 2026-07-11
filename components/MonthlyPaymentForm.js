import * as React from "react";
import { CreditCard, ShieldAlert } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { getBillingMonthString } from "@/lib/utils";

export function MonthlyPaymentForm({ members, onConfirm }) {
  const [selectedId, setSelectedId] = React.useState("");
  const [paymentDate, setPaymentDate] = React.useState(
    new Date().toISOString().split("T")[0]
  );
  const [amount, setAmount] = React.useState("");

  // Auto-populate price when a member is selected
  React.useEffect(() => {
    if (selectedId) {
      const selectedMember = members.find((m) => m.id.toString() === selectedId);
      if (selectedMember) {
        setAmount(selectedMember.price.toString());
      }
    } else {
      setAmount("");
    }
  }, [selectedId, members]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedId || !paymentDate || !amount) return;

    onConfirm({
      memberId: Number(selectedId),
      paymentDate,
      amount: Number(amount),
    });

    // Reset select
    setSelectedId("");
    setAmount("");
  };

  return (
    <Card className="border border-border shadow-sm hover:shadow-md transition-shadow">
      <CardHeader>
        <CardTitle className="text-base font-bold flex items-center gap-2 text-foreground">
          <CreditCard className="h-4.5 w-4.5 text-primary" />
          Monthly Payment Receipt
        </CardTitle>
        <CardDescription className="text-xs text-muted-foreground">
          Select a member file to clear subscription fees and register invoice.
        </CardDescription>
      </CardHeader>
      
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            {/* Select Member */}
            <div className="grid gap-1.5 sm:col-span-1">
              <label htmlFor="pay-member" className="text-xs font-bold text-foreground">
                Select Member
              </label>
              <select
                id="pay-member"
                required
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
                className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1.5 text-sm shadow-sm transition-all focus:outline-none focus:ring-1 focus:ring-ring focus:border-ring text-foreground cursor-pointer"
              >
                <option value="">-- Choose Member --</option>
                {members.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name} ({member.status})
                  </option>
                ))}
              </select>
            </div>

            {/* Payment Date */}
            <div className="grid gap-1.5">
              <label htmlFor="pay-date" className="text-xs font-bold text-foreground">
                Payment Date
              </label>
              <Input
                id="pay-date"
                required
                type="date"
                value={paymentDate}
                onChange={(e) => setPaymentDate(e.target.value)}
              />
            </div>

            {/* Amount */}
            <div className="grid gap-1.5">
              <label htmlFor="pay-amount" className="text-xs font-bold text-foreground">
                Amount (DH)
              </label>
              <Input
                id="pay-amount"
                required
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="e.g. 300"
              />
            </div>
          </div>

          {/* Visual Note Section */}
          <div className="p-3 bg-blue-50/50 rounded-lg border border-blue-100 flex gap-2.5 items-start">
            <ShieldAlert className="h-4.5 w-4.5 text-primary shrink-0 mt-0.5" />
            <div className="text-[11px] text-muted-foreground leading-normal font-medium">
              <p className="font-bold text-primary mb-0.5">Billing Logic Timeline Note</p>
              If a member pays on <span className="font-bold text-foreground">07/08/2026</span>, their membership stays Active until <span className="font-bold text-foreground">07/09/2026</span>. After that date, the member status automatically switches to Unpaid.
            </div>
          </div>
        </CardContent>
        
        <CardFooter className="border-t border-border/50 pt-4 flex justify-end">
          <Button type="submit" className="w-full sm:w-auto">
            Confirm Payment
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
export default MonthlyPaymentForm;
