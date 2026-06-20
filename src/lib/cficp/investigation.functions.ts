import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { z } from "zod";
import {
  classifyComplaint,
  computeRiskScore,
  extractEntities,
  jaccardSimilarity,
} from "./nlp";

function getPublicClient() {
  const url = process.env.SUPABASE_URL!;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY!;
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
  });
}

const SubmitSchema = z.object({
  victim_name: z.string().trim().min(1).max(120),
  victim_contact: z.string().trim().max(120).optional().nullable(),
  mobile: z.string().trim().max(20).optional().nullable(),
  email: z.string().trim().max(255).optional().nullable(),
  upi_id: z.string().trim().max(120).optional().nullable(),
  website: z.string().trim().max(255).optional().nullable(),
  account_number: z.string().trim().max(30).optional().nullable(),
  transaction_amount: z.number().nonnegative().optional().nullable(),
  transaction_date: z.string().optional().nullable(),
  complaint_text: z.string().trim().min(10).max(5000),
  district: z.string().trim().max(80).optional().nullable(),
  state: z.string().trim().max(80).optional().nullable(),
  attachment_name: z.string().trim().max(255).optional().nullable(),
  attachment_data_url: z.string().max(2_500_000).optional().nullable(),
});

export const submitComplaint = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => SubmitSchema.parse(data))
  .handler(async ({ data }) => {
    const supabase = getPublicClient();
    const cls = classifyComplaint(data.complaint_text);

    const combinedText = [
      data.complaint_text,
      data.mobile,
      data.email,
      data.upi_id,
      data.website,
      data.account_number,
    ].filter(Boolean).join(" \n ");

    const extracted = extractEntities(combinedText);

    const { data: complaint, error: cErr } = await supabase
      .from("complaints")
      .insert({
        victim_name: data.victim_name,
        victim_contact: data.victim_contact ?? null,
        mobile: data.mobile ?? null,
        email: data.email ?? null,
        upi_id: data.upi_id ?? null,
        website: data.website ?? null,
        account_number: data.account_number ?? null,
        transaction_amount: data.transaction_amount ?? null,
        transaction_date: data.transaction_date ?? null,
        complaint_text: data.complaint_text,
        district: data.district ?? null,
        state: data.state ?? null,
        fraud_category: cls.category,
        classification_confidence: cls.confidence,
        attachment_name: data.attachment_name ?? null,
        attachment_data_url: data.attachment_data_url ?? null,
        status: "new",
      })
      .select()
      .single();
    if (cErr || !complaint) throw new Error(cErr?.message || "Failed to save complaint");

    if (extracted.length) {
      await supabase.from("entities").insert(
        extracted.map((e) => ({
          complaint_id: complaint.id,
          type: e.type,
          value: e.value,
          normalized_value: e.normalized,
        })),
      );
    }

    const normVals = extracted.map((e) => e.normalized);
    const relatedComplaintIds = new Set<string>();
    type CorrInsert = {
      complaint_id_a: string;
      complaint_id_b: string;
      shared_entity_type: "mobile" | "email" | "upi" | "domain" | "account";
      shared_entity_value: string;
      similarity_score: number;
    };
    const corrToInsert: CorrInsert[] = [];

    if (normVals.length) {
      const { data: matches } = await supabase
        .from("entities")
        .select("complaint_id, type, normalized_value")
        .in("normalized_value", normVals)
        .neq("complaint_id", complaint.id);
      for (const m of matches || []) {
        relatedComplaintIds.add(m.complaint_id);
        corrToInsert.push({
          complaint_id_a: complaint.id,
          complaint_id_b: m.complaint_id,
          shared_entity_type: m.type,
          shared_entity_value: m.normalized_value,
          similarity_score: 1.0,
        });
      }
    }

    const { data: recent } = await supabase
      .from("complaints")
      .select("id, complaint_text")
      .neq("id", complaint.id)
      .order("created_at", { ascending: false })
      .limit(200);

    for (const r of recent || []) {
      const sim = jaccardSimilarity(data.complaint_text, r.complaint_text);
      if (sim >= 0.35) {
        relatedComplaintIds.add(r.id);
        corrToInsert.push({
          complaint_id_a: complaint.id,
          complaint_id_b: r.id,
          shared_entity_type: "email",
          shared_entity_value: "text-similarity",
          similarity_score: Number(sim.toFixed(3)),
        });
      }
    }

    if (corrToInsert.length) await supabase.from("correlations").insert(corrToInsert);

    const distinctEntitiesByType = new Set(extracted.map((e) => `${e.type}:${e.normalized}`));
    const risk = computeRiskScore({
      sharedEntityCount: corrToInsert.filter((c) => c.shared_entity_value !== "text-similarity").length,
      linkedComplaintsCount: relatedComplaintIds.size,
      distinctLinkedEntities: distinctEntitiesByType.size,
      classificationConfidence: cls.confidence,
      hasAccount: !!data.account_number,
      hasDomain: extracted.some((e) => e.type === "domain"),
    });

    await supabase
      .from("complaints")
      .update({
        risk_score: risk,
        status: relatedComplaintIds.size > 0 ? "linked" : "under_investigation",
      })
      .eq("id", complaint.id);

    return {
      complaintId: complaint.id,
      category: cls.category,
      confidence: cls.confidence,
      extractedEntities: extracted,
      relatedComplaintsCount: relatedComplaintIds.size,
      riskScore: risk,
    };
  });

