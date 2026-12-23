import { supabaseAdmin } from "@/lib/supabase/server";

export const STORAGE_BUCKET =
  process.env.SUPABASE_STORAGE_BUCKET || "exhibition-images";

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const EVENT_IMAGE_PATH =
  /^events\/[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\/[12]\.(jpg|png|webp)$/i;

const extensionOf = (mime: string) => {
  if (mime === "image/png") return "png";
  if (mime === "image/webp") return "webp";
  return "jpg";
};

export const isEventImagePath = (value: string) => EVENT_IMAGE_PATH.test(value);

export const isOptionalEventImagePath = (value: string) =>
  !value || isEventImagePath(value);

export const publicImageUrl = (path: string | null | undefined) => {
  if (!path) return null;
  const base = process.env.SUPABASE_URL?.replace(/\/$/, "");
  if (!base) return null;
  return `${base}/storage/v1/object/public/${STORAGE_BUCKET}/${path}`;
};

export const uploadEventImage = async (file: File, slot: "1" | "2") => {
  if (!ALLOWED_TYPES.has(file.type)) {
    throw new Error("Chỉ nhận ảnh JPEG, PNG hoặc WebP");
  }
  if (file.size > MAX_BYTES) {
    throw new Error("Ảnh tối đa 5MB");
  }

  const path = `events/${crypto.randomUUID()}/${slot}.${extensionOf(file.type)}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  const { error } = await supabaseAdmin()
    .storage.from(STORAGE_BUCKET)
    .upload(path, buffer, { contentType: file.type, upsert: false });

  if (error) throw new Error(error.message);
  return { path, url: publicImageUrl(path) };
};

export const removeStoragePaths = async (paths: Array<string | null | undefined>) => {
  const unique = Array.from(
    new Set(paths.filter((path): path is string => Boolean(path)))
  );
  if (unique.length === 0) return;
  await supabaseAdmin().storage.from(STORAGE_BUCKET).remove(unique);
};
