const PRACTICE_ARRAY = [3, 8, 12, 17, 23, 31, 38, 42, 56];
const STORAGE_KEY = 'tdt_active_run';
const STREAK_KEY = 'tdt_non_mastery_streak';
const STREAK_COUNTED_KEY = 'tdt_streak_counted_run';
const THEME_KEY = 'tdt_theme';
const DEMO_KEY = 'tdt_seen_demo';

const INTEREST_OPTIONS = ['Football', 'Music', 'Games', 'Cooking'];

const SUBTOPICS = [
  { id: 'overview', label: '1. What is Binary Search?', prompt: 'What is Binary Search and how does it work?' },
  { id: 'sorted', label: '2. Why Sorted Input Matters', prompt: 'Why must the array be sorted in ascending order?' },
  { id: 'mid', label: '3. Finding mid = floor((low + high) / 2)', prompt: 'How is mid calculated?' },
  { id: 'updates', label: '4. Updating low & high', prompt: 'How do low and high update?' },
  { id: 'stop', label: '5. Stopping & Absent Target', prompt: 'When does the search stop?' },
  { id: 'complexity', label: '6. Time O(log n) & Space O(1)', prompt: 'What is the time and space complexity?' },
];

const PICTORIAL_STEPS = [
  {
    title: '1. Sorted Array',
    cells: [
      { label: '2', cls: '' },
      { label: '5', cls: '' },
      { label: '9', cls: '' },
      { label: '14', cls: '' },
      { label: '21', cls: '' },
    ],
    caption: 'Values must be sorted in ascending order.',
  },
  {
    title: '2. low, mid, high',
    cells: [
      { label: 'L', cls: '' },
      { label: '·', cls: '' },
      { label: 'M', cls: 'mid' },
      { label: '·', cls: '' },
      { label: 'H', cls: '' },
    ],
    caption: 'mid = floor((low + high) / 2)',
  },
  {
    title: '3. Discard Half',
    cells: [
      { label: '·', cls: 'dim' },
      { label: '·', cls: 'dim' },
      { label: 'M', cls: 'dim' },
      { label: 'L', cls: '' },
      { label: 'H', cls: '' },
    ],
    caption: 'If array[mid] < target, set low = mid + 1 (or high = mid - 1 if greater).',
  },
  {
    title: '4. Target Found',
    cells: [
      { label: '·', cls: 'dim' },
      { label: '·', cls: 'dim' },
      { label: '·', cls: 'dim' },
      { label: 'M=T', cls: 'mid' },
      { label: '·', cls: 'dim' },
    ],
    caption: 'Stop immediately when array[mid] equals the target.',
  },
  {
    title: '5. Absent Target',
    cells: [
      { label: 'H', cls: '' },
      { label: 'L', cls: '' },
      { label: '·', cls: 'dim' },
      { label: '·', cls: 'dim' },
      { label: '·', cls: 'dim' },
    ],
    caption: 'If low > high, the target is not in the array.',
  },
];

const DEMO_STEPS = [
  {
    heading: '1. The Practice Problem',
    body: 'On the left, you will see the sorted array and target 31, plus a pictorial walkthrough of Binary Search concepts.',
  },
  {
    heading: '2. Choose Your Buddy & Preferences',
    body: 'Pick a study buddy, optional interests (like Football or Music) to personalize examples, and a starting estimate to adapt pacing.',
  },
  {
    heading: '3. 3-Turn Guided Trace',
    body: 'Explain your trace in up to 3 turns. The tutor gives up to 2 hints without spoiling the answer, or you can click Show Solution anytime.',
  },
  {
    heading: '4. AI Study Chatbot (Right Panel)',
    body: 'Ask unlimited conceptual questions or click quick-question chips in the right-hand AI Chatbot without using your 3 trace turns.',
  },
  {
    heading: '5. Teach It Back & Review',
    body: 'After your summary, teach Binary Search back to your buddy (with optional local video and spoken follow-up) and get a custom practice check.',
  },
];

const BUDDIES = [
  { id: 'bolt', name: 'Bolt', title: 'Bolt the robot', emoji: '🤖' },
  { id: 'fern', name: 'Fern', title: 'Fern the fox', emoji: '🦊' },
  { id: 'pip', name: 'Pip', title: 'Pip the penguin', emoji: '🐧' },
  { id: 'byte', name: 'Byte', title: 'Byte the arcade buddy', emoji: '🎮' },
  { id: 'orla', name: 'Orla', title: 'Orla the wizard owl', emoji: '🦉✨' },
];

const TEACH_CHECKLIST_LABELS = [
  ['sorted', 'Why the array must be sorted'],
  ['mid_formula', 'How the middle index is calculated'],
  ['discard_half', 'Why one half can be discarded'],
  ['update_bounds', 'How low and high are updated'],
  ['stop_condition', 'When the search stops'],
];

