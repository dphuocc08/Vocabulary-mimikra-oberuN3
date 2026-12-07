import "./styles/main.css";

import * as Audio from "./audio";
import * as BatchPreview from "./batch-preview";
import { initChatbotWidget } from "./chatbot-n3";
import * as Dictation from "./dictation";
import * as Flashcard from "./flashcard";
import * as GlobalSearch from "./global-search";
import * as HomeView from "./home-view";
import * as MistakeBank from "./mistake-bank";
import * as Quiz from "./quiz-controller";
import { loadLevel, state } from "./state";
import * as Storage from "./storage";
import * as Study from "./study";
import * as Summary from "./summary-view";
import * as Theme from "./theme";

function goHome(): void {
    HomeView.renderHome();
}

function on(selector: string, handler: (el: HTMLElement) => void): void {
    document.querySelectorAll<HTMLElement>(selector).forEach((el) => {
        el.addEventListener("click", () => handler(el));
    });
}

function wireShellButtons(): void {
    on('[data-app-action="home"]', () => Summary.backToMenu());
    on('[data-app-action="open-mistakes"]', () => MistakeBank.openMistakeBank());
    on("[data-jump-section]", (el) => {
        const id = el.dataset.jumpSection;
        if (id) HomeView.jumpToLibrarySection(id);
    });
    on("[data-footer-level]", (el) => {
        const lvl = el.dataset.footerLevel;
        if (lvl) void HomeView.selectLevelFromHeader(lvl);
    });
    on("#theme-toggle-btn", () => Theme.toggleTheme());
    on("#nav-btn-search", () => HomeView.focusGlobalSearch());
    on("#nav-btn-flashcard", () => Flashcard.openRandomFlashcard(20));
    on("#nav-btn-random", () => Quiz.startGlobalRandomQuiz(20));
    on("#pwa-install-btn", () => void Theme.installPwa());
}

function wireModules(): void {
    HomeView.setupHomeViewListeners({
        validateSavedSession: (saved) => Quiz.validateSavedSessionForLoadedData(saved),
        onResumeSavedSession: () => void Quiz.resumeSavedSession(),
        onStartGlobalRandomQuiz: (count) => Quiz.startGlobalRandomQuiz(count),
        onStartBatchQuiz: (unitId, part) => Quiz.startBatchQuiz(unitId, part),
        onOpenBatchPreview: (unitId, part) => BatchPreview.openBatchPreview(unitId, part),
        onOpenBatchFlashcard: (unitId, part) => Flashcard.openBatchFlashcard(unitId, part),
        onOpenUnitFlashcard: (unitId) => Flashcard.openUnitFlashcard(unitId),
        onStartUnitAllQuiz: (unitId) => Quiz.startUnitAllQuiz(unitId),
        onOpenMistakeBank: () => MistakeBank.openMistakeBank(),
        onOpenMistakeFlashcard: () => Flashcard.openMistakeFlashcard(),
        onStartMistakeBankQuiz: () => Quiz.startMistakeBankQuiz()
    });

    BatchPreview.setupBatchPreviewListeners({
        onStartBatchQuiz: (unitId, part) => Quiz.startBatchQuiz(unitId, part),
        onOpenFlashcardFromPreview: () => Flashcard.openFromPreview(),
        onBackHome: goHome
    });

    Flashcard.setupFlashcardListeners({
        onBackHome: goHome,
        onStartBatchQuiz: (unitId, part) => Quiz.startBatchQuiz(unitId, part),
        onStartUnitAllQuiz: (unitId) => Quiz.startUnitAllQuiz(unitId)
    });

    Quiz.setupQuizListeners({
        onBackHome: () => Summary.backToMenu(),
        onShowSummary: () => Summary.showSummary(),
        onRenderLevelHeader: () => HomeView.renderLevelHeader()
    });

    Summary.setupSummaryListeners({
        onBackHome: goHome,
        onStartBatchQuiz: (unitId, part) => Quiz.startBatchQuiz(unitId, part),
        onOpenBatchPreview: (unitId, part) => BatchPreview.openBatchPreview(unitId, part),
        onLaunchQuiz: (items, meta) => Quiz.launchQuiz(items, meta),
        onStartMistakeBankQuiz: () => Quiz.startMistakeBankQuiz(),
        onFlushDraft: () => Quiz.flushDraftInputToSession()
    });

    MistakeBank.setupMistakeBankListeners({
        onBackHome: goHome,
        onStartMistakeQuiz: () => Quiz.startMistakeBankQuiz(),
        onOpenMistakeFlashcard: () => Flashcard.openMistakeFlashcard()
    });

    Dictation.setupDictationListeners();

    Study.setupStudyListeners({
        onLaunchQuiz: (items, meta) => Quiz.launchQuiz(items, meta),
        onRefreshHomeStats: () => {
            HomeView.renderGlobalStats();
            HomeView.renderMistakeBanner();
        }
    });

    GlobalSearch.setupGlobalSearchListener();

    Audio.setupKeyboardShortcuts({
        selectOption: (idx) => Quiz.selectOption(idx),
        playListenAudio: (isSlow) => Quiz.playListenAudio(isSlow),
        submitStep2: () => Quiz.submitStep2(),
        nextQuestion: () => Quiz.nextQuestion()
    });
}

function renderLoadError(): void {
    const container = document.getElementById("units-container");
    if (!container) return;
    container.innerHTML = `
        <div class="bg-amber-50 border border-amber-200 rounded-2xl p-6 text-center space-y-2">
            <div class="font-bold text-amber-900">Không thể tải tệp dữ liệu JSON</div>
            <p class="text-sm text-amber-800">Hãy kiểm tra kết nối mạng hoặc chạy bằng <code>npm run dev</code> / <code>npm run preview</code>.</p>
        </div>
    `;
}

async function init(): Promise<void> {
    Theme.initThemeAndPwa();
    wireShellButtons();
    wireModules();

    state.studyMode = Storage.getStudyMode();
    const savedLevel = Storage.getSelectedLevel();
    HomeView.renderLoadingState(savedLevel);
    try {
        await loadLevel(savedLevel);
        HomeView.renderHome();
    } catch (err) {
        console.error(err);
        renderLoadError();
    }

    initChatbotWidget();
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => void init());
} else {
    void init();
}
