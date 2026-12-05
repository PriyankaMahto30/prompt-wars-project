const PRACTICE_ARRAY = [3, 8, 12, 17, 23, 31, 38, 42, 56];
const STORAGE_KEY = 'tdt_run_id';

const BUDDIES = [
  { id: 'bolt', name: 'Bolt', emoji: '🤖' },
  { id: 'fern', name: 'Fern', emoji: '🦊' },
  { id: 'pip', name: 'Pip', emoji: '🐧' },
  { id: 'byte', name: 'Byte', emoji: '🎮' },
  { id: 'orla', name: 'Orla', emoji: '🦉✨' },
];

const els = {
  arrayGrid: document.getElementById('array-grid'),
  buddyOptions: document.getElementById('buddy-options'),
  turnDots: document.getElementById('turn-dots'),
  hintDots: document.getElementById('hint-dots'),
  meterStatus: document.getElementById('meter-status'),
  chatLog: document.getElementById('chat-log'),
  loadingBanner: document.getElementById('loading-banner'),
  errorBanner: document.getElementById('error-banner'),
  summaryCard: document.getElementById('summary-card'),
  summaryHeading: document.getElementById('summary-heading'),
  summaryReason: document.getElementById('summary-reason'),
  summaryCheckpoints: document.getElementById('summary-checkpoints'),
  summaryNextStep: document.getElementById('summary-next-step'),
  answerForm: document.getElementById('answer-form'),
  answerInput: document.getElementById('answer-input'),
  submitBtn: document.getElementById('submit-btn'),
  showSolutionBtn: document.getElementById('show-solution-btn'),
  newRunBtn: document.getElementById('new-run-btn'),
  charCounter: document.getElementById('char-counter'),
};

let state = {
  runId: null,
  selectedBuddy: 'bolt',
  view: {
    turn: 0,
    maxTurns: 3,
    hintsUsed: 0,
    maxHints: 2,
    done: false,
    label: null,
    buddyId: 'bolt',
    messages: [],
    summary: null,
    solution: null,
    teachAttempts: 0,
  },
  busy: false,
};

function renderPracticeArray() {
  els.arrayGrid.replaceChildren();
  PRACTICE_ARRAY.forEach((val, idx) => {
    const cell = document.createElement('div');
    cell.className = 'array-cell';
    cell.setAttribute('role', 'listitem');

    const valEl = document.createElement('span');
    valEl.className = 'array-val';
    valEl.textContent = String(val);

    const idxEl = document.createElement('span');
    idxEl.className = 'array-idx';
    idxEl.textContent = `index ${idx}`;

    cell.append(valEl, idxEl);
    els.arrayGrid.appendChild(cell);
  });
}

function renderBuddies() {
  const locked = Boolean(state.runId);
  els.buddyOptions.replaceChildren();

  for (const buddy of BUDDIES) {
    const label = document.createElement('label');
    label.className = 'buddy-option';

    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.name = 'buddy';
    radio.value = buddy.id;
    radio.checked = state.selectedBuddy === buddy.id;
    radio.disabled = locked;
    radio.addEventListener('change', () => {
      state.selectedBuddy = buddy.id;
    });

    const text = document.createElement('span');
    text.textContent = `${buddy.emoji} ${buddy.name}`;

    label.append(radio, text);
    els.buddyOptions.appendChild(label);
  }
}

function renderDots(container, filledCount, totalCount) {
  container.replaceChildren();
  for (let i = 0; i < totalCount; i += 1) {
    const dot = document.createElement('span');
    dot.className = i < filledCount ? 'dot filled' : 'dot';
    container.appendChild(dot);
  }
}

function formatTutorHeader(msg) {
  if (msg.kind === 'hint') {
    const base = `Hint ${msg.hintNumber || 1}`;
    return msg.fallback
      ? `${base} (fallback mode: AI unavailable, rule-based reply)`
      : base;
  }
  if (msg.kind === 'clarification') return 'Clarifying question';
  if (msg.kind === 'redirect') return 'Stay on track';
  if (msg.kind === 'solution') return 'Worked solution';
  if (msg.kind === 'complete') return 'Tutor';
  return 'Tutor';
}

function renderMessages() {
  els.chatLog.replaceChildren();
  const messages = state.view.messages || [];

  for (const msg of messages) {
    const card = document.createElement('div');
    card.className = `chat-msg ${msg.role === 'learner' ? 'learner' : 'tutor'}`;

    const header = document.createElement('div');
    header.className = 'chat-msg-header';
    header.textContent = msg.role === 'learner' ? 'You' : formatTutorHeader(msg);

    const body = document.createElement('div');
    body.className = 'chat-msg-body';
    body.textContent = msg.text;

    card.append(header, body);
    els.chatLog.appendChild(card);
  }
}