const REVIEW_CHAPTERS = [
  {
    timestamp: '0:00',
    seconds: 0,
    title: 'Why the array must be sorted',
    caption:
      'Binary Search works on a collection sorted in ascending order. Instead of checking every element, it keeps halving the search range.',
    activeBars: [0, 1, 2, 3, 4, 5, 6],
  },
  {
    timestamp: '0:12',
    seconds: 12,
    title: 'Finding the middle',
    caption:
      'Start with low at the first index and high at the last index. Then mid = floor((low + high) / 2).',
    activeBars: [0, 3, 6],
  },
  {
    timestamp: '0:24',
    seconds: 24,
    title: 'Comparing and discarding',
    caption:
      'Compare array[mid] with the target. If equal, you have found it. Otherwise one half can be discarded.',
    activeBars: [3, 4, 5, 6],
  },
  {
    timestamp: '0:36',
    seconds: 36,
    title: 'Updating low and high',
    caption:
      'Middle smaller than the target: low = mid + 1. Middle greater than the target: high = mid - 1.',
    activeBars: [4, 5],
  },
  {
    timestamp: '0:48',
    seconds: 48,
    title: 'When the search stops',
    caption:
      'Repeat while low <= high. Stop when the target is found. If low becomes greater than high, it is not present.',
    activeBars: [4],
  },
];

const DEFAULT_QUESTION_OPTIONS = [
  'How is mid calculated?',
  'How do low and high update?',
  'Why must the array be sorted?',
  'When does the search stop?',
  'What is the time & space complexity?',
  'Walk me through Step 1 slowly',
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
  teachBackMount: document.getElementById('teach-back-mount'),
  reviewLessonMount: document.getElementById('review-lesson-mount'),
  answerForm: document.getElementById('answer-form'),
  answerInput: document.getElementById('answer-input'),
  submitBtn: document.getElementById('submit-btn'),
  showSolutionBtn: document.getElementById('show-solution-btn'),
  newRunBtn: document.getElementById('new-run-btn'),
  charCounter: document.getElementById('char-counter'),
  chatbotLog: document.getElementById('chatbot-log'),
  chatbotChips: document.getElementById('chatbot-chips'),
  chatbotForm: document.getElementById('chatbot-form'),
  chatbotInput: document.getElementById('chatbot-input'),
  chatbotSendBtn: document.getElementById('chatbot-send-btn'),
  chatbotClearBtn: document.getElementById('chatbot-clear-btn'),
  themeToggleBtn: document.getElementById('theme-toggle-btn'),
  showDemoBtn: document.getElementById('show-demo-btn'),
  subtopicsToggleBtn: document.getElementById('subtopics-toggle-btn'),
  subtopicsList: document.getElementById('subtopics-list'),
  pictorialWalkthrough: document.getElementById('pictorial-walkthrough'),
  interestOptions: document.getElementById('interest-options'),
  startingEstimate: document.getElementById('starting-estimate'),
  demoModal: document.getElementById('demo-modal'),
  demoSkipBtn: document.getElementById('demo-skip-btn'),
  demoStepCounter: document.getElementById('demo-step-counter'),
  demoStepHeading: document.getElementById('demo-step-heading'),
  demoStepBody: document.getElementById('demo-step-body'),
  demoPrevBtn: document.getElementById('demo-prev-btn'),
  demoNextBtn: document.getElementById('demo-next-btn'),
};

let state = {
  runId: null,
  run: null,
  selectedBuddy: 'bolt',
  activeSubtopic: null,
  subtopicsOpen: true,
  interests: [],
  startingEstimate: 'basics',
  demoStep: 0,
  view: {
    turn: 0,
    maxTurns: 3,
    hintsUsed: 0,
    maxHints: 2,
    done: false,
    solutionRevealed: false,
    label: null,
    buddyId: 'bolt',
    checkpoints: {},
    messages: [],
    summary: null,
    solution: null,
    teachAttempts: 0,
  },
  busy: false,
  chatbotBusy: false,
  nonMasteryStreak: Number(localStorage.getItem(STREAK_KEY) || '0'),
  qaMessages: [],
  questionOptions: [...DEFAULT_QUESTION_OPTIONS],
  teach: {
    text: '',
    result: null,
    busy: false,
    recording: false,
    mediaRecorder: null,
    stream: null,
    recordTimer: null,
    videoUrl: null,
    dictating: false,
    recognition: null,
  },
  review: {
    initializedForRun: null,
    seconds: 0,
    playing: false,
    timerId: null,
    suggestedChapter: REVIEW_CHAPTERS[0],
  },
};

