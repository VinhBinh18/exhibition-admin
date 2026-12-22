import { createClient } from "@supabase/supabase-js";

export const supabaseAdmin = () => {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;

  if (!url || !key) {
    throw new Error("Thiếu SUPABASE_URL hoặc SUPABASE_SECRET_KEY");
  }

  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
};

export const supabaseActorId = () => {
  const actorId = process.env.SUPABASE_SYSTEM_USER_ID?.trim();
  if (!actorId) {
    throw new Error("Thiếu SUPABASE_SYSTEM_USER_ID");
  }
  return actorId;
};
