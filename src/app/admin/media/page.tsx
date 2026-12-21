import { MediaOptimizer } from "@/components/admin/MediaOptimizer";

export const metadata = { title: "תמונות ומהירות" };

export default function AdminMediaPage() {
  return (
    <div className="space-y-5">
      <h1 className="text-2xl text-ink">תמונות ומהירות</h1>
      <p className="max-w-xl text-ink-soft">
        תמונות כבדות מאטות את האתר ואוכלות את מכסת התעבורה החינמית. תמונות חדשות מוקטנות אוטומטית בהעלאה. כאן אפשר להקטין את התמונות שכבר קיימות.
      </p>
      <MediaOptimizer />
    </div>
  );
}
