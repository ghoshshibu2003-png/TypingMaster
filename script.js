// ---------- Small helper ----------
Array.prototype.random = function () {
  return this[Math.floor(Math.random() * this.length)];
};

// ---------- DOM References ----------
const sampleTextEl = document.getElementById('sampleText');
const userInput = document.getElementById('userInput');
const timeDisplay = document.getElementById('time');
const accuracyDisplay = document.getElementById('accuracy');
const resetBtn = document.getElementById('resetBtn');
const startBtn = document.getElementById('startBtn');
const progressBar = document.getElementById('progressBar');
const accuracyStatusText = document.getElementById('accuracyStatusText');
const modeInfo = document.getElementById('modeInfo');

const difficultySelect = document.getElementById('difficultySelect');
const soundToggle = document.getElementById('soundToggle');
const themeSelect = document.getElementById('themeSelect');
const modeSelect = document.getElementById('modeSelect');
const languageSelect = document.getElementById('languageSelect');

// Profile
const usernameEl = document.getElementById('username');
const usernameInput = document.getElementById('usernameInput');
const saveProfileBtn = document.getElementById('saveProfileBtn');
const avatarInput = document.getElementById('avatarInput');
const avatarPreview = document.getElementById('avatarPreview');
const xpPointsEl = document.getElementById('xpPoints');
const levelEl = document.getElementById('level');
const profileLanguage = document.getElementById('profileLanguage');

// Rewards
const dailyRewardEl = document.getElementById('dailyReward');
const streakCountEl = document.getElementById('streakCount');
const latestRewardEl = document.getElementById('latestReward');
const claimRewardBtn = document.getElementById('claimRewardBtn');

// Lists
const statsList = document.getElementById('statsList');
const leaderboardList = document.getElementById('leaderboardList');
const challengesList = document.getElementById('challengesList');

// Custom text
const customTextInput = document.getElementById('customTextInput');
const useCustomTextBtn = document.getElementById('useCustomTextBtn');

const countdownOverlay = document.getElementById('countdownOverlay');

// ---------- State ----------
let sampleText = "";
let startTime = null;
let timer = null;
let typingSoundEnabled = true;
let audioCtx = null;
let currentTestFinished = false;

// XP & levels
let xp = parseInt(localStorage.getItem("xp") || "0", 10);
let level = parseInt(localStorage.getItem("level") || "1", 10);

// Stats & leaderboard (NO WPM)
let stats = JSON.parse(localStorage.getItem("stats") || "[]");
let leaderboard = JSON.parse(localStorage.getItem("leaderboard") || "[]");

// Challenges
let challengeData = JSON.parse(localStorage.getItem("challenges") || '{"weekId":null,"testsThisWeek":0}');

// Competitive best time (lower is better)
let bestTime = parseInt(localStorage.getItem("bestTime") || "0", 10);

// Streak & rewards
let streak = parseInt(localStorage.getItem("streak") || "0", 10);
let lastClaimDate = localStorage.getItem("lastClaimDate");

// ---------- Text Pools ----------
const baseEnglish = [
  "The quick brown fox jumps over the lazy dog.",
  "Learning to code can be fun and challenging.",
  "Typing tests help improve speed and accuracy.",
  "Practice makes perfect in programming and life.",
  "Consistency is key to becoming a skilled developer."
];

const languageTexts = {
  english: [
    "Focus on accuracy first, then speed will follow.",
    "Clean and readable code is more important than fast code.",
    "Small daily practice sessions build big skills over time.",
    "Typing smoothly helps you think clearly while coding."
  ],
  hindi: [
    "तेज़ टाइप करने से ज़्यादा ज़रूरी है सही टाइप करना।",
    "रोज़ थोड़ा अभ्यास करने से बड़ी प्रगति होती है।",
    "शांत मन से टाइप करो और गलती कम होगी।"
  ],
  odia: [
    "ଏହା ଗୋଟେ ଟାଇପିଂ ଅଭ୍ୟାସ।",
    "ଧୀରେ ଧୀରେ ଲେଖିବା ଗତି ଏବଂ ନିର୍ଭୁଳତା ବଢ଼ାଏ।",
    "ପ୍ରତିଦିନ ଅଳ୍ପ ସମୟ ଅଭ୍ୟାସ କରିବା ଉଚିତ।"
  ],
  tamil: [
    "விரைவாக تایப் செய்வதை விட சரியாக تایப் செய்வது முக்கியம்.",
    "தினமும் கொஞ்சம் பயிற்சி செய்தால் பெரிய முன்னேற்றம் கிடைக்கும்.",
    "சாந்தமாக تایப் செய்தால் தவறுகள் குறையும்."
  ],
  telugu: [
    "వేగం కంటే కచ్చితత్వం ముఖ్యం.",
    "ప్రతి రోజు కొంచెం అభ్యాసం చేస్తే మంచి ఫలితం వస్తుంది.",
    "ఆతురం లేకుండా تایప్ చేయి, తప్పులు తక్కువగా ఉంటాయి."
  ],
  bengali: [
    "ঝড়ের মতো নয়, ঠিকভাবে টাইপ করাটা বেশি জরুরি।",
    "প্রতিদিন একটু করে প্র্যাকটিস করলে অনেক উন্নতি হয়।",
    "শান্ত মনে টাইপ করলে ভুল কম হয়।"
  ]
};

