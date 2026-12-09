import { speakSpecific } from "./audio";
import { assetUrl } from "./config";
import * as Engine from "./quiz-engine";
import { escapeHtml, state } from "./state";
import * as Storage from "./storage";
import type { GrammarLesson } from "./types";

const grammarCache = new Map<string, GrammarLesson[]>();
const loadingPromises = new Map<string, Promise<GrammarLesson[]>>();
const selectedIndexByLevel = new Map<string, number>();
const selectedChoiceByLesson = new Map<string, number>();
const searchQueryByLevel = new Map<string, string>();

let currentLevelId = "n3";
let delegatedListenersBound = false;

export function clearGrammarSessionSelections(): void {
    selectedChoiceByLesson.clear();
}

function getGrammarFilePath(levelId: string): string {
    return assetUrl(`data/${levelId}/grammar.json`);
}

export async function loadGrammar(levelId: string): Promise<GrammarLesson[]> {
    const lvl = (levelId || "n3").toLowerCase();
    if (grammarCache.has(lvl)) {
        return grammarCache.get(lvl)!;
    }
    if (loadingPromises.has(lvl)) {
        return loadingPromises.get(lvl)!;
    }

    const promise = (async () => {
        try {
            const res = await fetch(getGrammarFilePath(lvl));
            if (!res.ok) {
                throw new Error(`Không thể tải ngữ pháp ${lvl.toUpperCase()} (HTTP ${res.status})`);
            }
            const data = (await res.json()) as { lessons?: GrammarLesson[] };
            const lessons = Array.isArray(data?.lessons) ? data.lessons : [];
            grammarCache.set(lvl, lessons);
            return lessons;
        } finally {
            loadingPromises.delete(lvl);
        }
    })();

    loadingPromises.set(lvl, promise);
    return promise;
}

function getCachedLessons(levelId: string): GrammarLesson[] | null {
    const lvl = (levelId || "n3").toLowerCase();
    return grammarCache.get(lvl) || null;
}

export function getGrammarCount(levelId: string): number | null {
    const cached = getCachedLessons(levelId);
    return cached ? cached.length : null;
}

function getActiveIndex(levelId: string, total: number): number {
    const saved = selectedIndexByLevel.get(levelId);
    if (saved !== undefined && Number.isInteger(saved) && saved >= 0 && saved < total) {
        return saved;
    }
    return 0;
}

function filterLessonsWithIndex(
    lessons: GrammarLesson[],
    query: string
): Array<{ lesson: GrammarLesson; index: number }> {
    const trimmed = String(query || "").trim();
    if (!trimmed) {
        return lessons.map((lesson, index) => ({ lesson, index }));
    }
    const qLower = trimmed.toLowerCase();
    const qNormVi = Engine.normalizeVi(trimmed);

    return lessons
        .map((lesson, index) => ({ lesson, index }))
        .filter(({ lesson }) => {
            const pattern = String(lesson.pattern || "").toLowerCase();
            const romaji = String(lesson.romaji || "").toLowerCase();
            const code = String(lesson.code || "").toLowerCase();
            const topic = String(lesson.topic || "");
            const usage = String(lesson.usage || "");
            const topicNorm = Engine.normalizeVi(topic);
            const usageNorm = Engine.normalizeVi(usage);

            return (
                pattern.includes(qLower) ||
                romaji.includes(qLower) ||
                code.includes(qLower) ||
                topic.toLowerCase().includes(qLower) ||
                Boolean(qNormVi && (topicNorm.includes(qNormVi) || usageNorm.includes(qNormVi)))
            );
        });
}

