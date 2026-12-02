const rig = document.getElementById("brochureRig");
const leftFlap = document.getElementById("leftFlap");
const rightFlap = document.getElementById("rightFlap");
const dockBtns = Array.from(document.querySelectorAll(".dock-btn"));
const themeBtn = document.getElementById("themeBtn");

const STEP_MS = 480;
let currentState = "closed";
let pendingTimers = [];

function clearPending() {
  pendingTimers.forEach((id) => clearTimeout(id));
  pendingTimers = [];
}

function schedule(fn, delay) {
  const id = setTimeout(fn, delay);
  pendingTimers.push(id);
}

function setPose(rigTf, leftTf, rightTf, leftZ, rightZ) {
  rig.style.transform = rigTf;
  leftFlap.style.transform = leftTf;
  rightFlap.style.transform = rightTf;
  leftFlap.style.zIndex = String(leftZ);
  rightFlap.style.zIndex = String(rightZ);
}

function updateDock(state) {
  dockBtns.forEach((b) => b.classList.toggle("active", b.dataset.state === state));
  rig.dataset.view = state;
}

function applyImmediateState(state) {
  if (state === "closed") {
    setPose(
      "rotateY(0deg) rotateX(3deg)",
      "translateZ(14px) rotateY(180deg)",
      "translateZ(6px) rotateY(-180deg)",
      3,
      2
    );
  } else if (state === "peek") {
    setPose(
      "translateX(calc(var(--panel-w) * 0.44)) rotateY(0deg) rotateX(2deg)",
      "translateZ(6px) rotateY(14deg)",
      "translateZ(6px) rotateY(-180deg)",
      2,
      3
    );
  } else if (state === "open") {
    setPose(
      "rotateY(0deg) rotateX(2deg)",
      "translateZ(0px) rotateY(10deg)",
      "translateZ(0px) rotateY(-10deg)",
      2,
      2
    );
  } else if (state === "back") {
    setPose(
      "rotateY(180deg) rotateX(2deg)",
      "translateZ(0px) rotateY(-10deg)",
      "translateZ(0px) rotateY(10deg)",
      2,
      2
    );
  }
}

function goToState(target) {
  if (target === currentState) return;
  clearPending();
  const from = currentState;
  currentState = target;
  updateDock(target);

  if (from === "closed" && target === "open") {
    applyImmediateState("peek");
    schedule(() => applyImmediateState("open"), STEP_MS);
    return;
  }

  if (from === "open" && target === "closed") {
    applyImmediateState("peek");
    schedule(() => applyImmediateState("closed"), STEP_MS);
    return;
  }

  if (from === "closed" && target === "back") {
    applyImmediateState("peek");
    schedule(() => applyImmediateState("open"), STEP_MS);
    schedule(() => applyImmediateState("back"), STEP_MS * 2);
    return;
  }

  if (from === "back" && target === "closed") {
    applyImmediateState("open");
    schedule(() => applyImmediateState("peek"), STEP_MS);
    schedule(() => applyImmediateState("closed"), STEP_MS * 2);
    return;
  }

  if (from === "back" && target === "peek") {
    applyImmediateState("open");
    schedule(() => applyImmediateState("peek"), STEP_MS);
    return;
  }

  if (from === "peek" && target === "back") {
    applyImmediateState("open");
    schedule(() => applyImmediateState("back"), STEP_MS);
    return;
  }

  applyImmediateState(target);
}

updateDock("closed");
applyImmediateState("closed");

dockBtns.forEach((btn) => {
  btn.addEventListener("click", () => goToState(btn.dataset.state));
});

document.addEventListener("keydown", (e) => {
  const order = ["closed", "peek", "open", "back"];
  const idx = order.indexOf(currentState);
  if (e.key === "ArrowRight") {
    goToState(order[(idx + 1) % order.length]);
  } else if (e.key === "ArrowLeft") {
    goToState(order[(idx - 1 + order.length) % order.length]);
  }
});

themeBtn.addEventListener("click", () => {
  const isPaper = document.body.classList.toggle("theme-paper");
  themeBtn.textContent = isPaper ? "Dark" : "Paper";
});