const storyTexts = {
  english: [
    "Once upon a time, a curious developer decided to master typing to build amazing projects.",
    "Every night, the coder practiced quietly, turning small habits into incredible skills.",
    "In a small room with a glowing screen, ideas slowly turned into real working applications."
  ],
  hindi: [
    "एक समय की बात है, एक छात्र ने तेज़ और सही टाइप करना सीखने का संकल्प लिया।",
    "हर रात वह शांत कमरे में बैठकर थोड़ी देर अभ्यास करता था।"
  ],
  odia: [
    "କେବେକେବେ ଗୋଟେ ଛାତ୍ର ଟାଇପିଂ ଭଲଭାବେ ଶିଖିବାକୁ ଠାନିଲା।",
    "ସେ ପ୍ରତିଦିନ ଅଳ୍ପ ସମୟ ଅଭ୍ୟାସ କରୁଥିଲା।"
  ],
  tamil: [
    "ஒரு மாணவர் தினமும் சிறிது நேரம் تایப் பயிற்சி செய்து வந்தார்.",
    "அவர் தெளிவான எண்ணங்களைப் பெற அமைதியாக تایப் செய்தார்."
  ],
  telugu: [
    "ఒక విద్యార్థి రోజూ కొద్దిసేపు تایపింగ్ సాధన చేయాలని నిర్ణయించుకున్నాడు.",
    "ఆ అభ్యాసం అతనికి ధైర్యం మరియు నమ్మకం తీసుకొచ్చింది."
  ],
  bengali: [
    "একজন শিক্ষার্থী প্রতিদিন কয়েক মিনিট টাইপিং অনুশীলন করত।",
    "এই ছোট অভ্যাসই তাকে আত্মবিশ্বাসী করে তুলল।"
  ]
};

// Extra English AI-style pieces (for normal/competitive)
const aiSubjects = ["Developers", "Gamers", "Students", "Creators", "Coders"];
const aiVerbs = ["explore", "build", "improve", "practice", "design"];
const aiEasy = ["small apps", "fun projects", "simple logic", "easy practice"];
const aiMedium = ["clean code", "good habits", "typing accuracy"];
const aiHard = ["complex problems", "big systems", "tough challenges"];

// ---------- Typing Sound ----------
typingSoundEnabled = soundToggle.checked;

soundToggle.addEventListener("change", () => {
  typingSoundEnabled = soundToggle.checked;
});

function playTypingSound() {
  if (!typingSoundEnabled) return;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;

  if (!audioCtx) {
    audioCtx = new AC();
  }

  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type = "square";
  osc.frequency.value = 550;
  gain.gain.value = 0.03;

  osc.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start();
  osc.stop(audioCtx.currentTime + 0.04);
}

// ---------- Confetti ----------
function launchConfetti() {
  const colors = ["#ff4f87", "#ffce00", "#00e676", "#00b0ff", "#ff6e40"];

  for (let i = 0; i < 60; i++) {
    const piece = document.createElement("div");
    piece.className = "confetti-piece";
    piece.style.left = Math.random() * 100 + "vw";
    piece.style.backgroundColor = colors.random();
    piece.style.animationDelay = (Math.random() * 0.7) + "s";
    document.body.appendChild(piece);

    setTimeout(() => piece.remove(), 2300);
  }
}

