import type { QuizOption, QuizQuestion, StudyMode, VocabItem } from "./types";

export function hasKanji(str: string | undefined | null): boolean {
    return /[\u4e00-\u9faf\u3400-\u4dbf々]/.test(str || "");
}

export function shuffle<T>(array: readonly T[] | undefined | null): T[] {
    const arr = Array.isArray(array) ? [...array] : [];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

export function normalizeVi(str: string | undefined | null): string {
    return (str || "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d")
        .replace(/[^a-z0-9\s]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

export function checkVietnameseMeaning(
    userInput: string,
    targetMeaning: string,
    synonyms: string[] = []
): boolean {
    const normUser = normalizeVi(userInput);
    if (!normUser || normUser.length < 2) return false;

    const candidatePhrases = new Set<string>();

    const collectChunks = (rawText: string | undefined) => {
        if (!rawText) return;
        const stripped = rawText.replace(/\([^)]*\)/g, "");
        const withParensSpace = rawText.replace(/[()]/g, " ");
        for (const source of [stripped, withParensSpace]) {
            const chunks = source
                .split(/[;,/]/)
                .map((s) => normalizeVi(s))
                .filter(Boolean);
            for (const c of chunks) {
                candidatePhrases.add(c);
            }
        }
    };

    collectChunks(targetMeaning);
    if (Array.isArray(synonyms)) {
        for (const syn of synonyms) {
            collectChunks(syn);
        }
    }

    for (const chunk of candidatePhrases) {
        if (normUser === chunk) return true;
        if (chunk.includes(normUser) && normUser.length >= 3) return true;
        if (normUser.includes(chunk) && chunk.length >= 3) return true;
    }

    return false;
}

export function getPrimaryReading(reading: string | undefined | null): string {
    return (reading || "").split("/")[0].trim();
}

export function getAllReadings(reading: string | undefined | null): string[] {
    return (reading || "")
        .split("/")
        .map((r) => r.trim())
        .filter(Boolean);
}

export function generateReadingDistractors(target: VocabItem, pool: VocabItem[]): string[] {
    const targetReadings = new Set(getAllReadings(target.reading));
    const primaryTarget = getPrimaryReading(target.reading);
    const targetEnding = primaryTarget.slice(-1);

    const distractors: string[] = [];
    const used = new Set(targetReadings);
    const candidates = (pool || []).filter((item) => item && item.id !== target.id);

    const samePosAndEnding = shuffle(
        candidates.filter((item) => {
            const r = getPrimaryReading(item.reading);
            return r && !used.has(r) && item.pos === target.pos && r.slice(-1) === targetEnding;
        })
    );

    const sameEnding = shuffle(
        candidates.filter((item) => {
            const r = getPrimaryReading(item.reading);
            return r && !used.has(r) && r.slice(-1) === targetEnding;
        })
    );

    const sameUnitOrPos = shuffle(
        candidates.filter((item) => {
            const r = getPrimaryReading(item.reading);
            return r && !used.has(r) && (item.unitId === target.unitId || item.pos === target.pos);
        })
    );

    const fallback = shuffle(candidates);

    for (const tier of [samePosAndEnding, sameEnding, sameUnitOrPos, fallback]) {
        for (const item of tier) {
            if (distractors.length >= 3) break;
            const candidateReadings = getAllReadings(item.reading);
            const primary = getPrimaryReading(item.reading);
            const collidesWithTarget = candidateReadings.some((cr) => targetReadings.has(cr));
            if (primary && !used.has(primary) && !collidesWithTarget) {
                used.add(primary);
                distractors.push(primary);
            }
        }
        if (distractors.length >= 3) break;
    }

    return distractors;
}

export function generateContextDistractors(target: VocabItem, pool: VocabItem[]): string[] {
    const distractors: string[] = [];
    const usedWords = new Set([target.word]);
    const candidates = (pool || []).filter(
        (item) => item && item.id !== target.id && item.word !== target.word
    );

    const sameUnitAndPos = shuffle(
        candidates.filter((item) => item.unitId === target.unitId && item.pos === target.pos)
    );
    const sameUnit = shuffle(candidates.filter((item) => item.unitId === target.unitId));
    const samePos = shuffle(candidates.filter((item) => item.pos === target.pos));
    const fallback = shuffle(candidates);

    for (const tier of [sameUnitAndPos, sameUnit, samePos, fallback]) {
        for (const item of tier) {
            if (distractors.length >= 3) break;
            if (item.word && !usedWords.has(item.word)) {
                usedWords.add(item.word);
                distractors.push(item.word);
            }
        }
        if (distractors.length >= 3) break;
    }

    return distractors;
}

export function generateMeaningDistractors(target: VocabItem, pool: VocabItem[]): string[] {
    const distractors: string[] = [];
    const targetNorm = normalizeVi(target.meaning);
    const usedMeanings = new Set([String(target.meaning || "").trim()]);
    const usedNorms = new Set(targetNorm ? [targetNorm] : []);
    const candidates = (pool || []).filter((item) => item && item.id !== target.id && item.meaning);

    const sameUnitAndPos = shuffle(
        candidates.filter((item) => item.unitId === target.unitId && item.pos === target.pos)
    );
    const sameUnit = shuffle(candidates.filter((item) => item.unitId === target.unitId));
    const samePos = shuffle(candidates.filter((item) => item.pos === target.pos));
    const fallback = shuffle(candidates);

    for (const tier of [sameUnitAndPos, sameUnit, samePos, fallback]) {
        for (const item of tier) {
            if (distractors.length >= 3) break;
            const meaning = String(item.meaning || "").trim();
            const norm = normalizeVi(meaning);
            if (meaning && !usedMeanings.has(meaning) && (!norm || !usedNorms.has(norm))) {
                usedMeanings.add(meaning);
                if (norm) usedNorms.add(norm);
                distractors.push(meaning);
            }
        }
        if (distractors.length >= 3) break;
    }

    return distractors;
}

export function buildQuestions(
    items: VocabItem[],
    allPool: VocabItem[],
    mode: StudyMode | string
): QuizQuestion[] {
    const studyMode: StudyMode =
        mode === "context_fill" || mode === "listen_meaning" ? mode : "two_step";
    const orderedItems = shuffle(items);

    return orderedItems.map((target) => {
        if (studyMode === "context_fill") {
            const distractors = generateContextDistractors(target, allPool);
            const options: QuizOption[] = shuffle([
                { text: target.word, isCorrect: true },
                ...distractors.map((w) => ({ text: w, isCorrect: false }))
            ]);
            return { target, mode: studyMode, needsStep1: false, options };
        }

        if (studyMode === "listen_meaning") {
            const distractors = generateMeaningDistractors(target, allPool);
            const options: QuizOption[] = shuffle([
                { text: target.meaning, isCorrect: true },
                ...distractors.map((m) => ({ text: m, isCorrect: false }))
            ]);
            return { target, mode: studyMode, needsStep1: false, options };
        }

        const needsStep1 = hasKanji(target.word);
        let options: QuizOption[] = [];
        if (needsStep1) {
            const correctReading = getPrimaryReading(target.reading);
            const distractors = generateReadingDistractors(target, allPool);
            options = shuffle([
                { text: correctReading, isCorrect: true },
                ...distractors.map((r) => ({ text: r, isCorrect: false }))
            ]);
        }

        return { target, mode: studyMode, needsStep1, options };
    });
}

export function fillBlank(sentence: string | undefined | null, replacementHtml: string): string {
    return (sentence || "").replace(/（[\s　]*）/g, replacementHtml);
}
