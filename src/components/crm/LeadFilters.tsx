import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LEAD_STATUSES, TREATMENT_TYPES } from "@/integrations/airtable/types";
import type { LeadStatus, TreatmentType } from "@/integrations/airtable/types";

const ALL = "__all__";

interface LeadFiltersProps {
  search: string;
  status: LeadStatus | "";
  treatment: TreatmentType | "";
  onSearchChange: (value: string) => void;
  onStatusChange: (value: LeadStatus | "") => void;
  onTreatmentChange: (value: TreatmentType | "") => void;
}

export function LeadFilters({
  search,
  status,
  treatment,
  onSearchChange,
  onStatusChange,
  onTreatmentChange,
}: LeadFiltersProps) {
  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-center">
      <Input
        placeholder="Search name, email, phone…"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        className="md:max-w-xs"
      />
      <Select
        value={status || ALL}
        onValueChange={(v) => onStatusChange(v === ALL ? "" : (v as LeadStatus))}
      >
        <SelectTrigger className="md:w-44"><SelectValue placeholder="Status" /></SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>All statuses</SelectItem>
          {LEAD_STATUSES.map((s) => (
            <SelectItem key={s} value={s}>{s}</SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select
        value={treatment || ALL}
        onValueChange={(v) => onTreatmentChange(v === ALL ? "" : (v as TreatmentType))}
      >
        <SelectTrigger className="md:w-48"><SelectValue placeholder="Treatment" /></SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>All treatments</SelectItem>
          {TREATMENT_TYPES.map((t) => (
            <SelectItem key={t} value={t}>{t}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
