"use client";

import { useActionState } from "react";
import { optimizeMedia, type OptimizeState } from "@/app/admin/media/actions";

const mb = (n: number) => (n / 1024 / 1024).toFixed(1);

export function MediaOptimizer() {
  const [state, action, pending] = useActionState<OptimizeState, FormData>(optimizeMedia, {});
  return (
    <form action={action} className="max-w-xl space-y-3 rounded-2xl bg-surface p-5 shadow-[var(--shadow-card)]">
      <p className="text-ink">
        הכפתור מקטין תמונות גדולות שכבר הועלו (מעל כ-250KB) עד 1600 פיקסלים. הכתובות לא משתנות, ולכן שום דבר באתר לא נשבר. כל לחיצה מטפלת בכמה תמונות, וחוזרים ללחוץ עד שמופיע &quot;הכול מותאם&quot;.
      </p>
      <button type="submit" disabled={pending} className="btn-primary disabled:opacity-60">
        {pending ? "מקטינה..." : "התחלה / המשך"}
      </button>
      {state.error && <p role="alert" className="text-sm font-semibold text-accent">{state.error}</p>}
      {state.checked !== undefined && (
        <p className="text-sm text-ink">
          נבדקו {state.checked} תמונות, הוקטנו {state.shrunk}, נחסכו {mb(state.savedBytes ?? 0)}MB.{" "}
          {state.done ? "הכול מותאם." : `נשארו עוד ${state.left} לבדיקה, אפשר ללחוץ שוב.`}
        </p>
      )}
    </form>
  );
}