function getBuddy(id) {
  return BUDDIES.find((b) => b.id === id) || BUDDIES[0];
}

function renderSubtopics() {
  if (!els.subtopicsList || !els.subtopicsToggleBtn) return;
  els.subtopicsToggleBtn.setAttribute('aria-expanded', String(state.subtopicsOpen));
  els.subtopicsToggleBtn.textContent = state.subtopicsOpen
    ? 'Binary Search Subtopics ▾'
    : 'Binary Search Subtopics ▸';
  els.subtopicsList.classList.toggle('hidden', !state.subtopicsOpen);

  els.subtopicsList.replaceChildren();
  for (const topic of SUBTOPICS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = state.activeSubtopic === topic.id ? 'subtopic-btn active' : 'subtopic-btn';
    btn.textContent = topic.label;
    btn.addEventListener('click', () => {
      state.activeSubtopic = topic.id;
      renderSubtopics();
      handleAskQuestion(topic.prompt);
    });
    els.subtopicsList.appendChild(btn);
  }
}

function renderPictorialWalkthrough() {
  if (!els.pictorialWalkthrough) return;
  els.pictorialWalkthrough.replaceChildren();

  for (const step of PICTORIAL_STEPS) {
    const box = document.createElement('button');
    box.type = 'button';
    box.className = 'pic-step';
    box.title = 'Click to ask the AI Chatbot about this step';
    box.addEventListener('click', () => {
      handleAskQuestion(`Explain "${step.title}": ${step.caption}`);
    });

    const title = document.createElement('div');
    title.className = 'pic-step-title';
    title.textContent = step.title;

    const bars = document.createElement('div');
    bars.className = 'pic-bars';
    for (const c of step.cells) {
      const cell = document.createElement('span');
      cell.className = c.cls ? `pic-cell ${c.cls}` : 'pic-cell';
      cell.textContent = c.label;
      bars.appendChild(cell);
    }

    const cap = document.createElement('div');
    cap.className = 'pic-caption';
    cap.textContent = step.caption;

    box.append(title, bars, cap);
    els.pictorialWalkthrough.appendChild(box);
  }
}

function renderPreferences() {
  if (els.interestOptions) {
    els.interestOptions.replaceChildren();
    for (const interest of INTEREST_OPTIONS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      const active = state.interests.includes(interest);
      btn.className = active ? 'interest-chip active' : 'interest-chip';
      btn.textContent = interest;
      btn.setAttribute('aria-pressed', String(active));
      btn.addEventListener('click', () => {
        const turningOn = !state.interests.includes(interest);
        if (!turningOn) {
          state.interests = state.interests.filter((i) => i !== interest);
        } else {
          state.interests = [...state.interests, interest];
        }
        saveRunToStorage();
        renderPreferences();
        renderChatbot();
        if (turningOn) {
          handleAskQuestion(`Explain Binary Search using a ${interest} situation`);
        }
      });
      els.interestOptions.appendChild(btn);
    }
  }
  if (els.startingEstimate) {
    els.startingEstimate.value = state.startingEstimate;
  }
}

