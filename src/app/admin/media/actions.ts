"use server";

import sharp from "sharp";
import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

export type OptimizeState = { done?: boolean; checked?: number; shrunk?: number; savedBytes?: number; left?: number; skipped?: number; error?: string };

const BUCKET = "media";
const MIN_BYTES = 250 * 1024;
const BATCH = 6;
const MAX_EDGE = 1600;

interface Obj {
  path: string;
  size: number;
  mime: string;
}

async function listAll(supabase: Awaited<ReturnType<typeof createClient>>, prefix: string, out: Obj[], depth = 0) {
  if (depth > 3) return;
  let offset = 0;
  for (;;) {
    const { data, error } = await supabase.storage.from(BUCKET).list(prefix, { limit: 100, offset });
    if (error || !data || data.length === 0) return;
    for (const item of data) {
      const path = prefix ? `${prefix}/${item.name}` : item.name;
      if (!item.id) {
        await listAll(supabase, path, out, depth + 1);
      } else {
        const meta = (item.metadata ?? {}) as { size?: number; mimetype?: string };
        out.push({ path, size: Number(meta.size ?? 0), mime: String(meta.mimetype ?? "") });
      }
    }
    if (data.length < 100) return;
    offset += 100;
  }
}

/** Shrinks one batch of oversized pictures in the media bucket, keeping each file's name and address. */
export async function optimizeMedia(prev: OptimizeState, _fd: FormData): Promise<OptimizeState> {
  await requireAdmin();
  const supabase = await createClient();
  const all: Obj[] = [];
  await listAll(supabase, "", all);
  const candidates = all.filter((o) => /^image\/(jpeg|png|webp)$/.test(o.mime) && o.size > MIN_BYTES);
  // Pictures that cannot be shrunk further stay in the list, so we remember how many we have passed.
  const skippedBefore = prev.skipped ?? 0;
  let shrunk = 0;
  let saved = 0;
  let checked = 0;
  let notShrunk = 0;
  const batch = candidates.slice(skippedBefore, skippedBefore + BATCH);
  for (const o of batch) {
    checked++;
    const { data: blob, error } = await supabase.storage.from(BUCKET).download(o.path);
    if (error || !blob) {
      notShrunk++;
      continue;
    }
    const input = Buffer.from(await blob.arrayBuffer());
    let pipeline = sharp(input).rotate().resize({ width: MAX_EDGE, height: MAX_EDGE, fit: "inside", withoutEnlargement: true });
    pipeline =
      o.mime === "image/png"
        ? pipeline.png({ compressionLevel: 9, palette: true, quality: 80 })
        : o.mime === "image/webp"
          ? pipeline.webp({ quality: 80 })
          : pipeline.jpeg({ quality: 80, mozjpeg: true });
    const out = await pipeline.toBuffer();
    if (out.length > input.length * 0.85) {
      notShrunk++;
      continue;
    }
    const { error: upErr } = await supabase.storage
      .from(BUCKET)
      .upload(o.path, out, { contentType: o.mime, upsert: true, cacheControl: "3600" });
    if (upErr) {
      notShrunk++;
      continue;
    }
    shrunk++;
    saved += input.length - out.length;
  }
  revalidateTag("content");
  revalidatePath("/admin/media");
  const skipped = skippedBefore + notShrunk;
  const left = Math.max(0, candidates.length - shrunk - skipped);
  return { done: left === 0, checked, shrunk, savedBytes: saved, left, skipped };
}
