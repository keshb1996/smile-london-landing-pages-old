export const LEAD_STATUSES = ["New", "Contacted", "Booked", "Won", "Lost"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const TREATMENT_TYPES = ["Invisalign", "All-on-4", "Whitening", "Other"] as const;
export type TreatmentType = (typeof TREATMENT_TYPES)[number];

export const LEAD_SOURCES = ["Organic", "Paid", "Referral", "Direct"] as const;
export type LeadSource = (typeof LEAD_SOURCES)[number];

export interface LeadFields {
  "Full Name": string;
  Email: string;
  Phone: string;
  "Treatment Type"?: TreatmentType | null;
  "Lead Source"?: LeadSource | null;
  "Page Path"?: string | null;
  Notes?: string | null;
  Status?: LeadStatus | null;
  Created?: string;
}

export interface LeadRecord {
  id: string;
  createdTime: string;
  fields: Partial<LeadFields>;
}

export interface ListLeadsResponse {
  records: LeadRecord[];
  offset?: string;
}

export interface ListLeadsParams {
  search?: string;
  status?: LeadStatus | "";
  treatment?: TreatmentType | "";
  pageSize?: number;
  offset?: string;
}