export const getComplaints = createServerFn({ method: "GET" })
  .handler(async () => {
    const supabase = getPublicClient();
    const { data, error } = await supabase
      .from("complaints")
      .select("id, created_at, victim_name, fraud_category, risk_score, status, district, mobile, upi_id")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) throw new Error(error.message);
    return data;
  });

export const getDashboardStats = createServerFn({ method: "GET" })
  .handler(async () => {
    const supabase = getPublicClient();
    const [{ count: total }, { count: high }, { data: byCat }, { count: links }] = await Promise.all([
      supabase.from("complaints").select("*", { count: "exact", head: true }),
      supabase.from("complaints").select("*", { count: "exact", head: true }).gte("risk_score", 75),
      supabase.from("complaints").select("fraud_category").limit(500),
      supabase.from("correlations").select("*", { count: "exact", head: true }),
    ]);

    const catMap = new Map<string, number>();
    for (const c of byCat || []) {
      const k = c.fraud_category || "Other";
      catMap.set(k, (catMap.get(k) || 0) + 1);
    }
    const categories = Array.from(catMap.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    const since = new Date(Date.now() - 14 * 86400000).toISOString();
    const { data: trendData } = await supabase
      .from("complaints").select("created_at").gte("created_at", since);
    const trendMap = new Map<string, number>();
    for (const r of trendData || []) {
      const d = new Date(r.created_at).toISOString().slice(0, 10);
      trendMap.set(d, (trendMap.get(d) || 0) + 1);
    }
    const trend: { date: string; count: number }[] = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
      trend.push({ date: d, count: trendMap.get(d) || 0 });
    }

    const { data: dData } = await supabase
      .from("complaints").select("district").not("district", "is", null).limit(1000);
    const dMap = new Map<string, number>();
    for (const c of dData || []) {
      const k = c.district || "Unknown";
      dMap.set(k, (dMap.get(k) || 0) + 1);
    }
    const districts = Array.from(dMap.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    return {
      total: total || 0,
      highRisk: high || 0,
      networks: links || 0,
      categories,
      trend,
      districts,
    };
  });

export const getComplaintDetail = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data }) => {
    const supabase = getPublicClient();
    const { data: complaint, error } = await supabase
      .from("complaints").select("*").eq("id", data.id).maybeSingle();
    if (error) throw new Error(error.message);
    if (!complaint) throw new Error("Not found");

    const { data: entities } = await supabase
      .from("entities").select("*").eq("complaint_id", data.id);

    const { data: corrs } = await supabase
      .from("correlations").select("*")
      .or(`complaint_id_a.eq.${data.id},complaint_id_b.eq.${data.id}`);

    const otherIds = Array.from(new Set(
      (corrs || []).map((c) => (c.complaint_id_a === data.id ? c.complaint_id_b : c.complaint_id_a)),
    ));

    let related: { id: string; victim_name: string | null; fraud_category: string | null; risk_score: number | null; created_at: string }[] = [];
    if (otherIds.length) {
      const { data: rel } = await supabase
        .from("complaints")
        .select("id, victim_name, fraud_category, risk_score, created_at")
        .in("id", otherIds);
      related = rel || [];
    }

    return { complaint, entities: entities || [], correlations: corrs || [], related };
  });