function ensureSearchInput(): HTMLInputElement | null {
    const navEl = document.getElementById("grammar-lesson-nav");
    if (!navEl || !navEl.parentElement) return null;

    let searchWrap = document.getElementById("grammar-search-wrap");
    if (!searchWrap) {
        searchWrap = document.createElement("div");
        searchWrap.id = "grammar-search-wrap";
        searchWrap.className = "lib-grammar-search-wrap";
        searchWrap.innerHTML = `
            <input id="grammar-search-input" type="search" autocomplete="off"
                placeholder="Tìm mẫu ngữ pháp (tiếng Nhật, romaji, nghĩa)..."
                class="lib-grammar-search" />
        `;
        navEl.parentElement.insertBefore(searchWrap, navEl);

        const inputEl = searchWrap.querySelector<HTMLInputElement>("#grammar-search-input");
        inputEl?.addEventListener("input", () => {
            searchQueryByLevel.set(currentLevelId, inputEl.value || "");
            const lessons = getCachedLessons(currentLevelId);
            if (lessons) {
                const activeIdx = getActiveIndex(currentLevelId, lessons.length);
                renderLessonNav(lessons, activeIdx);
            }
        });
    }
    return searchWrap.querySelector<HTMLInputElement>("#grammar-search-input");
}

function ensureDelegatedListeners(
    onExplain: (question: string, chosen: string, correct: string) => void
): void {
    if (delegatedListenersBound) return;
    const navEl = document.getElementById("grammar-lesson-nav");
    const bodyEl = document.getElementById("grammar-lesson-body");

    navEl?.addEventListener("click", (e) => {
        const btn = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-grammar-lesson]");
        if (btn && btn.dataset.grammarLesson !== undefined) {
            openGrammarLesson(Number(btn.dataset.grammarLesson));
        }
    });

    bodyEl?.addEventListener("click", (e) => {
        const speakBtn = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-grammar-speak]");
        if (speakBtn && speakBtn.dataset.grammarSpeak) {
            speakSpecific(speakBtn.dataset.grammarSpeak);
            return;
        }
        const choiceBtn = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-grammar-choice]");
        if (choiceBtn && choiceBtn.dataset.grammarChoice !== undefined) {
            selectGrammarChoice(Number(choiceBtn.dataset.grammarChoice));
            return;
        }
        const explainBtn = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-grammar-explain]");
        if (explainBtn) {
            const lessons = getCachedLessons(currentLevelId);
            const activeIndex = getActiveIndex(currentLevelId, lessons ? lessons.length : 0);
            const lesson = lessons?.[activeIndex];
            if (!lesson || !lesson.question || !Array.isArray(lesson.options)) return;
            const lessonKey = lesson.id || `${currentLevelId}-${activeIndex}`;
            const pickedIdx = selectedChoiceByLesson.get(lessonKey);
            if (pickedIdx === undefined || lesson.correct === undefined) return;
            onExplain(
                lesson.question,
                lesson.options[pickedIdx] || "",
                lesson.options[lesson.correct] || ""
            );
        }
    });

    delegatedListenersBound = true;
}

export async function renderGrammarSection(
    levelId: string,
    onExplain: (question: string, chosen: string, correct: string) => void
): Promise<void> {
    ensureDelegatedListeners(onExplain);

    const lvl = (levelId || state.currentLevel || "n3").toLowerCase();
    currentLevelId = lvl;

    const navEl = document.getElementById("grammar-lesson-nav");
    const bodyEl = document.getElementById("grammar-lesson-body");
    if (!navEl || !bodyEl) return;

    let lessons = getCachedLessons(lvl);
    if (!lessons) {
        navEl.innerHTML = "";
        bodyEl.innerHTML = `<div class="lib-empty-note">⏳ Đang tải ngữ pháp ${escapeHtml(lvl.toUpperCase())}...</div>`;
        try {
            lessons = await loadGrammar(lvl);
        } catch (err) {
            const message = err instanceof Error ? err.message : "Không thể tải dữ liệu ngữ pháp.";
            bodyEl.innerHTML = `<div class="lib-empty-note">${escapeHtml(message)}</div>`;
            return;
        }
    }

    if (state.currentLevel !== lvl) {
        return;
    }

    const countEl = document.getElementById("catalog-count");
    if (countEl && state.n3SubjectTab === "grammar") {
        countEl.textContent = `${lessons.length} bài ngữ pháp`;
    }

    if (lessons.length === 0) {
        navEl.innerHTML = "";
        bodyEl.innerHTML = `<div class="lib-empty-note">Chưa có bài ngữ pháp nào cho cấp độ này.</div>`;
        return;
    }

    const searchInput = ensureSearchInput();
    const searchWrap = document.getElementById("grammar-search-wrap");
    if (searchWrap) {
        searchWrap.classList.toggle("hidden", lessons.length <= 4);
    }
    if (searchInput) {
        searchInput.value = searchQueryByLevel.get(lvl) || "";
    }

    const activeIndex = getActiveIndex(lvl, lessons.length);
    selectedIndexByLevel.set(lvl, activeIndex);

    navEl.classList.toggle("is-long-list", lessons.length > 4);
    renderLessonNav(lessons, activeIndex);
    renderActiveLesson(lessons[activeIndex], activeIndex);
}

