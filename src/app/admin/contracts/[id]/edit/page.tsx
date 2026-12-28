import Link from "next/link";
import { notFound } from "next/navigation";
import { ContractCreateForm } from "@/components/admin/ContractCreateForm";
import { parseTerms } from "@/lib/contracts/template";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "עריכת הסכם" };
export const dynamic = "force-dynamic";

export default async function EditContractPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const supabase = await createClient();
  const { data } = await supabase.from("business_contracts").select("id, label, status, terms").eq("id", id).maybeSingle();
  if (!data) notFound();
  const terms = parseTerms(data.terms);
  if (data.status !== "sent" || !terms) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl text-ink">עריכת הסכם</h1>
        <p className="max-w-xl text-ink-soft">
          אי אפשר לערוך הסכם שכבר נחתם או בוטל. אפשר לבטל את הקישור וליצור חדש.
        </p>
        <Link href="/admin/contracts" className="font-semibold text-accent underline">חזרה להסכמים</Link>
      </div>
    );
  }
  return (
    <div className="space-y-5">
      <h1 className="text-2xl text-ink">עריכת הסכם: {data.label as string}</h1>
      <p className="max-w-xl text-ink-soft">הקישור נשאר אותו קישור. השינויים יופיעו לעסק ברענון הדף, ועד שהוא חותם.</p>
      <ContractCreateForm
        edit={{
          id: data.id as string,
          label: data.label as string,
          commissionPercent: terms.commissionPercent,
          commissionText: terms.commissionText,
          noticeDays: terms.noticeDays,
          courtCity: terms.courtCity,
        }}
      />
      <Link href="/admin/contracts" className="text-sm font-semibold text-accent underline">חזרה להסכמים</Link>
    </div>
  );
}