// ---------- Text Generator (mode + language) ----------
function generateText() {
  const lang = languageSelect.value;
  const mode = modeSelect.value;
  const difficulty = difficultySelect.value;

  // Story mode
  if (mode === "story") {
    const pool = storyTexts[lang] || storyTexts.english;
    return pool.random();
  }

  // Zen mode: calm sentence
  if (mode === "zen") {
    const pool = languageTexts[lang] || languageTexts.english;
    return pool.random();
  }

  // Normal / Competitive
  if (lang !== "english") {
    const pool = languageTexts[lang] || languageTexts.english;
    return pool.random();
  }

  // English AI-style
  let pool;
  if (difficulty === "easy") pool = aiEasy;
  else if (difficulty === "hard") pool = aiHard;
  else pool = aiMedium;

  if (Math.random() < 0.6) {
    return `${aiSubjects.random()} ${aiVerbs.random()} ${pool.random()} every day.`;
  }

  return baseEnglish.random();
}

// ---------- Countdown ----------
function runCountdown(callback) {
  let count = 3;
  countdownOverlay.textContent = count;
  countdownOverlay.classList.add("show");

  function step() {
    count--;
    if (count > 0) {
      countdownOverlay.textContent = count;
      setTimeout(step, 700);
    } else {
      countdownOverlay.textContent = "Go!";
      setTimeout(() => {
        countdownOverlay.classList.remove("show");
        countdownOverlay.textContent = "";
        callback();
      }, 500);
    }
  }

  setTimeout(step, 700);
}

// ---------- Typing Logic (NO WPM) ----------
function startTestCore(custom = false) {
  clearInterval(timer);
  currentTestFinished = false;

  if (!custom) {
    sampleText = generateText();
  }

  sampleTextEl.innerText = sampleText;
  sampleTextEl.classList.remove("fade-in");
  void sampleTextEl.offsetWidth;
  sampleTextEl.classList.add("fade-in");

  userInput.disabled = false;
  userInput.value = "";
  userInput.focus();

  startTime = new Date();
  timer = setInterval(updateResults, 150);
  startBtn.disabled = true;
}

function startTest() {
  startTestCore(false);
}

function updateResults() {
  if (!startTime) return;

  const mode = modeSelect.value;
  const typed = userInput.value;
  const total = sampleText.length;

  // End condition
  if (!currentTestFinished && (typed === sampleText || typed.length >= total)) {
    currentTestFinished = true;
    clearInterval(timer);
  }

  const elapsed = Math.floor((Date.now() - startTime) / 1000);

  // Time display
  if (mode === "zen") {
    timeDisplay.textContent = "-";
  } else {
    timeDisplay.textContent = elapsed;
  }

  // Progress bar
  const progress = total > 0 ? (typed.length / total) * 100 : 0;
  progressBar.style.width = `${Math.min(progress, 100)}%`;

  // Accuracy & highlighting
  let correct = 0;
  let html = "";

  for (let i = 0; i < typed.length; i++) {
    if (typed[i] === sampleText[i]) {
      correct++;
      html += `<span class="correct">${typed[i]}</span>`;
    } else {
      html += `<span class="incorrect">${typed[i]}</span>`;
    }
  }

  sampleTextEl.innerHTML = html + sampleText.slice(typed.length);

  const accuracy = typed.length ? Math.round((correct / typed.length) * 100) : 0;
  accuracyDisplay.textContent = accuracy;

  // Accuracy status text
  if (accuracy === 0 && typed.length === 0) {
    accuracyStatusText.textContent = "Accuracy status: -";
  } else if (accuracy >= 90) {
    accuracyStatusText.textContent = "Accuracy status: Great 🎯";
  } else if (accuracy >= 70) {
    accuracyStatusText.textContent = "Accuracy status: Decent 👍";
  } else {
    accuracyStatusText.textContent = "Accuracy status: Needs practice 💪";
  }

  // Finish handling (except zen mode)
  if (currentTestFinished) {
    if (mode !== "zen") {
      const wordsTyped = typed.trim().split(/\s+/).filter(Boolean).length;
      finishRun(accuracy, elapsed, wordsTyped);
    }
    currentTestFinished = false;
  }
}

// Key sound
userInput.addEventListener("keydown", (e) => {
  if (e.key.length === 1 || e.key === "Backspace") {
    playTypingSound();
  }
});

// If user starts typing without clicking start
userInput.addEventListener("input", () => {
  if (!startTime) startTest();
});

