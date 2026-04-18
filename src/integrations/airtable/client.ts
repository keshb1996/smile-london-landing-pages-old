import { supabase } from "@/integrations/supabase/client";
import type {
  LeadFields,
  LeadRecord,
  ListLeadsParams,
  ListLeadsResponse,
} from "./types";

const FUNCTION_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/airtable-crm`;

async function authHeaders(): Promise<HeadersInit> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error("Not authenticated");
  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
}

async function request<T>(url: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(url, { ...init, headers: { ...(await authHeaders()), ...(init.headers ?? {}) } });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = (body as { error?: string; message?: string }).error
      ?? (body as { error?: string; message?: string }).message
      ?? `Request failed with ${res.status}`;
    throw new Error(message);
  }
  return body as T;
}

export async function listLeads(params: ListLeadsParams = {}): Promise<ListLeadsResponse> {
  const url = new URL(FUNCTION_URL);
  if (params.search) url.searchParams.set("search", params.search);
  if (params.status) url.searchParams.set("status", params.status);
  if (params.treatment) url.searchParams.set("treatment", params.treatment);
  if (params.pageSize) url.searchParams.set("pageSize", String(params.pageSize));
  if (params.offset) url.searchParams.set("offset", params.offset);
  return request<ListLeadsResponse>(url.toString());
}

export async function createLead(fields: Partial<LeadFields>): Promise<LeadRecord> {
  return request<LeadRecord>(FUNCTION_URL, {
    method: "POST",
    body: JSON.stringify({ fields }),
  });
}

export async function updateLead(id: string, fields: Partial<LeadFields>): Promise<LeadRecord> {
  const url = new URL(FUNCTION_URL);
  url.searchParams.set("id", id);
  return request<LeadRecord>(url.toString(), {
    method: "PATCH",
    body: JSON.stringify({ fields }),
  });
}

export async function deleteLead(id: string): Promise<{ id: string; deleted: boolean }> {
  const url = new URL(FUNCTION_URL);
  url.searchParams.set("id", id);
  return request<{ id: string; deleted: boolean }>(url.toString(), { method: "DELETE" });
}
