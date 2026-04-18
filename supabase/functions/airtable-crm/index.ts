// Supabase Edge Function: airtable-crm
// Proxies CRUD requests to Airtable, gating access by Supabase Auth.
//
// Required env (set via `supabase secrets set ...`):
//   AIRTABLE_PAT         - Airtable Personal Access Token with data.records:read/write
//   AIRTABLE_BASE_ID     - e.g. appXXXXXXXXXXXXXX
//   AIRTABLE_TABLE_NAME  - e.g. Leads
// Provided automatically by Supabase:
//   SUPABASE_URL, SUPABASE_ANON_KEY

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.4";

const AIRTABLE_PAT = Deno.env.get("AIRTABLE_PAT") ?? "";
const AIRTABLE_BASE_ID = Deno.env.get("AIRTABLE_BASE_ID") ?? "";
const AIRTABLE_TABLE_NAME = Deno.env.get("AIRTABLE_TABLE_NAME") ?? "";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY") ?? "";

const corsHeaders: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
};

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const airtableUrl = (path = "", query?: URLSearchParams) => {
  const base = `https://api.airtable.com/v0/${AIRTABLE_BASE_ID}/${encodeURIComponent(AIRTABLE_TABLE_NAME)}${path}`;
  return query && [...query.keys()].length ? `${base}?${query.toString()}` : base;
};

const airtableFetch = (url: string, init: RequestInit = {}) =>
  fetch(url, {
    ...init,
    headers: {
      ...(init.headers ?? {}),
      Authorization: `Bearer ${AIRTABLE_PAT}`,
      "Content-Type": "application/json",
    },
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  if (!AIRTABLE_PAT || !AIRTABLE_BASE_ID || !AIRTABLE_TABLE_NAME) {
    return json(500, { error: "Airtable env vars not configured" });
  }

  const authHeader = req.headers.get("Authorization") ?? "";
  const token = authHeader.replace(/^Bearer\s+/i, "");
  if (!token) return json(401, { error: "Missing bearer token" });

  const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
  const { data: userData, error: userError } = await supabase.auth.getUser(token);
  if (userError || !userData.user) return json(401, { error: "Invalid session" });

  const url = new URL(req.url);
  const recordId = url.searchParams.get("id");

  try {
    if (req.method === "GET") {
      const search = url.searchParams.get("search")?.trim() ?? "";
      const status = url.searchParams.get("status")?.trim() ?? "";
      const treatment = url.searchParams.get("treatment")?.trim() ?? "";
      const pageSize = url.searchParams.get("pageSize") ?? "50";
      const offset = url.searchParams.get("offset") ?? "";

      const formulaParts: string[] = [];
      if (search) {
        const safe = search.replace(/"/g, '\\"').toLowerCase();
        formulaParts.push(
          `OR(FIND("${safe}", LOWER({Full Name})), FIND("${safe}", LOWER({Email})), FIND("${safe}", LOWER({Phone})))`,
        );
      }
      if (status) formulaParts.push(`{Status} = "${status.replace(/"/g, '\\"')}"`);
      if (treatment) formulaParts.push(`{Treatment Type} = "${treatment.replace(/"/g, '\\"')}"`);

      const params = new URLSearchParams({ pageSize });
      if (formulaParts.length) {
        params.set("filterByFormula", formulaParts.length === 1 ? formulaParts[0] : `AND(${formulaParts.join(",")})`);
      }
      if (offset) params.set("offset", offset);
      params.append("sort[0][field]", "Created");
      params.append("sort[0][direction]", "desc");

      const res = await airtableFetch(airtableUrl("", params));
      const body = await res.json();
      return json(res.status, body);
    }

    if (req.method === "POST") {
      const body = await req.json();
      const res = await airtableFetch(airtableUrl(), {
        method: "POST",
        body: JSON.stringify({ fields: body.fields, typecast: true }),
      });
      return json(res.status, await res.json());
    }

    if (req.method === "PATCH") {
      if (!recordId) return json(400, { error: "Missing id" });
      const body = await req.json();
      const res = await airtableFetch(airtableUrl(`/${recordId}`), {
        method: "PATCH",
        body: JSON.stringify({ fields: body.fields, typecast: true }),
      });
      return json(res.status, await res.json());
    }

    if (req.method === "DELETE") {
      if (!recordId) return json(400, { error: "Missing id" });
      const res = await airtableFetch(airtableUrl(`/${recordId}`), { method: "DELETE" });
      return json(res.status, await res.json());
    }

    return json(405, { error: "Method not allowed" });
  } catch (err) {
    return json(500, { error: err instanceof Error ? err.message : "Unknown error" });
  }
});
