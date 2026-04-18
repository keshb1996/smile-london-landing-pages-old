import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  LEAD_SOURCES,
  LEAD_STATUSES,
  TREATMENT_TYPES,
  type LeadFields,
  type LeadRecord,
} from "@/integrations/airtable/types";

const NONE = "__none__";

const schema = z.object({
  fullName: z.string().min(1, "Required"),
  email: z.string().email("Invalid email"),
  phone: z.string().min(1, "Required"),
  treatment: z.string().optional(),
  source: z.string().optional(),
  pagePath: z.string().optional(),
  status: z.string().optional(),
  notes: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

const emptyValues: FormValues = {
  fullName: "",
  email: "",
  phone: "",
  treatment: "",
  source: "",
  pagePath: "",
  status: "",
  notes: "",
};

function recordToValues(record: LeadRecord | null): FormValues {
  if (!record) return emptyValues;
  const f = record.fields;
  return {
    fullName: f["Full Name"] ?? "",
    email: f.Email ?? "",
    phone: f.Phone ?? "",
    treatment: f["Treatment Type"] ?? "",
    source: f["Lead Source"] ?? "",
    pagePath: f["Page Path"] ?? "",
    status: f.Status ?? "",
    notes: f.Notes ?? "",
  };
}

function valuesToFields(values: FormValues): Partial<LeadFields> {
  return {
    "Full Name": values.fullName,
    Email: values.email,
    Phone: values.phone,
    "Treatment Type": (values.treatment || null) as LeadFields["Treatment Type"],
    "Lead Source": (values.source || null) as LeadFields["Lead Source"],
    "Page Path": values.pagePath || null,
    Status: (values.status || null) as LeadFields["Status"],
    Notes: values.notes || null,
  };
}

interface LeadFormSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  record: LeadRecord | null;
  onSubmit: (fields: Partial<LeadFields>) => Promise<void>;
  submitting: boolean;
}

export function LeadFormSheet({ open, onOpenChange, record, onSubmit, submitting }: LeadFormSheetProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: emptyValues,
  });

  useEffect(() => {
    if (open) form.reset(recordToValues(record));
  }, [open, record, form]);

  const handleSubmit = form.handleSubmit(async (values) => {
    await onSubmit(valuesToFields(values));
  });

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{record ? "Edit lead" : "New lead"}</SheetTitle>
          <SheetDescription>
            {record ? "Update this lead's details." : "Add a new lead to Airtable."}
          </SheetDescription>
        </SheetHeader>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="fullName">Full name</Label>
            <Input id="fullName" {...form.register("fullName")} />
            {form.formState.errors.fullName && (
              <p className="text-sm text-destructive">{form.formState.errors.fullName.message}</p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" {...form.register("email")} />
              {form.formState.errors.email && (
                <p className="text-sm text-destructive">{form.formState.errors.email.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" {...form.register("phone")} />
              {form.formState.errors.phone && (
                <p className="text-sm text-destructive">{form.formState.errors.phone.message}</p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Treatment</Label>
              <Select
                value={form.watch("treatment") || NONE}
                onValueChange={(v) => form.setValue("treatment", v === NONE ? "" : v)}
              >
                <SelectTrigger><SelectValue placeholder="Select…" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE}>None</SelectItem>
                  {TREATMENT_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Source</Label>
              <Select
                value={form.watch("source") || NONE}
                onValueChange={(v) => form.setValue("source", v === NONE ? "" : v)}
              >
                <SelectTrigger><SelectValue placeholder="Select…" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE}>None</SelectItem>
                  {LEAD_SOURCES.map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Status</Label>
              <Select
                value={form.watch("status") || NONE}
                onValueChange={(v) => form.setValue("status", v === NONE ? "" : v)}
              >
                <SelectTrigger><SelectValue placeholder="Select…" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE}>None</SelectItem>
                  {LEAD_STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="pagePath">Page path</Label>
              <Input id="pagePath" {...form.register("pagePath")} />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea id="notes" rows={4} {...form.register("notes")} />
          </div>

          <SheetFooter className="pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Saving…" : record ? "Save changes" : "Create lead"}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
