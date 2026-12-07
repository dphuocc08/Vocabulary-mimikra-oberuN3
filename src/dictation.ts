import * as Audio from "./audio";
import { getPrimaryReading, shuffle } from "./quiz-engine";
import { escapeHtml, getCurrentLevelUnits, state } from "./state";
import * as Storage from "./storage";
import type { VocabItem } from "./types";

interface DictationQuestion {
    item: VocabItem;
    reading: string;
    entered?: string;
}

interface DictationSession {
    questions: DictationQuestion[];
    source: string;
    index: number;
    missed: Array<DictationQuestion & { entered: string }>;
}

let session: DictationSession | null = null;
let composing = false;
let initialized = false;

function byId<T extends HTMLElement = HTMLElement>(id: string): T | null {
    return document.getElementById(id) as T | null;
}

function normalizeKana(value: string): string {
    return value
        .normalize("NFKC")
        .trim()
        .replace(/[ァ-ヶヽヾ]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0x60));
}

export function closeDictationIfOpen(): void {
    const dialog = byId<HTMLDialogElement>("dictation-dialog");
    if (dialog?.open) {
        dialog.close();
    }
}

export function startDictation(items: VocabItem[], source: string): void {
    const dialog = byId<HTMLDialogElement>("dictation-dialog");
    const play = byId<HTMLButtonElement>("dictation-play");
    if (!dialog || dialog.open) return;

    const questions = items
        .map((item) => ({ item, reading: getPrimaryReading(item.reading) }))
        .filter((q) => Boolean(q.reading));
    if (!questions.length) return;

    begin(shuffle(questions).slice(0, 10), source);
    dialog.showModal();
    play?.focus();
}

function begin(questions: DictationQuestion[], source: string): void {
    session = { questions, source, index: 0, missed: [] };
    const sourceEl = byId("dictation-source");
    const qSec = byId("dictation-question");
    const rSec = byId("dictation-results");
    if (sourceEl) sourceEl.textContent = source;
    if (qSec) qSec.hidden = false;
    if (rSec) rSec.hidden = true;
    renderQuestion();
}

function renderQuestion(): void {
    if (!session) return;
    Audio.stop();
    composing = false;

    const total = session.questions.length;
    const prog = byId("dictation-progress");
    const audioStatus = byId("dictation-audio-status");
    const feedback = byId("dictation-feedback");
    const answer = byId<HTMLInputElement>("dictation-answer");
    const check = byId<HTMLButtonElement>("dictation-check");
    const next = byId<HTMLButtonElement>("dictation-next");

    if (prog) prog.textContent = `Câu ${session.index + 1}/${total}`;
    if (audioStatus) {
        audioStatus.hidden = true;
        audioStatus.textContent = "";
    }
    feedback?.replaceChildren();
    if (answer) {
        answer.value = "";
        answer.readOnly = false;
    }
    if (check) check.hidden = false;
    if (next) {
        next.hidden = true;
        next.textContent = session.index + 1 === total ? "Xem kết quả" : "Câu tiếp theo";
    }
}

function playReading(rate: number): void {
    const dialog = byId<HTMLDialogElement>("dictation-dialog");
    const qSec = byId("dictation-question");
    const audioStatus = byId("dictation-audio-status");
    if (!dialog?.open || !session || qSec?.hidden) return;

    const question = session.questions[session.index];
    if (!question) return;

    if (audioStatus) {
        audioStatus.hidden = true;
        audioStatus.textContent = "";
    }

    const reportAudioIssue = () => {
        if (!dialog.open || session?.questions[session.index] !== question || !audioStatus) return;
        audioStatus.hidden = false;
        audioStatus.textContent =
            "Không phát được âm thanh. Hãy kiểm tra giọng đọc tiếng Nhật trên thiết bị rồi thử lại.";
    };

    Audio.speakSpecific(question.reading, {
        rate,
        onUnsupported: reportAudioIssue,
        onBlocked: reportAudioIssue,
        onError: reportAudioIssue
    });
}