// Reset
resetBtn.addEventListener("click", () => {
  clearInterval(timer);
  startTime = null;
  currentTestFinished = false;

  userInput.disabled = true;
  userInput.value = "";

  timeDisplay.textContent = 0;
  accuracyDisplay.textContent = 0;
  accuracyStatusText.textContent = "Accuracy status: -";

  progressBar.style.width = "0%";
  sampleTextEl.innerText = 'Click "Start Test" to begin';
  sampleTextEl.classList.remove("fade-in");

  startBtn.disabled = false;
});

// Start with countdown
startBtn.addEventListener("click", () => {
  runCountdown(() => startTest());
});

// ---------- Rewards & Streak ----------
function updateRewardsUI() {
  streakCountEl.textContent = streak;
  const today = new Date().toDateString();
  dailyRewardEl.textContent = lastClaimDate === today ? "Collected 🎉" : "Not Collected";
}

updateRewardsUI();

claimRewardBtn.addEventListener("click", () => {
  const today = new Date().toDateString();
  if (lastClaimDate === today) {
    alert("You already claimed today's reward!");
    return;
  }

  streak++;
  lastClaimDate = today;
  localStorage.setItem("streak", streak.toString());
  localStorage.setItem("lastClaimDate", today);

  latestRewardEl.textContent = "Daily Bonus +50 XP";
  updateRewardsUI();
  addXP(50);
});

// ---------- Profile & Avatar ----------
usernameEl.textContent = localStorage.getItem("username") || "Guest";

saveProfileBtn.addEventListener("click", () => {
  const name = usernameInput.value.trim();
  if (!name) return;
  usernameEl.textContent = name;
  localStorage.setItem("username", name);
  usernameInput.value = "";
});

function loadAvatar() {
  const saved = localStorage.getItem("avatar");
  avatarPreview.src = saved || "https://via.placeholder.com/80?text=User";
}

avatarInput.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    avatarPreview.src = reader.result;
    localStorage.setItem("avatar", reader.result);
  };
  reader.readAsDataURL(file);
});

// ---------- XP & Level ----------
function levelThreshold(lvl) {
  return lvl * 100;
}

function addXP(amount) {
  xp += amount;
  while (xp >= levelThreshold(level)) {
    xp -= levelThreshold(level);
    level++;
    launchConfetti();
  }
  localStorage.setItem("xp", xp.toString());
  localStorage.setItem("level", level.toString());
  updateXPUI();
}

function updateXPUI() {
  xpPointsEl.textContent = xp;
  levelEl.textContent = level;
}

// ---------- Stats, Leaderboard, Challenges ----------
function finishRun(accuracy, time, wordsTyped) {
  const entry = {
    accuracy,
    time,
    words: wordsTyped,
    date: new Date().toLocaleString()
  };

  stats.push(entry);
  if (stats.length > 50) stats.shift();
  localStorage.setItem("stats", JSON.stringify(stats));
  renderStats();

  const mode = modeSelect.value;

  // Competitive mode: best time tracking
  if (mode === "competitive") {
    let isRecord = false;
    if (!bestTime || time < bestTime) {
      bestTime = time;
      localStorage.setItem("bestTime", bestTime.toString());
      isRecord = true;
      launchConfetti();
    }
    modeInfo.textContent =
      `Mode: Competitive • Language: ${getLanguageLabel()} • Best time: ${bestTime}s • Last: ${time}s` +
      (isRecord ? " (NEW RECORD!)" : "");
  }

  saveLeaderboard(accuracy, time);

  // XP reward from accuracy + time (faster = more)
  const xpFromAccuracy = Math.round(accuracy / 2);
  const xpFromTime = Math.max(5, 50 - time);
  addXP(Math.max(10, xpFromAccuracy + xpFromTime));

  updateChallenges();
}

function renderStats() {
  statsList.innerHTML = "";
  if (stats.length === 0) {
    statsList.innerHTML = "<li>No stats yet. Complete a test!</li>";
    return;
  }

  stats.slice(-5).forEach((s) => {
    const li = document.createElement("li");
    li.textContent = `${s.date} — Accuracy: ${s.accuracy}% • Time: ${s.time}s`;
    statsList.appendChild(li);
  });
}

