(() => {
    const { state, escapeHtml, getCurrentLevelUnits } = MimiAppState;
    const { getPrimaryReading, shuffle } = MimiQuizEngine;
    const audio = MimiAudio;
    const byId = id => document.getElementById(id);
    const dialog = byId("dictation-dialog");
    const answer = byId("dictation-answer");
    const check = byId("dictation-check");
    const next = byId("dictation-next");
    const play = byId("dictation-play");
    const audioStatus = byId("dictation-audio-status");
    const feedback = byId("dictation-feedback");
    const retry = byId("dictation-retry");
    let session;
    let composing = false;

    function normalizeKana(value) {
        return value.normalize("NFKC").trim().replace(/[ァ-ヶヽヾ]/g,
            character => String.fromCharCode(character.charCodeAt(0) - 0x60));
    }

    function start(items, source) {
        if (dialog.open) return;
        const questions = items.map(item => ({ item, reading: getPrimaryReading(item.reading) }))
            .filter(question => question.reading);
        if (!questions.length) return;
        begin(shuffle(questions).slice(0, 10), source);
        dialog.showModal();
        play.focus();
    }

    function begin(questions, source) {
        session = { questions, source, index: 0, missed: [] };
        byId("dictation-source").textContent = source;
        byId("dictation-question").hidden = false;
        byId("dictation-results").hidden = true;
        renderQuestion();
    }

    function renderQuestion() {
        audio.stop();
        composing = false;
        const total = session.questions.length;
        byId("dictation-progress").textContent = "Câu " + (session.index + 1) + "/" + total;
        audioStatus.hidden = true;
        audioStatus.textContent = "";
        feedback.replaceChildren();
        answer.value = "";
        answer.readOnly = false;
        check.hidden = false;
        next.hidden = true;
        next.textContent = session.index + 1 === total ? "Xem kết quả" : "Câu tiếp theo";
    }

    function playReading(rate) {
        if (!dialog.open || byId("dictation-question").hidden) return;
        const question = session.questions[session.index];
        audioStatus.hidden = true;
        audioStatus.textContent = "";
        function reportAudioIssue() {
            if (!dialog.open || session?.questions[session.index] !== question) return;
            audioStatus.hidden = false;
            audioStatus.textContent = "Không phát được âm thanh. Hãy kiểm tra giọng đọc tiếng Nhật trên thiết bị rồi thử lại.";
        }
        audio.speakSpecific(question.reading, {
            rate, onUnsupported: reportAudioIssue, onBlocked: reportAudioIssue, onError: reportAudioIssue
        });
    }

    function showResults() {
        audio.stop();
        byId("dictation-question").hidden = true;
        byId("dictation-results").hidden = false;
        const total = session.questions.length;
        const score = byId("dictation-score");
        score.textContent = "Bạn viết đúng " + (total - session.missed.length) + "/" + total + " từ.";
        byId("dictation-misses").innerHTML = session.missed.map(({ item, reading, entered }) =>
            `<li><div><strong lang="ja">${escapeHtml(item.word)}</strong> · ${escapeHtml(item.meaning)}
                <br>Bạn gõ <span lang="ja">${escapeHtml(entered)}</span> · Đáp án <strong lang="ja">${escapeHtml(reading)}</strong></div></li>`).join("");
        retry.hidden = !session.missed.length;
        score.focus();
    }

    play.onclick = () => playReading(audio.NORMAL_RATE);
    byId("dictation-slow").onclick = () => playReading(audio.SLOW_RATE);
    answer.addEventListener("compositionstart", () => { composing = true; });
    answer.addEventListener("compositionend", () => { composing = false; });
    byId("dictation-answer-form").onsubmit = event => {
        event.preventDefault();
        if (composing || answer.readOnly) return;
        const entered = answer.value.trim();
        if (!entered) {
            feedback.textContent = "Hãy nhập cách đọc trước khi kiểm tra.";
            answer.focus();
            return;
        }
        const question = session.questions[session.index];
        const correct = normalizeKana(entered) === normalizeKana(question.reading);
        MimiStudy.recordStudyAnswer();
        if (!correct) session.missed.push({ ...question, entered });
        feedback.innerHTML = `<strong>${correct ? "✓ Chính xác!" : "Chưa đúng."}</strong>
            <span lang="ja">${escapeHtml(question.reading)}</span>
            · ${escapeHtml(question.item.meaning)}`;
        answer.readOnly = true;
        next.hidden = false;
        next.focus();
        check.hidden = true;
    };

    next.onclick = () => {
        if (!answer.readOnly) return;
        if (session.index + 1 === session.questions.length) {
            showResults();
        } else {
            session.index++;
            renderQuestion();
            play.focus();
        }
    };
    retry.onclick = () => {
        const { missed, source } = session;
        begin(missed, source);
        play.focus();
    };
    dialog.addEventListener("close", () => {
        if (dialog.open) return;
        audio.stop();
        session = null;
    });
    byId("units-container").addEventListener("click", event => {
        const button = event.target.closest("[data-dictation-unit]");
        if (!button || state.isLoadingLevel) return;
        const unit = getCurrentLevelUnits().find(item => item.id === button.dataset.dictationUnit);
        if (unit) start(unit.items, unit.code + " · " + state.currentLevel.toUpperCase());
    });

    window.MimiDictation = { start };
})();
