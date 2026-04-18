import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LogOut, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import {
  createLead,
  deleteLead,
  listLeads,
  updateLead,
} from "@/integrations/airtable/client";
import type {
  LeadFields,
  LeadRecord,
  LeadStatus,
  TreatmentType,
} from "@/integrations/airtable/types";
import { LeadFilters } from "@/components/crm/LeadFilters";
import { LeadFormSheet } from "@/components/crm/LeadFormSheet";
import { LeadsTable } from "@/components/crm/LeadsTable";

const PAGE_SIZE = 50;

export default function Crm() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState<LeadStatus | "">("");
  const [treatment, setTreatment] = useState<TreatmentType | "">("");
  const [offsetStack, setOffsetStack] = useState<string[]>([""]);
  const currentOffset = offsetStack[offsetStack.length - 1];

  const [editing, setEditing] = useState<LeadRecord | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<LeadRecord | null>(null);

  useEffect(() => {
    const id = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(id);
  }, [search]);

  useEffect(() => {
    setOffsetStack([""]);
  }, [debouncedSearch, status, treatment]);

  const queryKey = useMemo(
    () => ["leads", { search: debouncedSearch, status, treatment, offset: currentOffset }],
    [debouncedSearch, status, treatment, currentOffset],
  );

  const { data, isLoading, error } = useQuery({
    queryKey,
    queryFn: () =>
      listLeads({
        search: debouncedSearch || undefined,
        status: status || undefined,
        treatment: treatment || undefined,
        pageSize: PAGE_SIZE,
        offset: currentOffset || undefined,
      }),
  });

  useEffect(() => {
    if (error) {
      toast({
        title: "Failed to load leads",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive",
      });
    }
  }, [error, toast]);

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["leads"] });

  const createMutation = useMutation({
    mutationFn: (fields: Partial<LeadFields>) => createLead(fields),
    onSuccess: () => {
      toast({ title: "Lead created" });
      setSheetOpen(false);
      invalidate();
    },
    onError: (e) =>
      toast({ title: "Create failed", description: (e as Error).message, variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, fields }: { id: string; fields: Partial<LeadFields> }) =>
      updateLead(id, fields),
    onSuccess: () => {
      toast({ title: "Lead updated" });
      setSheetOpen(false);
      invalidate();
    },
    onError: (e) =>
      toast({ title: "Update failed", description: (e as Error).message, variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteLead(id),
    onSuccess: () => {
      toast({ title: "Lead deleted" });
      setPendingDelete(null);
      invalidate();
    },
    onError: (e) =>
      toast({ title: "Delete failed", description: (e as Error).message, variant: "destructive" }),
  });

  const handleSubmit = async (fields: Partial<LeadFields>) => {
    if (editing) {
      await updateMutation.mutateAsync({ id: editing.id, fields });
    } else {
      await createMutation.mutateAsync(fields);
    }
  };

  const handleEdit = (record: LeadRecord) => {
    setEditing(record);
    setSheetOpen(true);
  };

  const handleNew = () => {
    setEditing(null);
    setSheetOpen(true);
  };

  const handleNextPage = () => {
    if (data?.offset) setOffsetStack((s) => [...s, data.offset!]);
  };
  const handlePrevPage = () => {
    setOffsetStack((s) => (s.length > 1 ? s.slice(0, -1) : s));
  };

  const records = data?.records ?? [];
  const submitting = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="border-b bg-background">
        <div className="container mx-auto flex items-center justify-between gap-4 py-4">
          <div>
            <h1 className="text-2xl font-semibold">Leads CRM</h1>
            <p className="text-sm text-muted-foreground">Backed by Airtable</p>
          </div>
          <div className="flex items-center gap-2">
            <Button onClick={handleNew}>
              <Plus className="h-4 w-4 mr-2" /> New lead
            </Button>
            <Button variant="outline" onClick={() => supabase.auth.signOut()}>
              <LogOut className="h-4 w-4 mr-2" /> Sign out
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto py-6 space-y-4">
        <LeadFilters
          search={search}
          status={status}
          treatment={treatment}
          onSearchChange={setSearch}
          onStatusChange={setStatus}
          onTreatmentChange={setTreatment}
        />

        <LeadsTable
          records={records}
          loading={isLoading}
          onEdit={handleEdit}
          onDelete={setPendingDelete}
        />

        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Showing {records.length} {records.length === 1 ? "lead" : "leads"}
            {data?.offset ? " (more available)" : ""}
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handlePrevPage}
              disabled={offsetStack.length <= 1}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleNextPage}
              disabled={!data?.offset}
            >
              Next
            </Button>
          </div>
        </div>
      </main>

      <LeadFormSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        record={editing}
        onSubmit={handleSubmit}
        submitting={submitting}
      />

      <AlertDialog open={!!pendingDelete} onOpenChange={(open) => !open && setPendingDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this lead?</AlertDialogTitle>
            <AlertDialogDescription>
              {pendingDelete?.fields["Full Name"] ?? "This lead"} will be permanently removed from Airtable.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteMutation.isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                if (pendingDelete) deleteMutation.mutate(pendingDelete.id);
              }}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? "Deleting…" : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
