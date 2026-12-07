/// <reference types="vite/client" />

export const SUPABASE_URL = String(import.meta.env?.VITE_SUPABASE_URL || "").trim();
export const SUPABASE_PUBLISHABLE_KEY = String(import.meta.env?.VITE_SUPABASE_PUBLISHABLE_KEY || "").trim();

export function isSupabaseConfigured(): boolean {
    return Boolean(
        SUPABASE_URL &&
        SUPABASE_PUBLISHABLE_KEY &&
        SUPABASE_URL.startsWith("https://") &&
        !SUPABASE_URL.includes("YOUR_PROJECT_REF") &&
        !SUPABASE_PUBLISHABLE_KEY.includes("YOUR_SUPABASE_")
    );
}

export function getBasePath(): string {
    const raw = import.meta.env?.BASE_URL || "/";
    return raw.endsWith("/") ? raw : `${raw}/`;
}

export function assetUrl(relativePath: string): string {
    const clean = String(relativePath || "").replace(/^\.?\//, "");
    return `${getBasePath()}${clean}`;
}

export function getAppRootUrl(): string {
    if (typeof window === "undefined") return getBasePath();
    return new URL(getBasePath(), window.location.origin).toString();
}
