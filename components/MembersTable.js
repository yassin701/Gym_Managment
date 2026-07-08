import * as React from "react";
import { CheckCircle2, Edit2, Trash2, ChevronLeft, ChevronRight, CreditCard } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

export function MembersTable({ filteredMembers, onEdit, onDelete, onPayment }) {
  const [currentPage, setCurrentPage] = React.useState(1);
  const itemsPerPage = 5;

  const totalPages = Math.max(1, Math.ceil(filteredMembers.length / itemsPerPage));

  // Reset page to 1 if search filter changes the size
  React.useEffect(() => {
    setCurrentPage(1);
  }, [filteredMembers.length]);

  const activePage = Math.min(currentPage, totalPages);
  const startIndex = (activePage - 1) * itemsPerPage;
  const paginatedMembers = filteredMembers.slice(startIndex, startIndex + itemsPerPage);

  const handlePrevPage = () => {
    if (activePage > 1) {
      setCurrentPage(activePage - 1);
    }
  };

  const handleNextPage = () => {
    if (activePage < totalPages) {
      setCurrentPage(activePage + 1);
    }
  };

  return (
    <div className="border border-border bg-card rounded-xl shadow-sm overflow-hidden border border-border/50">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[260px]">Name</TableHead>
            <TableHead>Phone</TableHead>
            <TableHead>Location</TableHead>
            <TableHead>Monthly Price</TableHead>
            <TableHead>Last Payment</TableHead>
            <TableHead>Expiration Date</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {paginatedMembers.length === 0 ? (
            <TableRow>
              <TableCell colSpan={8} className="h-32 text-center text-muted-foreground font-semibold">
                No members found matching your query.
              </TableCell>
            </TableRow>
          ) : (
            paginatedMembers.map((member) => {
              const avatarUrl = `https://images.unsplash.com/photo-${1500000000000 + member.id * 100000}?auto=format&fit=crop&w=100&q=80`;

              return (
                <TableRow key={member.id} className="hover:bg-muted/30 group duration-200">
                  {/* Name & Avatar */}
                  <TableCell className="font-semibold text-foreground">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-9 w-9 shrink-0">
                        <AvatarImage src={avatarUrl} alt={member.name} />
                        <AvatarFallback className="bg-primary/5 text-primary text-xs font-bold">
                          {member.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-foreground group-hover:text-primary transition-colors duration-200">
                          {member.name}
                        </span>
                        <span className="text-[11px] text-muted-foreground sm:hidden">{member.phone}</span>
                      </div>
                    </div>
                  </TableCell>

                  {/* Phone */}
                  <TableCell className="text-muted-foreground text-sm font-mono">{member.phone}</TableCell>

                  {/* Location */}
                  <TableCell className="text-muted-foreground text-sm font-medium">{member.location}</TableCell>

                  {/* Monthly Price */}
                  <TableCell className="font-bold text-foreground">{member.price} DH</TableCell>

                  {/* Last Payment */}
                  <TableCell className="text-muted-foreground text-sm">{member.paymentDate || "—"}</TableCell>

                  {/* Expiration Date */}
                  <TableCell className="text-muted-foreground text-sm">{member.expirationDate || "—"}</TableCell>

                  {/* Status Badge */}
                  <TableCell>
                    <Badge variant={member.status === "Active" ? "success" : "error"}>
                      {member.status}
                    </Badge>
                  </TableCell>

                  {/* Actions column */}
                  <TableCell className="text-right">
                    <TooltipProvider>
                      <div className="flex items-center justify-end gap-1.5">
                        {/* Clear/Confirm payment */}
                        {member.status !== "Active" && (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                onClick={() => onPayment(member.id)}
                                variant="outline"
                                size="icon"
                                className="h-8 w-8 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 border-border shadow-sm active:scale-95 duration-100"
                              >
                                <CheckCircle2 className="h-4 w-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Record Payment</p>
                            </TooltipContent>
                          </Tooltip>
                        )}

                        {/* Edit */}
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              onClick={() => onEdit(member)}
                              variant="outline"
                              size="icon"
                              className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50 border-border shadow-sm active:scale-95 duration-100"
                            >
                              <Edit2 className="h-4 w-4" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Edit Details</p>
                          </TooltipContent>
                        </Tooltip>

                        {/* Delete */}
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              onClick={() => {
                                if (confirm(`Are you sure you want to delete ${member.name}?`)) {
                                  onDelete(member.id);
                                }
                              }}
                              variant="outline"
                              size="icon"
                              className="h-8 w-8 text-rose-600 hover:text-rose-700 hover:bg-rose-50 border-border shadow-sm active:scale-95 duration-100"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Delete Member</p>
                          </TooltipContent>
                        </Tooltip>
                      </div>
                    </TooltipProvider>
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>

      {/* Pagination Footer */}
      {filteredMembers.length > 0 && (
        <div className="flex items-center justify-between border-t border-border px-6 py-4 bg-muted/10">
          <p className="text-xs text-muted-foreground font-medium">
            Showing <span className="font-bold text-foreground">{startIndex + 1}</span> to{" "}
            <span className="font-bold text-foreground">
              {Math.min(startIndex + itemsPerPage, filteredMembers.length)}
            </span>{" "}
            of <span className="font-bold text-foreground">{filteredMembers.length}</span> members
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={handlePrevPage}
              disabled={activePage === 1}
              className="h-8 w-8 border-border"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-xs font-semibold text-foreground px-2">
              Page {activePage} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="icon"
              onClick={handleNextPage}
              disabled={activePage === totalPages}
              className="h-8 w-8 border-border"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
export default MembersTable;
