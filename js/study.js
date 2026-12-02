(() => {
    const { state, escapeHtml, getCurrentLevelVocab, getCurrentLevelUnits } = MimiAppState;
    const storage = MimiStorage;
    const engine = MimiQuizEngine;
    const byId = id => document.getElementById(id);
    const savedDialog = byId("saved-vocab-dialog");
    const savedList = byId("saved-vocab-list");
    const savedStart = byId("saved-vocab-start");
    const savedDictation = byId("saved-dictation-start");

    function explain(sentence, chosen, correct) {
        const detail = [
            "Giải thích lỗi trong 1–2 câu tiếng Việt.",
            "Đề: " + sentence, "Trả lời: " + chosen, "Đáp án: " + correct
        ].join("\n");
        document.dispatchEvent(new CustomEvent("mimi-explain", { detail }));
    }

    function learnedIds() {
        return new Set([...storage.getMasteredIds(), ...storage.getWrongIds()]);
    }

    function dueItems() {
        const schedule = storage.getReviewSchedule();
        const known = learnedIds();
        const now = Date.now();
        return getCurrentLevelVocab().filter(item => {
            const review = schedule[item.id];
            return review ? review.due <= now : known.has(item.id);
        });
    }

    function studiedPool() {
        const known = learnedIds();
        return getCurrentLevelUnits().filter(unit => unit.items.some(item => known.has(item.id)))
            .flatMap(unit => unit.items);
    }

    function renderStreak() {
        const { current, best, studiedToday } = storage.getStudyStreak();
        byId("streak-current").textContent = current + " ngày";
        byId("streak-best").textContent = best + " ngày";
        let note = "Trả lời một câu để bắt đầu chuỗi ngày học.";
        if (studiedToday) note = "Đã ghi nhận hôm nay. Hẹn bạn ngày mai!";
        else if (current) note = "Trả lời một câu hôm nay để nối tiếp chuỗi.";
        byId("streak-note").textContent = note;
    }

    function recordStudyAnswer() {
        if (storage.recordStudyDay()) renderStreak();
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

    function renderHome() {
        renderStreak();
        const count = dueItems().length;
        const level = state.currentLevel.toUpperCase();
        byId("due-text").textContent = count ? level + " · " + count + " từ đến lượt ôn." : level + " · Chưa có từ đến hạn.";
        byId("due-start").disabled = !count;
        byId("mini-test-card").hidden = level !== "N3";
        const ready = level === "N3" && studiedPool().length >= 10;
        byId("test-start").disabled = !ready;
        byId("test-note").textContent = ready ? "10 câu từ các unit bạn đã học." : "Làm một câu trong unit N3 để mở bài kiểm tra.";
        const saved = savedVocab();
        byId("saved-vocab-count").textContent = state.isLoadingLevel
            ? "Đang tải từ vựng…"
            : level + " · " + saved.length + " từ đã lưu.";
        byId("saved-vocab-open").disabled = state.isLoadingLevel;
        if (savedDialog.open) renderSavedVocab(saved);
    }

    function savedVocab() {
        const ids = new Set(storage.getSavedVocabIds());
        return getCurrentLevelVocab().filter(item => ids.has(Number(item.id)));
    }

    function bindSaveButton(itemId) {
        const id = Number(itemId);
        const button = byId("save-vocab");
        const status = byId("save-vocab-status");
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
        byId("saved-vocab-heading").textContent = "Từ vựng đã lưu · " + state.currentLevel.toUpperCase();
        byId("saved-vocab-message").textContent = items.length
            ? items.length + " từ đã lưu."
            : "Chọn Lưu từ sau khi trả lời để thêm từ vào đây.";
        savedStart.disabled = !items.length || state.isLoadingLevel;
        savedDictation.disabled = !items.length || state.isLoadingLevel;
        savedList.innerHTML = items.map(item => `
            <li>
                <span><strong lang="ja">${escapeHtml(item.word)}</strong> <span lang="ja">${escapeHtml(item.reading)}</span><br>${escapeHtml(item.meaning)}</span>
                <button type="button" class="lib-btn-outline" data-saved-id="${item.id}" aria-label="Bỏ lưu ${escapeHtml(item.word)}">Bỏ lưu</button>
            </li>`).join("");
    }

    byId("saved-vocab-open").onclick = () => {
        if (state.isLoadingLevel) return;
        renderSavedVocab(savedVocab());
        savedDialog.showModal();
    };

    savedList.onclick = event => {
        const button = event.target.closest("[data-saved-id]");
        if (!button) return;
        const index = Array.from(savedList.children).indexOf(button.closest("li"));
        if (!storage.setVocabSaved(button.dataset.savedId, false)) {
            byId("saved-vocab-message").textContent = "Không thể bỏ lưu từ này.";
            return;
        }
        renderHome();
        const next = savedList.children[Math.min(index, savedList.children.length - 1)];
        (next?.querySelector("button") || savedDialog.querySelector("form button")).focus();
    };

    savedStart.onclick = () => {
        if (state.isLoadingLevel) return;
        const items = savedVocab();
        if (!items.length) return renderHome();
        savedDialog.close();
        MimiQuizController.launchQuiz(items, {
            label: "Ôn từ đã lưu " + state.currentLevel.toUpperCase(),
            levelId: state.currentLevel, sourceItems: items, studyMode: state.studyMode
        });
    };

    savedDictation.onclick = () => {
        if (state.isLoadingLevel) return;
        const items = savedVocab();
        if (!items.length) return renderHome();
        savedDialog.close();
        MimiDictation.start(items, "Từ đã lưu · " + state.currentLevel.toUpperCase());
    };

    byId("due-start").onclick = () => {
        if (state.isLoadingLevel) return;
        const items = dueItems();
        if (!items.length) return renderHome();
        MimiQuizController.launchQuiz(items, {
            label: "Ôn từ đến hạn " + state.currentLevel.toUpperCase(),
            levelId: state.currentLevel, sourceItems: items, studyMode: state.studyMode,
            isDailyReview: true
        });
    };
    window.addEventListener("focus", renderHome);
    window.addEventListener("storage", renderHome);

    function readingMarkup(unit) {
        const story = unit.level === "n3" && MimiReadings[unit.id];
        if (!story) return "";
        const annotated = escapeHtml(story.passage).replace(/\[([^|\]]+)\|([^\]]+)\]/g,
            (_, word, meaning) => '<button type="button" class="reading-word" data-meaning="' + meaning + '">' + word + '</button>');
        const choices = engine.shuffle([story.answer, ...story.others]).map(choice =>
            '<button type="button" class="lib-btn-outline" data-reading-choice>' + escapeHtml(choice) + '</button>').join("");
        return `<details class="unit-reading" data-unit="${escapeHtml(unit.id)}">
            <summary>Bài đọc · ${escapeHtml(story.title)}</summary>
            <p lang="ja">${annotated}</p>
            <p class="reading-gloss" role="status">Chạm vào từ gạch chân để xem nghĩa.</p>
            <strong>${escapeHtml(story.question)}</strong><div class="study-choices">${choices}</div>
            <p class="reading-result" role="status"></p></details>`;
    }
    byId("units-container").addEventListener("click", event => {
        const btn = event.target.closest("button");
        const block = btn?.closest(".unit-reading");
        if (!block) return;
        if (btn.dataset.meaning) {
            block.querySelector(".reading-gloss").textContent = btn.textContent + " — " + btn.dataset.meaning;
        } else if (btn.hasAttribute("data-reading-choice")) {
            recordStudyAnswer();
            const answer = MimiReadings[block.dataset.unit].answer;
            block.querySelector(".reading-result").textContent = btn.textContent === answer ? "✓ Chính xác!" : "Đáp án đúng là " + answer;
        }
    });

    const dialog = document.createElement("dialog");
    dialog.className = "study-dialog";
    dialog.setAttribute("aria-labelledby", "test-heading");
    document.body.append(dialog);
    let exam;
    let interval;

    function renderTest() {
        const questions = exam.questions.map((q, index) => {
            const prompt = q.mode === "context_fill" ? q.target.sentence : q.target.word + " — chọn nghĩa";
            const options = q.options.map((o, i) => `<label><input type="radio" name="q${index}" value="${i}"> ${escapeHtml(o.text)}</label>`).join("");
            return `<fieldset><legend>${index + 1}. ${escapeHtml(prompt)}</legend>${options}</fieldset>`;
        }).join("");
        dialog.innerHTML = `<h2 id="test-heading">Kiểm tra từ vựng N3</h2><div class="test-toolbar"><span id="test-clock" role="timer"></span><button type="button" class="lib-btn-outline" data-hide>Ẩn bài</button></div>
            <form>${questions}<button class="lib-btn-primary">Nộp bài</button></form>`;
        dialog.querySelector("form").onsubmit = event => { event.preventDefault(); finish(); };
        dialog.querySelector("[data-hide]").onclick = () => dialog.close();
        dialog.querySelector("form").onchange = event => {
            if (Date.now() >= exam.end) return finish();
            exam.picks[Number(event.target.name.slice(1))] = Number(event.target.value);
            recordStudyAnswer();
        };
        tick();
    }

    function tick() {
        const seconds = Math.ceil((exam.end - Date.now()) / 1000);
        if (seconds <= 0) return finish();
        byId("test-clock").textContent = "Còn " + Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
    }

    function finish() {
        if (!exam || exam.done) return;
        clearInterval(interval);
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
        dialog.innerHTML = `<h2 id="test-heading">Kết quả kiểm tra N3</h2><p>${total - missed.length}/${total} câu đúng</p>
            ${missed.map(({q, picked}) => `<p><b>${escapeHtml(q.target.word)}</b> · ${escapeHtml(q.target.meaning)}<br>Bạn chọn: ${escapeHtml(picked?.text || "Chưa trả lời")} · Đáp án: ${escapeHtml(q.options.find(o => o.isCorrect).text)}</p>`).join("")}
            ${missed.length ? '<button class="lib-btn-primary" data-retry>Làm lại ' + missed.length + ' câu chưa đúng</button>' : ""}
            <button class="lib-btn-outline" data-close>Về trang học</button>`;
        dialog.scrollTop = 0;
        dialog.querySelector("[data-close]").onclick = () => dialog.close();
        const retry = dialog.querySelector("[data-retry]");
        if (retry) retry.onclick = () => begin(missed.map(item => item.q));
        renderHome();
        if (dialog.open) dialog.querySelector("button").focus();
    }

    function begin(questions) {
        exam = { questions, picks: [], end: Date.now() + 600000, done: false };
        renderTest();
        interval = setInterval(tick, 500);
        dialog.scrollTop = 0;
        byId("test-start").textContent = "Tiếp tục bài kiểm tra";
    }
    dialog.onclose = () => {
        if (exam?.done) {
            exam = null;
            byId("test-start").textContent = "Làm bài 10 phút";
        }
    };
    byId("test-start").onclick = () => {
        if (state.currentLevel !== "n3" || state.isLoadingLevel) return;
        if (!exam) {
            const pool = studiedPool();
            if (pool.length < 10) return renderHome();
            const picked = engine.shuffle(pool).slice(0, 10);
            const context = engine.buildQuestions(picked.slice(0, 5), pool, "context_fill");
            const meaning = engine.buildQuestions(picked.slice(5), pool, "listen_meaning");
            begin(engine.shuffle([...context, ...meaning]));
        } else if (!exam.done) tick();
        dialog.showModal();
    };
    window.MimiStudy = { explain, renderHome, readingMarkup, bindSaveButton, recordStudyAnswer };
})();
