import * as React from "react";
import { UserPlus, Save, X } from "lucide-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function NewMemberForm({ onSave, editingMember, onCancel }) {
  const [formData, setFormData] = React.useState({
    name: "",
    phone: "",
    location: "",
    price: "",
    paymentDate: "",
  });

  // Sync edits
  React.useEffect(() => {
    if (editingMember) {
      setFormData({
        name: editingMember.name,
        phone: editingMember.phone,
        location: editingMember.location,
        price: editingMember.price.toString(),
        paymentDate: editingMember.paymentDate,
      });
    } else {
      setFormData({
        name: "",
        phone: "",
        location: "",
        price: "",
        paymentDate: new Date().toISOString().split("T")[0],
      });
    }
  }, [editingMember]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.phone || !formData.location || !formData.price || !formData.paymentDate) return;

    onSave({
      name: formData.name,
      phone: formData.phone,
      location: formData.location,
      price: Number(formData.price),
      paymentDate: formData.paymentDate,
    });

    if (!editingMember) {
      setFormData({
        name: "",
        phone: "",
        location: "",
        price: "",
        paymentDate: new Date().toISOString().split("T")[0],
      });
    }
  };

  return (
    <Card className="border border-border shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
      {editingMember && (
        <div className="absolute right-0 top-0 bg-primary text-primary-foreground text-[9px] font-bold px-2.5 py-0.5 rounded-bl uppercase tracking-wide">
          Editing
        </div>
      )}
      <CardHeader>
        <CardTitle className="text-base font-bold flex items-center gap-2 text-foreground">
          <UserPlus className="h-4.5 w-4.5 text-primary" />
          {editingMember ? "Edit Member Profile" : "New Member Registration"}
        </CardTitle>
        <CardDescription className="text-xs text-muted-foreground">
          {editingMember
            ? "Modify account parameters. Updates are processed in real-time."
            : "Input details below to create a client file. New members default to Active status."}
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            {/* Full Name */}
            <div className="grid gap-1.5">
              <label htmlFor="reg-name" className="text-xs font-bold text-foreground">
                Full Name
              </label>
              <Input
                id="reg-name"
                required
                value={formData.name}
                onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="e.g. Khalid Berrada"
              />
            </div>

            {/* Phone Number */}
            <div className="grid gap-1.5">
              <label htmlFor="reg-phone" className="text-xs font-bold text-foreground">
                Phone Number
              </label>
              <Input
                id="reg-phone"
                required
                value={formData.phone}
                onChange={(e) => setFormData((prev) => ({ ...prev, phone: e.target.value }))}
                placeholder="e.g. +212 612-345678"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {/* Location */}
            <div className="grid gap-1.5">
              <label htmlFor="reg-location" className="text-xs font-bold text-foreground">
                Location
              </label>
              <Input
                id="reg-location"
                required
                value={formData.location}
                onChange={(e) => setFormData((prev) => ({ ...prev, location: e.target.value }))}
                placeholder="e.g. Casablanca"
              />
            </div>

            {/* Monthly Subscription Price */}
            <div className="grid gap-1.5">
              <label htmlFor="reg-price" className="text-xs font-bold text-foreground">
                Monthly Price (DH)
              </label>
              <Input
                id="reg-price"
                required
                type="number"
                value={formData.price}
                onChange={(e) => setFormData((prev) => ({ ...prev, price: e.target.value }))}
                placeholder="e.g. 300"
              />
            </div>

            {/* Registration Date */}
            <div className="grid gap-1.5">
              <label htmlFor="reg-date" className="text-xs font-bold text-foreground">
                Registration Date
              </label>
              <Input
                id="reg-date"
                required
                type="date"
                value={formData.paymentDate}
                onChange={(e) => setFormData((prev) => ({ ...prev, paymentDate: e.target.value }))}
              />
            </div>
          </div>
        </CardContent>
        <CardFooter className="border-t border-border/50 pt-4 flex justify-end gap-2.5">
          {editingMember && (
            <Button type="button" variant="outline" onClick={onCancel} className="flex items-center gap-1.5">
              <X className="h-4 w-4" />
              Cancel
            </Button>
          )}
          <Button type="submit" className="flex items-center gap-1.5 w-full sm:w-auto">
            <Save className="h-4 w-4" />
            {editingMember ? "Save Updates" : "Register Member"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
export default NewMemberForm;