function renderLessonNav(lessons: GrammarLesson[], activeIndex: number): void {
    const navEl = document.getElementById("grammar-lesson-nav");
    if (!navEl) return;

    const query = searchQueryByLevel.get(currentLevelId) || "";
    const filtered = filterLessonsWithIndex(lessons, query);

    if (filtered.length === 0) {
        navEl.innerHTML = `<div class="lib-empty-note text-xs">Không tìm thấy mẫu khớp với "${escapeHtml(query)}".</div>`;
        return;
    }

    navEl.innerHTML = filtered
        .map(({ lesson, index }) => {
            const isActive = index === activeIndex;
            const codeLine = lesson.code
                ? `<span class="lib-lesson-code">${escapeHtml(lesson.code)}</span>`
                : "";
            const subText = lesson.code
                ? String(lesson.topic || "").replace(new RegExp(`^${lesson.code}\\s*[·•:-]?\\s*`), "")
                : lesson.topic || "";

            return `
                <button type="button" data-grammar-lesson="${index}"
                    aria-pressed="${isActive ? "true" : "false"}">
                    ${codeLine}
                    <b lang="ja">${escapeHtml(lesson.pattern)}</b>
                    <small>${escapeHtml(subText)}</small>
                </button>
            `;
        })
        .join("");
}

