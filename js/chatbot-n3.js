(() => {
  const { loadGrammar } = window.MimiGrammarView;
  const { normalizeVi } = window.MimiQuizEngine;
  const suggestions = ['～うちに dùng thế nào?', 'Cho ví dụ về ～ように', 'So sánh ～おかげで và ～せいで'];
  const japanese = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー]/gu;
  const japaneseText = (value) => (value.normalize('NFKC').match(japanese) ?? []).join('');

  function findGrammar(entries, question) {
    const jpQuery = japaneseText(question);
    const romanQuery = ` ${normalizeVi(question)} `;
    const matches = entries.flatMap((entry) => {
      const jpPattern = japaneseText(entry.pattern);
      const romanText = (entry.romaji || '').replace(/^A (.+) B$/, '$1');
      const romanPattern = normalizeVi(romanText);
      const jpIndex = jpQuery.indexOf(jpPattern);
      const romanIndex = romanQuery.indexOf(` ${romanPattern} `);
      const hits = [];
      if (jpPattern && jpIndex >= 0 && (jpPattern.length > 1 || jpPattern === jpQuery)) {
        hits.push({ entry, type: 'jp', start: jpIndex, end: jpIndex + jpPattern.length });
      }
      if (romanPattern && romanIndex >= 0 && (romanPattern.length > 2 || romanQuery === ` ${romanPattern} `)) {
        hits.push({ entry, type: 'romaji', start: romanIndex, end: romanIndex + romanPattern.length + 2 });
      }
      return hits;
    });
    const precise = matches.filter((hit) => !matches.some((other) => (
      hit.type === other.type && other.start <= hit.start && other.end >= hit.end
      && other.end - other.start > hit.end - hit.start
    )));
    precise.sort((a, b) => a.type === b.type ? a.start - b.start : a.type === 'jp' ? -1 : 1);
    return [...new Set(precise.map(({ entry }) => entry))].slice(0, 4);
  }

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function button(label, className) {
    const node = element('button', className, label);
    node.type = 'button';
    return node;
  }

  const host = element('div');
  const shadow = host.attachShadow({ mode: 'open' });
  const style = element('style');
  style.textContent = `
    :host {
      all: initial; color: var(--lib-ink); font: 15px/1.5 system-ui, sans-serif;
      position: fixed; z-index: 25;
      right: max(16px, env(safe-area-inset-right));
      bottom: max(16px, env(safe-area-inset-bottom));
    }
    *, *::before, *::after { box-sizing: border-box; }
    [hidden] { display: none !important; }
    button, input { font: inherit; }
    button { cursor: pointer; }
    button:focus-visible, input:focus-visible { outline: 2px solid var(--lib-rust); outline-offset: 2px; }
    .launcher, .send {
      border: 0; background: var(--lib-pine); color: #fff; font-weight: 650;
      border-radius: 999px; padding: 10px 16px;
    }
    .launcher { display: block; margin-left: auto; box-shadow: 0 5px 18px #172e3a38; }
    .panel {
      display: flex; flex-direction: column; width: min(390px, calc(100vw - 48px));
      height: min(540px, calc(100dvh - 100px)); margin-bottom: 12px;
      border: 1px solid var(--lib-line); border-radius: 20px; overflow: hidden;
      background: var(--lib-paper); box-shadow: 0 14px 42px #172e3a38;
    }
    header, form { display: flex; gap: 8px; align-items: center; padding: 12px; background: var(--lib-paper-card); }
    header { justify-content: space-between; border-bottom: 1px solid var(--lib-line-soft); padding-left: 16px; }
    h2 { margin: 0; font-size: 17px; }
    .close { border: 0; border-radius: 50%; background: var(--lib-paper-soft); color: var(--lib-ink); width: 36px; height: 36px; }
    .log { flex: 1; min-height: 0; overflow: auto; overscroll-behavior: contain; padding: 12px; }
    .message { width: fit-content; max-width: 100%; padding: 9px 12px; margin: 0 0 8px; border-radius: 12px; overflow-wrap: anywhere; background: var(--lib-paper-card); border: 1px solid var(--lib-line-soft); }
    .user { margin-left: auto; background: var(--lib-paper-soft); }
    p { margin: 0; }
    p + p, section + section, section > p, ul { margin-top: 6px; }
    h3 { margin: 0; color: var(--lib-rust); font-size: 15px; }
    ul { margin-bottom: 0; padding-left: 20px; }
    li + li { margin-top: 5px; }
    small { display: block; color: var(--lib-soft); }
    .suggestions { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 8px; }
    .suggestion { border: 1px solid var(--lib-line); background: var(--lib-paper-card); color: var(--lib-rust); border-radius: 999px; padding: 6px 9px; text-align: left; font-size: 13px; }
    form { border-top: 1px solid var(--lib-line-soft); }
    input { min-width: 0; flex: 1; border: 1px solid var(--lib-line); padding: 8px 10px; border-radius: 10px; color: var(--lib-ink); background: var(--lib-paper-card); }
    .send:disabled, .suggestion:disabled { cursor: wait; opacity: .65; }
    @media (max-width: 420px) { input { font-size: 16px; } }
  `;
  const panel = element('section', 'panel');
  panel.id = 'chatbot-n3-panel';
  panel.hidden = true;
  panel.lang = 'vi';
  const header = element('header');
  const heading = element('h2', '', 'Trợ lý ngữ pháp N3');
  heading.id = 'chatbot-n3-heading';
  panel.setAttribute('aria-labelledby', heading.id);
  const close = button('×', 'close');
  close.setAttribute('aria-label', 'Đóng chat');
  header.append(heading, close);
  const log = element('div', 'log');
  log.setAttribute('role', 'log');
  log.setAttribute('aria-label', 'Cuộc trò chuyện');
  log.tabIndex = 0;
  const form = element('form');
  const input = element('input');
  input.type = 'text';
  input.placeholder = 'Nhập mẫu câu hoặc romaji';
  input.setAttribute('aria-label', 'Câu hỏi ngữ pháp');
  input.autocomplete = 'off';
  input.maxLength = 300;
  const send = button('Gửi', 'send');
  send.type = 'submit';
  form.append(input, send);
  const launcher = button('Chat ngữ pháp N3', 'launcher');
  launcher.lang = 'vi';
  launcher.setAttribute('aria-controls', panel.id);

  function setOpen(open) {
    panel.hidden = !open;
    launcher.setAttribute('aria-expanded', String(open));
    (open ? input : launcher).focus();
  }

  launcher.setAttribute('aria-expanded', 'false');
  launcher.addEventListener('click', () => setOpen(panel.hidden));
  close.addEventListener('click', () => setOpen(false));
  shadow.addEventListener('keydown', (event) => {
    event.stopPropagation();
    if (event.key === 'Escape' && !panel.hidden && !event.isComposing) setOpen(false);
  });

  function addMessage(text, className = '') {
    const message = element('div', `message ${className}`.trim());
    if (text) message.append(element('p', '', text));
    log.append(message);
    return message;
  }

  function renderEntry(entry, mode) {
    const section = element('section');
    const title = element('h3', '', entry.pattern);
    title.lang = 'ja';
    section.append(title);
    if (mode === 'summary' && entry.usage) section.append(element('p', '', entry.usage));
    if (mode !== 'examples' && entry.rule) {
      const formation = element('p', '', 'Cấu trúc: ');
      formation.append(element('span', '', entry.rule));
      section.append(formation);
    }
    if (mode !== 'formation') {
      const examples = [
        { jp: entry.example, vi: entry.translation },
        ...(Array.isArray(entry.examples) ? entry.examples : [])
      ].filter(example => example.jp);
      const list = element('ul');
      for (const example of examples.slice(0, mode === 'examples' ? 4 : 1)) {
        const item = element('li');
        const sentence = element('span', '', example.jp);
        sentence.lang = 'ja';
        item.append(sentence);
        if (example.vi) item.append(element('small', '', example.vi));
        list.append(item);
      }
      if (list.childElementCount) section.append(list);
    }
    return section;
  }

  addMessage('Bạn muốn tra mẫu ngữ pháp nào? Nhập mẫu tiếng Nhật hoặc romaji.');
  const prompts = element('div', 'suggestions');
  for (const suggestion of suggestions) {
    const prompt = button(suggestion, 'suggestion');
    prompt.addEventListener('click', () => ask(suggestion));
    prompts.append(prompt);
  }
  log.append(prompts);

  let lastMatches = [];
  let pending = false;

  async function ask(question) {
    if (!question || pending) return;
    pending = true;
    send.disabled = true;
    for (const prompt of prompts.children) prompt.disabled = true;
    addMessage(question, 'user');
    const status = addMessage('Đang tra dữ liệu…');
    log.scrollTop = log.scrollHeight;
    try {
                const response = await fetch(
            "https://mimikara-chat.letu112233998877.workers.dev/chat",
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ question }),
            }
          );

          const data = await response.json();
          addMessage(response.ok ? data.answer : data.error);
    } catch {
      addMessage('Mình chưa kết nối được với Gemini. Bạn thử lại nhé..');
    } finally {
      status.remove();
      pending = false;
      send.disabled = false;
      for (const prompt of prompts.children) prompt.disabled = false;
      log.scrollTop = log.scrollHeight;
    }
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const question = input.value.trim();
    if (!question || pending) return;
    input.value = '';
    input.focus();
    ask(question);
  });

  panel.append(header, log, form);
  shadow.append(style, panel, launcher);
  if (document.body) document.body.append(host);
  else document.addEventListener('DOMContentLoaded', () => document.body.append(host), { once: true });
})();
