"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/session";
import { CONTRACT_VERSION } from "@/lib/contracts/template";
import { createClient } from "@/lib/supabase/server";

export type ContractCreateResult = { error?: string; ok?: boolean };

const text = (fd: FormData, key: string, max: number) =>
  String(fd.get(key) ?? "").replace(/[<>]/g, "").trim().slice(0, max);

function readContractForm(formData: FormData): { label: string; terms: Record<string, unknown> } | { error: string } {
  const label = text(formData, "label", 120);
  const commissionPercent = Number(formData.get("commissionPercent"));
  const commissionText = text(formData, "commissionText", 400);
  const noticeDays = Number(formData.get("noticeDays"));
  const courtCity = text(formData, "courtCity", 60);
  if (!label) return { error: "צריך שם עסק." };
  const percentOk = Number.isFinite(commissionPercent) && commissionPercent > 0 && commissionPercent <= 100;
  if (!commissionText && !percentOk) {
    return { error: "צריך לכתוב שיעור עמלה בין 1 ל-100, או לתאר עמלה אחרת." };
  }
  if (!Number.isInteger(noticeDays) || noticeDays < 0 || noticeDays > 180) return { error: "ימי ההודעה מראש לא תקינים." };
  if (!courtCity) return { error: "צריך לכתוב עיר לבית המשפט המוסמך." };
  return {
    label,
    terms: { commissionPercent: percentOk ? commissionPercent : 0, commissionText, vat: "without", paymentDays: 0, reportPeriod: "monthly", noticeDays, term: "", exposure: "", courtCity },
  };
}

export async function updateContract(_prev: ContractCreateResult, formData: FormData): Promise<ContractCreateResult> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!/^[0-9a-f-]{36}$/.test(id)) return { error: "הסכם לא נמצא." };
  const parsed = readContractForm(formData);
  if ("error" in parsed) return parsed;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("business_contracts")
    .update({ label: parsed.label, terms: parsed.terms, template_version: CONTRACT_VERSION })
    .eq("id", id)
    .eq("status", "sent")
    .select("id");
  if (error) return { error: "השמירה נכשלה." };
  if (!data || data.length === 0) return { error: "אי אפשר לערוך הסכם שכבר נחתם או בוטל." };
  revalidatePath("/admin/contracts");
  redirect("/admin/contracts");
}

export async function createContract(_prev: ContractCreateResult, formData: FormData): Promise<ContractCreateResult> {
  await requireAdmin();
  const label = text(formData, "label", 120);
  const commissionPercent = Number(formData.get("commissionPercent"));
  const commissionText = text(formData, "commissionText", 400);
  const noticeDays = Number(formData.get("noticeDays"));
  const courtCity = text(formData, "courtCity", 60);
  if (!label) return { error: "צריך שם עסק." };
  const percentOk = Number.isFinite(commissionPercent) && commissionPercent > 0 && commissionPercent <= 100;
  if (!commissionText && !percentOk) {
    return { error: "צריך לכתוב שיעור עמלה בין 1 ל-100, או לתאר עמלה אחרת." };
  }
  if (!Number.isInteger(noticeDays) || noticeDays < 0 || noticeDays > 180) return { error: "ימי ההודעה מראש לא תקינים." };
  if (!courtCity) return { error: "צריך לכתוב עיר לבית המשפט המוסמך." };

  const terms = {
    commissionPercent: percentOk ? commissionPercent : 0,
    commissionText,
    vat: formData.get("vat") === "with" ? "with" : "without",
    paymentDays: 0,
    reportPeriod: "monthly",
    noticeDays,
    term: "",
    exposure: "",
    courtCity,
  };
  const supabase = await createClient();
  const { error } = await supabase
    .from("business_contracts")
    .insert({ label, terms, template_version: CONTRACT_VERSION });
  if (error) return { error: "יצירת ההסכם נכשלה. ייתכן שהמיגרציה עוד לא הורצה." };
  revalidatePath("/admin/contracts");
  return { ok: true };
}

export async function cancelContract(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const supabase = await createClient();
  await supabase.from("business_contracts").update({ status: "cancelled" }).eq("id", id).eq("status", "sent");
  revalidatePath("/admin/contracts");
}

export async function deleteContract(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!/^[0-9a-f-]{36}$/.test(id)) return;
  const supabase = await createClient();
  await supabase.from("business_contracts").delete().eq("id", id);
  revalidatePath("/admin/contracts");
}
