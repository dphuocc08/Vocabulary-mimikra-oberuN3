import { createClient, type SupabaseClient, type User } from "@supabase/supabase-js";
import { isSupabaseConfigured, SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "../config";
import type { AuthUserProfile } from "../types";

export const SUPABASE_AUTH_STORAGE_KEY = "mimi_supabase_auth";

let clientInstance: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
    if (!isSupabaseConfigured()) return null;
    if (clientInstance) return clientInstance;

    clientInstance = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
        auth: {
            flowType: "pkce",
            persistSession: true,
            autoRefreshToken: true,
            detectSessionInUrl: true,
            storageKey: SUPABASE_AUTH_STORAGE_KEY
        }
    });
    return clientInstance;
}

export function mapSupabaseUserToProfile(user: User | null | undefined): AuthUserProfile | null {
    if (!user || !user.id) return null;
    const meta = (user.user_metadata || {}) as Record<string, unknown>;
    const email = String(user.email || meta.email || "").trim();
    const rawName = String(
        meta.full_name || meta.name || meta.preferred_username || ""
    ).trim();
    const displayName = rawName || (email ? email.split("@")[0] : "Học viên");
    const avatarUrl = String(meta.avatar_url || meta.picture || "").trim();

    return {
        id: user.id,
        email,
        displayName,
        avatarUrl
    };
}