function renderSummary() {
  const summary = state.view.summary;
  if (!state.view.done || !summary) {
    els.summaryCard.classList.add('hidden');
    return;
  }

  els.summaryCard.classList.remove('hidden');
  els.summaryHeading.textContent = `Summary: ${summary.label}`;
  els.summaryReason.textContent = summary.reason;

  els.summaryCheckpoints.replaceChildren();
  for (const cp of summary.checkpoints) {
    const li = document.createElement('li');
    const prefix = cp.met ? '✓ Demonstrated' : '○ Not shown';
    li.textContent = `${prefix}: ${cp.description}`;
    els.summaryCheckpoints.appendChild(li);
  }

  els.summaryNextStep.textContent = `Next step: ${summary.nextStep}`;
}

function renderControls() {
  const { turn, maxTurns, hintsUsed, maxHints, done } = state.view;
  renderDots(els.turnDots, turn, maxTurns);
  renderDots(els.hintDots, hintsUsed, maxHints);
  els.meterStatus.textContent = `Turn ${turn} of ${maxTurns} · Hints ${hintsUsed} of ${maxHints}`;

  els.loadingBanner.classList.toggle('hidden', !state.busy);

  const inputDisabled = state.busy || done;
  els.answerInput.disabled = inputDisabled;
  els.submitBtn.disabled = inputDisabled;
  els.showSolutionBtn.disabled = inputDisabled;

  els.submitBtn.classList.toggle('hidden', done);
  els.showSolutionBtn.classList.toggle('hidden', done);
  els.newRunBtn.classList.toggle('hidden', !state.runId);
  els.answerInput.parentElement.querySelector('label').classList.toggle('hidden', done);
  els.answerInput.classList.toggle('hidden', done);
  els.charCounter.classList.toggle('hidden', done);
}

function renderAll() {
  renderBuddies();
  renderMessages();
  renderSummary();
  renderControls();
}

function showError(message) {
  if (!message) {
    els.errorBanner.classList.add('hidden');
    els.errorBanner.textContent = '';
    return;
  }
  els.errorBanner.textContent = message;
  els.errorBanner.classList.remove('hidden');
}

async function apiPost(payload) {
  const res = await fetch('/api/tutor', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

async function ensureRunStarted() {
  if (state.runId) return state.runId;
  const data = await apiPost({ action: 'start', buddyId: state.selectedBuddy });
  state.runId = data.runId;
  state.view = data.view;
  localStorage.setItem(STORAGE_KEY, data.runId);
  return data.runId;
}

async function handleSubmit(event) {
  event.preventDefault();
  if (state.busy || state.view.done) return;

  showError('');
  state.busy = true;
  renderControls();

  try {
    const runId = await ensureRunStarted();
    const text = els.answerInput.value;
    const data = await apiPost({
      action: 'turn',
      runId,
      turn: state.view.turn,
      text,
    });
    state.view = data.view;
    els.answerInput.value = '';
    els.charCounter.textContent = '0 / 1500';
  } catch (err) {
    showError(err.message);
  } finally {
    state.busy = false;
    renderAll();
  }
}

async function handleShowSolution() {
  if (state.busy || state.view.done) return;

  showError('');
  state.busy = true;
  renderControls();

  try {
    const runId = await ensureRunStarted();
    const data = await apiPost({
      action: 'show_solution',
      runId,
      turn: state.view.turn,
    });
    state.view = data.view;
  } catch (err) {
    showError(err.message);
  } finally {
    state.busy = false;
    renderAll();
  }
}

function handleNewRun() {
  localStorage.removeItem(STORAGE_KEY);
  state.runId = null;
  state.view = {
    turn: 0,
    maxTurns: 3,
    hintsUsed: 0,
    maxHints: 2,
    done: false,
    label: null,
    buddyId: state.selectedBuddy,
    messages: [],
    summary: null,
    solution: null,
    teachAttempts: 0,
  };
  els.answerInput.value = '';
  els.charCounter.textContent = '0 / 1500';
  showError('');
  renderAll();
}

async function restoreOpenRun() {
  const savedId = localStorage.getItem(STORAGE_KEY);
  if (!savedId) return;

  try {
    const res = await fetch(`/api/tutor?runId=${encodeURIComponent(savedId)}`);
    if (!res.ok) {
      localStorage.removeItem(STORAGE_KEY);
      return;
    }
    const data = await res.json();
    state.runId = data.runId;
    state.view = data.view;
    state.selectedBuddy = data.view.buddyId || 'bolt';
    renderAll();
  } catch {
    // Keep clean initial state if restore fails
  }
}

els.answerInput.addEventListener('input', () => {
  els.charCounter.textContent = `${els.answerInput.value.length} / 1500`;
});

els.answerForm.addEventListener('submit', handleSubmit);
els.showSolutionBtn.addEventListener('click', handleShowSolution);
els.newRunBtn.addEventListener('click', handleNewRun);

renderPracticeArray();
renderAll();
restoreOpenRun();
