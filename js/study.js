(() => {
    const { state, escapeHtml, getCurrentLevelVocab, getCurrentLevelUnits } = MimiAppState;
    const storage = MimiStorage;
    const engine = MimiQuizEngine;
    const byId = (id) => document.getElementById(id);

    const savedDialog = byId("saved-vocab-dialog");
    const savedList = byId("saved-vocab-list");
    const savedStart = byId("saved-vocab-start");
    const savedDictation = byId("saved-dictation-start");
    const savedFlashcard = byId("saved-flashcard-start");
    const answeredReadings = new Set();
    let activeReadingStopBtn = null;

    function explain(sentence, chosen, correct) {
        const detail = [
            "Giải thích lỗi trong 1–2 câu tiếng Việt.",
            "Đề: " + sentence,
            "Trả lời: " + chosen,
            "Đáp án: " + correct
        ].join("\n");
        document.dispatchEvent(new CustomEvent("mimi-explain", { detail }));
    }

    function stripPassageMarkup(passage) {
        return String(passage || "").replace(/\[([^|\]]+)\|[^\]]+\]/g, "$1");
    }

    function learnedIds() {
        return new Set([...storage.getMasteredIds(), ...storage.getWrongIds()]);
    }

    function dueItems() {
        const schedule = storage.getReviewSchedule();
        const known = learnedIds();
        const now = Date.now();
        return getCurrentLevelVocab().filter((item) => {
            const review = schedule[item.id];
            return review ? review.due <= now : known.has(item.id);
        });
    }

    function studiedPool() {
        const known = learnedIds();
        return getCurrentLevelUnits()
            .filter((unit) => unit.items.some((item) => known.has(item.id)))
            .flatMap((unit) => unit.items);
    }

    function savedVocab() {
        const ids = new Set(storage.getSavedVocabIds());
        return getCurrentLevelVocab().filter((item) => ids.has(Number(item.id)));
    }

    // =========================================================
    // Daily Streak & Daily Goal
    // =========================================================
    function renderStreak() {
        const stats = typeof storage.getStreakStats === "function"
            ? storage.getStreakStats()
            : (() => {
                const s = storage.getStudyStreak();
                return {
                    currentStreak: s.current,
                    longestStreak: s.best,
                    todayCount: s.studiedToday ? 1 : 0,
                    dailyGoal: 20,
                    studiedToday: s.studiedToday,
                    goalMetToday: false,
                    goalProgressPct: s.studiedToday ? 5 : 0,
                    last7Days: []
                };
            })();

        const headerPill = byId("header-streak-pill");
        if (headerPill) {
            const countEl = byId("header-streak-count");
            if (countEl) {
                countEl.textContent = stats.currentStreak + " ngày";
            } else {
                headerPill.textContent = "🔥 " + stats.currentStreak + " ngày";
            }
            headerPill.classList.toggle("is-lit", stats.studiedToday);
            headerPill.classList.toggle("is-goal-met", stats.goalMetToday);
            headerPill.title = `Chuỗi ${stats.currentStreak} ngày · Hôm nay: ${stats.todayCount}/${stats.dailyGoal} lượt học`;
        }

        const currentEl = byId("streak-current");
        if (currentEl) currentEl.textContent = stats.currentStreak + " ngày";

        const bestEl = byId("streak-best");
        if (bestEl) bestEl.textContent = stats.longestStreak + " ngày";

        const noteEl = byId("streak-note");
        if (noteEl) {
            let note = "Trả lời một câu hoặc lật thẻ để bắt đầu chuỗi ngày học.";
            if (stats.goalMetToday) {
                note = `🎉 Đã hoàn thành mục tiêu hôm nay (${stats.todayCount}/${stats.dailyGoal} lượt)!`;
            } else if (stats.studiedToday) {
                note = `Đã ghi nhận hôm nay (${stats.todayCount}/${stats.dailyGoal} lượt). Hẹn bạn ngày mai!`;
            } else if (stats.currentStreak > 0) {
                note = "Học ngay hôm nay để nối tiếp chuỗi " + stats.currentStreak + " ngày.";
            }
            noteEl.textContent = note;
            noteEl.classList.toggle("is-done", stats.goalMetToday);
        }

        const goalFill = byId("daily-goal-fill");
        if (goalFill) {
            goalFill.style.width = `${stats.goalProgressPct}%`;
        }

        const goalButtonsWrap = byId("daily-goal-options");
        if (goalButtonsWrap) {
            const goals = storage.VALID_DAILY_GOALS || [10, 20, 30, 50];
            goalButtonsWrap.innerHTML = goals.map((g) => {
                const isSelected = g === stats.dailyGoal;
                return `<button type="button" class="streak-goal-chip${isSelected ? " is-selected" : ""}" data-goal-value="${g}" aria-pressed="${isSelected}">${g}</button>`;
            }).join("");
        }

        const weekStrip = byId("streak-week-strip");
        if (weekStrip && stats.last7Days.length > 0) {
            weekStrip.innerHTML = stats.last7Days.map((day) => {
                const cls = [
                    "streak-day",
                    day.studied ? "is-studied" : "",
                    day.goalMet ? "is-goal-met" : "",
                    day.isToday ? "is-today" : ""
                ].filter(Boolean).join(" ");
                const dotSymbol = day.goalMet ? "★" : (day.studied ? "✓" : "·");
                return `<div class="${cls}" title="${day.dateKey}: ${day.count} lượt học">
                    <span class="streak-day-dot" aria-hidden="true">${dotSymbol}</span>
                    <small class="streak-day-label">${escapeHtml(day.dayLabel)}</small>
                </div>`;
            }).join("");
        }
    }

    function recordStudyAnswer(amount) {
        if (typeof storage.recordStudyActivity === "function") {
            storage.recordStudyActivity(amount || 1);
        } else if (storage.recordStudyDay()) {
            renderStreak();
        }
    }

    let midnightTimer;
    function refreshStreakClock() {
        clearTimeout(midnightTimer);
        renderStreak();
        const midnight = new Date();
        midnight.setHours(24, 0, 0, 0);
        midnightTimer = setTimeout(refreshStreakClock, Math.max(1, midnight.getTime() - Date.now()));
    }
    refreshStreakClock();
    document.addEventListener("visibilitychange", () => {
        if (!document.hidden) refreshStreakClock();
    });

    const goalOptionsEl = byId("daily-goal-options");
    if (goalOptionsEl) {
        goalOptionsEl.addEventListener("click", (event) => {
            const btn = event.target.closest("[data-goal-value]");
            if (!btn) return;
            storage.setDailyGoal(Number(btn.dataset.goalValue));
            renderStreak();
        });
    }

    // =========================================================
    // Home Hub (Due SRS, N5-N3 10-Min Test, Saved Vocab)
    // =========================================================
    function renderHome() {
        renderStreak();

        const items = dueItems();
        const count = items.length;
        const level = state.currentLevel.toUpperCase();

        const dueText = byId("due-text");
        if (dueText) {
            dueText.textContent = count
                ? `${level} · ${count} từ đến lượt ôn.`
                : `${level} · Chưa có từ đến hạn.`;
        }
        const dueStart = byId("due-start");
        if (dueStart) dueStart.disabled = !count;

        const dueFlashcard = byId("due-flashcard");
        if (dueFlashcard) dueFlashcard.disabled = !count;

        const testCard = byId("mini-test-card");
        if (testCard) testCard.hidden = false;

        const testTitle = byId("mini-test-title");
        if (testTitle) testTitle.textContent = `Kiểm tra ${level}`;

        const studied = studiedPool();
        const allLevelVocab = getCurrentLevelVocab();
        const hasStudiedPool = studied.length >= 10;
        const canStartTest = hasStudiedPool || allLevelVocab.length >= 10;

        const testBtn = byId("test-start");
        const testNote = byId("test-note");
        if (testBtn) {
            testBtn.disabled = !canStartTest;
            if (exam && !exam.done && exam.levelId === state.currentLevel) {
                testBtn.textContent = `Tiếp tục bài ${exam.levelCode}`;
            } else {
                testBtn.textContent = "Làm bài 10 phút";
            }
        }
        if (testNote) {
            if (exam && !exam.done && exam.levelId === state.currentLevel) {
                testNote.textContent = `Đang có đề ${exam.levelCode} tạm ẩn · Bấm để làm tiếp.`;
            } else if (hasStudiedPool) {
                testNote.textContent = `10 câu từ các bài ${level} bạn đã học.`;
            } else if (canStartTest) {
                testNote.textContent = `10 câu ngẫu nhiên toàn cấp ${level} (${allLevelVocab.length} từ).`;
            } else {
                testNote.textContent = `Đang tải từ vựng ${level}…`;
            }
        }

        const saved = savedVocab();
        const savedCountEl = byId("saved-vocab-count");
        if (savedCountEl) {
            savedCountEl.textContent = state.isLoadingLevel
                ? "Đang tải từ vựng…"
                : `${level} · ${saved.length} từ đã lưu.`;
        }
        const savedOpenBtn = byId("saved-vocab-open");
        if (savedOpenBtn) savedOpenBtn.disabled = state.isLoadingLevel;

        const savedHomeFlashcardBtn = byId("saved-vocab-flashcard");
        if (savedHomeFlashcardBtn) {
            savedHomeFlashcardBtn.disabled = state.isLoadingLevel || saved.length === 0;
        }
        if (savedDialog && savedDialog.open) renderSavedVocab(saved);
    }

    // =========================================================
    // Saved Vocabulary Dialog & Actions
    // =========================================================
    function bindSaveButton(itemId) {
        const id = Number(itemId);
        const button = byId("save-vocab");
        const status = byId("save-vocab-status");
        if (!button || !status) return;
        const sync = () => {
            const saved = storage.getSavedVocabIds().includes(id);
            button.setAttribute("aria-pressed", String(saved));
            status.textContent = saved ? "Đã lưu từ này." : "";
        };
        sync();
        button.onclick = () => {
            const saved = storage.getSavedVocabIds().includes(id);
            if (!storage.setVocabSaved(id, !saved)) {
                status.textContent = "Không thể cập nhật danh sách từ đã lưu.";
                return;
            }
            sync();
            if (saved) status.textContent = "Đã bỏ lưu từ này.";
        };
    }

    function renderSavedVocab(items) {
        if (!savedDialog) return;
        byId("saved-vocab-heading").textContent = "Từ vựng đã lưu · " + state.currentLevel.toUpperCase();
        byId("saved-vocab-message").textContent = items.length
            ? items.length + " từ đã lưu."
            : "Chọn Lưu từ sau khi trả lời để thêm từ vào đây.";
        const disabled = !items.length || state.isLoadingLevel;
        if (savedStart) savedStart.disabled = disabled;
        if (savedDictation) savedDictation.disabled = disabled;
        if (savedFlashcard) savedFlashcard.disabled = disabled;
        if (savedList) {
            savedList.innerHTML = items.map((item) => `
                <li>
                    <span><strong lang="ja">${escapeHtml(item.word)}</strong> <span lang="ja">${escapeHtml(item.reading)}</span><br>${escapeHtml(item.meaning)}</span>
                    <button type="button" class="lib-btn-outline" data-saved-id="${item.id}" aria-label="Bỏ lưu ${escapeHtml(item.word)}">Bỏ lưu</button>
                </li>`).join("");
        }
    }

    function openSavedVocabFlashcards() {
        if (state.isLoadingLevel || !window.MimiFlashcard) return;
        const items = savedVocab();
        if (!items.length) return renderHome();
        if (savedDialog && savedDialog.open) savedDialog.close();
        const level = state.currentLevel.toUpperCase();
        window.MimiFlashcard.openDeck(items, {
            title: `Từ vựng đã lưu · ${level}`,
            subtitle: `${items.length} từ bạn đã đánh dấu lưu`,
            levelCode: level
        });
    }

    const savedOpenBtn = byId("saved-vocab-open");
    if (savedOpenBtn && savedDialog) {
        savedOpenBtn.onclick = () => {
            if (state.isLoadingLevel) return;
            renderSavedVocab(savedVocab());
            savedDialog.showModal();
        };
    }

    const savedHomeFlashcardBtn = byId("saved-vocab-flashcard");
    if (savedHomeFlashcardBtn) {
        savedHomeFlashcardBtn.onclick = openSavedVocabFlashcards;
    }

    if (savedFlashcard) {
        savedFlashcard.onclick = openSavedVocabFlashcards;
    }

    if (savedList && savedDialog) {
        savedList.onclick = (event) => {
            const button = event.target.closest("[data-saved-id]");
            if (!button) return;
            const index = Array.from(savedList.children).indexOf(button.closest("li"));
            if (!storage.setVocabSaved(button.dataset.savedId, false)) {
                byId("saved-vocab-message").textContent = "Không thể bỏ lưu từ này.";
                return;
            }
            renderHome();
            const next = savedList.children[Math.min(index, savedList.children.length - 1)];
            (next?.querySelector("button") || savedDialog.querySelector("form button"))?.focus();
        };
    }

    if (savedStart && savedDialog) {
        savedStart.onclick = () => {
            if (state.isLoadingLevel) return;
            const items = savedVocab();
            if (!items.length) return renderHome();
            savedDialog.close();
            MimiQuizController.launchQuiz(items, {
                label: "Ôn từ đã lưu " + state.currentLevel.toUpperCase(),
                levelId: state.currentLevel,
                sourceItems: items,
                studyMode: state.studyMode
            });
        };
    }

    if (savedDictation && savedDialog) {
        savedDictation.onclick = () => {
            if (state.isLoadingLevel || !window.MimiDictation) return;
            const items = savedVocab();
            if (!items.length) return renderHome();
            savedDialog.close();
            window.MimiDictation.start(items, "Từ đã lưu · " + state.currentLevel.toUpperCase());
        };
    }

    const dueStartBtn = byId("due-start");
    if (dueStartBtn) {
        dueStartBtn.onclick = () => {
            if (state.isLoadingLevel) return;
            const items = dueItems();
            if (!items.length) return renderHome();
            MimiQuizController.launchQuiz(items, {
                label: "Ôn từ đến hạn " + state.currentLevel.toUpperCase(),
                levelId: state.currentLevel,
                sourceItems: items,
                studyMode: state.studyMode,
                isDailyReview: true
            });
        };
    }

    const dueFlashcardBtn = byId("due-flashcard");
    if (dueFlashcardBtn) {
        dueFlashcardBtn.onclick = () => {
            if (state.isLoadingLevel || !window.MimiFlashcard) return;
            const items = dueItems();
            if (!items.length) return renderHome();
            const level = state.currentLevel.toUpperCase();
            window.MimiFlashcard.openDeck(items, {
                title: `Từ đến hạn ${level}`,
                subtitle: `${items.length} từ cần ôn theo lịch lặp lại`,
                levelCode: level
            });
        };
    }

    window.addEventListener("focus", renderHome);
    window.addEventListener("storage", renderHome);
    window.addEventListener("mimi-streak-updated", renderStreak);

    // =========================================================
    // Interactive Unit Reading (64 Units: N5, N4, N3)
    // =========================================================
    function readingMarkup(unit) {
        const story = window.MimiReadings && window.MimiReadings[unit.id];
        if (!story) return "";

        const annotated = escapeHtml(story.passage).replace(
            /\[([^|\]]+)\|([^\]]+)\]/g,
            (_, word, meaning) =>
                `<button type="button" class="reading-word" data-word="${word}" data-meaning="${meaning}">${word}</button>`
        );
        const choices = engine.shuffle([story.answer, ...(story.others || [])]).map((choice) =>
            `<button type="button" class="lib-btn-outline" data-reading-choice>${escapeHtml(choice)}</button>`
        ).join("");
        const translationToggle = story.passageVi
            ? `<button type="button" class="lib-audio-chip" data-reading-toggle-vi aria-expanded="false">🇻🇳 Hiện bản dịch</button>`
            : "";
        const translationBox = story.passageVi
            ? `<div class="reading-translation" hidden><strong>Bản dịch:</strong> <span>${escapeHtml(story.passageVi)}</span></div>`
            : "";

        return `<details class="unit-reading" data-unit="${escapeHtml(unit.id)}">
            <summary>📖 Bài đọc · ${escapeHtml(story.title)}</summary>
            <div class="reading-body">
                <div class="reading-toolbar">
                    <button type="button" class="lib-audio-chip" data-reading-speak="normal">🔊 Nghe cả đoạn</button>
                    <button type="button" class="lib-audio-chip" data-reading-speak="slow">🐢 Nghe chậm</button>
                    <button type="button" class="lib-audio-chip is-stop" data-reading-stop hidden>⏹ Dừng</button>
                    ${translationToggle}
                </div>
                <p class="reading-passage jp-text" lang="ja">${annotated}</p>
                <div class="reading-gloss-row">
                    <p class="reading-gloss" role="status">💡 Chạm vào từ gạch chân để xem cách đọc &amp; nghĩa.</p>
                    <button type="button" class="lib-audio-chip reading-word-audio" data-reading-word-speak hidden>🔊 Nghe từ</button>
                </div>
                ${translationBox}
                <div class="reading-quiz">
                    <strong class="reading-question">Câu hỏi: ${escapeHtml(story.question)}</strong>
                    <div class="study-choices">${choices}</div>
                    <p class="reading-result" role="status"></p>
                </div>
            </div>
        </details>`;
    }

    function clearReadingStopState() {
        if (activeReadingStopBtn) {
            activeReadingStopBtn.hidden = true;
            activeReadingStopBtn = null;
        }
    }

    const unitsContainer = byId("units-container");
    if (unitsContainer) {
        unitsContainer.addEventListener("click", (event) => {
            const btn = event.target.closest("button");
            const block = btn?.closest(".unit-reading");
            if (!block) return;

            const unitId = block.dataset.unit;
            const story = window.MimiReadings && window.MimiReadings[unitId];
            if (!story) return;

            if (btn.dataset.meaning) {
                const word = btn.dataset.word || btn.textContent;
                const glossEl = block.querySelector(".reading-gloss");
                const wordAudioBtn = block.querySelector("[data-reading-word-speak]");
                if (glossEl) {
                    glossEl.textContent = `${word} — ${btn.dataset.meaning}`;
                }
                if (wordAudioBtn) {
                    wordAudioBtn.dataset.speakTarget = word;
                    wordAudioBtn.hidden = false;
                }
                block.querySelectorAll(".reading-word.is-active").forEach((el) => el.classList.remove("is-active"));
                btn.classList.add("is-active");
                return;
            }

            if (btn.hasAttribute("data-reading-word-speak")) {
                const word = btn.dataset.speakTarget;
                if (word && window.MimiAudio) {
                    clearReadingStopState();
                    window.MimiAudio.speakSpecific(word);
                }
                return;
            }

            if (btn.dataset.readingSpeak) {
                if (!window.MimiAudio) return;
                const isSlow = btn.dataset.readingSpeak === "slow";
                const cleanText = stripPassageMarkup(story.passage);
                const stopBtn = block.querySelector("[data-reading-stop]");
                clearReadingStopState();
                if (stopBtn) {
                    stopBtn.hidden = false;
                    activeReadingStopBtn = stopBtn;
                }
                window.MimiAudio.speakSpecific(cleanText, {
                    rate: isSlow ? window.MimiAudio.SLOW_RATE : window.MimiAudio.NORMAL_RATE,
                    onEnd: () => {
                        if (activeReadingStopBtn === stopBtn) clearReadingStopState();
                    },
                    onError: () => {
                        if (activeReadingStopBtn === stopBtn) clearReadingStopState();
                    }
                });
                return;
            }

            if (btn.hasAttribute("data-reading-stop")) {
                if (window.MimiAudio && typeof window.MimiAudio.stop === "function") {
                    window.MimiAudio.stop();
                } else if (window.speechSynthesis) {
                    try { window.speechSynthesis.cancel(); } catch (err) {}
                }
                clearReadingStopState();
                return;
            }

            if (btn.hasAttribute("data-reading-toggle-vi")) {
                const transEl = block.querySelector(".reading-translation");
                if (!transEl) return;
                const willShow = transEl.hidden;
                transEl.hidden = !willShow;
                btn.setAttribute("aria-expanded", String(willShow));
                btn.textContent = willShow ? "🇻🇳 Ẩn bản dịch" : "🇻🇳 Hiện bản dịch";
                return;
            }

            if (btn.hasAttribute("data-reading-choice")) {
                const answer = story.answer;
                const isCorrect = btn.textContent === answer;
                const allBtns = block.querySelectorAll("[data-reading-choice]");
                allBtns.forEach((b) => {
                    b.classList.remove("is-correct", "is-wrong");
                    if (b.textContent === answer) {
                        b.classList.add("is-correct");
                    }
                });
                if (!isCorrect) {
                    btn.classList.add("is-wrong");
                }

                const resEl = block.querySelector(".reading-result");
                if (resEl) {
                    resEl.textContent = isCorrect
                        ? "✓ Chính xác! Bạn nắm nội dung đoạn đọc rất tốt."
                        : "✕ Chưa đúng · Đáp án đúng là: " + answer;
                    resEl.className = "reading-result " + (isCorrect ? "is-correct" : "is-wrong");
                }

                if (!answeredReadings.has(unitId)) {
                    answeredReadings.add(unitId);
                    recordStudyAnswer(1);
                }
            }
        });
    }

    // =========================================================
    // 10-Minute Vocabulary Mini-Exam (N5, N4, N3)
    // =========================================================
    const dialog = document.createElement("dialog");
    dialog.className = "study-dialog";
    dialog.setAttribute("aria-labelledby", "test-heading");
    document.body.append(dialog);
    let exam = null;
    let interval = null;

    function updateExamAnsweredCounter() {
        if (!exam) return;
        const counterEl = dialog.querySelector("[data-test-answered]");
        if (!counterEl) return;
        const answered = exam.picks.filter((v) => Number.isInteger(v)).length;
        counterEl.textContent = `Đã chọn ${answered}/${exam.questions.length}`;
    }

    function renderTest() {
        const questionsHtml = exam.questions.map((q, index) => {
            const isContext = q.mode === "context_fill";
            const readingSuffix = !isContext && q.target.reading && q.target.reading !== q.target.word
                ? ` 【${q.target.reading}】`
                : "";
            const promptText = isContext
                ? q.target.sentence
                : `${q.target.word}${readingSuffix} — chọn nghĩa đúng`;
            const hintLine = isContext && q.target.sentenceVi
                ? `<p class="test-q-hint">Gợi ý: ${escapeHtml(q.target.sentenceVi)}</p>`
                : "";
            const audioBtn = !isContext
                ? `<button type="button" class="lib-audio-chip test-q-audio" data-test-speak="${index}" title="Nghe từ này">🔊</button>`
                : "";
            const pickedVal = exam.picks[index];
            const options = q.options.map((o, i) => {
                const checked = pickedVal === i ? " checked" : "";
                return `<label class="test-option-label"><input type="radio" name="q${index}" value="${i}"${checked}> <span>${escapeHtml(o.text)}</span></label>`;
            }).join("");

            return `<fieldset class="test-fieldset">
                <legend class="test-legend">
                    <span>${index + 1}. <span class="jp-text">${escapeHtml(promptText)}</span></span>
                    ${audioBtn}
                </legend>
                ${hintLine}
                <div class="test-options-list">${options}</div>
            </fieldset>`;
        }).join("");

        dialog.innerHTML = `
            <div class="test-header-row">
                <h2 id="test-heading">Kiểm tra từ vựng ${escapeHtml(exam.levelCode)}</h2>
                <span class="lib-level-chip">${escapeHtml(exam.poolLabel)}</span>
            </div>
            <div class="test-toolbar">
                <div class="flex items-center gap-2.5">
                    <span id="test-clock" class="test-clock-pill" role="timer"></span>
                    <span class="test-answered-pill" data-test-answered>Đã chọn 0/${exam.questions.length}</span>
                </div>
                <button type="button" class="lib-btn-outline" data-hide>Tạm ẩn</button>
            </div>
            <form class="test-form">
                ${questionsHtml}
                <div class="test-submit-bar">
                    <button type="submit" class="lib-btn-primary">Nộp bài &amp; Chấm điểm</button>
                </div>
            </form>
        `;

        dialog.querySelector("form").onsubmit = (event) => {
            event.preventDefault();
            finish();
        };
        dialog.querySelector("[data-hide]").onclick = () => dialog.close();
        dialog.querySelector("form").onchange = (event) => {
            if (Date.now() >= exam.end) return finish();
            if (event.target && event.target.name && event.target.name.startsWith("q")) {
                const qIdx = Number(event.target.name.slice(1));
                const wasUnanswered = exam.picks[qIdx] === undefined;
                exam.picks[qIdx] = Number(event.target.value);
                if (wasUnanswered) recordStudyAnswer(1);
                updateExamAnsweredCounter();
            }
        };
        dialog.querySelectorAll("[data-test-speak]").forEach((btn) => {
            btn.onclick = () => {
                const q = exam.questions[Number(btn.dataset.testSpeak)];
                if (!q || !window.MimiAudio) return;
                const reading = engine.getPrimaryReading(q.target.reading) || q.target.word;
                window.MimiAudio.speakSpecific(reading);
            };
        });
        updateExamAnsweredCounter();
        tick();
    }

    function tick() {
        if (!exam || exam.done) return;
        const seconds = Math.ceil((exam.end - Date.now()) / 1000);
        if (seconds <= 0) return finish();
        const clockEl = byId("test-clock");
        if (clockEl) {
            clockEl.textContent = "⏱ Còn " + Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
        }
    }

    function finish() {
        if (!exam || exam.done) return;
        clearInterval(interval);
        interval = null;
        exam.done = true;

        const missed = [];
        exam.questions.forEach((q, i) => {
            const picked = q.options[exam.picks[i]];
            if (!picked?.isCorrect) missed.push({ q, picked });
            if (picked) {
                storage.scheduleReview(q.target.id, picked.isCorrect);
                if (picked.isCorrect) storage.addMasteredId(q.target.id);
                else storage.addWrongId(q.target.id);
            }
        });

        const total = exam.questions.length;
        const correct = total - missed.length;
        const pct = total > 0 ? Math.round((correct / total) * 100) : 0;

        const missedHtml = missed.length > 0
            ? `<div class="test-missed-list">
                ${missed.map(({ q, picked }, idx) => {
                    const correctOpt = q.options.find((o) => o.isCorrect);
                    const readingLabel = q.target.reading && q.target.reading !== q.target.word
                        ? ` 【${escapeHtml(q.target.reading)}】`
                        : "";
                    return `<div class="test-missed-item">
                        <div class="flex items-center justify-between gap-2">
                            <span class="jp-text font-bold">${escapeHtml(q.target.word)}${readingLabel} — ${escapeHtml(q.target.meaning)}</span>
                            <button type="button" class="lib-audio-chip" data-result-speak="${idx}">🔊</button>
                        </div>
                        <p class="test-missed-detail">Bạn chọn: <b>${escapeHtml(picked?.text || "Chưa trả lời")}</b> · Đáp án đúng: <b class="text-emerald-700">${escapeHtml(correctOpt ? correctOpt.text : "")}</b></p>
                    </div>`;
                }).join("")}
            </div>`
            : `<p class="test-perfect-note">🎉 Xuất sắc! Bạn trả lời đúng tuyệt đối cả ${total} câu.</p>`;

        dialog.innerHTML = `
            <h2 id="test-heading">Kết quả kiểm tra ${escapeHtml(exam.levelCode)}</h2>
            <p class="test-score-summary">Đúng <b>${correct}/${total}</b> câu (${pct}%)</p>
            ${missedHtml}
            <div class="test-result-actions">
                ${missed.length ? `<button type="button" class="lib-btn-primary" data-retry>Làm lại ${missed.length} câu chưa đúng</button>` : ""}
                <button type="button" class="lib-btn-outline" data-close>Về trang học</button>
            </div>
        `;
        dialog.scrollTop = 0;
        dialog.querySelector("[data-close]").onclick = () => dialog.close();

        dialog.querySelectorAll("[data-result-speak]").forEach((btn) => {
            btn.onclick = () => {
                const item = missed[Number(btn.dataset.resultSpeak)];
                if (!item || !window.MimiAudio) return;
                const reading = engine.getPrimaryReading(item.q.target.reading) || item.q.target.word;
                window.MimiAudio.speakSpecific(reading);
            };
        });

        const retry = dialog.querySelector("[data-retry]");
        if (retry) {
            retry.onclick = () => begin(missed.map((item) => item.q), exam.levelId, exam.levelCode, "Ôn lại câu sai");
        }

        if (window.MimiHomeView) {
            window.MimiHomeView.renderGlobalStats();
            window.MimiHomeView.renderMistakeBanner();
            window.MimiHomeView.renderUnitsList();
        }
        renderHome();
        if (dialog.open) dialog.querySelector("button")?.focus();
    }

    function begin(questions, levelId, levelCode, poolLabel) {
        if (interval) {
            clearInterval(interval);
            interval = null;
        }
        exam = {
            questions,
            picks: [],
            end: Date.now() + 600000,
            done: false,
            levelId,
            levelCode,
            poolLabel
        };
        renderTest();
        interval = setInterval(tick, 500);
        dialog.scrollTop = 0;
        renderHome();
    }

    dialog.onclose = () => {
        if (exam?.done) {
            exam = null;
        }
        renderHome();
    };

    const testStartBtn = byId("test-start");
    if (testStartBtn) {
        testStartBtn.onclick = () => {
            if (state.isLoadingLevel) return;
            const currentLvl = state.currentLevel;
            const levelCode = currentLvl.toUpperCase();

            if (!exam || exam.done || exam.levelId !== currentLvl) {
                const studied = studiedPool();
                const useStudied = studied.length >= 10;
                const pool = useStudied ? studied : getCurrentLevelVocab();
                if (pool.length < 10) return renderHome();

                const picked = engine.shuffle(pool).slice(0, 10);
                const contextCandidates = picked.filter((v) => v.sentence && v.sentence.includes("（　）"));
                const meaningCandidates = picked.filter((v) => !v.sentence || !v.sentence.includes("（　）"));

                const contextItems = contextCandidates.slice(0, 5);
                const remainingItems = [...contextCandidates.slice(5), ...meaningCandidates];

                const contextQs = contextItems.length > 0
                    ? engine.buildQuestions(contextItems, pool, "context_fill")
                    : [];
                const meaningQs = remainingItems.length > 0
                    ? engine.buildQuestions(remainingItems, pool, "listen_meaning")
                    : [];

                const poolLabel = useStudied ? `${levelCode} · Đã học` : `${levelCode} · Ngẫu nhiên`;
                begin(engine.shuffle([...contextQs, ...meaningQs]), currentLvl, levelCode, poolLabel);
            } else {
                tick();
            }
            dialog.showModal();
        };
    }

    window.MimiStudy = { explain, renderHome, renderStreak, readingMarkup, bindSaveButton, recordStudyAnswer };
})();
