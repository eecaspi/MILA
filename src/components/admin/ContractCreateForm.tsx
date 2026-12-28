"use client";

import { useActionState } from "react";
import { createContract, updateContract, type ContractCreateResult } from "@/app/admin/contract-actions";

export interface ContractEditValues {
  id: string;
  label: string;
  commissionPercent: number;
  commissionText?: string;
  noticeDays: number;
  courtCity: string;
}

export function ContractCreateForm({ edit }: { edit?: ContractEditValues }) {
  const [state, action, pending] = useActionState<ContractCreateResult, FormData>(edit ? updateContract : createContract, {});
  const input = "w-full rounded-xl border border-line bg-surface px-3 py-2";
  const lab = "mb-1 block text-sm font-semibold text-ink";
  return (
    <form action={action} className="max-w-xl space-y-3 rounded-2xl bg-surface p-5 shadow-[var(--shadow-card)]">
      {edit && <input type="hidden" name="id" value={edit.id} />}
      <label className="block">
        <span className={lab}>שם העסק</span>
        <input name="label" required maxLength={120} defaultValue={edit?.label} className={input} />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className={lab}>עמלה לליקי (%)</span>
          <input name="commissionPercent" type="number" min={1} max={100} step="0.5" defaultValue={edit ? edit.commissionPercent || "" : 3} dir="ltr" className={input} />
        </label>
        <label className="block">
          <span className={lab}>ימי הודעה מראש (שינוי / הפסקה)</span>
          <input name="noticeDays" type="number" min={0} max={180} required defaultValue={edit?.noticeDays} dir="ltr" className={input} />
        </label>
        <label className="col-span-2 block">
          <span className={lab}>או עמלה אחרת, במילים (לא חובה)</span>
          <input name="commissionText" maxLength={400} defaultValue={edit?.commissionText} placeholder="למשל: סכום קבוע של 500 ₪ לחודש, בתוספת מע״מ" className={input} />
          <span className="mt-1 block text-xs text-ink-soft">אם כתבת כאן, הטקסט הזה יופיע בהסכם במקום האחוז.</span>
        </label>
        <label className="col-span-2 block">
          <span className={lab}>עיר בית המשפט המוסמך</span>
          <input name="courtCity" required maxLength={60} defaultValue={edit?.courtCity} className={input} />
        </label>
      </div>
      <p className="text-sm text-ink-soft">תקופת ההסכם: שלושה חודשים מיום החתימה.</p>
      {state.error && <p role="alert" className="text-sm font-semibold text-accent">{state.error}</p>}
      {state.ok && !edit && <p className="text-sm font-semibold text-ink">נוצר. הקישור מופיע ברשימה למטה.</p>}
      <button type="submit" disabled={pending} className="btn-primary disabled:opacity-60">
        {edit ? (pending ? "שומרת..." : "שמירת שינויים") : pending ? "יוצרת..." : "יצירת קישור להסכם"}
      </button>
    </form>
  );
}
