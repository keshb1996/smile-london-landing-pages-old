import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { LeadRecord, LeadStatus } from "@/integrations/airtable/types";

const statusVariant: Record<LeadStatus, "default" | "secondary" | "destructive" | "outline"> = {
  New: "default",
  Contacted: "secondary",
  Booked: "secondary",
  Won: "default",
  Lost: "destructive",
};

interface LeadsTableProps {
  records: LeadRecord[];
  loading: boolean;
  onEdit: (record: LeadRecord) => void;
  onDelete: (record: LeadRecord) => void;
}

export function LeadsTable({ records, loading, onEdit, onDelete }: LeadsTableProps) {
  return (
    <div className="rounded-md border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Phone</TableHead>
            <TableHead>Treatment</TableHead>
            <TableHead>Source</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Created</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading && (
            <TableRow>
              <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                Loading…
              </TableCell>
            </TableRow>
          )}
          {!loading && records.length === 0 && (
            <TableRow>
              <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                No leads found.
              </TableCell>
            </TableRow>
          )}
          {!loading && records.map((r) => {
            const f = r.fields;
            const status = f.Status as LeadStatus | undefined;
            return (
              <TableRow key={r.id}>
                <TableCell className="font-medium">{f["Full Name"] ?? "—"}</TableCell>
                <TableCell>{f.Email ?? "—"}</TableCell>
                <TableCell>{f.Phone ?? "—"}</TableCell>
                <TableCell>{f["Treatment Type"] ?? "—"}</TableCell>
                <TableCell>{f["Lead Source"] ?? "—"}</TableCell>
                <TableCell>
                  {status ? <Badge variant={statusVariant[status]}>{status}</Badge> : "—"}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {new Date(r.createdTime).toLocaleDateString()}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Button size="icon" variant="ghost" onClick={() => onEdit(r)} aria-label="Edit">
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button size="icon" variant="ghost" onClick={() => onDelete(r)} aria-label="Delete">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