function speakText(text) {
  if (!text || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  window.speechSynthesis.speak(utter);
}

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
  const locked = Boolean(state.runId && state.view.turn > 0 && !state.view.done);
  els.buddyOptions.replaceChildren();

  for (const buddy of BUDDIES) {
    const isSelected = state.selectedBuddy === buddy.id;
    const label = document.createElement('label');
    label.className = `buddy-option${isSelected ? ' selected' : ''}${locked ? ' disabled' : ''}`;

    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.name = 'buddy';
    radio.value = buddy.id;
    radio.checked = isSelected;
    radio.disabled = locked;
    radio.addEventListener('change', () => {
      state.selectedBuddy = buddy.id;
      saveRunToStorage();
      renderBuddies();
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
  if (msg.kind === 'qa_answer') {
    return msg.fallback
      ? 'Tutor Q&A (fallback mode: Concept Card)'
      : 'Tutor Q&A';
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

  if (messages.length > 0 && els.chatLog.lastElementChild) {
    els.chatLog.lastElementChild.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

function renderChatbot() {
  const subtitleEl = document.querySelector('.chatbot-subtitle');
  if (subtitleEl) {
    subtitleEl.textContent =
      state.interests.length > 0
        ? `Ask unlimited questions · Theme: ${state.interests.join(', ')}`
        : 'Ask unlimited questions anytime';
  }
  els.chatbotLog.replaceChildren();

  if (state.qaMessages.length === 0) {
    const welcome = document.createElement('div');
    welcome.className = 'chatbot-bubble bot';
    welcome.textContent =
      'Hi! I am your Binary Search AI Chatbot. Pick an option below or ask any question—I will explain step by step without using your trace turns.';
    els.chatbotLog.appendChild(welcome);
  } else {
    for (const msg of state.qaMessages) {
      const bubble = document.createElement('div');
      bubble.className = msg.role === 'learner' ? 'chatbot-bubble user' : 'chatbot-bubble bot';
      bubble.textContent = msg.text;
      els.chatbotLog.appendChild(bubble);
    }
  }

  if (state.chatbotBusy) {
    const typing = document.createElement('div');
    typing.className = 'chatbot-bubble bot';
    typing.textContent = 'Thinking...';
    els.chatbotLog.appendChild(typing);
  }

  els.chatbotLog.scrollTop = els.chatbotLog.scrollHeight;

  els.chatbotChips.replaceChildren();
  for (const qText of state.questionOptions) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'chip-btn';
    btn.textContent = qText;
    btn.disabled = state.chatbotBusy;
    btn.addEventListener('click', () => handleAskQuestion(qText));
    els.chatbotChips.appendChild(btn);
  }

  els.chatbotInput.disabled = state.chatbotBusy;
  els.chatbotSendBtn.disabled = state.chatbotBusy;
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

function stopVideoStream() {
  if (state.teach.recordTimer) {
    clearTimeout(state.teach.recordTimer);
    state.teach.recordTimer = null;
  }
  if (state.teach.stream) {
    state.teach.stream.getTracks().forEach((t) => t.stop());
    state.teach.stream = null;
  }
  state.teach.recording = false;
  state.teach.mediaRecorder = null;
}

function clearTeachVideo() {
  stopVideoStream();
  if (state.teach.videoUrl) {
    URL.revokeObjectURL(state.teach.videoUrl);
    state.teach.videoUrl = null;
  }
}

async function toggleVideoRecording() {
  if (state.teach.recording && state.teach.mediaRecorder) {
    state.teach.mediaRecorder.stop();
    stopVideoStream();
    renderTeachBack();
    return;
  }

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showError('Video recording is not supported in this browser. You can still type your explanation.');
    return;
  }

  try {
    clearTeachVideo();
    const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    state.teach.stream = stream;
    const chunks = [];
    const recorder = new MediaRecorder(stream);
    state.teach.mediaRecorder = recorder;
    state.teach.recording = true;

    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: recorder.mimeType || 'video/webm' });
      state.teach.videoUrl = URL.createObjectURL(blob);
      stopVideoStream();
      renderTeachBack();
    };

    recorder.start();
    state.teach.recordTimer = setTimeout(() => {
      if (state.teach.recording && recorder.state !== 'inactive') {
        recorder.stop();
      }
    }, 60000);

    renderTeachBack();
  } catch {
    stopVideoStream();
    showError('Could not access camera/microphone. You can still type your explanation below.');
  }
}

function toggleDictation() {
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRec) return;

  if (state.teach.dictating && state.teach.recognition) {
    state.teach.recognition.stop();
    state.teach.dictating = false;
    renderTeachBack();
    return;
  }

  const rec = new SpeechRec();
  rec.lang = 'en-US';
  rec.interimResults = false;
  rec.continuous = true;
  state.teach.recognition = rec;
  state.teach.dictating = true;

  rec.onresult = (event) => {
    let added = '';
    for (let i = event.resultIndex; i < event.results.length; i += 1) {
      if (event.results[i].isFinal) {
        added += `${event.results[i][0].transcript} `;
      }
    }
    if (added) {
      state.teach.text = `${state.teach.text} ${added}`.trim();
      const box = document.getElementById('teach-text-input');
      if (box) box.value = state.teach.text;
    }
  };
  rec.onend = () => {
    state.teach.dictating = false;
    renderTeachBack();
  };
  rec.start();
  renderTeachBack();
}

async function submitTeachBack() {
  if (state.teach.busy || !state.runId) return;
  showError('');
  state.teach.busy = true;
  renderTeachBack();

  try {
    const res = await fetch('/api/teach', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        runId: state.runId,
        run: state.run,
        text: state.teach.text,
        interests: state.interests,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Teach-Back failed (${res.status})`);
    }
    state.run = data.run;
    state.view = data.view;
    state.teach.result = data.teachResult;
    if (data.teachResult?.followUpQuestion) {
      speakText(data.teachResult.followUpQuestion);
    }
    saveRunToStorage();
  } catch (err) {
    showError(err.message);
  } finally {
    state.teach.busy = false;
    renderTeachBack();
  }
}

function renderTeachBack() {
  if (!state.view.done) {
    els.teachBackMount.classList.add('hidden');
    els.teachBackMount.replaceChildren();
    return;
  }

  els.teachBackMount.classList.remove('hidden');
  const buddy = getBuddy(state.view.buddyId || state.selectedBuddy);
  const attemptsLeft = Math.max(0, 3 - (state.view.teachAttempts || 0));

  const card = document.createElement('div');
  card.className = 'card teach-card';

  const header = document.createElement('div');
  header.className = 'teach-header';
  const emoji = document.createElement('span');
  emoji.className = 'teach-emoji';
  emoji.textContent = buddy.emoji;
  const title = document.createElement('h2');
  title.className = 'teach-title';
  title.textContent = `Teach it to ${buddy.name}`;
  header.append(emoji, title);

  const notice = document.createElement('p');
  notice.className = 'teach-notice';
  notice.textContent =
    'Explain in up to 60 seconds how Binary Search works. Your video stays on this device and is never uploaded. Only the text below is sent to the AI. Please do not say personal details.';

  const videoEl = document.createElement('video');
  videoEl.className = 'teach-video';
  videoEl.controls = true;
  if (state.teach.recording && state.teach.stream) {
    videoEl.srcObject = state.teach.stream;
    videoEl.muted = true;
    videoEl.autoplay = true;
  } else if (state.teach.videoUrl) {
    videoEl.src = state.teach.videoUrl;
  } else {
    videoEl.classList.add('hidden');
  }

  const videoControls = document.createElement('div');
  videoControls.className = 'teach-video-controls';

  const recBtn = document.createElement('button');
  recBtn.type = 'button';
  recBtn.className = 'btn btn-primary';
  recBtn.textContent = state.teach.recording ? 'Stop recording' : 'Record video';
  recBtn.addEventListener('click', toggleVideoRecording);
  videoControls.appendChild(recBtn);

  if (state.teach.videoUrl) {
    const saveLink = document.createElement('a');
    saveLink.className = 'link-btn';
    saveLink.href = state.teach.videoUrl;
    saveLink.download = 'binary-search-teach-back.webm';
    saveLink.textContent = 'Save to my device';

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'btn btn-outline';
    delBtn.textContent = 'Delete video';
    delBtn.addEventListener('click', () => {
      clearTeachVideo();
      renderTeachBack();
    });
    videoControls.append(saveLink, delBtn);
  }

  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SpeechRec) {
    const dictBtn = document.createElement('button');
    dictBtn.type = 'button';
    dictBtn.className = 'btn btn-outline';
    dictBtn.textContent = state.teach.dictating ? 'Stop dictation' : 'Dictate';
    dictBtn.addEventListener('click', toggleDictation);
    videoControls.appendChild(dictBtn);
  }

  card.append(header, notice, videoEl, videoControls);

  if (SpeechRec) {
    const dictNotice = document.createElement('p');
    dictNotice.className = 'dictation-notice';
    dictNotice.textContent =
      "Browser dictation is optional and may use your browser vendor's speech service.";
    card.appendChild(dictNotice);
  }

  const label = document.createElement('label');
  label.htmlFor = 'teach-text-input';
  label.className = 'card-title';
  label.textContent = 'What you explained (type it, or correct the dictation)';

  const textarea = document.createElement('textarea');
  textarea.id = 'teach-text-input';
  textarea.className = 'teach-textarea';
  textarea.rows = 4;
  textarea.maxLength = 1500;
  textarea.value = state.teach.text;
  textarea.placeholder = 'Explain why the array must be sorted, how mid is calculated, and how the search stops...';
  textarea.addEventListener('input', (e) => {
    state.teach.text = e.target.value;
  });

  const submitRow = document.createElement('div');
  submitRow.className = 'button-group';
  const teachBtn = document.createElement('button');
  teachBtn.type = 'button';
  teachBtn.className = 'btn btn-primary';
  teachBtn.textContent = state.teach.busy ? 'Sending...' : `Teach ${buddy.name}`;
  teachBtn.disabled = state.teach.busy || attemptsLeft <= 0;
  teachBtn.addEventListener('click', submitTeachBack);
  submitRow.appendChild(teachBtn);

  card.append(label, textarea, submitRow);

  if (state.teach.result) {
    const res = state.teach.result;
    const fb = document.createElement('div');
    fb.className = 'teach-feedback';

    const fbHeader = document.createElement('strong');
    fbHeader.textContent = res.fallback
      ? `${res.buddy.title} (fallback mode: AI unavailable)`
      : res.buddy.title;

    const replyP = document.createElement('p');
    replyP.textContent = res.followUpQuestion
      ? `${res.reply} ${res.followUpQuestion}`
      : res.reply;

    const list = document.createElement('ul');
    list.className = 'teach-checklist';
    for (const [key, itemLabel] of TEACH_CHECKLIST_LABELS) {
      const li = document.createElement('li');
      const covered = Boolean(res.checklist?.[key]);
      li.textContent = `${covered ? '✓ Covered' : '○ Not yet'}: ${itemLabel}`;
      list.appendChild(li);
    }

    const sugP = document.createElement('p');
    sugP.textContent = `Suggestion: ${res.suggestion}`;

    fb.append(fbHeader, replyP);

    if (res.followUpQuestion && 'speechSynthesis' in window) {
      const speakBtn = document.createElement('button');
      speakBtn.type = 'button';
      speakBtn.className = 'btn btn-outline btn-sm';
      speakBtn.textContent = 'Speak follow-up question';
      speakBtn.addEventListener('click', () => speakText(res.followUpQuestion));
      fb.appendChild(speakBtn);
    }

    fb.append(list, sugP);

    if (res.practiceCheck) {
      const checkBox = document.createElement('div');
      checkBox.className = 'practice-check-box';
      checkBox.textContent = `Optional custom practice check: ${res.practiceCheck}`;
      fb.appendChild(checkBox);
    }

    const footP = document.createElement('p');
    footP.className = 'teach-notice';
    footP.textContent = `This is practice feedback, not proof of mastery. Attempts left: ${res.attemptsLeft}`;

    fb.appendChild(footP);
    card.appendChild(fb);
  }

  els.teachBackMount.replaceChildren(card);
}

function getSuggestedChapter(checkpoints = {}) {
  if (!checkpoints.mids) return REVIEW_CHAPTERS[1];
  if (!checkpoints.updates) return REVIEW_CHAPTERS[3];
  if (!checkpoints.final_index || !checkpoints.count) return REVIEW_CHAPTERS[4];
  return REVIEW_CHAPTERS[0];
}

function getChapterForSeconds(sec) {
  let current = REVIEW_CHAPTERS[0];
  for (const ch of REVIEW_CHAPTERS) {
    if (sec >= ch.seconds) current = ch;
  }
  return current;
}

function formatSeconds(sec) {
  const s = Math.max(0, Math.min(60, Math.floor(sec)));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${mins}:${rem < 10 ? '0' : ''}${rem}`;
}

function stopReviewPlayback() {
  if (state.review.timerId) {
    clearInterval(state.review.timerId);
    state.review.timerId = null;
  }
  state.review.playing = false;
}

function toggleReviewPlay() {
  if (state.review.playing) {
    stopReviewPlayback();
    renderReviewLesson();
    return;
  }

  state.review.playing = true;
  state.review.timerId = setInterval(() => {
    if (state.review.seconds >= 60) {
      stopReviewPlayback();
    } else {
      state.review.seconds += 1;
    }
    renderReviewLesson();
  }, 1000);
  renderReviewLesson();
}

function renderReviewLesson() {
  const shouldOffer =
    state.view.done &&
    (Boolean(state.view.solutionRevealed) || state.nonMasteryStreak >= 2);

  if (!shouldOffer) {
    stopReviewPlayback();
    els.reviewLessonMount.classList.add('hidden');
    els.reviewLessonMount.replaceChildren();
    return;
  }

  if (state.review.initializedForRun !== state.runId) {
    state.review.initializedForRun = state.runId;
    const suggested = getSuggestedChapter(state.view.checkpoints);
    state.review.suggestedChapter = suggested;
    state.review.seconds = suggested.seconds;
    stopReviewPlayback();
  }

  els.reviewLessonMount.classList.remove('hidden');
  const currentChapter = getChapterForSeconds(state.review.seconds);

  const card = document.createElement('div');
  card.className = 'card review-card';

  const title = document.createElement('h2');
  title.className = 'review-title';
  title.textContent = 'Review lesson (1 minute)';

  const sug = document.createElement('p');
  sug.className = 'review-suggestion';
  const sugCh = state.review.suggestedChapter;
  sug.textContent = `Still unsure? Suggested starting point: ${sugCh.timestamp}, "${sugCh.title}".`;

  const bars = document.createElement('div');
  bars.className = 'review-bars';
  for (let i = 0; i < 7; i += 1) {
    const bar = document.createElement('div');
    bar.className = currentChapter.activeBars.includes(i) ? 'review-bar active' : 'review-bar';
    bars.appendChild(bar);
  }

  const chTitle = document.createElement('h3');
  chTitle.className = 'review-chapter-title';
  chTitle.textContent = currentChapter.title;

  const caption = document.createElement('p');
  caption.className = 'review-caption';
  caption.textContent = currentChapter.caption;

  const controls = document.createElement('div');
  controls.className = 'review-player-controls';

  const playBtn = document.createElement('button');
  playBtn.type = 'button';
  playBtn.className = 'btn btn-primary';
  playBtn.textContent = state.review.playing ? 'Pause' : 'Play';
  playBtn.addEventListener('click', toggleReviewPlay);

  const timeSpan = document.createElement('span');
  timeSpan.className = 'review-time';
  timeSpan.textContent = `${formatSeconds(state.review.seconds)} / 1:00`;

  controls.append(playBtn, timeSpan);

  const slider = document.createElement('input');
  slider.type = 'range';
  slider.min = '0';
  slider.max = '60';
  slider.value = String(state.review.seconds);
  slider.className = 'review-slider';
  slider.setAttribute('aria-label', 'Review lesson timeline');
  slider.addEventListener('input', (e) => {
    state.review.seconds = Number(e.target.value);
    renderReviewLesson();
  });

  const chaptersDiv = document.createElement('div');
  chaptersDiv.className = 'review-chapters';
  for (const ch of REVIEW_CHAPTERS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = ch.timestamp === currentChapter.timestamp ? 'chapter-btn active' : 'chapter-btn';
    btn.textContent = `${ch.timestamp} ${ch.title}`;
    btn.addEventListener('click', () => {
      state.review.seconds = ch.seconds;
      renderReviewLesson();
    });
    chaptersDiv.appendChild(btn);
  }

  card.append(title, sug, bars, chTitle, caption, controls, slider, chaptersDiv);
  els.reviewLessonMount.replaceChildren(card);
}

function updateStreakIfFinished() {
  if (!state.view.done || !state.runId) return;
  if (localStorage.getItem(STREAK_COUNTED_KEY) === state.runId) return;

  localStorage.setItem(STREAK_COUNTED_KEY, state.runId);
  if (state.view.label === 'Demonstrated Understanding') {
    state.nonMasteryStreak = 0;
  } else {
    state.nonMasteryStreak += 1;
  }
  localStorage.setItem(STREAK_KEY, String(state.nonMasteryStreak));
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
  updateStreakIfFinished();
  renderBuddies();
  renderPreferences();
  renderMessages();
  renderSummary();
  renderTeachBack();
  renderReviewLesson();
  renderChatbot();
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

function saveRunToStorage() {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      runId: state.runId,
      run: state.run,
      view: state.view,
      teachResult: state.teach.result,
      qaMessages: state.qaMessages,
      questionOptions: state.questionOptions,
      interests: state.interests,
      startingEstimate: state.startingEstimate,
    })
  );
}

async function handleAskQuestion(overrideText) {
  if (state.chatbotBusy) return;
  const question = typeof overrideText === 'string' ? overrideText : els.chatbotInput.value;
  if (!question.trim()) return;

  state.chatbotBusy = true;
  if (typeof overrideText !== 'string') {
    els.chatbotInput.value = '';
  }
  renderChatbot();

  try {
    const history = state.qaMessages
      .filter((m) => m.role === 'learner')
      .map((m) => m.text);
    const res = await fetch('/api/ask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        question,
        history,
        interests: state.interests,
        startingEstimate: state.startingEstimate,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Question failed (${res.status})`);
    }
    state.qaMessages.push(
      { role: 'learner', kind: 'qa_question', text: question.trim() },
      { role: 'tutor', kind: 'qa_answer', text: data.answer, fallback: Boolean(data.fallback) }
    );
    if (Array.isArray(data.followUpOptions) && data.followUpOptions.length > 0) {
      state.questionOptions = data.followUpOptions;
    }
    saveRunToStorage();
  } catch (err) {
    state.qaMessages.push({
      role: 'tutor',
      kind: 'qa_answer',
      text: err.message || 'Sorry, could not answer right now.',
    });
  } finally {
    state.chatbotBusy = false;
    renderChatbot();
  }
}

async function ensureRunStarted() {
  if (state.runId && state.run) return state.runId;
  const data = await apiPost({ action: 'start', buddyId: state.selectedBuddy });
  state.runId = data.runId;
  state.run = data.run;
  state.view = data.view;
  saveRunToStorage();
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
      run: state.run,
      turn: state.view.turn,
      text,
    });
    state.run = data.run;
    state.view = data.view;
    saveRunToStorage();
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
      run: state.run,
      turn: state.view.turn,
    });
    state.run = data.run;
    state.view = data.view;
    saveRunToStorage();
  } catch (err) {
    showError(err.message);
  } finally {
    state.busy = false;
    renderAll();
  }
}

function handleNewRun() {
  localStorage.removeItem(STORAGE_KEY);
  clearTeachVideo();
  stopReviewPlayback();
  state.runId = null;
  state.run = null;
  state.qaMessages = [];
  state.questionOptions = [...DEFAULT_QUESTION_OPTIONS];
  state.teach.text = '';
  state.teach.result = null;
  state.review.initializedForRun = null;
  state.view = {
    turn: 0,
    maxTurns: 3,
    hintsUsed: 0,
    maxHints: 2,
    done: false,
    solutionRevealed: false,
    label: null,
    buddyId: state.selectedBuddy,
    checkpoints: {},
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

function restoreOpenRun() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return;

  try {
    const saved = JSON.parse(raw);
    if (!saved || !saved.view) {
      localStorage.removeItem(STORAGE_KEY);
      return;
    }
    state.runId = saved.runId || null;
    state.run = saved.run || null;
    state.view = saved.view;
    state.selectedBuddy = saved.view.buddyId || 'bolt';
    state.teach.result = saved.teachResult || null;
    state.qaMessages = Array.isArray(saved.qaMessages) ? saved.qaMessages : [];
    state.questionOptions =
      Array.isArray(saved.questionOptions) && saved.questionOptions.length > 0
        ? saved.questionOptions
        : [...DEFAULT_QUESTION_OPTIONS];
    state.interests = Array.isArray(saved.interests) ? saved.interests : [];
    state.startingEstimate = saved.startingEstimate || 'basics';
    renderAll();
  } catch {
    localStorage.removeItem(STORAGE_KEY);
  }
}

els.answerInput.addEventListener('input', () => {
  els.charCounter.textContent = `${els.answerInput.value.length} / 1500`;
});

els.answerInput.addEventListener('keydown', (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
    event.preventDefault();
    els.answerForm.requestSubmit();
  }
});

els.answerForm.addEventListener('submit', handleSubmit);
els.showSolutionBtn.addEventListener('click', handleShowSolution);
els.newRunBtn.addEventListener('click', handleNewRun);

els.chatbotForm.addEventListener('submit', (e) => {
  e.preventDefault();
  handleAskQuestion();
});

els.chatbotClearBtn.addEventListener('click', () => {
  state.qaMessages = [];
  state.questionOptions = [...DEFAULT_QUESTION_OPTIONS];
  saveRunToStorage();
  renderChatbot();
});

function applyTheme(theme) {
  const isBw = theme !== 'light';
  document.documentElement.setAttribute('data-theme', isBw ? 'bw' : 'light');
  localStorage.setItem(THEME_KEY, isBw ? 'bw' : 'light');
  if (els.themeToggleBtn) {
    els.themeToggleBtn.textContent = isBw ? 'Switch to Light Theme' : 'Switch to Black & White Theme';
  }
}

if (els.themeToggleBtn) {
  applyTheme(localStorage.getItem(THEME_KEY) || 'bw');
  els.themeToggleBtn.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    applyTheme(current === 'bw' ? 'light' : 'bw');
  });
}

function renderDemoModal(open) {
  if (!els.demoModal) return;
  els.demoModal.classList.toggle('hidden', !open);
  if (!open) return;

  const step = DEMO_STEPS[state.demoStep] || DEMO_STEPS[0];
  els.demoStepCounter.textContent = `Step ${state.demoStep + 1} of ${DEMO_STEPS.length}`;
  els.demoStepHeading.textContent = step.heading;
  els.demoStepBody.textContent = step.body;
  els.demoPrevBtn.disabled = state.demoStep === 0;
  els.demoNextBtn.textContent = state.demoStep === DEMO_STEPS.length - 1 ? 'Done' : 'Next';
}

function closeDemoModal() {
  localStorage.setItem(DEMO_KEY, '1');
  renderDemoModal(false);
}

if (els.startingEstimate) {
  els.startingEstimate.addEventListener('change', (e) => {
    state.startingEstimate = e.target.value;
    saveRunToStorage();
  });
}

if (els.showDemoBtn) {
  els.showDemoBtn.addEventListener('click', () => {
    state.demoStep = 0;
    renderDemoModal(true);
  });
}

if (els.demoSkipBtn) {
  els.demoSkipBtn.addEventListener('click', closeDemoModal);
}

if (els.demoPrevBtn) {
  els.demoPrevBtn.addEventListener('click', () => {
    if (state.demoStep > 0) {
      state.demoStep -= 1;
      renderDemoModal(true);
    }
  });
}

if (els.demoNextBtn) {
  els.demoNextBtn.addEventListener('click', () => {
    if (state.demoStep < DEMO_STEPS.length - 1) {
      state.demoStep += 1;
      renderDemoModal(true);
    } else {
      closeDemoModal();
    }
  });
}

if (els.subtopicsToggleBtn) {
  els.subtopicsToggleBtn.addEventListener('click', () => {
    state.subtopicsOpen = !state.subtopicsOpen;
    renderSubtopics();
  });
}

renderPracticeArray();
renderSubtopics();
renderPictorialWalkthrough();
renderAll();
restoreOpenRun();

if (!localStorage.getItem(DEMO_KEY)) {
  renderDemoModal(true);
}