function saveLeaderboard(accuracy, time) {
  const entry = {
    username: localStorage.getItem("username") || "Guest",
    accuracy,
    time,
    date: new Date().toLocaleDateString()
  };

  leaderboard.push(entry);
  leaderboard.sort((a, b) => a.time - b.time); // fastest time first
  leaderboard = leaderboard.slice(0, 5);
  localStorage.setItem("leaderboard", JSON.stringify(leaderboard));
  renderLeaderboard();
}

function renderLeaderboard() {
  leaderboardList.innerHTML = "";
  if (leaderboard.length === 0) {
    leaderboardList.innerHTML = "<li>No scores yet. Complete a test!</li>";
    return;
  }

  leaderboard.forEach((e, i) => {
    const li = document.createElement("li");
    li.innerHTML =
      `#${i + 1} ${e.username} — ${e.time}s` +
      `<span class="score-meta">${e.accuracy}% • ${e.date}</span>`;
    leaderboardList.appendChild(li);
  });
}

// ---------- Challenges ----------
function weekId() {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 1);
  const days = Math.floor((now - start) / 86400000);
  const week = Math.ceil((days + start.getDay() + 1) / 7);
  return `${now.getFullYear()}-W${week}`;
}

function updateChallenges() {
  const id = weekId();
  if (challengeData.weekId !== id) {
    challengeData.weekId = id;
    challengeData.testsThisWeek = 0;
  }
  challengeData.testsThisWeek++;
  localStorage.setItem("challenges", JSON.stringify(challengeData));
  renderChallenges();
}

function renderChallenges() {
  challengesList.innerHTML = "";
  const id = weekId();
  if (challengeData.weekId !== id) {
    challengeData.weekId = id;
    challengeData.testsThisWeek = 0;
    localStorage.setItem("challenges", JSON.stringify(challengeData));
  }

  const target = 10;
  const done = challengeData.testsThisWeek;
  const left = Math.max(0, target - done);

  const li1 = document.createElement("li");
  li1.textContent = `Weekly Goal: ${target} tests • Done: ${done} • Left: ${left}`;
  challengesList.appendChild(li1);

  const li2 = document.createElement("li");
  li2.textContent =
    done >= target
      ? "🔥 Weekly challenge completed! Bonus XP earned."
      : "Keep going and finish the weekly challenge!";
  challengesList.appendChild(li2);
}

// ---------- Theme System ----------
function applyTheme() {
  const theme = localStorage.getItem("theme") || "default";

  document.body.classList.remove(
    "theme-dark",
    "theme-neon",
    "theme-minimal",
    "theme-gaming"
  );

  if (theme !== "default") {
    document.body.classList.add(`theme-${theme}`);
  }

  themeSelect.value = theme;
}

themeSelect.addEventListener("change", () => {
  localStorage.setItem("theme", themeSelect.value);
  applyTheme();
});

// ---------- Profile Preferred Language ----------
function getLanguageLabel() {
  const opt = languageSelect.options[languageSelect.selectedIndex];
  return opt ? opt.textContent : "English";
}

// load profile language
const savedProfileLang = localStorage.getItem("profileLang") || "english";
profileLanguage.value = savedProfileLang;

// test language defaults to profile language initially
languageSelect.value = savedProfileLang;

profileLanguage.addEventListener("change", () => {
  localStorage.setItem("profileLang", profileLanguage.value);
  languageSelect.value = profileLanguage.value;
  updateModeInfo();
});

languageSelect.addEventListener("change", updateModeInfo);
modeSelect.addEventListener("change", updateModeInfo);

// ---------- Custom Text ----------
useCustomTextBtn.addEventListener("click", () => {
  const txt = customTextInput.value.trim();
  if (!txt) return;
  sampleText = txt;
  startTestCore(true);
});

// ---------- Mode Info ----------
function updateModeInfo() {
  const mode = modeSelect.value;
  const langLabel = getLanguageLabel();
  let text = `Mode: ${mode.charAt(0).toUpperCase() + mode.slice(1)} • Language: ${langLabel}`;

  if (mode === "competitive") {
    text += bestTime ? ` • Best time: ${bestTime}s` : " • Best time: -";
  }

  modeInfo.textContent = text;
}

// ---------- Init ----------
function init() {
  loadAvatar();
  updateXPUI();
  updateRewardsUI();
  renderStats();
  renderLeaderboard();
  renderChallenges();
  applyTheme();
  updateModeInfo();
  sampleTextEl.innerText = 'Click "Start Test" to begin';
}

init();