function showResults(): void {
    if (!session) return;
    Audio.stop();

    const qSec = byId("dictation-question");
    const rSec = byId("dictation-results");
    const score = byId("dictation-score");
    const misses = byId("dictation-misses");
    const retry = byId<HTMLButtonElement>("dictation-retry");

    if (qSec) qSec.hidden = true;
    if (rSec) rSec.hidden = false;

    const total = session.questions.length;
    if (score) {
        score.textContent = `Bạn viết đúng ${total - session.missed.length}/${total} từ.`;
        score.focus();
    }
    if (misses) {
        misses.innerHTML = session.missed
            .map(
                ({ item, reading, entered }) =>
                    `<li><div><strong lang="ja">${escapeHtml(item.word)}</strong> · ${escapeHtml(item.meaning)}
                    <br>Bạn gõ <span lang="ja">${escapeHtml(entered)}</span> · Đáp án <strong lang="ja">${escapeHtml(reading)}</strong></div></li>`
            )
            .join("");
    }
    if (retry) {
        retry.hidden = session.missed.length === 0;
    }
}

export function setupDictationListeners(): void {
    if (initialized) return;
    initialized = true;

    const dialog = byId<HTMLDialogElement>("dictation-dialog");
    const answer = byId<HTMLInputElement>("dictation-answer");
    const check = byId<HTMLButtonElement>("dictation-check");
    const next = byId<HTMLButtonElement>("dictation-next");
    const play = byId<HTMLButtonElement>("dictation-play");
    const slow = byId<HTMLButtonElement>("dictation-slow");
    const feedback = byId("dictation-feedback");
    const retry = byId<HTMLButtonElement>("dictation-retry");
    const form = byId<HTMLFormElement>("dictation-answer-form");
    const unitsContainer = byId("units-container");

    if (!dialog || !answer || !check || !next || !play || !form) return;

    play.onclick = () => playReading(Audio.NORMAL_RATE);
    if (slow) slow.onclick = () => playReading(Audio.SLOW_RATE);

    answer.addEventListener("compositionstart", () => {
        composing = true;
    });
    answer.addEventListener("compositionend", () => {
        composing = false;
    });

    form.onsubmit = (event) => {
        event.preventDefault();
        if (!session || composing || answer.readOnly) return;
        const entered = answer.value.trim();
        if (!entered) {
            if (feedback) feedback.textContent = "Hãy nhập cách đọc trước khi kiểm tra.";
            answer.focus();
            return;
        }
        const question = session.questions[session.index];
        const correct = normalizeKana(entered) === normalizeKana(question.reading);
        Storage.recordStudyActivity(1);
        if (!correct) session.missed.push({ ...question, entered });
        if (feedback) {
            feedback.innerHTML = `<strong>${correct ? "✓ Chính xác!" : "Chưa đúng."}</strong>
                <span lang="ja">${escapeHtml(question.reading)}</span>
                · ${escapeHtml(question.item.meaning)}`;
        }
        answer.readOnly = true;
        next.hidden = false;
        next.focus();
        check.hidden = true;
    };

    next.onclick = () => {
        if (!session || !answer.readOnly) return;
        if (session.index + 1 === session.questions.length) {
            showResults();
        } else {
            session.index++;
            renderQuestion();
            play.focus();
        }
    };

    if (retry) {
        retry.onclick = () => {
            if (!session) return;
            const { missed, source } = session;
            begin(missed, source);
            play.focus();
        };
    }

    dialog.addEventListener("close", () => {
        if (dialog.open) return;
        Audio.stop();
        session = null;
    });

    unitsContainer?.addEventListener("click", (event) => {
        const button = (event.target as HTMLElement).closest<HTMLButtonElement>("[data-dictation-unit]");
        if (!button || state.isLoadingLevel) return;
        const unit = getCurrentLevelUnits().find((item) => item.id === button.dataset.dictationUnit);
        if (unit) {
            startDictation(unit.items, `${unit.code} · ${state.currentLevel.toUpperCase()}`);
        }
    });
}
