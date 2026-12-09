import { state } from "./state";

export const NORMAL_RATE = 0.95;
export const SLOW_RATE = 0.6;

export interface SpeakOptions {
    rate?: number;
    isAuto?: boolean;
    onStart?: (rate: number) => void;
    onEnd?: (rate: number) => void;
    onBlocked?: (code: string) => void;
    onError?: (code: string) => void;
    onUnsupported?: () => void;
}

export interface QuizAudioHandlers {
    selectOption: (idx: number) => void;
    playListenAudio: (isSlow: boolean) => void;
    submitStep2: () => void;
    nextQuestion: () => void;
}

let activePlayId = 0;
let autoplayWatchdog: ReturnType<typeof setTimeout> | null = null;

function clearWatchdog(): void {
    if (autoplayWatchdog) {
        clearTimeout(autoplayWatchdog);
        autoplayWatchdog = null;
    }
}

export function speakSpecific(
    reading: string | undefined | null,
    options?: SpeakOptions
): { supported: boolean; started: boolean } {
    const opts = options && typeof options === "object" ? options : {};
    const rate = typeof opts.rate === "number" && opts.rate > 0 ? opts.rate : NORMAL_RATE;
    clearWatchdog();

    if (!reading) {
        return { supported: true, started: false };
    }

    if (
        typeof window === "undefined" ||
        !("speechSynthesis" in window) ||
        typeof window.SpeechSynthesisUtterance === "undefined"
    ) {
        opts.onUnsupported?.();
        return { supported: false, started: false };
    }

    const playId = ++activePlayId;
    let didStart = false;
    let didSettle = false;

    try {
        window.speechSynthesis.cancel();
        const utterance = new window.SpeechSynthesisUtterance(reading);
        utterance.lang = "ja-JP";
        utterance.rate = rate;

        utterance.onstart = () => {
            if (playId !== activePlayId) return;
            didStart = true;
            clearWatchdog();
            opts.onStart?.(rate);
        };

        utterance.onend = () => {
            if (playId !== activePlayId) return;
            didSettle = true;
            clearWatchdog();
            opts.onEnd?.(rate);
        };

        utterance.onerror = (event) => {
            if (playId !== activePlayId) return;
            didSettle = true;
            clearWatchdog();
            const errCode = event && event.error ? String(event.error) : "unknown";
            if (errCode === "canceled" || errCode === "interrupted") return;
            if (errCode === "not-allowed" && opts.onBlocked) {
                opts.onBlocked(errCode);
            } else {
                opts.onError?.(errCode);
            }
        };

        window.speechSynthesis.speak(utterance);

        if (opts.isAuto && opts.onBlocked) {
            autoplayWatchdog = setTimeout(() => {
                if (playId !== activePlayId || didStart || didSettle) return;
                const isSpeaking = Boolean(window.speechSynthesis && window.speechSynthesis.speaking);
                if (!isSpeaking) {
                    opts.onBlocked?.("autoplay-timeout");
                }
            }, 850);
        }

        return { supported: true, started: true };
    } catch {
        clearWatchdog();
        if (opts.isAuto && opts.onBlocked) {
            opts.onBlocked("exception");
        } else {
            opts.onError?.("exception");
        }
        return { supported: true, started: false };
    }
}

export function speakWord(options?: SpeakOptions): { supported: boolean; started: boolean } {
    return speakSpecific(state.currentAudioReading, options);
}

export function speakWordSlow(options?: SpeakOptions): { supported: boolean; started: boolean } {
    const opts = options && typeof options === "object" ? options : {};
    return speakSpecific(state.currentAudioReading, { ...opts, rate: SLOW_RATE });
}

export function stop(): void {
    activePlayId++;
    clearWatchdog();
    if (typeof window !== "undefined") {
        window.speechSynthesis?.cancel();
    }
}

export function setupKeyboardShortcuts(handlers: QuizAudioHandlers): void {
    document.addEventListener("keydown", (e) => {
        const quizScreen = document.getElementById("quiz-screen");
        if (!quizScreen || quizScreen.classList.contains("hidden")) return;

        const activeTag = document.activeElement ? document.activeElement.tagName : "";
        const isTypingInField = activeTag === "INPUT" || activeTag === "TEXTAREA";

        if (state.quizStep === 1 && !isTypingInField && ["1", "2", "3", "4"].includes(e.key)) {
            e.preventDefault();
            const idx = parseInt(e.key, 10) - 1;
            handlers.selectOption(idx);
            return;
        }

        if ((state.quizStep === 1 || state.quizStep === 3) && !isTypingInField && (e.key === "r" || e.key === "R")) {
            e.preventDefault();
            const q = state.quizQuestions[state.currentIndex];
            if (q && q.mode === "listen_meaning") {
                handlers.playListenAudio(false);
            } else {
                speakWord();
            }
            return;
        }

        if ((state.quizStep === 1 || state.quizStep === 3) && !isTypingInField && (e.key === "s" || e.key === "S")) {
            const q = state.quizQuestions[state.currentIndex];
            if (q && q.mode === "listen_meaning") {
                e.preventDefault();
                handlers.playListenAudio(true);
            }
            return;
        }

        if (state.quizStep === 2 && e.key === "Enter") {
            e.preventDefault();
            handlers.submitStep2();
            return;
        }

        if (state.quizStep === 3 && e.key === "Enter") {
            if (activeTag === "BUTTON" && document.activeElement?.id !== "next-btn") {
                return;
            }
            e.preventDefault();
            handlers.nextQuestion();
        }
    });
}
