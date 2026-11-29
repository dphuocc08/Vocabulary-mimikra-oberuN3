(function (global) {
    const Storage = global.MimiStorage;
    let deferredInstallPrompt = null;

    function resolveInitialTheme() {
        const saved = Storage && typeof Storage.getTheme === "function" ? Storage.getTheme() : null;
        if (saved === "dark" || saved === "light") return saved;
        if (global.matchMedia && global.matchMedia("(prefers-color-scheme: dark)").matches) {
            return "dark";
        }
        return "light";
    }

    function applyTheme(theme) {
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
            btnEl.setAttribute("aria-label", isDark ? "Đang ở chế độ tối, nhấn để chuyển sang chế độ sáng" : "Đang ở chế độ sáng, nhấn để chuyển sang chế độ tối");
        }
    }

    function toggleTheme() {
        const isCurrentlyDark = document.documentElement.classList.contains("dark");
        const nextTheme = isCurrentlyDark ? "light" : "dark";
        if (Storage && typeof Storage.setTheme === "function") {
            Storage.setTheme(nextTheme);
        }
        applyTheme(nextTheme);
    }

    function isStandaloneMode() {
        return (
            (global.matchMedia && global.matchMedia("(display-mode: standalone)").matches) ||
            global.navigator.standalone === true
        );
    }

    function setupPwaInstall() {
        const installWrap = document.getElementById("pwa-install-wrap");
        const hintEl = document.getElementById("pwa-install-hint");

        if (isStandaloneMode() && installWrap) {
            installWrap.classList.add("hidden");
        }

        global.addEventListener("beforeinstallprompt", (e) => {
            e.preventDefault();
            deferredInstallPrompt = e;
            if (installWrap) {
                installWrap.classList.remove("hidden");
            }
            if (hintEl) {
                hintEl.classList.add("hidden");
                hintEl.textContent = "";
            }
        });

        global.addEventListener("appinstalled", () => {
            deferredInstallPrompt = null;
            if (installWrap) {
                installWrap.classList.add("hidden");
            }
        });
    }

    async function installPwa() {
        const installWrap = document.getElementById("pwa-install-wrap");
        const hintEl = document.getElementById("pwa-install-hint");

        if (deferredInstallPrompt) {
            deferredInstallPrompt.prompt();
            let accepted = false;
            try {
                const choice = await deferredInstallPrompt.userChoice;
                accepted = Boolean(choice && choice.outcome === "accepted");
            } catch (err) {
                // Ignore dismissed prompt errors
            }
            deferredInstallPrompt = null;
            if (accepted && installWrap) {
                installWrap.classList.add("hidden");
            }
            return;
        }

        if (hintEl) {
            const ua = global.navigator ? global.navigator.userAgent || "" : "";
            const isIos = /iPad|iPhone|iPod/i.test(ua);
            hintEl.textContent = isIos
                ? "Trên Safari iOS, nhấn nút Chia sẻ (↑) rồi chọn “Thêm vào MH chính” để cài App."
                : "Mở menu trình duyệt (⋮) hoặc nhấn biểu tượng Cài đặt trên thanh địa chỉ để cài App học Offline.";
            hintEl.classList.toggle("hidden");
        }
    }

    function registerServiceWorker() {
        if (!("serviceWorker" in navigator)) return;
        // Service Worker requires http(s) or localhost (skip on file://)
        if (global.location.protocol !== "https:" && global.location.hostname !== "localhost" && global.location.hostname !== "127.0.0.1") {
            return;
        }
        global.addEventListener("load", () => {
            navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" }).then((reg) => {
                if (reg && typeof reg.update === "function") {
                    reg.update().catch(() => {});
                }
            }).catch((err) => {
                console.warn("Service Worker registration skipped:", err);
            });
        });
    }

    function init() {
        applyTheme(resolveInitialTheme());
        setupPwaInstall();
        registerServiceWorker();
    }

    global.MimiTheme = {
        init,
        applyTheme,
        toggleTheme,
        installPwa
    };
})(window);
