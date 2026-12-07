(function (global) {
    const Storage = global.MimiStorage;
    const Engine = global.MimiQuizEngine;
    const AppState = global.MimiAppState;
    const Audio = global.MimiAudio;
    const { state, escapeHtml, showScreen } = AppState;

    const deck = {
        allItems: [],
        items: [],
        index: 0,
        flipped: false,
        grades: new Map(), // itemId -> 'known' | 'again'
        countedActivity: new Set(),
        showFrontReading: false,
        autoSpeak: false,
        completed: false,
        meta: {
            title: "",
            subtitle: "",
            levelCode: "N3",
            unitId: null,
            part: null,
            isMistakeDeck: false
        }
    };

    function byId(id) {
        return document.getElementById(id);
    }

    function getCurrentItem() {
        return deck.items[deck.index] || null;
    }

    function getPrimaryWordAudio(item) {
        if (!item) return "";
        return (Engine && typeof Engine.getPrimaryReading === "function"
            ? Engine.getPrimaryReading(item.reading)
            : item.reading) || item.word || "";
    }

    function getExampleAudioText(item) {
        if (!item || !item.sentence) return "";
        return Engine.fillBlank(item.sentence, item.word || "");
    }

    function speakCurrentWord(isSlow) {
        const item = getCurrentItem();
        if (!item || !Audio) return;
        const reading = getPrimaryWordAudio(item);
        Audio.speakSpecific(reading, {
            rate: isSlow ? Audio.SLOW_RATE : Audio.NORMAL_RATE
        });
    }

    function speakCurrentSentence() {
        const item = getCurrentItem();
        if (!item || !Audio) return;
        const sentenceText = getExampleAudioText(item);
        if (sentenceText) {
            Audio.speakSpecific(sentenceText, { rate: Audio.NORMAL_RATE });
        }
    }

    function openDeck(items, meta) {
        if (!Array.isArray(items) || items.length === 0) return;

        const safeMeta = meta && typeof meta === "object" ? meta : {};
        deck.allItems = items.slice();
        deck.items = items.slice();
        deck.index = 0;
        deck.flipped = false;
        deck.grades.clear();
        deck.countedActivity.clear();
        deck.completed = false;
        deck.meta = {
            title: safeMeta.title || "Flashcard từ vựng",
            subtitle: safeMeta.subtitle || `${items.length} thẻ từ vựng`,
            levelCode: safeMeta.levelCode || state.currentLevel.toUpperCase(),
            unitId: safeMeta.unitId || null,
            part: safeMeta.part || null,
            isMistakeDeck: Boolean(safeMeta.isMistakeDeck)
        };

        const vp = byId("fc-card-viewport");
        if (vp) vp.querySelectorAll(".fc-card-ghost").forEach((el) => el.remove());

        showScreen("flashcard-screen");
        transitionToCard("is-enter-rise", null);

        if (deck.autoSpeak) {
            speakCurrentWord(false);
        }
        if (typeof global.scrollTo === "function") {
            global.scrollTo({ top: 0, behavior: "auto" });
        }
    }

    function openBatchFlashcard(unitId, partName) {
        const found = AppState.findUnitAndBatch(unitId, partName);
        if (!found) return;
        const { levelMeta, unit, batch } = found;
        openDeck(batch.items, {
            title: `${unit.code} · ${batch.part}`,
            subtitle: batch.partTitle || unit.title || `${batch.items.length} từ`,
            levelCode: levelMeta.code,
            unitId: unit.id,
            part: batch.part
        });
    }

    function openUnitFlashcard(unitId) {
        const unit = state.units.find((u) => u.id === unitId);
        if (!unit || !Array.isArray(unit.items) || unit.items.length === 0) return;
        const levelMeta = AppState.getLevelMetaById(unit.level || state.currentLevel);
        openDeck(unit.items, {
            title: `${unit.code} · Toàn bộ bài`,
            subtitle: unit.title || `${unit.items.length} từ vựng`,
            levelCode: levelMeta ? levelMeta.code : state.currentLevel.toUpperCase(),
            unitId: unit.id,
            part: null
        });
    }

    function openFromPreview() {
        if (!state.previewBatch) return;
        openBatchFlashcard(state.previewBatch.unitId, state.previewBatch.part);
    }

    function openMistakeFlashcard() {
        const levelVocab = AppState.getCurrentLevelVocab();
        const wrongSet = new Set(Storage.getWrongIds());
        const items = levelVocab.filter((v) => wrongSet.has(v.id));
        if (items.length === 0) return;
        const meta = AppState.getCurrentLevelMeta();
        openDeck(items, {
            title: `Sổ tay từ sai ${meta.code}`,
            subtitle: `${items.length} từ cần lật ôn dứt điểm`,
            levelCode: meta.code,
            isMistakeDeck: true
        });
    }

    function openRandomFlashcard(count) {
        const pool = AppState.getCurrentLevelVocab();
        if (pool.length === 0) return;
        const limit = Math.min(pool.length, Math.max(5, Number(count) || 20));
        const picked = Engine.shuffle(pool).slice(0, limit);
        const meta = AppState.getCurrentLevelMeta();
        openDeck(picked, {
            title: `Flashcard ngẫu nhiên ${meta.code}`,
            subtitle: `${picked.length} thẻ trộn ngẫu nhiên toàn cấp`,
            levelCode: meta.code
        });
    }

    function countGrades() {
        let known = 0;
        let again = 0;
        for (const item of deck.items) {
            const g = deck.grades.get(item.id);
            if (g === "known") known += 1;
            else if (g === "again") again += 1;
        }
        return { known, again, remaining: Math.max(0, deck.items.length - known - again) };
    }

    function renderDeck() {
        const levelEl = byId("fc-level-badge");
        const titleEl = byId("fc-deck-title");
        const subtitleEl = byId("fc-deck-subtitle");
        const counterEl = byId("fc-counter");
        const progressEl = byId("fc-progress-fill");
        const tallyKnownEl = byId("fc-tally-known");
        const tallyAgainEl = byId("fc-tally-again");
        const tallyRemEl = byId("fc-tally-remaining");
        const frontReadingBtn = byId("fc-toggle-front-reading");
        const autoSpeakBtn = byId("fc-toggle-autospeak");
        const stageWrap = byId("fc-stage-wrap");
        const completeWrap = byId("fc-complete-wrap");
        const quizJumpBtn = byId("fc-start-quiz-btn");

        const total = deck.items.length;
        const { known, again, remaining } = countGrades();

        if (levelEl) levelEl.textContent = deck.meta.levelCode;
        if (titleEl) titleEl.textContent = deck.meta.title;
        if (subtitleEl) subtitleEl.textContent = deck.meta.subtitle;
        if (counterEl) {
            counterEl.textContent = deck.completed
                ? `Hoàn thành ${total}/${total}`
                : `Thẻ ${deck.index + 1} / ${total}`;
        }

        const pct = total > 0
            ? Math.round(((deck.completed ? total : deck.index + 1) / total) * 100)
            : 0;
        if (progressEl) progressEl.style.width = `${pct}%`;

        if (tallyKnownEl) tallyKnownEl.textContent = `✓ Đã thuộc: ${known}`;
        if (tallyAgainEl) tallyAgainEl.textContent = `↻ Cần ôn: ${again}`;
        if (tallyRemEl) tallyRemEl.textContent = `Chưa chấm: ${remaining}`;

        if (frontReadingBtn) {
            frontReadingBtn.classList.toggle("is-selected", deck.showFrontReading);
            frontReadingBtn.setAttribute("aria-pressed", String(deck.showFrontReading));
        }
        if (autoSpeakBtn) {
            autoSpeakBtn.classList.toggle("is-selected", deck.autoSpeak);
            autoSpeakBtn.setAttribute("aria-pressed", String(deck.autoSpeak));
        }
        if (quizJumpBtn) {
            const hasLinkedQuiz = Boolean(deck.meta.unitId);
            quizJumpBtn.classList.toggle("hidden", !hasLinkedQuiz);
        }

        if (deck.completed) {
            if (stageWrap) stageWrap.classList.add("hidden");
            if (completeWrap) {
                completeWrap.classList.remove("hidden");
                renderCompletePanel(completeWrap, { known, again, total });
            }
            return;
        }

        if (completeWrap) completeWrap.classList.add("hidden");
        if (stageWrap) stageWrap.classList.remove("hidden");
        renderActiveCard();
        syncStackDepth();
    }

    const ENTER_CLASSES = ["is-enter-next", "is-enter-prev", "is-enter-rise", "is-enter-shuffle"];

    function syncFlipState() {
        const cardBtn = byId("fc-card");
        const frontEl = byId("fc-face-front");
        const backEl = byId("fc-face-back");
        if (cardBtn) {
            cardBtn.classList.toggle("is-flipped", deck.flipped);
            cardBtn.setAttribute(
                "aria-label",
                deck.flipped
                    ? "Đang xem mặt sau · Bấm để lật lại mặt trước"
                    : "Đang xem mặt trước · Bấm để lật xem nghĩa"
            );
        }
        if (frontEl) {
            frontEl.hidden = false;
            frontEl.setAttribute("aria-hidden", String(deck.flipped));
            if ("inert" in frontEl) frontEl.inert = deck.flipped;
        }
        if (backEl) {
            backEl.hidden = false;
            backEl.setAttribute("aria-hidden", String(!deck.flipped));
            if ("inert" in backEl) backEl.inert = !deck.flipped;
        }
    }

    function syncStackDepth() {
        const viewport = byId("fc-card-viewport");
        if (!viewport) return;
        const cardsAhead = Math.max(0, deck.items.length - 1 - deck.index);
        viewport.classList.toggle("has-stack-1", !deck.completed && cardsAhead >= 1);
        viewport.classList.toggle("has-stack-2", !deck.completed && cardsAhead >= 2);
    }

    function spawnOutgoingGhost(exitKind) {
        if (!exitKind) return;
        const viewport = byId("fc-card-viewport");
        const cardBtn = byId("fc-card");
        const activeFace = byId(deck.flipped ? "fc-face-back" : "fc-face-front");
        if (!viewport || !cardBtn || !activeFace || !activeFace.innerHTML.trim()) return;

        if (global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            return;
        }

        const existingGhosts = viewport.querySelectorAll(".fc-card-ghost");
        if (existingGhosts.length >= 2) {
            existingGhosts[0].remove();
        }

        const rect = activeFace.getBoundingClientRect();
        const ghost = document.createElement("div");
        ghost.className = `fc-card-ghost is-exit-${exitKind}${deck.flipped ? " is-back-surface" : ""}`;
        ghost.setAttribute("aria-hidden", "true");
        if (rect.height > 0) {
            ghost.style.minHeight = `${Math.round(rect.height)}px`;
        }

        const clonedContent = activeFace.cloneNode(true);
        clonedContent.removeAttribute("id");
        clonedContent.removeAttribute("inert");
        clonedContent.className = "fc-ghost-face";
        clonedContent.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));

        if (exitKind === "known" || exitKind === "again") {
            const stamp = document.createElement("span");
            stamp.className = `fc-fly-stamp ${exitKind === "known" ? "is-known" : "is-again"}`;
            stamp.textContent = exitKind === "known" ? "✓ Đã thuộc" : "↻ Ôn lại";
            ghost.appendChild(stamp);
        }

        ghost.appendChild(clonedContent);
        viewport.appendChild(ghost);

        const cleanup = () => {
            if (ghost.parentNode) ghost.remove();
        };
        ghost.addEventListener("animationend", cleanup, { once: true });
        setTimeout(cleanup, 480);
    }

    function transitionToCard(enterClass, exitKind) {
        if (exitKind) {
            spawnOutgoingGhost(exitKind);
        }
        const cardBtn = byId("fc-card");
        if (cardBtn) {
            cardBtn.classList.add("no-flip-anim");
            cardBtn.classList.remove("is-flipped", ...ENTER_CLASSES);
        }
        renderDeck();
        syncStackDepth();
        if (cardBtn) {
            void cardBtn.offsetWidth;
            cardBtn.classList.remove("no-flip-anim");
            if (enterClass && !deck.completed) {
                cardBtn.classList.add(enterClass);
            }
        }
    }

    function renderActiveCard() {
        const item = getCurrentItem();
        if (!item) return;

        const frontEl = byId("fc-face-front");
        const backEl = byId("fc-face-back");
        const prevBtn = byId("fc-prev-btn");
        const nextBtn = byId("fc-next-btn");

        if (prevBtn) prevBtn.disabled = deck.index <= 0;
        if (nextBtn) nextBtn.textContent = deck.index + 1 >= deck.items.length ? "Tổng kết →" : "Thẻ tiếp →";

        syncFlipState();

        const grade = deck.grades.get(item.id);
        const statusPill = grade === "known"
            ? `<span class="fc-grade-badge is-known">✓ Đã thuộc</span>`
            : grade === "again"
                ? `<span class="fc-grade-badge is-again">↻ Cần ôn</span>`
                : "";

        const hasDistinctReading = Boolean(item.reading && item.reading !== item.word);
        const frontReadingHtml = (deck.showFrontReading && hasDistinctReading)
            ? `<p class="fc-front-reading jp-text">【${escapeHtml(item.reading)}】</p>`
            : "";

        if (frontEl) {
            frontEl.innerHTML = `
                <div class="fc-card-top">
                    <div class="flex flex-wrap items-center gap-1.5">
                        <span class="fc-index-chip">#${deck.index + 1}</span>
                        ${item.pos ? `<span class="fc-pos-chip">${escapeHtml(item.pos)}</span>` : ""}
                        ${statusPill}
                    </div>
                    <div class="flex items-center gap-1.5">
                        <button type="button" class="lib-audio-chip" data-fc-noflip data-fc-audio="word" title="Nghe phát âm (Phím R)">🔊 Nghe</button>
                        <button type="button" class="lib-audio-chip" data-fc-noflip data-fc-audio="slow" title="Nghe chậm (Phím S)">🐢</button>
                    </div>
                </div>
                <div class="fc-front-center">
                    <div class="fc-word-main jp-text" lang="ja">${escapeHtml(item.word)}</div>
                    ${frontReadingHtml}
                </div>
                <p class="fc-flip-hint">Chạm vào thẻ hoặc nhấn <kbd>Space</kbd> để lật xem nghĩa &amp; ví dụ</p>
            `;
        }

        const synonymsText = Array.isArray(item.synonyms) && item.synonyms.length > 0
            ? `<p class="fc-synonyms">Đồng nghĩa: ${escapeHtml(item.synonyms.join(", "))}</p>`
            : "";

        const highlightedSentence = item.sentence
            ? Engine.fillBlank(escapeHtml(item.sentence), `<b class="fc-sentence-word">${escapeHtml(item.word)}</b>`)
            : "";

        const exampleHtml = (highlightedSentence || item.sentenceVi)
            ? `<div class="fc-example-box">
                <div class="flex items-start justify-between gap-2">
                    ${highlightedSentence ? `<p class="jp-text fc-example-jp" lang="ja">${highlightedSentence}</p>` : "<span></span>"}
                    ${item.sentence ? `<button type="button" class="lib-audio-chip shrink-0" data-fc-noflip data-fc-audio="sentence" title="Nghe cả câu ví dụ">🔊 Câu</button>` : ""}
                </div>
                ${item.sentenceVi ? `<p class="fc-example-vi">→ ${escapeHtml(item.sentenceVi)}</p>` : ""}
            </div>`
            : "";

        const noteHtml = item.note
            ? `<p class="fc-note">💡 ${escapeHtml(item.note)}</p>`
            : "";

        if (backEl) {
            backEl.innerHTML = `
                <div class="fc-card-top">
                    <div class="flex flex-wrap items-center gap-1.5">
                        <span class="fc-index-chip">#${deck.index + 1}</span>
                        ${item.pos ? `<span class="fc-pos-chip">${escapeHtml(item.pos)}</span>` : ""}
                        ${statusPill}
                    </div>
                    <div class="flex items-center gap-1.5">
                        <button type="button" class="lib-audio-chip" data-fc-noflip data-fc-audio="word" title="Nghe phát âm (Phím R)">🔊 Nghe</button>
                        <button type="button" class="lib-audio-chip" data-fc-noflip data-fc-audio="slow" title="Nghe chậm (Phím S)">🐢</button>
                    </div>
                </div>
                <div class="fc-back-main">
                    <div class="fc-back-head">
                        <span class="fc-back-word jp-text" lang="ja">${escapeHtml(item.word)}</span>
                        ${hasDistinctReading ? `<span class="fc-back-reading jp-text" lang="ja">【${escapeHtml(item.reading)}】</span>` : ""}
                    </div>
                    <div class="fc-meaning">${escapeHtml(item.meaning)}</div>
                    ${synonymsText}
                    ${exampleHtml}
                    ${noteHtml}
                </div>
                <p class="fc-flip-hint">Nhấn <kbd>1</kbd> Cần ôn lại · <kbd>2</kbd> Đã thuộc · Chạm thẻ để lật lại</p>
            `;
        }
    }

    function renderCompletePanel(container, counts) {
        const againItems = deck.items.filter((item) => deck.grades.get(item.id) === "again");
        const pct = counts.total > 0 ? Math.round((counts.known / counts.total) * 100) : 0;
        const hasQuizLink = Boolean(deck.meta.unitId);

        container.innerHTML = `
            <div class="fc-complete-card">
                <div class="fc-complete-icon">🃏</div>
                <h2 class="fc-complete-title">Đã lật xong bộ thẻ!</h2>
                <p class="fc-complete-sub">${escapeHtml(deck.meta.title)} · Thuộc ${counts.known}/${counts.total} thẻ (${pct}%)</p>
                <div class="fc-complete-grid">
                    <div class="fc-stat-box is-known">
                        <strong>${counts.known}</strong>
                        <small>Đã thuộc</small>
                    </div>
                    <div class="fc-stat-box is-again">
                        <strong>${counts.again}</strong>
                        <small>Cần ôn lại</small>
                    </div>
                    <div class="fc-stat-box">
                        <strong>${counts.total}</strong>
                        <small>Tổng số thẻ</small>
                    </div>
                </div>
                <div class="fc-complete-actions">
                    ${againItems.length > 0 ? `<button type="button" class="lib-btn-rust" data-fc-retry-again>↻ Lật lại ${againItems.length} thẻ cần ôn</button>` : ""}
                    ${hasQuizLink ? `<button type="button" class="lib-btn-primary" data-fc-go-quiz>📝 Làm bài kiểm tra phần này</button>` : ""}
                    <button type="button" class="lib-btn-outline" data-fc-restart>↺ Lật lại từ đầu</button>
                    <button type="button" class="lib-btn-outline" data-fc-home>Về trang chủ</button>
                </div>
            </div>
        `;

        const retryBtn = container.querySelector("[data-fc-retry-again]");
        if (retryBtn) {
            retryBtn.onclick = () => {
                deck.items = againItems.slice();
                deck.index = 0;
                deck.flipped = false;
                deck.completed = false;
                for (const it of deck.items) {
                    deck.grades.delete(it.id);
                }
                transitionToCard("is-enter-rise", null);
                if (deck.autoSpeak) speakCurrentWord(false);
            };
        }

        const goQuizBtn = container.querySelector("[data-fc-go-quiz]");
        if (goQuizBtn) {
            goQuizBtn.onclick = () => startLinkedQuiz();
        }

        const restartBtn = container.querySelector("[data-fc-restart]");
        if (restartBtn) {
            restartBtn.onclick = () => restartDeck();
        }

        const homeBtn = container.querySelector("[data-fc-home]");
        if (homeBtn) {
            homeBtn.onclick = () => closeFlashcard();
        }
    }

    function flipCard() {
        if (deck.completed || deck.items.length === 0) return;
        const cardBtn = byId("fc-card");
        if (cardBtn) {
            cardBtn.classList.remove("no-flip-anim", ...ENTER_CLASSES);
        }
        deck.flipped = !deck.flipped;
        syncFlipState();
    }

    function advanceOrFinish(exitKind, enterClass) {
        if (deck.index + 1 < deck.items.length) {
            const outMode = exitKind || "next";
            const inMode = enterClass || "is-enter-next";
            spawnOutgoingGhost(outMode);
            deck.index += 1;
            deck.flipped = false;
            transitionToCard(inMode, null);
            if (deck.autoSpeak) speakCurrentWord(false);
        } else {
            const viewport = byId("fc-card-viewport");
            if (viewport) viewport.querySelectorAll(".fc-card-ghost").forEach((el) => el.remove());
            deck.completed = true;
            renderDeck();
        }
    }

    function markCard(isKnown) {
        const item = getCurrentItem();
        if (!item || deck.completed) return;

        deck.grades.set(item.id, isKnown ? "known" : "again");
        if (isKnown) {
            Storage.addMasteredId(item.id);
            Storage.scheduleReview(item.id, true);
            if (deck.meta.isMistakeDeck && Storage.isWrongId(item.id)) {
                Storage.removeWrongId(item.id);
            }
        } else {
            Storage.addWrongId(item.id);
            Storage.scheduleReview(item.id, false);
        }

        if (!deck.countedActivity.has(item.id) && typeof Storage.recordStudyActivity === "function") {
            deck.countedActivity.add(item.id);
            Storage.recordStudyActivity(1);
        }

        advanceOrFinish(isKnown ? "known" : "again", "is-enter-rise");
    }

    function prevCard() {
        if (deck.completed) {
            deck.completed = false;
            deck.index = Math.max(0, deck.items.length - 1);
            deck.flipped = false;
            transitionToCard("is-enter-prev", null);
            return;
        }
        if (deck.index <= 0) return;
        spawnOutgoingGhost("prev");
        deck.index -= 1;
        deck.flipped = false;
        transitionToCard("is-enter-prev", null);
        if (deck.autoSpeak) speakCurrentWord(false);
    }

    function nextCard() {
        if (deck.completed) return;
        advanceOrFinish("next", "is-enter-next");
    }

    function shuffleDeck() {
        if (deck.items.length <= 1) return;
        spawnOutgoingGhost("shuffle");
        deck.items = Engine.shuffle(deck.items.slice());
        deck.index = 0;
        deck.flipped = false;
        deck.completed = false;
        transitionToCard("is-enter-shuffle", null);
        if (deck.autoSpeak) speakCurrentWord(false);
    }

    function restartDeck() {
        spawnOutgoingGhost("prev");
        deck.items = deck.allItems.slice();
        deck.index = 0;
        deck.flipped = false;
        deck.grades.clear();
        deck.completed = false;
        transitionToCard("is-enter-prev", null);
        if (deck.autoSpeak) speakCurrentWord(false);
    }

    function toggleFrontReading() {
        deck.showFrontReading = !deck.showFrontReading;
        renderDeck();
    }

    function toggleAutoSpeak() {
        deck.autoSpeak = !deck.autoSpeak;
        renderDeck();
        if (deck.autoSpeak && !deck.completed) {
            speakCurrentWord(false);
        }
    }

    function startLinkedQuiz() {
        if (!deck.meta.unitId || !global.MimiQuizController) return;
        if (deck.meta.part) {
            global.MimiQuizController.startBatchQuiz(deck.meta.unitId, deck.meta.part);
        } else {
            global.MimiQuizController.startUnitAllQuiz(deck.meta.unitId);
        }
    }

    function closeFlashcard() {
        const vp = byId("fc-card-viewport");
        if (vp) vp.querySelectorAll(".fc-card-ghost").forEach((el) => el.remove());
        if (global.MimiHomeView) {
            global.MimiHomeView.renderHome();
        } else {
            showScreen("selection-screen");
        }
    }

    function setupFlashcardListeners() {
        const screen = byId("flashcard-screen");
        if (!screen) return;

        screen.addEventListener("animationend", (event) => {
            if (event.target && event.target.id === "fc-card") {
                event.target.classList.remove(...ENTER_CLASSES);
            }
        });

        screen.addEventListener("click", (event) => {
            const audioBtn = event.target.closest("[data-fc-audio]");
            if (audioBtn) {
                event.stopPropagation();
                const kind = audioBtn.dataset.fcAudio;
                if (kind === "slow") speakCurrentWord(true);
                else if (kind === "sentence") speakCurrentSentence();
                else speakCurrentWord(false);
                return;
            }

            const card = event.target.closest("#fc-card");
            if (card && !event.target.closest("[data-fc-noflip]")) {
                flipCard();
            }
        });

        document.addEventListener("keydown", (e) => {
            if (!screen || screen.classList.contains("hidden") || deck.completed) return;
            const tag = document.activeElement ? document.activeElement.tagName : "";
            if (tag === "INPUT" || tag === "TEXTAREA" || e.altKey || e.ctrlKey || e.metaKey) return;

            if (e.key === " ") {
                e.preventDefault();
                flipCard();
                return;
            }
            if (e.key === "Enter" && document.activeElement && document.activeElement.id === "fc-card") {
                e.preventDefault();
                flipCard();
                return;
            }
            if (e.key === "1") {
                e.preventDefault();
                markCard(false);
                return;
            }
            if (e.key === "2") {
                e.preventDefault();
                markCard(true);
                return;
            }
            if (e.key === "ArrowLeft") {
                e.preventDefault();
                prevCard();
                return;
            }
            if (e.key === "ArrowRight") {
                e.preventDefault();
                nextCard();
                return;
            }
            if (e.key === "r" || e.key === "R") {
                e.preventDefault();
                speakCurrentWord(false);
                return;
            }
            if (e.key === "s" || e.key === "S") {
                e.preventDefault();
                speakCurrentWord(true);
            }
        });
    }

    global.MimiFlashcard = {
        openDeck,
        openBatchFlashcard,
        openUnitFlashcard,
        openFromPreview,
        openMistakeFlashcard,
        openRandomFlashcard,
        flipCard,
        markCard,
        prevCard,
        nextCard,
        shuffleDeck,
        restartDeck,
        toggleFrontReading,
        toggleAutoSpeak,
        startLinkedQuiz,
        closeFlashcard,
        setupFlashcardListeners
    };
})(window);