/* WORKING ORDER RANDOMIZER (SECTION E) */
const PROMPTS = [
  { title: "Birthday", sub: "Jan 1 → Dec 31 (month & day)" },
  { title: "Distance to school (km)", sub: "Closest → farthest" },
  { title: "Favorite food (A–Z)", sub: "Alphabetical order" },
  { title: "Mom’s age", sub: "Youngest → oldest" },
  { title: "Time you woke up today", sub: "Earliest → latest" },
  { title: "Shoe size", sub: "Smallest → largest" },
  { title: "Hours of sleep last night", sub: "Least → most" },
  { title: "Spice tolerance (1–10)", sub: "Mildest → hottest" },
  { title: "Pets you’ve ever had", sub: "Fewest → most" },
  { title: "Countries visited", sub: "Fewest → most" },
  { title: "Favorite movie or show (A–Z)", sub: "Alphabetical order" },
  { title: "Favorite animal (A–Z)", sub: "Alphabetical order" },
  { title: "How fast you’d outrun a bear (1–10)", sub: "1 (slowest) → 10 (fastest)" },
  { title: "Phone battery % right now", sub: "Lowest → highest" },
];

let lastPrompt = -1;
let rolling = false;

const rollBtn = document.getElementById("rollBtn");
const promptBox = document.getElementById("promptBox");
const promptTitle = document.getElementById("promptTitle");
const promptSub = document.getElementById("promptSub");

function setPrompt(idx) {
  const p = PROMPTS[idx];
  if (!p) return;
  lastPrompt = idx;
  promptTitle.textContent = p.title;
  promptSub.textContent = p.sub;
  promptBox.classList.remove("pop");
  void promptBox.offsetWidth;
  promptBox.classList.add("pop");
}

rollBtn.addEventListener("click", () => {
  if (rolling) return;
  rolling = true;
  rollBtn.disabled = true;

  let next = Math.floor(Math.random() * PROMPTS.length);
  if (next === lastPrompt) {
    next = (next + 1) % PROMPTS.length;
  }

  let ticks = 0;
  const iv = setInterval(() => {
    const preview = PROMPTS[Math.floor(Math.random() * PROMPTS.length)];
    promptTitle.textContent = preview.title;
    promptSub.textContent = "Rolling...";
    ticks += 1;
    if (ticks >= 9) {
      clearInterval(iv);
      setPrompt(next);
      rolling = false;
      rollBtn.disabled = false;
    }
  }, 60);
});

/* WORKING TIMER WITH 3 GROUP-SIZE PRESETS (40s / 2m / 3m) */
let selectedPresetSecs = 40;
let secsLeft = selectedPresetSecs;
let timerHandle = null;

const timerText = document.getElementById("timerText");
const timerBtn = document.getElementById("timerBtn");
const resetTimerBtn = document.getElementById("resetTimerBtn");
const presetBtns = Array.from(document.querySelectorAll(".preset-btn"));

function renderTimer() {
  const m = Math.floor(secsLeft / 60);
  const s = secsLeft % 60;
  timerText.textContent = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function stopTimer() {
  if (timerHandle) {
    clearInterval(timerHandle);
    timerHandle = null;
  }
}

presetBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    stopTimer();
    selectedPresetSecs = Number(btn.dataset.secs) || 40;
    secsLeft = selectedPresetSecs;
    presetBtns.forEach((b) => b.classList.toggle("active", b === btn));
    renderTimer();
    timerBtn.textContent = "Start Timer";
  });
});

timerBtn.addEventListener("click", () => {
  if (timerHandle) {
    stopTimer();
    timerBtn.textContent = "Resume";
    return;
  }
  if (secsLeft <= 0) {
    secsLeft = selectedPresetSecs;
    renderTimer();
  }
  timerBtn.textContent = "Pause";
  timerHandle = setInterval(() => {
    secsLeft -= 1;
    renderTimer();
    if (secsLeft <= 0) {
      stopTimer();
      timerBtn.textContent = "Done";
    }
  }, 1000);
});

resetTimerBtn.addEventListener("click", () => {
  stopTimer();
  secsLeft = selectedPresetSecs;
  renderTimer();
  timerBtn.textContent = "Start Timer";
});

renderTimer();
