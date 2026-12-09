import { assetUrl } from "./config";
import * as Storage from "./storage";
import type { ThemeMode } from "./types";

interface BeforeInstallPromptEvent extends Event {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

let deferredInstallPrompt: BeforeInstallPromptEvent | null = null;

function resolveInitialTheme(): ThemeMode {
    const saved = Storage.getTheme();
    if (saved === "dark" || saved === "light") return saved;
    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
        return "dark";
    }
    return "light";
}

export function applyTheme(theme: ThemeMode): void {
    const isDark = theme === "dark";
    document.documentElement.classList.toggle("dark", isDark);

    const themeMeta = document.getElementById("theme-color-meta");
    if (themeMeta) {
        themeMeta.setAttribute("content", isDark ? "#252621" : "#8f382d");
    }

    const btnEl = document.getElementById("theme-toggle-btn");
    if (btnEl) {
        btnEl.setAttribute("title", isDark ? "Chuyển sang chế độ sáng" : "Chuyển sang chế độ tối");
        btnEl.setAttribute("aria-checked", String(isDark));
        btnEl.setAttribute(
            "aria-label",
            isDark
                ? "Đang ở chế độ tối, nhấn để chuyển sang chế độ sáng"
                : "Đang ở chế độ sáng, nhấn để chuyển sang chế độ tối"
        );
    }
}

export function toggleTheme(): void {
    const isCurrentlyDark = document.documentElement.classList.contains("dark");
    const nextTheme: ThemeMode = isCurrentlyDark ? "light" : "dark";
    Storage.setTheme(nextTheme);
    applyTheme(nextTheme);
}

function isStandaloneMode(): boolean {
    const nav = window.navigator as Navigator & { standalone?: boolean };
    return (
        (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) ||
        nav.standalone === true
    );
}

function setupPwaInstall(): void {
    const installWrap = document.getElementById("pwa-install-wrap");
    const hintEl = document.getElementById("pwa-install-hint");

    if (isStandaloneMode() && installWrap) {
        installWrap.classList.add("hidden");
    }

    window.addEventListener("beforeinstallprompt", (e: Event) => {
        e.preventDefault();
        deferredInstallPrompt = e as BeforeInstallPromptEvent;
        if (installWrap) {
            installWrap.classList.remove("hidden");
        }
        if (hintEl) {
            hintEl.classList.add("hidden");
            hintEl.textContent = "";
        }
    });

    window.addEventListener("appinstalled", () => {
        deferredInstallPrompt = null;
        if (installWrap) {
            installWrap.classList.add("hidden");
        }
    });
}

export async function installPwa(): Promise<void> {
    const installWrap = document.getElementById("pwa-install-wrap");
    const hintEl = document.getElementById("pwa-install-hint");

    if (deferredInstallPrompt) {
        await deferredInstallPrompt.prompt();
        let accepted = false;
        try {
            const choice = await deferredInstallPrompt.userChoice;
            accepted = Boolean(choice && choice.outcome === "accepted");
        } catch {
            // Ignore dismissed prompt
        }
        deferredInstallPrompt = null;
        if (accepted && installWrap) {
            installWrap.classList.add("hidden");
        }
        return;
    }

    if (hintEl) {
        const ua = window.navigator ? window.navigator.userAgent || "" : "";
        const isIos = /iPad|iPhone|iPod/i.test(ua);
        hintEl.textContent = isIos
            ? "Trên Safari iOS, nhấn nút Chia sẻ (↑) rồi chọn “Thêm vào MH chính” để cài App."
            : "Mở menu trình duyệt (⋮) hoặc nhấn biểu tượng Cài đặt trên thanh địa chỉ để cài App học Offline.";
        hintEl.classList.toggle("hidden");
    }
}

function registerServiceWorker(): void {
    if (!("serviceWorker" in navigator)) return;
    // Skip SW in Vite dev mode so HMR works cleanly; register in production build / preview
    if (import.meta.env?.DEV) return;
    if (
        window.location.protocol !== "https:" &&
        window.location.hostname !== "localhost" &&
        window.location.hostname !== "127.0.0.1"
    ) {
        return;
    }
    window.addEventListener("load", () => {
        navigator.serviceWorker
            .register(assetUrl("sw.js"), { updateViaCache: "none" })
            .then((reg) => {
                reg?.update?.().catch(() => {});
            })
            .catch((err) => {
                console.warn("Service Worker registration skipped:", err);
            });
    });
}

export function initThemeAndPwa(): void {
    applyTheme(resolveInitialTheme());
    setupPwaInstall();
    registerServiceWorker();
}