function renderActiveLesson(lesson: GrammarLesson, activeIndex: number): void {
    const bodyEl = document.getElementById("grammar-lesson-body");
    if (!bodyEl || !lesson) return;

    const lessonKey = lesson.id || `${currentLevelId}-${activeIndex}`;
    const pickedIdx = selectedChoiceByLesson.has(lessonKey)
        ? selectedChoiceByLesson.get(lessonKey)!
        : null;

    const points = Array.isArray(lesson.points) ? lesson.points : [];
    const pointsHtml =
        points.length > 0
            ? `
        <div class="lib-grammar-points">
            <h4 class="lib-grammar-subhead">Các mẫu chính trong bài</h4>
            <ul class="lib-points-list">
                ${points
                    .map(
                        (pt) => `
                    <li>
                        <b lang="ja">${escapeHtml(pt.pattern)}</b>
                        <span>${escapeHtml(pt.rule)}</span>
                    </li>
                `
                    )
                    .join("")}
            </ul>
        </div>
    `
            : "";

    const allExamples: Array<{ jp: string; romaji: string; vi: string }> = [];
    if (lesson.example) {
        allExamples.push({
            jp: lesson.example,
            romaji: lesson.exampleRomaji || "",
            vi: lesson.translation || ""
        });
    }
    if (Array.isArray(lesson.examples)) {
        for (const ex of lesson.examples) {
            if (ex && ex.jp) {
                allExamples.push({
                    jp: ex.jp,
                    romaji: ex.romaji || "",
                    vi: ex.vi || ex.en || ""
                });
            }
        }
    }

    const examplesHtml = allExamples
        .map(
            (ex) => `
            <div class="lib-grammar-example-row">
                <div class="min-w-0">
                    <p class="lib-grammar-example" lang="ja">${escapeHtml(ex.jp)}</p>
                    ${ex.romaji ? `<p class="lib-grammar-romaji">${escapeHtml(ex.romaji)}</p>` : ""}
                    ${ex.vi ? `<p class="lib-grammar-translation">${escapeHtml(ex.vi)}</p>` : ""}
                </div>
                <button type="button" data-grammar-speak="${escapeHtml(ex.jp)}"
                    title="Nghe câu ví dụ"
                    aria-label="Nghe câu ví dụ"
                    class="lib-audio-chip shrink-0">
                    🔊 Nghe
                </button>
            </div>
        `
        )
        .join("");

    const options = Array.isArray(lesson.options) ? lesson.options : [];
    const hasQuiz = Boolean(lesson.question && options.length > 0);
    let quizSectionHtml = "";

    if (hasQuiz) {
        const choicesHtml = options
            .map((opt, idx) => {
                const isPicked = pickedIdx === idx;
                const isCorrectOpt = idx === lesson.correct;
                let stateCls = "";
                if (pickedIdx !== null) {
                    if (isPicked && isCorrectOpt) {
                        stateCls = " is-correct";
                    } else if (isPicked && !isCorrectOpt) {
                        stateCls = " is-wrong";
                    }
                }
                return `
                    <button type="button" lang="ja"
                        class="lib-choice-btn${stateCls}"
                        aria-pressed="${isPicked ? "true" : "false"}"
                        data-grammar-choice="${idx}">
                        ${escapeHtml(opt)}
                    </button>
                `;
            })
            .join("");

        let feedbackHtml = `<p class="lib-grammar-feedback" role="status"></p>`;
        if (pickedIdx !== null && lesson.correct !== undefined && options[lesson.correct] !== undefined) {
            const isRight = pickedIdx === lesson.correct;
            const prefix = isRight
                ? "✓ Đúng. "
                : `✕ Đáp án phù hợp là ${options[lesson.correct]}. `;
            const fbClass = isRight
                ? "lib-grammar-feedback is-correct"
                : "lib-grammar-feedback is-wrong";
            feedbackHtml = `<p class="${fbClass}" role="status">${escapeHtml(prefix + (lesson.explanation || ""))}</p>`;
        }

        const explainBtnHtml =
            pickedIdx !== null && pickedIdx !== lesson.correct
                ? `<button type="button" class="lib-btn-outline mt-2" data-grammar-explain>Vì sao mình sai?</button>`
                : "";

        quizSectionHtml = `
            <h4 class="lib-grammar-subhead">Thử một câu</h4>
            <p class="lib-grammar-question" lang="ja">${escapeHtml(lesson.question)}</p>
            <div class="lib-grammar-choices">${choicesHtml}</div>
            ${feedbackHtml}
            ${explainBtnHtml}
        `;
    }

    const romajiBadge = lesson.romaji
        ? `<span class="lib-grammar-pattern-romaji">${escapeHtml(lesson.romaji)}</span>`
        : "";

    bodyEl.innerHTML = `
        <small class="lib-grammar-label">${escapeHtml(lesson.topic)}</small>
        <h3 lang="ja" class="lib-grammar-pattern">${escapeHtml(lesson.pattern)} ${romajiBadge}</h3>
        <p class="lib-grammar-usage">${escapeHtml(lesson.usage)}</p>
        <p class="lib-grammar-construction">
            <b>Cấu trúc</b>
            <span>${escapeHtml(lesson.rule)}</span>
        </p>
        ${pointsHtml}
        <h4 class="lib-grammar-subhead">Ví dụ</h4>
        <div class="lib-grammar-examples-stack">${examplesHtml}</div>
        ${quizSectionHtml}
    `;
}

export function openGrammarLesson(index: number): void {
    const lessons = getCachedLessons(currentLevelId);
    if (!lessons || index < 0 || index >= lessons.length) return;
    selectedIndexByLevel.set(currentLevelId, index);
    renderLessonNav(lessons, index);
    renderActiveLesson(lessons[index], index);
}

export function selectGrammarChoice(choiceIndex: number): void {
    const lessons = getCachedLessons(currentLevelId);
    const activeIndex = getActiveIndex(currentLevelId, lessons ? lessons.length : 0);
    if (!lessons || !lessons[activeIndex]) return;
    const lesson = lessons[activeIndex];
    if (!Array.isArray(lesson.options) || choiceIndex < 0 || choiceIndex >= lesson.options.length) return;

    const lessonKey = lesson.id || `${currentLevelId}-${activeIndex}`;
    const isFirst = !selectedChoiceByLesson.has(lessonKey);
    selectedChoiceByLesson.set(lessonKey, choiceIndex);
    if (isFirst) {
        Storage.recordStudyActivity(1);
    }
    renderActiveLesson(lesson, activeIndex);
}
