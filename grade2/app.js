(function () {
  "use strict";

  const DATA = window.G2_DATA || {};
  const MOTION = window.G2_MOTION || {};
  const CANVAS = window.G2_CANVAS || {};

  const STORAGE_KEY = "thelab_g2_worksheet_v1";
  const ROUTINES_VERSION = 2;
  const RECORD_RESET_VERSION = 2;
  const PARENT_PASSCODES = ["2026", "qw3rty"];
  const MIN_WORDS_GOAL = 15;
  const MIN_SENTENCES_GOAL = 2;
  const CLOUD_RECORD_ID = "grade2_primary_student";
  const SUPABASE_URL = "https://dcoqoonpdxtfhslyjirb.supabase.co";
  const SUPABASE_ANON_KEY = "sb_publishable_2KMKUCuf1tCSOZ5CfLIkcw_HM81Xq9h";
  const SUPABASE_TABLE = "thelab_g2_worksheet_state";

  const TASKS = DATA.tasks || [];
  const PROJECTS = DATA.projects || [];
  const ROUTINE_GROUPS = DATA.routineGroups || [];
  const CAMP_CATEGORIES = DATA.campCategories || [];
  const CAMP_DAILY_HABITS = DATA.campDailyHabits || [];
  const CAMP_PHASES = DATA.campPhases || [];
  const CAMP_SPEAKING_STAGES = DATA.campSpeakingStages || [];
  const CAMP_CORE_VALUES = DATA.campCoreValues || [];
  const CAMP_CLASSES = DATA.campClasses || [];
  const CAMP_WORKSHOPS = DATA.campWorkshops || [];
  const CAMP_CREATIVITY_CHALLENGES = DATA.campCreativityChallenges || [];
  const CAMP_SUDOKU_SOLUTIONS = DATA.campSudokuSolutions || [];
  const CAMP_SUDOKU_MASKS = DATA.campSudokuMasks || [];
  const CAMP_SCHEDULE_PRESETS = DATA.campSchedulePresets || [];
  const CAMP_SCHEDULE_WEEKS = DATA.campScheduleWeeks || [];
  const CAMP_DAYS = DATA.campDays || [];
  const CAMP_TIME_SLOTS = (() => {
    const slots = [];
    for (let h = 5; h <= 21; h += 1) {
      slots.push(`${String(h).padStart(2, "0")}:00`);
      if (h < 21) slots.push(`${String(h).padStart(2, "0")}:30`);
    }
    return slots;
  })();
  const COOP_BOXES = [
    { id: "box1", label: "Box 1", hens: 1, maxEggs: 1, color: "amber" },
    { id: "box2", label: "Box 2", hens: 1, maxEggs: 1, color: "teal" },
    { id: "box3", label: "Box 3", hens: 1, maxEggs: 1, color: "lavender" },
    { id: "box4", label: "Box 4", hens: 2, maxEggs: 2, color: "peach" }
  ];
  const TOTAL_COOP_HENS = COOP_BOXES.reduce((sum, b) => sum + b.hens, 0);

  let state = loadState();
  let selectedDateKey = getTodayKey();
  let coopSelectedDateKey = getTodayKey();
  let coopLastAnimatedBox = null;
  let campSelectedDateKey = getInitialCampDateKey();
  let activeCampTab = "missions";
  let activeScheduleWeek = "week1";
  let activeScheduleDateKey = "2026-12-22";
  let selectedSudokuCell = null;
  let sudokuFeedbackMsg = "";
  let breathTimer = null;
  let breathRunning = false;
  let currentTaskId = null;
  let currentProjectId = null;
  let activeTaskFilter = "all";
  let activeReportMode = "all";
  let selectedFillWord = null;
  let isParentUnlocked = false;
  let pendingConfirmAction = null;
  let cloudSyncTimer = null;

  // ---------- Date & Text Utilities ----------

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function toDateKey(dateObj) {
    return `${dateObj.getFullYear()}-${pad2(dateObj.getMonth() + 1)}-${pad2(dateObj.getDate())}`;
  }

  function getTodayKey() {
    return toDateKey(new Date());
  }

  function getInitialCampDateKey() {
    const today = getTodayKey();
    const match = CAMP_DAYS.find((d) => d.dateKey === today);
    if (match) return match.dateKey;
    return CAMP_DAYS.length ? CAMP_DAYS[0].dateKey : "2026-12-22";
  }

  function parseDateKey(key) {
    const parts = String(key || "").split("-").map(Number);
    if (parts.length !== 3 || parts.some(isNaN)) return new Date();
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }

  function formatFriendlyDate(key) {
    const d = parseDateKey(key);
    return d.toLocaleDateString("en-US", {
      weekday: "long",
      month: "short",
      day: "numeric"
    });
  }

  function getCurrentWeekDates() {
    const today = new Date();
    const dayOfWeek = today.getDay(); // 0 = Sun, 1 = Mon
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(today.getFullYear(), today.getMonth(), today.getDate() + mondayOffset);
    const days = [];
    for (let i = 0; i < 7; i += 1) {
      const dt = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
      days.push({
        key: toDateKey(dt),
        shortDay: dt.toLocaleDateString("en-US", { weekday: "short" }),
        dayNum: dt.getDate()
      });
    }
    return days;
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function escapeRegExp(str) {
    return String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function countWords(text) {
    const trimmed = String(text || "").trim();
    if (!trimmed) return 0;
    return trimmed.split(/\s+/).length;
  }

  function countSentences(text) {
    const trimmed = String(text || "").trim();
    if (!trimmed) return 0;
    return trimmed.split(/[.!?]+/).filter((s) => s.trim().length > 0).length;
  }

  function stripVocabTokens(text) {
    return String(text || "").replace(/\{\{([^}]+)\}\}/g, "$1");
  }

  // ---------- State Management ----------

  function defaultTaskState() {
    return {
      warmupAnswers: {},
      activityAnswers: {},
      checkedOutline: [],
      writingText: "",
      sketchDataUrl: "",
      completedAt: null
    };
  }

  function defaultProjectState() {
    return {
      completedSteps: [false, false, false, false],
      checkedMaterials: [],
      planText: "",
      discoverNotes: {},
      sketchDataUrl: "",
      captionText: "",
      showcaseText: "",
      completedAt: null
    };
  }

  function defaultRoutineDayLog() {
    return {
      checkedIds: [],
      readingBook: "",
      mood: "",
      note: ""
    };
  }

  function defaultCoopDayLog() {
    return {
      box1: 0,
      box2: 0,
      box3: 0,
      box4: 0,
      updatedAt: null
    };
  }

  function defaultCampDayLog() {
    return {
      doneIds: [],
      dailyHabits: {},
      praiseCount: 0,
      greetCount: 0,
      anchorRead: false,
      scenarioChoice: null,
      bookTitle: "",
      bookSummary: "",
      presented: false,
      creativityBuilt: "",
      creativityDone: false,
      classesDone: {},
      classNote: "",
      sudokuGrid: null,
      sudokuSolved: false,
      reflection: "",
      parentAffirmation: "",
      coachChecked: false
    };
  }

  function defaultCampBlocks() {
    return [
      { id: "blk-1", start: "05:00", end: "05:30", title: "Wake Up & Pray", sub: "Sweep Floor", done: false },
      { id: "blk-2", start: "05:30", end: "06:00", title: "Jogging", sub: "", done: false },
      { id: "blk-3", start: "06:30", end: "07:00", title: "Breathing & Devotion", sub: "", done: false },
      { id: "blk-4", start: "08:00", end: "08:30", title: "Exercise & Coop Eggs", sub: "", done: false },
      { id: "blk-5", start: "16:00", end: "17:00", title: "Taekwondo", sub: "", done: false },
      { id: "blk-6", start: "19:30", end: "20:00", title: "Journaling & Praying for Others", sub: "", done: false }
    ];
  }

  function defaultCampSchedule() {
    return {};
  }

  function clampCoopCount(val, maxEggs) {
    const n = Number(val);
    if (!Number.isFinite(n) || n <= 0) return 0;
    return Math.min(Math.floor(n), maxEggs);
  }

  function createBaseState() {
    const tasksMap = {};
    TASKS.forEach((t) => {
      tasksMap[t.id] = defaultTaskState();
    });
    const projectsMap = {};
    PROJECTS.forEach((p) => {
      projectsMap[p.id] = defaultProjectState();
    });

    return {
      profile: Object.assign({}, DATA.defaultProfile),
      routinesVersion: ROUTINES_VERSION,
      recordResetVersion: RECORD_RESET_VERSION,
      routines: (DATA.defaultRoutines || []).map((r) => Object.assign({}, r)),
      routineLogs: {},
      coopLogs: {},
      campLogs: {},
      campSchedule: defaultCampSchedule(),
      campSchedules: {
        "2026-12-21": { placeVisit: "", blocks: defaultCampBlocks() }
      },
      tasks: tasksMap,
      projects: projectsMap,
      feedback: {},
      updatedAt: null
    };
  }

  function normalizeState(raw) {
    const base = createBaseState();
    if (!raw || typeof raw !== "object") return base;

    if ((Number(raw.recordResetVersion) || 0) < RECORD_RESET_VERSION) {
      if (raw.profile && typeof raw.profile === "object") {
        base.profile = Object.assign(base.profile, raw.profile);
      }
      if (raw.campSchedule && typeof raw.campSchedule === "object") {
        const sched = {};
        CAMP_TIME_SLOTS.forEach((slot) => {
          if (raw.campSchedule[slot]) sched[slot] = String(raw.campSchedule[slot]);
        });
        base.campSchedule = sched;
      }
      return base;
    }

    if (raw.profile && typeof raw.profile === "object") {
      base.profile = Object.assign(base.profile, raw.profile);
      if (!base.profile.studentName || base.profile.studentName === "Little Explorer") {
        base.profile.studentName = "Hize";
      }
      if (!base.profile.mascot || base.profile.mascot === "owl") {
        base.profile.mascot = "explorer";
      }
    }
    if (Array.isArray(raw.routines) && raw.routines.length > 0) {
      const normalizedRoutines = raw.routines.map((r) => ({
        id: String(r.id || "r-" + Math.random().toString(36).slice(2, 8)),
        group: ["morning", "learning", "evening"].includes(r.group) ? r.group : "morning",
        title: String(r.title || "Daily Habit"),
        active: r.active !== false,
        custom: Boolean(r.custom)
      }));
      if ((Number(raw.routinesVersion) || 0) < ROUTINES_VERSION) {
        const customOnly = normalizedRoutines.filter((r) => r.custom);
        base.routines = [
          ...(DATA.defaultRoutines || []).map((r) => Object.assign({}, r)),
          ...customOnly
        ];
      } else {
        base.routines = normalizedRoutines;
      }
    }
    base.routinesVersion = ROUTINES_VERSION;
    if (raw.routineLogs && typeof raw.routineLogs === "object") {
      Object.keys(raw.routineLogs).forEach((dateKey) => {
        const entry = raw.routineLogs[dateKey];
        if (entry && typeof entry === "object") {
          base.routineLogs[dateKey] = Object.assign(defaultRoutineDayLog(), entry);
        }
      });
    }
    if (raw.coopLogs && typeof raw.coopLogs === "object") {
      Object.keys(raw.coopLogs).forEach((dateKey) => {
        const entry = raw.coopLogs[dateKey];
        if (entry && typeof entry === "object") {
          base.coopLogs[dateKey] = {
            box1: clampCoopCount(entry.box1, 1),
            box2: clampCoopCount(entry.box2, 1),
            box3: clampCoopCount(entry.box3, 1),
            box4: clampCoopCount(entry.box4, 2),
            updatedAt: entry.updatedAt || null
          };
        }
      });
    }
    if (raw.campLogs && typeof raw.campLogs === "object") {
      Object.keys(raw.campLogs).forEach((dateKey) => {
        const entry = raw.campLogs[dateKey];
        if (entry && typeof entry === "object") {
          base.campLogs[dateKey] = {
            doneIds: Array.isArray(entry.doneIds) ? entry.doneIds.map(String) : [],
            dailyHabits: entry.dailyHabits && typeof entry.dailyHabits === "object" ? Object.assign({}, entry.dailyHabits) : {},
            praiseCount: Math.max(0, Math.min(10, Number(entry.praiseCount) || 0)),
            greetCount: Math.max(0, Math.min(5, Number(entry.greetCount) || 0)),
            anchorRead: Boolean(entry.anchorRead),
            scenarioChoice: typeof entry.scenarioChoice === "number" ? entry.scenarioChoice : null,
            bookTitle: String(entry.bookTitle || ""),
            bookSummary: String(entry.bookSummary || ""),
            presented: Boolean(entry.presented),
            creativityBuilt: String(entry.creativityBuilt || ""),
            creativityDone: Boolean(entry.creativityDone),
            classesDone: entry.classesDone && typeof entry.classesDone === "object" ? Object.assign({}, entry.classesDone) : {},
            classNote: String(entry.classNote || ""),
            sudokuGrid: Array.isArray(entry.sudokuGrid) && entry.sudokuGrid.length === 16 ? entry.sudokuGrid.map((n) => Math.max(0, Math.min(4, Number(n) || 0))) : null,
            sudokuSolved: Boolean(entry.sudokuSolved),
            reflection: String(entry.reflection || ""),
            parentAffirmation: String(entry.parentAffirmation || ""),
            coachChecked: Boolean(entry.coachChecked)
          };
        }
      });
    }
    if (raw.campSchedule && typeof raw.campSchedule === "object") {
      const sched = {};
      CAMP_TIME_SLOTS.forEach((slot) => {
        const v = raw.campSchedule[slot];
        if (Array.isArray(v)) {
          const a = String(v[0] || "");
          const b = String(v[1] || "");
          if (a || b) sched[slot] = [a, b];
        } else if (v) {
          sched[slot] = [String(v), ""];
        }
      });
      base.campSchedule = sched;
    }
    if (raw.campSchedules && typeof raw.campSchedules === "object") {
      const allScheds = {};
      Object.keys(raw.campSchedules).forEach((dKey) => {
        const entry = raw.campSchedules[dKey];
        if (!entry || typeof entry !== "object") return;
        const blocks = [];
        if (Array.isArray(entry.blocks)) {
          entry.blocks.forEach((b, bi) => {
            if (!b || typeof b !== "object") return;
            blocks.push({
              id: String(b.id || "blk-" + bi + "-" + Date.now()),
              start: String(b.start || "05:00"),
              end: String(b.end || "05:30"),
              title: String(b.title || ""),
              sub: String(b.sub || ""),
              done: Boolean(b.done)
            });
          });
        } else if (entry.slots && typeof entry.slots === "object") {
          CAMP_TIME_SLOTS.forEach((slot, si) => {
            const v = entry.slots[slot];
            const a = Array.isArray(v) ? String(v[0] || "") : String(v || "");
            const b = Array.isArray(v) ? String(v[1] || "") : "";
            if (a || b) {
              const nextSlot = CAMP_TIME_SLOTS[si + 1] || "21:00";
              blocks.push({
                id: "blk-" + slot.replace(":", "") + "-" + si,
                start: slot,
                end: nextSlot,
                title: a,
                sub: b,
                done: Boolean(entry.doneSlots && entry.doneSlots[slot])
              });
            }
          });
        }
        allScheds[dKey] = {
          placeVisit: String(entry.placeVisit || ""),
          blocks
        };
      });
      base.campSchedules = allScheds;
    } else if (Object.keys(base.campSchedule).length > 0) {
      base.campSchedules["2026-12-22"] = { placeVisit: "", slots: base.campSchedule };
    }
    if (raw.tasks && typeof raw.tasks === "object") {
      TASKS.forEach((t) => {
        if (raw.tasks[t.id] && typeof raw.tasks[t.id] === "object") {
          base.tasks[t.id] = Object.assign(defaultTaskState(), raw.tasks[t.id]);
        }
      });
    }
    if (raw.projects && typeof raw.projects === "object") {
      PROJECTS.forEach((p) => {
        if (raw.projects[p.id] && typeof raw.projects[p.id] === "object") {
          const merged = Object.assign(defaultProjectState(), raw.projects[p.id]);
          if (!Array.isArray(merged.completedSteps) || merged.completedSteps.length !== 4) {
            merged.completedSteps = [false, false, false, false];
          }
          base.projects[p.id] = merged;
        }
      });
    }
    if (raw.feedback && typeof raw.feedback === "object") {
      base.feedback = Object.assign({}, raw.feedback);
    }
    base.updatedAt = raw.updatedAt || null;
    return base;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return normalizeState(JSON.parse(raw));
    } catch (_) {}
    return createBaseState();
  }

  function saveState(scheduleCloud) {
    state.updatedAt = new Date().toISOString();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
    if (scheduleCloud !== false) {
      scheduleCloudSync();
    }
  }

  function getDayLog(dateKey) {
    if (!state.routineLogs[dateKey]) {
      state.routineLogs[dateKey] = defaultRoutineDayLog();
    }
    return state.routineLogs[dateKey];
  }

  function getCoopDayLog(dateKey) {
    if (!state.coopLogs[dateKey]) {
      state.coopLogs[dateKey] = defaultCoopDayLog();
    }
    return state.coopLogs[dateKey];
  }

  function getCoopDayTotal(log) {
    if (!log) return 0;
    return COOP_BOXES.reduce((sum, b) => sum + clampCoopCount(log[b.id], b.maxEggs), 0);
  }

  function getCoopBoxesLaidCount(log) {
    if (!log) return 0;
    return COOP_BOXES.filter((b) => clampCoopCount(log[b.id], b.maxEggs) > 0).length;
  }

  function getCampDayLog(dateKey) {
    if (!state.campLogs[dateKey]) {
      state.campLogs[dateKey] = defaultCampDayLog();
    }
    return state.campLogs[dateKey];
  }

  function isCampHabitDone(log, habit) {
    if (!log) return false;
    if (habit.id === "praise10") {
      return Boolean((log.dailyHabits && log.dailyHabits.praise10) || (log.praiseCount || 0) >= 10);
    }
    if (habit.id === "greet5") {
      return Boolean((log.dailyHabits && log.dailyHabits.greet5) || (log.greetCount || 0) >= 5);
    }
    return Boolean(log.dailyHabits && log.dailyHabits[habit.id]);
  }

  function getCampProgress() {
    let totalMissions = 0;
    let doneMissions = 0;
    let doneDays = 0;
    const catTotals = {};
    const catDone = {};
    CAMP_CATEGORIES.forEach((c) => {
      catTotals[c.id] = 0;
      catDone[c.id] = 0;
    });
    const habitDone = {};
    CAMP_DAILY_HABITS.forEach((h) => {
      habitDone[h.id] = 0;
    });
    const classCounts = {};
    CAMP_CLASSES.forEach((cl) => {
      classCounts[cl.id] = 0;
    });

    CAMP_DAYS.forEach((dayObj) => {
      const log = state.campLogs[dayObj.dateKey] || defaultCampDayLog();
      const doneSet = new Set(log.doneIds || []);
      CAMP_CLASSES.forEach((cl) => {
        if (log.classesDone && log.classesDone[cl.id]) {
          classCounts[cl.id] += 1;
        }
      });
      let dayDoneCount = 0;
      dayObj.missions.forEach((m) => {
        totalMissions += 1;
        if (catTotals[m.cat] !== undefined) catTotals[m.cat] += 1;
        if (doneSet.has(m.id)) {
          doneMissions += 1;
          dayDoneCount += 1;
          if (catDone[m.cat] !== undefined) catDone[m.cat] += 1;
        }
      });
      let dayHabitsDone = 0;
      CAMP_DAILY_HABITS.forEach((h) => {
        totalMissions += 1;
        const mappedCat =
          h.id === "taekwondo"
            ? "physical"
            : h.id === "breathing"
            ? "eq"
            : h.id === "praise10"
            ? "appreciate"
            : h.id === "greet5"
            ? "esteem"
            : null;
        if (mappedCat && catTotals[mappedCat] !== undefined) catTotals[mappedCat] += 1;
        if (isCampHabitDone(log, h)) {
          doneMissions += 1;
          dayHabitsDone += 1;
          habitDone[h.id] += 1;
          if (mappedCat && catDone[mappedCat] !== undefined) catDone[mappedCat] += 1;
        }
      });
      // Map physical/appreciate/eq everyday habits into category totals too for rich badge feedback
      if (dayObj.missions.length > 0 && dayDoneCount === dayObj.missions.length && dayHabitsDone === CAMP_DAILY_HABITS.length) {
        doneDays += 1;
      }
      if (log.presented) {
        doneMissions += 1;
        if (catDone.speaking !== undefined) catDone.speaking += 1;
      }
      totalMissions += 1;
      if (catTotals.speaking !== undefined) catTotals.speaking += 1;
    });

    return { totalMissions, doneMissions, doneDays, totalDays: CAMP_DAYS.length, catTotals, catDone, habitDone, classCounts };
  }

  function getActiveRoutines() {
    return state.routines.filter((r) => r.active !== false);
  }

  // ---------- Optional Cloud Sync (Supabase) ----------

  const cloudStatus = { ok: null, message: "Local Save Active" };

  async function supabaseRequest(path, options) {
    const opts = options || {};
    const headers = Object.assign(
      {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        "Content-Type": "application/json"
      },
      opts.headers || {}
    );
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, Object.assign({}, opts, { headers }));
    if (!res.ok) {
      const txt = await res.text().catch(() => "");
      throw new Error(txt || `HTTP ${res.status}`);
    }
    if (res.status === 204) return null;
    const text = await res.text();
    return text ? JSON.parse(text) : null;
  }

  async function pushStateToCloud() {
    try {
      await supabaseRequest(`${SUPABASE_TABLE}?on_conflict=record_id`, {
        method: "POST",
        headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
        body: JSON.stringify({
          record_id: CLOUD_RECORD_ID,
          student_name: state.profile.studentName || "Hize",
          payload: state,
          updated_at: state.updatedAt || new Date().toISOString()
        })
      });
      cloudStatus.ok = true;
      cloudStatus.message = "Cloud Synced";
    } catch (_) {
      cloudStatus.ok = false;
      cloudStatus.message = "Local Save Active";
    }
    updateSyncStatusUI();
  }

  async function pullStateFromCloud() {
    try {
      const rows = await supabaseRequest(
        `${SUPABASE_TABLE}?record_id=eq.${encodeURIComponent(CLOUD_RECORD_ID)}&select=*`,
        { method: "GET" }
      );
      if (Array.isArray(rows) && rows.length > 0 && rows[0].payload) {
        const remote = normalizeState(rows[0].payload);
        const localTime = state.updatedAt ? Date.parse(state.updatedAt) : 0;
        const remoteTime = remote.updatedAt ? Date.parse(remote.updatedAt) : 0;
        if (remoteTime > localTime) {
          state = remote;
          saveState(false);
          refreshAllVisible();
        }
      }
      cloudStatus.ok = true;
      cloudStatus.message = "Cloud Synced";
    } catch (_) {
      cloudStatus.ok = false;
      cloudStatus.message = "Local Save Active";
    }
    updateSyncStatusUI();
  }

  function scheduleCloudSync() {
    if (cloudSyncTimer) clearTimeout(cloudSyncTimer);
    cloudSyncTimer = setTimeout(() => {
      pushStateToCloud();
    }, 1800);
  }

  function updateSyncStatusUI() {
    const el = document.getElementById("parent-sync-status");
    if (!el) return;
    const labelSpan = el.querySelector("span:last-child");
    if (labelSpan) labelSpan.textContent = cloudStatus.message;
  }

  // ---------- Progress & Stars Calculation ----------

  function isTaskWritingReady(text) {
    return countWords(text) >= MIN_WORDS_GOAL || countSentences(text) >= MIN_SENTENCES_GOAL;
  }

  function isTaskDone(taskId) {
    const ts = state.tasks[taskId];
    return Boolean(ts && ts.completedAt && isTaskWritingReady(ts.writingText));
  }

  function getTaskWarmupStars(task) {
    const ts = state.tasks[task.id] || defaultTaskState();
    let stars = 0;
    task.warmup.forEach((q, idx) => {
      if (ts.warmupAnswers[idx] === q.correctIndex) stars += 1;
    });
    return stars;
  }

  function isTaskActivityComplete(task) {
    const ts = state.tasks[task.id] || defaultTaskState();
    if (!task.activity) return false;
    return task.activity.items.every((item, idx) => {
      const val = ts.activityAnswers[idx];
      return String(val || "").toLowerCase() === String(item.answer).toLowerCase();
    });
  }

  function getRoutineStreak() {
    let streak = 0;
    const today = new Date();
    for (let offset = 0; offset < 365; offset += 1) {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset);
      const key = toDateKey(d);
      const log = state.routineLogs[key];
      if (log && Array.isArray(log.checkedIds) && log.checkedIds.length > 0) {
        streak += 1;
      } else if (offset === 0) {
        // Today not checked yet doesn't break yesterday's streak
        continue;
      } else {
        break;
      }
    }
    return streak;
  }

  function getOverallStats() {
    const activeRoutines = getActiveRoutines();
    const todayLog = getDayLog(getTodayKey());
    const activeIds = new Set(activeRoutines.map((r) => r.id));
    const todayChecked = todayLog.checkedIds.filter((id) => activeIds.has(id)).length;
    const totalRoutines = activeRoutines.length;

    let tasksDone = 0;
    let totalStars = 0;

    // Routine stars across all logged days
    Object.values(state.routineLogs).forEach((log) => {
      if (log && Array.isArray(log.checkedIds)) {
        totalStars += log.checkedIds.length;
      }
    });

    // Task stars
    TASKS.forEach((t) => {
      totalStars += getTaskWarmupStars(t);
      if (isTaskActivityComplete(t)) totalStars += 2;
      if (isTaskDone(t.id)) {
        tasksDone += 1;
        totalStars += 3;
      }
    });

    // Project steps & stars
    let totalProjectSteps = 0;
    let doneProjectSteps = 0;
    PROJECTS.forEach((p) => {
      const ps = state.projects[p.id] || defaultProjectState();
      totalProjectSteps += 4;
      const doneCount = ps.completedSteps.filter(Boolean).length;
      doneProjectSteps += doneCount;
      totalStars += doneCount * 2;
    });

    // Parent stamps bonus
    Object.values(state.feedback || {}).forEach((fb) => {
      if (fb && fb.stamp) totalStars += 2;
    });

    // Chicken coop egg stars (1 star per recorded egg)
    Object.values(state.coopLogs || {}).forEach((cLog) => {
      totalStars += getCoopDayTotal(cLog);
    });

    const todayCoopLog = state.coopLogs[getTodayKey()];
    const todayEggs = getCoopDayTotal(todayCoopLog);
    const todayCoopBoxes = getCoopBoxesLaidCount(todayCoopLog);

    const campProgress = getCampProgress();
    totalStars += campProgress.doneMissions;

    let rank = "Curious Sprout";
    if (totalStars >= 60) rank = "Grade 2 Champion";
    else if (totalStars >= 40) rank = "Super Explorer";
    else if (totalStars >= 22) rank = "Star Collector";
    else if (totalStars >= 10) rank = "Sunny Learner";

    return {
      todayChecked,
      totalRoutines,
      tasksDone,
      totalTasks: TASKS.length,
      doneProjectSteps,
      totalProjectSteps,
      todayEggs,
      todayCoopBoxes,
      campDoneMissions: campProgress.doneMissions,
      campTotalMissions: campProgress.totalMissions,
      totalStars,
      rank,
      streak: getRoutineStreak()
    };
  }

  // ---------- View Navigation ----------

  const VIEWS = [
    "home",
    "routines",
    "tasks",
    "task-detail",
    "projects",
    "project-detail",
    "coop",
    "camp",
    "report",
    "parent"
  ];
  let activeView = "home";

  function showView(viewName) {
    activeView = viewName;
    VIEWS.forEach((v) => {
      const el = document.getElementById(`${v}-view`);
      if (el) el.classList.toggle("hidden", v !== viewName);
    });

    const navKey =
      viewName === "task-detail"
        ? "tasks"
        : viewName === "project-detail"
        ? "projects"
        : viewName;
    document.querySelectorAll(".nav-tab").forEach((tab) => {
      tab.classList.toggle("is-active", tab.dataset.nav === navKey);
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderTopbar() {
    const stats = getOverallStats();
    const name = state.profile.studentName || "Hize";

    document.title = `${name}'s Worksheet — Routines, Tasks & Projects`;
    document.getElementById("brand-student-title").textContent = `${name}'s Worksheet`;
    document.getElementById("star-bank-count").textContent = `${stats.totalStars} Stars`;
  }

  // ---------- VIEW 1: HOME ----------

  function renderHome() {
    renderTopbar();
    const stats = getOverallStats();
    const name = state.profile.studentName || "Hize";
    const mascot = (DATA.mascots && DATA.mascots[state.profile.mascot]) || DATA.mascots.explorer;

    document.getElementById("home-date-label").textContent = formatFriendlyDate(getTodayKey());
    document.getElementById("home-greeting-title").textContent = `Hi, ${name}! Ready for Today?`;
    document.getElementById("home-greeting-desc").textContent =
      state.profile.greetingNote || DATA.defaultProfile.greetingNote;

    document.getElementById("home-routine-stat").textContent = `${stats.todayChecked} / ${stats.totalRoutines}`;
    document.getElementById("home-tasks-stat").textContent = `${stats.tasksDone} / ${stats.totalTasks}`;
    document.getElementById("home-projects-stat").textContent = `${stats.doneProjectSteps} / ${stats.totalProjectSteps}`;
    document.getElementById("home-rank-label").textContent = stats.rank;
    const homeCoopStat = document.getElementById("home-coop-stat");
    if (homeCoopStat) {
      homeCoopStat.textContent = `${stats.todayEggs} ${stats.todayEggs === 1 ? "egg" : "eggs"}`;
    }
    const homeCampStat = document.getElementById("home-camp-stat");
    if (homeCampStat) {
      homeCampStat.textContent = `${stats.campDoneMissions} / ${stats.campTotalMissions}`;
    }

    document.getElementById("home-mascot-svg").innerHTML = mascot.svg;
    document.getElementById("home-mascot-name").textContent = mascot.name;
    document.getElementById("home-mascot-tip").textContent = mascot.tip;

    // Pillar progress bars
    const rPct = stats.totalRoutines ? Math.round((stats.todayChecked / stats.totalRoutines) * 100) : 0;
    const tPct = stats.totalTasks ? Math.round((stats.tasksDone / stats.totalTasks) * 100) : 0;
    const pPct = stats.totalProjectSteps ? Math.round((stats.doneProjectSteps / stats.totalProjectSteps) * 100) : 0;
    const cPct = TOTAL_COOP_HENS ? Math.round((stats.todayEggs / TOTAL_COOP_HENS) * 100) : 0;
    const campPct = stats.campTotalMissions ? Math.round((stats.campDoneMissions / stats.campTotalMissions) * 100) : 0;

    document.getElementById("pillar-routines-label").textContent = `${stats.todayChecked} of ${stats.totalRoutines} done today`;
    document.getElementById("pillar-routines-pct").textContent = `${rPct}%`;
    document.getElementById("pillar-routines-bar").style.width = `${rPct}%`;

    document.getElementById("pillar-tasks-label").textContent = `${stats.tasksDone} of ${stats.totalTasks} tasks finished`;
    document.getElementById("pillar-tasks-pct").textContent = `${tPct}%`;
    document.getElementById("pillar-tasks-bar").style.width = `${tPct}%`;

    document.getElementById("pillar-projects-label").textContent = `${stats.doneProjectSteps} of ${stats.totalProjectSteps} steps done`;
    document.getElementById("pillar-projects-pct").textContent = `${pPct}%`;
    document.getElementById("pillar-projects-bar").style.width = `${pPct}%`;

    const coopLabel = document.getElementById("pillar-coop-label");
    if (coopLabel) {
      coopLabel.textContent = `${stats.todayEggs} ${stats.todayEggs === 1 ? "egg" : "eggs"} laid today`;
      document.getElementById("pillar-coop-pct").textContent = `${stats.todayEggs} / ${TOTAL_COOP_HENS} hens`;
      document.getElementById("pillar-coop-bar").style.width = `${cPct}%`;
    }

    const campLabel = document.getElementById("pillar-camp-label");
    if (campLabel) {
      campLabel.textContent = `${stats.campDoneMissions} of ${stats.campTotalMissions} missions done`;
      document.getElementById("pillar-camp-pct").textContent = `${campPct}%`;
      document.getElementById("pillar-camp-bar").style.width = `${campPct}%`;
    }

    // Encouragement Stamps Shelf
    const stampsSection = document.getElementById("home-stamps-section");
    const stampsGrid = document.getElementById("home-stamps-grid");
    const awarded = Object.entries(state.feedback || {}).filter(([, fb]) => fb && (fb.stamp || fb.note));
    if (awarded.length === 0) {
      stampsSection.classList.add("hidden");
    } else {
      stampsSection.classList.remove("hidden");
      stampsGrid.innerHTML = awarded
        .map(([itemId, fb]) => {
          const itemObj =
            TASKS.find((t) => t.id === itemId) || PROJECTS.find((p) => p.id === itemId);
          const itemTitle = itemObj ? itemObj.title : itemId;
          return `
            <article class="stamp-card">
              ${fb.stamp ? `<div class="stamp-badge-pill">${escapeHtml(fb.stamp)}</div>` : ""}
              <div class="stamp-item-title">${escapeHtml(itemTitle)}</div>
              <p class="stamp-note-text">${escapeHtml(fb.note || "Great work keeping up with your worksheet!")}</p>
            </article>
          `;
        })
        .join("");
    }
  }

  // ---------- VIEW 2: ROUTINES ----------

  function renderRoutines() {
    renderTopbar();
    const activeRoutines = getActiveRoutines();
    const activeIds = new Set(activeRoutines.map((r) => r.id));
    const log = getDayLog(selectedDateKey);
    const todayKey = getTodayKey();

    document.getElementById("routine-streak-pill").textContent = `${getRoutineStreak()}-Day Streak`;
    document.getElementById("routine-selected-date-label").textContent =
      selectedDateKey === todayKey
        ? `Today — ${formatFriendlyDate(selectedDateKey)}`
        : formatFriendlyDate(selectedDateKey);

    // Week ribbon
    const weekDays = getCurrentWeekDates();
    const weekRibbon = document.getElementById("routine-week-ribbon");
    weekRibbon.innerHTML = weekDays
      .map((d) => {
        const dLog = state.routineLogs[d.key];
        const doneCount = dLog ? dLog.checkedIds.filter((id) => activeIds.has(id)).length : 0;
        const cls = [
          "day-pill-btn",
          d.key === selectedDateKey ? "is-selected" : "",
          d.key === todayKey ? "is-today" : ""
        ]
          .filter(Boolean)
          .join(" ");
        return `
          <button type="button" class="${cls}" data-day-key="${d.key}" role="tab" aria-selected="${d.key === selectedDateKey}">
            <span class="day-name">${d.shortDay}</span>
            <span class="day-num">${d.dayNum}</span>
            <span class="day-count">${doneCount}/${activeRoutines.length}</span>
          </button>
        `;
      })
      .join("");

    weekRibbon.querySelectorAll(".day-pill-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedDateKey = btn.dataset.dayKey;
        renderRoutines();
      });
    });

    // Living Garden SVG
    const checkedCount = log.checkedIds.filter((id) => activeIds.has(id)).length;
    const pct = activeRoutines.length ? Math.round((checkedCount / activeRoutines.length) * 100) : 0;
    if (MOTION.renderGarden) {
      MOTION.renderGarden(
        document.getElementById("routine-garden-stage"),
        pct,
        checkedCount,
        activeRoutines.length
      );
    }

    // Routine Groups
    const groupsContainer = document.getElementById("routine-groups-container");
    groupsContainer.innerHTML = ROUTINE_GROUPS.map((grp) => {
      const items = activeRoutines.filter((r) => r.group === grp.id);
      const grpDone = items.filter((r) => log.checkedIds.includes(r.id)).length;
      const itemsHtml = items
        .map((r) => {
          const isChecked = log.checkedIds.includes(r.id);
          return `
            <button type="button" class="routine-item-btn ${isChecked ? "is-checked" : ""}" data-routine-id="${escapeHtml(r.id)}" aria-pressed="${isChecked}">
              <span class="routine-checkbox-box" aria-hidden="true">${isChecked ? "✓" : ""}</span>
              <span class="routine-item-label">${escapeHtml(r.title)}</span>
              <span class="routine-star-mini" aria-hidden="true">★</span>
            </button>
          `;
        })
        .join("");

      return `
        <article class="routine-group-card routine-group-${escapeHtml(grp.id)}">
          <div class="routine-group-head">
            <div>
              <span class="section-tag tag-amber">${escapeHtml(grp.badge)}</span>
              <h3 style="margin-top: 6px;">${escapeHtml(grp.title)}</h3>
            </div>
            <span class="routine-group-count">${grpDone} / ${items.length}</span>
          </div>
          <div class="routine-items-list">${itemsHtml || "<p class='card-sub'>No habits in this group yet.</p>"}</div>
        </article>
      `;
    }).join("");

    groupsContainer.querySelectorAll(".routine-item-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.routineId;
        const idx = log.checkedIds.indexOf(id);
        if (idx >= 0) log.checkedIds.splice(idx, 1);
        else log.checkedIds.push(id);
        saveState();
        renderRoutines();
      });
    });

    // Daily Reading & Mood Check-In
    document.getElementById("routine-book-input").value = log.readingBook || "";
    document.getElementById("routine-note-input").value = log.note || "";

    const moodRow = document.getElementById("routine-mood-row");
    moodRow.innerHTML = (DATA.moods || [])
      .map((m) => {
        const sel = log.mood === m.id;
        return `<button type="button" class="mood-btn ${sel ? "is-selected" : ""}" data-mood-id="${m.id}">${escapeHtml(m.label)}</button>`;
      })
      .join("");

    moodRow.querySelectorAll(".mood-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        log.mood = btn.dataset.moodId;
        saveState();
        renderRoutines();
      });
    });
  }

  // ---------- VIEW 3: TASKS HUB ----------

  function renderTasksHub() {
    renderTopbar();
    document.querySelectorAll("[data-task-filter]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.taskFilter === activeTaskFilter);
    });

    const filtered = TASKS.filter((t) => {
      const done = isTaskDone(t.id);
      if (activeTaskFilter === "done") return done;
      if (activeTaskFilter === "pending") return !done;
      return true;
    });

    const grid = document.getElementById("tasks-grid");
    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="mission-card" style="grid-column: 1 / -1; text-align: center; padding: 36px;">
          <h3>No tasks in this filter yet!</h3>
          <p class="mission-card-desc">Tap "All Tasks" above to see every Grade 2 worksheet.</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered
      .map((t) => {
        const ts = state.tasks[t.id] || defaultTaskState();
        const done = isTaskDone(t.id);
        const stars = getTaskWarmupStars(t);
        const words = countWords(ts.writingText);
        const fb = state.feedback[t.id];

        let badgeClass = "status-new";
        let badgeText = "Ready to Start";
        let btnText = "Start Task";
        if (done) {
          badgeClass = "status-done";
          badgeText = "Star Earned!";
          btnText = "Review Task";
        } else if (words > 0 || stars > 0) {
          badgeClass = "status-draft";
          badgeText = "In Progress";
          btnText = "Keep Going";
        }

        return `
          <article class="mission-card ${done ? "is-done" : ""}">
            <div class="mission-card-top">
              <div class="mission-card-icon-wrap">
                <div class="mission-svg-badge">${t.iconSvg}</div>
                <div>
                  <span class="mission-unit-tag">Task ${t.number} • ${escapeHtml(t.subject)}</span>
                  <h3>${escapeHtml(t.title)}</h3>
                </div>
              </div>
              <span class="status-badge ${badgeClass}">${escapeHtml(badgeText)}</span>
            </div>
            <p class="mission-card-desc">${escapeHtml(t.teaser)}</p>
            ${fb && fb.stamp ? `<div class="stamp-badge-pill">Sticker: ${escapeHtml(fb.stamp)}</div>` : ""}
            <div class="mission-card-meta">
              <span class="mission-mini-progress">${escapeHtml(t.readTime)} • Clue Stars: ${stars}/${t.warmup.length}</span>
              <button type="button" class="btn ${done ? "btn-secondary" : "btn-primary"} btn-sm open-task-btn" data-task-id="${t.id}">
                ${escapeHtml(btnText)}
              </button>
            </div>
          </article>
        `;
      })
      .join("");

    grid.querySelectorAll(".open-task-btn").forEach((btn) => {
      btn.addEventListener("click", () => openTask(btn.dataset.taskId));
    });
  }

  // ---------- VIEW 4: ACTIVE TASK WORKSHEET ----------

  function renderParagraphWithVocab(text) {
    return String(text)
      .split(/(\{\{[^}]+\}\})/g)
      .map((part) => {
        if (part.startsWith("{{") && part.endsWith("}}")) {
          const term = part.slice(2, -2);
          return `<button type="button" class="vocab-term" data-term="${escapeHtml(term)}">${escapeHtml(term)}</button>`;
        }
        return escapeHtml(part);
      })
      .join("");
  }

  function selectGlossaryTerm(task, termKey) {
    const entry = task.glossary[termKey];
    if (!entry) return;
    const box = document.getElementById("glossary-active-box");
    box.innerHTML = `
      <div class="glossary-word-head">
        <div>
          <span class="glossary-word-title">${escapeHtml(termKey)}</span>
          <span class="glossary-word-pos">(${escapeHtml(entry.pos)})</span>
        </div>
      </div>
      <p class="glossary-word-def">${escapeHtml(entry.def)}</p>
      <p class="glossary-word-ex">"${escapeHtml(entry.ex)}"</p>
    `;
    document.querySelectorAll(".vocab-term, .glossary-chip").forEach((el) => {
      el.classList.toggle("is-active", el.dataset.term === termKey);
    });
  }

  function renderTaskWarmup(task) {
    const ts = state.tasks[task.id];
    const stars = getTaskWarmupStars(task);
    document.getElementById("task-warmup-pill").textContent = `${stars} / ${task.warmup.length} Stars`;

    const listEl = document.getElementById("task-warmup-list");
    listEl.innerHTML = task.warmup
      .map((q, qIdx) => {
        const chosen = ts.warmupAnswers[qIdx];
        const hasAnswered = typeof chosen === "number";
        const isCorrect = chosen === q.correctIndex;

        const optsHtml = q.options
          .map((opt, oIdx) => {
            let cls = "warmup-opt-btn";
            if (hasAnswered) {
              if (oIdx === q.correctIndex && isCorrect) cls += " is-correct";
              else if (oIdx === chosen && !isCorrect) cls += " is-wrong";
            }
            return `<button type="button" class="${cls}" data-q-idx="${qIdx}" data-o-idx="${oIdx}">${escapeHtml(opt)}</button>`;
          })
          .join("");

        const fbHtml = hasAnswered
          ? `<div class="warmup-feedback ${isCorrect ? "is-good" : ""}">
               ${isCorrect ? escapeHtml(q.explanation) : "Good try! Check the story clues above and tap another answer!"}
             </div>`
          : "";

        return `
          <div class="warmup-item">
            <div class="warmup-q-row">
              <div class="warmup-q-title">${qIdx + 1}. ${escapeHtml(q.question)}</div>
            </div>
            <div class="warmup-options">${optsHtml}</div>
            ${fbHtml}
          </div>
        `;
      })
      .join("");

    listEl.querySelectorAll(".warmup-opt-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const qIdx = Number(btn.dataset.qIdx);
        const oIdx = Number(btn.dataset.oIdx);
        ts.warmupAnswers[qIdx] = oIdx;
        saveState();
        renderTaskWarmup(task);
        renderTopbar();
      });
    });
  }

  function renderTaskActivity(task) {
    const container = document.getElementById("task-activity-container");
    const act = task.activity;
    if (!act) {
      container.innerHTML = "";
      return;
    }
    const ts = state.tasks[task.id];
    const allRight = isTaskActivityComplete(task);

    if (act.type === "fill") {
      const usedWords = Object.values(ts.activityAnswers || {});
      container.innerHTML = `
        <div class="hands-on-head">
          <div>
            <h3>${escapeHtml(act.title)}</h3>
            <p class="card-sub" style="margin: 2px 0 0;">${escapeHtml(act.instruction)}</p>
          </div>
          ${allRight ? '<span class="status-badge status-done">All Matched! (+2 Stars)</span>' : ""}
        </div>
        <div class="word-bank-row">
          ${act.bank
            .map((word) => {
              const isSel = selectedFillWord === word;
              const isUsed = usedWords.includes(word);
              return `<button type="button" class="bank-tile ${isSel ? "is-selected" : ""} ${isUsed ? "is-used" : ""}" data-bank-word="${escapeHtml(word)}">${escapeHtml(word)}</button>`;
            })
            .join("")}
        </div>
        <div class="fill-sentences-list">
          ${act.items
            .map((item, idx) => {
              const placed = ts.activityAnswers[idx] || "";
              let slotCls = "blank-slot-btn";
              if (placed) {
                slotCls += placed.toLowerCase() === item.answer.toLowerCase() ? " is-correct" : " is-wrong";
              }
              return `
                <div class="fill-sentence-row">
                  ${escapeHtml(item.before)}
                  <button type="button" class="${slotCls}" data-blank-idx="${idx}">${placed ? escapeHtml(placed) : "tap word"}</button>
                  ${escapeHtml(item.after)}
                </div>
              `;
            })
            .join("")}
        </div>
      `;

      container.querySelectorAll(".bank-tile").forEach((btn) => {
        btn.addEventListener("click", () => {
          selectedFillWord = btn.dataset.bankWord;
          renderTaskActivity(task);
        });
      });

      container.querySelectorAll(".blank-slot-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.dataset.blankIdx);
          if (selectedFillWord) {
            ts.activityAnswers[idx] = selectedFillWord;
            selectedFillWord = null;
          } else {
            delete ts.activityAnswers[idx];
          }
          saveState();
          renderTaskActivity(task);
          renderTopbar();
        });
      });
      return;
    }

    if (act.type === "sort") {
      container.innerHTML = `
        <div class="hands-on-head">
          <div>
            <h3>${escapeHtml(act.title)}</h3>
            <p class="card-sub" style="margin: 2px 0 0;">${escapeHtml(act.instruction)}</p>
          </div>
          ${allRight ? '<span class="status-badge status-done">Super Sorter! (+2 Stars)</span>' : ""}
        </div>
        <div class="sort-items-list">
          ${act.items
            .map((item, idx) => {
              const picked = ts.activityAnswers[idx] || "";
              let rowCls = "sort-item-row";
              if (picked) {
                rowCls += picked === item.answer ? " is-correct" : " is-wrong";
              }
              return `
                <div class="${rowCls}">
                  <span class="sort-item-label">${escapeHtml(item.label)}</span>
                  <div class="sort-choice-btns">
                    ${act.groups
                      .map(
                        (grp) =>
                          `<button type="button" class="sort-choice-btn ${picked === grp ? "is-picked" : ""}" data-sort-idx="${idx}" data-sort-val="${escapeHtml(grp)}">${escapeHtml(grp)}</button>`
                      )
                      .join("")}
                  </div>
                </div>
              `;
            })
            .join("")}
        </div>
      `;

      container.querySelectorAll(".sort-choice-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          ts.activityAnswers[Number(btn.dataset.sortIdx)] = btn.dataset.sortVal;
          saveState();
          renderTaskActivity(task);
          renderTopbar();
        });
      });
    }
  }

  function updateTaskWritingMetrics(task) {
    const ts = state.tasks[task.id];
    const text = ts.writingText || "";
    const words = countWords(text);
    const sentences = countSentences(text);
    const usedPowers = task.powerWords.filter((pw) =>
      new RegExp("\\b" + escapeRegExp(pw) + "\\b", "i").test(text)
    );

    document.getElementById("task-word-count").textContent = String(words);
    document.getElementById("task-sentence-count").textContent = `${sentences} ${sentences === 1 ? "sentence" : "sentences"}`;
    document.getElementById("task-power-count").textContent = `${usedPowers.length} helper words`;

    const pct = Math.min(100, Math.round(Math.max((words / 20) * 100, (sentences / 2) * 100)));
    document.getElementById("task-progress-fill").style.width = `${pct}%`;
    document.getElementById("task-progress-track").setAttribute("aria-valuenow", String(pct));

    document.querySelectorAll("#task-power-words .power-word-pill").forEach((pill) => {
      pill.classList.toggle("is-used", usedPowers.includes(pill.dataset.pw));
    });

    const ready = isTaskWritingReady(text);
    const submitBtn = document.getElementById("task-submit-btn");
    const msgEl = document.getElementById("task-meter-message");

    submitBtn.disabled = !ready;
    if (ready) {
      submitBtn.textContent = ts.completedAt ? "Update My Finished Task" : "Finish Task & Collect 3 Stars!";
      msgEl.textContent = "Awesome writing! Tap the green button below to save and collect your stars!";
    } else {
      submitBtn.textContent = "Write 2 sentences (or 15 words) to finish";
      msgEl.textContent = "Keep going! Tap a Sentence Starter on the left if you want a fun head start.";
    }
  }

  function openTask(taskId) {
    const task = TASKS.find((t) => t.id === taskId) || TASKS[0];
    if (!task) return;
    currentTaskId = task.id;
    selectedFillWord = null;
    const ts = state.tasks[task.id];

    // Stepper
    const stepper = document.getElementById("task-stepper");
    stepper.innerHTML = TASKS.map((t) => {
      const cls = [
        "stepper-dot",
        t.id === task.id ? "is-current" : "",
        isTaskDone(t.id) ? "is-done" : ""
      ]
        .filter(Boolean)
        .join(" ");
      return `<button type="button" class="${cls}" data-step-task="${t.id}">Task ${t.number}</button>`;
    }).join("");
    stepper.querySelectorAll(".stepper-dot").forEach((btn) => {
      btn.addEventListener("click", () => openTask(btn.dataset.stepTask));
    });

    // Banner
    document.getElementById("task-banner").innerHTML = `
      <div class="mission-svg-badge" style="width:68px;height:68px;">${task.iconSvg}</div>
      <div>
        <span class="section-tag tag-teal">Task ${task.number} • ${escapeHtml(task.subject)}</span>
        <h1>${escapeHtml(task.title)}</h1>
        <p>${escapeHtml(task.teaser)}</p>
      </div>
    `;

    // Parent/Teacher Stamp Banner
    const fbBanner = document.getElementById("task-feedback-banner");
    const fb = state.feedback[task.id];
    if (fb && (fb.stamp || fb.note)) {
      fbBanner.classList.remove("hidden");
      fbBanner.innerHTML = `
        <div>
          <span class="stamp-badge-pill" style="margin-bottom:0;">${escapeHtml(fb.stamp || "Teacher Note")}</span>
          <strong style="margin-left: 10px;">${escapeHtml(fb.note || "Great work!")}</strong>
        </div>
        <span class="meta-pill">From Parent / Teacher</span>
      `;
    } else {
      fbBanner.classList.add("hidden");
    }

    document.getElementById("task-time-pill").textContent = task.readTime;
    if (MOTION.renderScene) {
      MOTION.renderScene(document.getElementById("task-motion-stage"), task.id);
    }

    // Reading Sections
    const sectionsEl = document.getElementById("task-reading-sections");
    sectionsEl.innerHTML = task.sections
      .map(
        (sec) => `
        <div class="reading-section-block">
          <h3>${escapeHtml(sec.heading)}</h3>
          ${sec.paragraphs.map((p) => `<p>${renderParagraphWithVocab(p)}</p>`).join("")}
          ${
            sec.factBox
              ? `<div class="fact-box"><strong>${escapeHtml(sec.factBox.title)}</strong><span>${escapeHtml(sec.factBox.text)}</span></div>`
              : ""
          }
        </div>
      `
      )
      .join("");

    sectionsEl.querySelectorAll(".vocab-term").forEach((btn) => {
      btn.addEventListener("click", () => selectGlossaryTerm(task, btn.dataset.term));
    });

    // Glossary Chips
    const keys = Object.keys(task.glossary);
    const chipsEl = document.getElementById("glossary-chips");
    chipsEl.innerHTML = keys
      .map((k) => `<button type="button" class="glossary-chip" data-term="${escapeHtml(k)}">${escapeHtml(k)}</button>`)
      .join("");
    chipsEl.querySelectorAll(".glossary-chip").forEach((btn) => {
      btn.addEventListener("click", () => selectGlossaryTerm(task, btn.dataset.term));
    });
    if (keys.length > 0) selectGlossaryTerm(task, keys[0]);

    // Tip Card
    document.getElementById("task-tip-card").innerHTML = `
      <h3>${escapeHtml(task.tipBox.title)}</h3>
      <p>${escapeHtml(task.tipBox.tip)}</p>
      <div class="grammar-example">${escapeHtml(task.tipBox.example)}</div>
    `;

    // Part 2: Warmup + Hands-on Game
    renderTaskWarmup(task);
    renderTaskActivity(task);

    // Part 3: Guided Writing
    document.getElementById("task-prompt-callout").textContent = task.prompt;

    const outlineEl = document.getElementById("task-outline-checklist");
    outlineEl.innerHTML = task.outline
      .map((item, idx) => {
        const checked = ts.checkedOutline.includes(idx);
        return `
          <label class="outline-item">
            <input type="checkbox" data-outline-idx="${idx}" ${checked ? "checked" : ""}>
            <span>${escapeHtml(item)}</span>
          </label>
        `;
      })
      .join("");
    outlineEl.querySelectorAll("input").forEach((cb) => {
      cb.addEventListener("change", () => {
        const idx = Number(cb.dataset.outlineIdx);
        if (cb.checked && !ts.checkedOutline.includes(idx)) ts.checkedOutline.push(idx);
        if (!cb.checked) ts.checkedOutline = ts.checkedOutline.filter((i) => i !== idx);
        saveState();
      });
    });

    const startersEl = document.getElementById("task-starter-chips");
    startersEl.innerHTML = task.starters
      .map((s) => `<button type="button" class="starter-chip" data-starter="${escapeHtml(s)}">${escapeHtml(s)}</button>`)
      .join("");
    startersEl.querySelectorAll(".starter-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        const ta = document.getElementById("task-writing-textarea");
        const prefix = ta.value.trim() ? ta.value.trimEnd() + " " : "";
        ta.value = prefix + btn.dataset.starter + " ";
        ts.writingText = ta.value;
        saveState();
        updateTaskWritingMetrics(task);
        ta.focus();
      });
    });

    document.getElementById("task-power-words").innerHTML = task.powerWords
      .map((pw) => `<span class="power-word-pill" data-pw="${escapeHtml(pw)}">${escapeHtml(pw)}</span>`)
      .join("");

    const textarea = document.getElementById("task-writing-textarea");
    textarea.value = ts.writingText || "";
    updateTaskWritingMetrics(task);

    const feedbackBox = document.getElementById("task-submit-feedback");
    if (isTaskDone(task.id)) {
      feedbackBox.classList.remove("hidden");
      feedbackBox.textContent = "Woohoo! Task completed and saved! You earned 3 bright stars!";
    } else {
      feedbackBox.classList.add("hidden");
    }

    // Optional Task Quick Drawing Pad
    const sketchDetails = document.getElementById("task-sketch-details");
    const canvasHost = document.getElementById("task-canvas-host");
    sketchDetails.open = Boolean(ts.sketchDataUrl);
    if (CANVAS.mount) {
      CANVAS.mount(canvasHost, {
        initialDataUrl: ts.sketchDataUrl || "",
        onChange: (dataUrl) => {
          ts.sketchDataUrl = dataUrl;
          saveState();
        }
      });
    }

    // Prev / Next buttons
    const idx = TASKS.findIndex((t) => t.id === task.id);
    document.getElementById("prev-task-btn").disabled = idx <= 0;
    document.getElementById("next-task-btn").disabled = idx >= TASKS.length - 1;

    showView("task-detail");
  }

  // ---------- VIEW 5 & 6: PROJECTS ----------

  function renderProjectsHub() {
    renderTopbar();
    const grid = document.getElementById("projects-grid");
    grid.innerHTML = PROJECTS.map((p) => {
      const ps = state.projects[p.id] || defaultProjectState();
      const doneSteps = ps.completedSteps.filter(Boolean).length;
      const isComplete = doneSteps === 4;
      const fb = state.feedback[p.id];

      return `
        <article class="mission-card ${isComplete ? "is-done" : ""}">
          <div class="mission-card-top">
            <div class="mission-card-icon-wrap">
              <div class="mission-svg-badge" style="background:var(--accent-emerald-soft);color:var(--accent-emerald);border-color:var(--accent-emerald-border);">${p.iconSvg}</div>
              <div>
                <span class="mission-unit-tag" style="color:var(--accent-emerald);">Project ${p.number} • ${escapeHtml(p.badge)}</span>
                <h3>${escapeHtml(p.title)}</h3>
              </div>
            </div>
            <span class="status-badge ${isComplete ? "status-done" : doneSteps > 0 ? "status-draft" : "status-new"}">
              ${doneSteps} / 4 Steps
            </span>
          </div>
          <p class="mission-card-desc">${escapeHtml(p.teaser)}</p>
          ${fb && fb.stamp ? `<div class="stamp-badge-pill">Sticker: ${escapeHtml(fb.stamp)}</div>` : ""}
          <div class="mission-card-meta">
            <span class="mission-mini-progress">${escapeHtml(p.duration)}</span>
            <button type="button" class="btn btn-primary btn-sm open-project-btn" data-project-id="${p.id}">
              ${doneSteps > 0 ? "Continue Project" : "Start Project"}
            </button>
          </div>
        </article>
      `;
    }).join("");

    grid.querySelectorAll(".open-project-btn").forEach((btn) => {
      btn.addEventListener("click", () => openProject(btn.dataset.projectId));
    });
  }

  function renderProjectMilestones(project) {
    const ps = state.projects[project.id];
    const doneSteps = ps.completedSteps.filter(Boolean).length;
    document.getElementById("project-steps-badge").textContent = `${doneSteps} / 4 Steps Done`;

    const labels = ["1. Plan", "2. Discover", "3. Draw", "4. Show & Tell"];
    document.getElementById("project-milestones-bar").innerHTML = labels
      .map(
        (lbl, idx) =>
          `<a href="#project-step-${idx + 1}" class="milestone-pill ${ps.completedSteps[idx] ? "is-done" : ""}">
             <span>${ps.completedSteps[idx] ? "✓" : "○"}</span>
             <span>${lbl}</span>
           </a>`
      )
      .join("");

    document.querySelectorAll(".project-step-checkbox").forEach((cb) => {
      cb.checked = Boolean(ps.completedSteps[Number(cb.dataset.step)]);
    });
  }

  function openProject(projectId) {
    const project = PROJECTS.find((p) => p.id === projectId) || PROJECTS[0];
    if (!project) return;
    currentProjectId = project.id;
    const ps = state.projects[project.id];

    // Stepper
    const stepper = document.getElementById("project-stepper");
    stepper.innerHTML = PROJECTS.map((p) => {
      const doneAll = (state.projects[p.id]?.completedSteps || []).filter(Boolean).length === 4;
      const cls = ["stepper-dot", p.id === project.id ? "is-current" : "", doneAll ? "is-done" : ""]
        .filter(Boolean)
        .join(" ");
      return `<button type="button" class="${cls}" data-step-project="${p.id}">Project ${p.number}</button>`;
    }).join("");
    stepper.querySelectorAll(".stepper-dot").forEach((btn) => {
      btn.addEventListener("click", () => openProject(btn.dataset.stepProject));
    });

    // Banner
    document.getElementById("project-banner").innerHTML = `
      <div class="mission-svg-badge" style="width:68px;height:68px;background:var(--accent-emerald-soft);color:var(--accent-emerald);border-color:var(--accent-emerald-border);">${project.iconSvg}</div>
      <div>
        <span class="section-tag tag-emerald">Project ${project.number} • ${escapeHtml(project.badge)}</span>
        <h1>${escapeHtml(project.title)}</h1>
        <p>${escapeHtml(project.teaser)}</p>
      </div>
    `;

    // Teacher Stamp Banner
    const fbBanner = document.getElementById("project-feedback-banner");
    const fb = state.feedback[project.id];
    if (fb && (fb.stamp || fb.note)) {
      fbBanner.classList.remove("hidden");
      fbBanner.innerHTML = `
        <div>
          <span class="stamp-badge-pill" style="margin-bottom:0;">${escapeHtml(fb.stamp || "Teacher Note")}</span>
          <strong style="margin-left: 10px;">${escapeHtml(fb.note || "Awesome project!")}</strong>
        </div>
        <span class="meta-pill">From Parent / Teacher</span>
      `;
    } else {
      fbBanner.classList.add("hidden");
    }

    if (MOTION.renderScene) {
      MOTION.renderScene(document.getElementById("project-motion-stage"), project.id);
    }

    renderProjectMilestones(project);

    // Step 1
    document.getElementById("p-step1-title").textContent = project.step1.title;
    document.getElementById("p-plan-label").textContent = project.step1.planLabel;
    const planInput = document.getElementById("project-plan-input");
    planInput.placeholder = project.step1.planPlaceholder;
    planInput.value = ps.planText || "";

    const matList = document.getElementById("project-materials-list");
    matList.innerHTML = project.step1.materials
      .map((m, idx) => {
        const checked = ps.checkedMaterials.includes(idx);
        return `
          <label class="outline-item">
            <input type="checkbox" data-mat-idx="${idx}" ${checked ? "checked" : ""}>
            <span>${escapeHtml(m)}</span>
          </label>
        `;
      })
      .join("");
    matList.querySelectorAll("input").forEach((cb) => {
      cb.addEventListener("change", () => {
        const idx = Number(cb.dataset.matIdx);
        if (cb.checked && !ps.checkedMaterials.includes(idx)) ps.checkedMaterials.push(idx);
        if (!cb.checked) ps.checkedMaterials = ps.checkedMaterials.filter((i) => i !== idx);
        saveState();
      });
    });

    // Step 2
    document.getElementById("p-step2-title").textContent = project.step2.title;
    document.getElementById("p-step2-desc").textContent = project.step2.desc;
    const discoverList = document.getElementById("project-discover-list");
    discoverList.innerHTML = project.step2.prompts
      .map(
        (pr) => `
        <div class="discover-card">
          <label for="disc-${pr.id}">${escapeHtml(pr.label)}</label>
          <textarea id="disc-${pr.id}" class="mini-textarea discover-input" data-disc-id="${pr.id}" rows="3" placeholder="${escapeHtml(pr.placeholder)}">${escapeHtml(ps.discoverNotes[pr.id] || "")}</textarea>
        </div>
      `
      )
      .join("");
    discoverList.querySelectorAll(".discover-input").forEach((ta) => {
      ta.addEventListener("input", () => {
        ps.discoverNotes[ta.dataset.discId] = ta.value;
        saveState();
      });
    });

    // Step 3: Drawing Pad
    document.getElementById("p-step3-title").textContent = project.step3.title;
    document.getElementById("p-step3-desc").textContent = project.step3.desc;
    document.getElementById("project-caption-input").value = ps.captionText || "";
    if (CANVAS.mount) {
      CANVAS.mount(document.getElementById("project-canvas-host"), {
        initialDataUrl: ps.sketchDataUrl || "",
        onChange: (dataUrl) => {
          ps.sketchDataUrl = dataUrl;
          saveState();
        }
      });
    }

    // Step 4: Show & Tell
    document.getElementById("p-step4-title").textContent = project.step4.title;
    document.getElementById("p-step4-desc").textContent = project.step4.desc;
    const pStarters = document.getElementById("project-starter-chips");
    pStarters.innerHTML = project.step4.starters
      .map((s) => `<button type="button" class="starter-chip" data-p-starter="${escapeHtml(s)}">${escapeHtml(s)}</button>`)
      .join("");
    pStarters.querySelectorAll(".starter-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        const ta = document.getElementById("project-showcase-input");
        const prefix = ta.value.trim() ? ta.value.trimEnd() + " " : "";
        ta.value = prefix + btn.dataset.pStarter + " ";
        ps.showcaseText = ta.value;
        saveState();
        ta.focus();
      });
    });

    document.getElementById("project-showcase-input").value = ps.showcaseText || "";
    const pFeedback = document.getElementById("project-submit-feedback");
    if (ps.completedAt) {
      pFeedback.classList.remove("hidden");
      pFeedback.textContent = "Hooray! Your Project Poster is saved and ready to print in My Book!";
    } else {
      pFeedback.classList.add("hidden");
    }

    showView("project-detail");
  }

  // ---------- VIEW 7: PRINTABLE WORKSHEET BOOK & REPORT ----------

  function buildPlainTextReport() {
    const stats = getOverallStats();
    const lines = [
      `GRADE 2 PERSONAL WORKSHEET REPORT`,
      `Student: ${state.profile.studentName}`,
      `Date: ${formatFriendlyDate(getTodayKey())}`,
      `Total Stars: ${stats.totalStars} | Level: ${stats.rank} | Streak: ${stats.streak} ${stats.streak === 1 ? "day" : "days"}`,
      ``,
      `=== DAILY ROUTINES (THIS WEEK) ===`
    ];
    getCurrentWeekDates().forEach((d) => {
      const log = state.routineLogs[d.key];
      const count = log ? log.checkedIds.length : 0;
      lines.push(
        `${d.key} (${d.shortDay}): ${count}/${getActiveRoutines().length} habits | Book: ${log?.readingBook || "-"} | Note: ${log?.note || "-"}`
      );
    });
    lines.push(``, `=== TASKS ===`);
    TASKS.forEach((t) => {
      const ts = state.tasks[t.id];
      lines.push(`Task ${t.number}: ${t.title} — ${isTaskDone(t.id) ? "Completed" : "In Progress"}`);
      lines.push(`Answer: ${ts.writingText || "(Not written yet)"}`);
      lines.push(``);
    });
    lines.push(`=== PROJECTS ===`);
    PROJECTS.forEach((p) => {
      const ps = state.projects[p.id];
      lines.push(`Project ${p.number}: ${p.title} (${ps.completedSteps.filter(Boolean).length}/4 steps)`);
      lines.push(`Plan: ${ps.planText || "-"}`);
      lines.push(`Show & Tell: ${ps.showcaseText || "-"}`);
      lines.push(``);
    });
    lines.push(`=== CHICKEN COOP EGG RECORD (THIS WEEK) ===`);
    getCurrentWeekDates().forEach((d) => {
      const cLog = state.coopLogs[d.key];
      const total = getCoopDayTotal(cLog);
      lines.push(
        `${d.key} (${d.shortDay}): Box1=${cLog?.box1 || 0}, Box2=${cLog?.box2 || 0}, Box3=${cLog?.box3 || 0}, Box4=${cLog?.box4 || 0} | Total=${total}`
      );
    });
    const cp = getCampProgress();
    lines.push(``, `=== TRAINING CAMP (DEC 22 - JAN 6) ===`);
    lines.push(`Missions Completed: ${cp.doneMissions}/${cp.totalMissions} | Days Complete: ${cp.doneDays}/${cp.totalDays}`);
    return lines.join("\n");
  }

  function renderReport() {
    renderTopbar();
    document.querySelectorAll("[data-report-mode]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.reportMode === activeReportMode);
    });

    const stats = getOverallStats();
    const showRoutines = activeReportMode === "all" || activeReportMode === "routines";
    const showTasks = activeReportMode === "all" || activeReportMode === "tasks";
    const showProjects = activeReportMode === "all" || activeReportMode === "projects";

    const weekRows = getCurrentWeekDates()
      .map((d) => {
        const log = state.routineLogs[d.key] || defaultRoutineDayLog();
        const moodObj = (DATA.moods || []).find((m) => m.id === log.mood);
        return `
          <tr>
            <td><strong>${d.shortDay}, ${d.dayNum}</strong></td>
            <td>${log.checkedIds.length} / ${getActiveRoutines().length}</td>
            <td>${escapeHtml(log.readingBook || "—")}</td>
            <td>${escapeHtml(moodObj ? moodObj.label : "—")}</td>
            <td>${escapeHtml(log.note || "—")}</td>
          </tr>
        `;
      })
      .join("");

    const tasksHtml = TASKS.map((t) => {
      const ts = state.tasks[t.id];
      const fb = state.feedback[t.id];
      return `
        <div class="report-item-box">
          <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:6px;">
            <strong>Task ${t.number}: ${escapeHtml(t.title)} (${escapeHtml(t.subject)})</strong>
            <span>Clue Stars: ${getTaskWarmupStars(t)}/${t.warmup.length} • ${isTaskDone(t.id) ? "Completed" : "In Progress"}</span>
          </div>
          <p style="margin-bottom:6px;"><strong>My Writing:</strong> ${escapeHtml(ts.writingText || "(No answer written yet)")}</p>
          ${ts.sketchDataUrl ? `<img class="report-sketch-img" src="${ts.sketchDataUrl}" alt="Drawing for ${escapeHtml(t.title)}">` : ""}
          ${fb && (fb.stamp || fb.note) ? `<p style="margin-top:8px;color:#92400e;"><strong>Sticker (${escapeHtml(fb.stamp || "Note")}):</strong> ${escapeHtml(fb.note)}</p>` : ""}
        </div>
      `;
    }).join("");

    const projectsHtml = PROJECTS.map((p) => {
      const ps = state.projects[p.id];
      const fb = state.feedback[p.id];
      const discoverHtml = p.step2.prompts
        .map((pr) => `<li><strong>${escapeHtml(pr.label)}</strong> ${escapeHtml(ps.discoverNotes[pr.id] || "—")}</li>`)
        .join("");

      return `
        <div class="report-item-box">
          <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:8px;">
            <strong style="font-size:1.1rem;">Project ${p.number}: ${escapeHtml(p.title)}</strong>
            <span>${ps.completedSteps.filter(Boolean).length} / 4 Milestones Done</span>
          </div>
          <p style="margin-bottom:6px;"><strong>My Plan:</strong> ${escapeHtml(ps.planText || "—")}</p>
          <ul style="margin:6px 0 10px 20px;padding:0;">${discoverHtml}</ul>
          ${ps.sketchDataUrl ? `<div><strong>${escapeHtml(ps.captionText || "My Project Drawing")}:</strong><img class="report-sketch-img" src="${ps.sketchDataUrl}" alt="Project sketch"></div>` : ""}
          <p style="margin-top:10px;"><strong>Show &amp; Tell:</strong> ${escapeHtml(ps.showcaseText || "—")}</p>
          ${fb && (fb.stamp || fb.note) ? `<p style="margin-top:8px;color:#92400e;"><strong>Sticker (${escapeHtml(fb.stamp || "Note")}):</strong> ${escapeHtml(fb.note)}</p>` : ""}
        </div>
      `;
    }).join("");

    document.getElementById("report-sheet").innerHTML = `
      <div class="report-header">
        <div>
          <span class="section-tag tag-teal">Grade 2 Personal Worksheet Book</span>
          <h1 style="margin-top:6px;">${escapeHtml(state.profile.studentName)}'s Progress &amp; Posters</h1>
          <p style="color:var(--text-muted);">Printed ${escapeHtml(formatFriendlyDate(getTodayKey()))}</p>
        </div>
        <div style="text-align:right;">
          <strong>${stats.totalStars} Total Stars</strong><br>
          <span>Level: ${escapeHtml(stats.rank)} • Streak: ${stats.streak} ${stats.streak === 1 ? "day" : "days"}</span>
        </div>
      </div>

      ${
        showRoutines
          ? `<div class="report-section">
               <h2>1. Weekly Daily Routines Log</h2>
               <div class="admin-table-wrap">
                 <table class="admin-roster-table">
                   <thead><tr><th>Day</th><th>Habits</th><th>Book Read</th><th>Feeling</th><th>Reflection</th></tr></thead>
                   <tbody>${weekRows}</tbody>
                 </table>
               </div>
             </div>`
          : ""
      }
      ${showTasks ? `<div class="report-section"><h2>2. Learning Tasks</h2>${tasksHtml}</div>` : ""}
      ${showProjects ? `<div class="report-section"><h2>3. Project Posters</h2>${projectsHtml}</div>` : ""}
    `;
  }

  // ---------- VIEW 8: PARENT / TEACHER CONTROL PANEL ----------

  function renderParentPanel() {
    renderTopbar();
    updateSyncStatusUI();
    const stats = getOverallStats();

    document.getElementById("parent-kpi-grid").innerHTML = `
      <div class="stat-box"><span class="stat-label">Student</span><strong class="stat-value">${escapeHtml(state.profile.studentName)}</strong></div>
      <div class="stat-box"><span class="stat-label">Today's Routines</span><strong class="stat-value">${stats.todayChecked} / ${stats.totalRoutines}</strong></div>
      <div class="stat-box"><span class="stat-label">Tasks Finished</span><strong class="stat-value">${stats.tasksDone} / ${stats.totalTasks}</strong></div>
      <div class="stat-box"><span class="stat-label">Total Stars</span><strong class="stat-value">${stats.totalStars} ★</strong></div>
    `;

    // Profile form values
    document.getElementById("parent-student-name-input").value = state.profile.studentName || "";
    document.getElementById("parent-mascot-select").value = state.profile.mascot || "explorer";
    document.getElementById("parent-subtitle-input").value = state.profile.greetingNote || "";

    // Routines Manager
    const rList = document.getElementById("parent-routines-list");
    rList.innerHTML = state.routines
      .map((r) => {
        const grp = ROUTINE_GROUPS.find((g) => g.id === r.group);
        return `
          <div class="parent-routine-row">
            <label style="display:flex;align-items:center;gap:8px;cursor:pointer;flex:1;">
              <input type="checkbox" class="toggle-routine-active" data-r-id="${escapeHtml(r.id)}" ${r.active !== false ? "checked" : ""}>
              <span><strong>[${escapeHtml(grp ? grp.title : r.group)}]</strong> ${escapeHtml(r.title)}</span>
            </label>
            ${r.custom ? `<button type="button" class="btn btn-ghost btn-sm delete-routine-btn" data-r-id="${escapeHtml(r.id)}">Remove</button>` : ""}
          </div>
        `;
      })
      .join("");

    rList.querySelectorAll(".toggle-routine-active").forEach((cb) => {
      cb.addEventListener("change", () => {
        const found = state.routines.find((r) => r.id === cb.dataset.rId);
        if (found) {
          found.active = cb.checked;
          saveState();
          renderParentPanel();
        }
      });
    });

    rList.querySelectorAll(".delete-routine-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.routines = state.routines.filter((r) => r.id !== btn.dataset.rId);
        saveState();
        renderParentPanel();
      });
    });

    // 7-Day Routine History
    const histBody = document.getElementById("parent-routine-history-tbody");
    const last7 = [];
    const today = new Date();
    for (let i = 0; i < 7; i += 1) {
      const dt = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
      last7.push(toDateKey(dt));
    }
    histBody.innerHTML = last7
      .map((key) => {
        const log = state.routineLogs[key] || defaultRoutineDayLog();
        const moodObj = (DATA.moods || []).find((m) => m.id === log.mood);
        return `
          <tr>
            <td><strong>${escapeHtml(formatFriendlyDate(key))}</strong></td>
            <td>${log.checkedIds.length} / ${getActiveRoutines().length}</td>
            <td>${escapeHtml(log.readingBook || "—")}</td>
            <td>${escapeHtml(moodObj ? moodObj.label : "—")}</td>
            <td>${escapeHtml(log.note || "—")}</td>
          </tr>
        `;
      })
      .join("");

    // Review Tasks & Projects + Award Stamps
    const reviewItems = [
      ...TASKS.map((t) => ({
        id: t.id,
        kind: "Task",
        title: `Task ${t.number}: ${t.title}`,
        status: isTaskDone(t.id) ? "Completed" : "In Progress",
        answer: state.tasks[t.id].writingText || "(No writing yet)",
        sketch: state.tasks[t.id].sketchDataUrl || ""
      })),
      ...PROJECTS.map((p) => ({
        id: p.id,
        kind: "Project",
        title: `Project ${p.number}: ${p.title}`,
        status: `${state.projects[p.id].completedSteps.filter(Boolean).length} / 4 Steps`,
        answer: `Plan: ${state.projects[p.id].planText || "—"} | Show & Tell: ${state.projects[p.id].showcaseText || "—"}`,
        sketch: state.projects[p.id].sketchDataUrl || ""
      }))
    ];

    const reviewList = document.getElementById("parent-review-list");
    reviewList.innerHTML = reviewItems
      .map((item) => {
        const fb = state.feedback[item.id] || { stamp: "", note: "" };
        return `
          <article class="review-card">
            <div class="review-card-head">
              <div>
                <span class="section-tag ${item.kind === "Project" ? "tag-emerald" : "tag-teal"}">${item.kind}</span>
                <h3 style="margin-top:6px;">${escapeHtml(item.title)}</h3>
              </div>
              <span class="status-badge ${item.status === "Completed" || item.status === "4 / 4 Steps" ? "status-done" : "status-draft"}">${escapeHtml(item.status)}</span>
            </div>
            <div class="review-student-answer">
              <p>${escapeHtml(item.answer)}</p>
              ${item.sketch ? `<img class="report-sketch-img" style="max-height:170px;" src="${item.sketch}" alt="Student drawing">` : ""}
            </div>
            <div class="stamp-editor-row">
              <select class="admin-select stamp-select" data-item-id="${item.id}" aria-label="Choose sticker stamp">
                <option value="">-- Choose Sticker --</option>
                ${(DATA.stamps || [])
                  .map((st) => `<option value="${escapeHtml(st)}" ${fb.stamp === st ? "selected" : ""}>${escapeHtml(st)}</option>`)
                  .join("")}
              </select>
              <input type="text" class="text-input stamp-note-input" data-item-id="${item.id}" value="${escapeHtml(fb.note || "")}" placeholder="Write a warm note for your student...">
              <button type="button" class="btn btn-primary btn-sm save-stamp-btn" data-item-id="${item.id}">Save Sticker</button>
            </div>
          </article>
        `;
      })
      .join("");

    reviewList.querySelectorAll(".save-stamp-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.itemId;
        const stamp = reviewList.querySelector(`.stamp-select[data-item-id="${id}"]`).value;
        const note = reviewList.querySelector(`.stamp-note-input[data-item-id="${id}"]`).value.trim();
        if (!stamp && !note) {
          delete state.feedback[id];
        } else {
          state.feedback[id] = { stamp, note, updatedAt: new Date().toISOString() };
        }
        saveState();
        btn.textContent = "Saved!";
        setTimeout(() => {
          btn.textContent = "Save Sticker";
        }, 1200);
        renderTopbar();
      });
    });
  }

  function renderHenSvg(hens) {
    const singleHen = `
      <svg class="coop-hen-svg" viewBox="0 0 64 56" fill="none" aria-hidden="true">
        <path d="M18 34c0-10 7-17 16-17s15 6 15 15c0 9-6 15-16 15-9 0-15-5-15-13z" fill="#fbbf24" stroke="#92400e" stroke-width="2.2"/>
        <path d="M12 28l7 3-2 7-7-3c-1.5-2.5-.5-5.5 2-7z" fill="#f59e0b" stroke="#92400e" stroke-width="2"/>
        <circle cx="42" cy="23" r="8" fill="#fde68a" stroke="#92400e" stroke-width="2.2"/>
        <path d="M39 14c0-2.5 2-4 3.5-2.5 1-2.5 4-2 4 .5 2-.5 3.5 1.5 2 3.5" fill="#ef4444" stroke="#991b1b" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M49 23l6 2-5.5 2.5" fill="#ea580c" stroke="#9a3412" stroke-width="1.8" stroke-linejoin="round"/>
        <circle cx="44" cy="21.5" r="1.5" fill="#1e293b"/>
        <path d="M26 32c3 2 7 2 10 0" stroke="#b45309" stroke-width="2" stroke-linecap="round"/>
      </svg>
    `;
    if (hens === 2) {
      return `<div class="coop-hens-pair">${singleHen}${singleHen}</div>`;
    }
    return `<div class="coop-hens-pair">${singleHen}</div>`;
  }

  function renderEggSlotSvg(filled, animate) {
    return `
      <span class="coop-egg-slot ${filled ? "is-filled" : ""} ${animate ? "egg-pop" : ""}" aria-hidden="true">
        <svg viewBox="0 0 36 44" fill="none">
          <path d="M18 4C11.5 4 6 14 6 24.5 6 33.5 11.2 40 18 40s12-6.5 12-15.5C30 14 24.5 4 18 4z"
            fill="${filled ? "#fef3c7" : "#f8fafc"}"
            stroke="${filled ? "#d97706" : "#cbd5e1"}"
            stroke-width="2.4"
            ${filled ? "" : 'stroke-dasharray="4 3"'}/>
          ${filled ? '<path d="M12.5 21c0-4 2-7.5 4.5-9.5" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round"/>' : ""}
        </svg>
      </span>
    `;
  }

  function renderBasketVisual(eggCount) {
    const shown = Math.min(eggCount, TOTAL_COOP_HENS);
    const eggsMarkup = Array.from({ length: shown })
      .map(
        () => `
        <span class="basket-mini-egg">
          <svg viewBox="0 0 24 30" fill="none">
            <path d="M12 2C7.5 2 3.5 9.5 3.5 17c0 6 3.7 10.5 8.5 10.5s8.5-4.5 8.5-10.5C20.5 9.5 16.5 2 12 2z" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
          </svg>
        </span>`
      )
      .join("");
    return `
      <div class="coop-basket-box">
        <div class="coop-basket-eggs">${eggsMarkup || '<span class="coop-basket-empty">Empty</span>'}</div>
        <div class="coop-basket-rim"></div>
      </div>
    `;
  }

  function renderCoop() {
    renderTopbar();
    const todayKey = getTodayKey();
    const isToday = coopSelectedDateKey === todayKey;
    const log = getCoopDayLog(coopSelectedDateKey);
    const todayTotal = getCoopDayTotal(state.coopLogs[todayKey]);
    const dayTotal = getCoopDayTotal(log);
    const boxesLaid = getCoopBoxesLaidCount(log);

    document.getElementById("coop-today-pill").textContent = `${todayTotal} ${todayTotal === 1 ? "Egg" : "Eggs"} Today`;
    document.getElementById("coop-selected-date-label").textContent = isToday
      ? `Today — ${formatFriendlyDate(coopSelectedDateKey)}`
      : formatFriendlyDate(coopSelectedDateKey);

    document.getElementById("coop-jump-today-btn").classList.toggle("hidden", isToday);

    // Week ribbon
    const weekDays = getCurrentWeekDates();
    const weekRibbon = document.getElementById("coop-week-ribbon");
    weekRibbon.innerHTML = weekDays
      .map((d) => {
        const dTotal = getCoopDayTotal(state.coopLogs[d.key]);
        const cls = [
          "day-pill-btn",
          d.key === coopSelectedDateKey ? "is-selected" : "",
          d.key === todayKey ? "is-today" : ""
        ]
          .filter(Boolean)
          .join(" ");
        return `
          <button type="button" class="${cls}" data-coop-day-key="${d.key}" role="tab" aria-selected="${d.key === coopSelectedDateKey}">
            <span class="day-name">${d.shortDay}</span>
            <span class="day-num">${d.dayNum}</span>
            <span class="day-count">${dTotal} ${dTotal === 1 ? "egg" : "eggs"}</span>
          </button>
        `;
      })
      .join("");

    weekRibbon.querySelectorAll("[data-coop-day-key]").forEach((btn) => {
      btn.addEventListener("click", () => {
        coopSelectedDateKey = btn.dataset.coopDayKey;
        coopLastAnimatedBox = null;
        renderCoop();
      });
    });

    // Summary card
    document.getElementById("coop-basket-visual").innerHTML = renderBasketVisual(dayTotal);
    document.getElementById("coop-summary-badge").textContent = isToday
      ? "Today's Egg Record"
      : `${formatFriendlyDate(coopSelectedDateKey)} Record`;
    document.getElementById("coop-summary-title").textContent = `${dayTotal} ${dayTotal === 1 ? "Egg" : "Eggs"} Laid ${isToday ? "Today" : "on This Day"}`;

    let subMsg = "Tap a box below whenever you find a fresh egg!";
    if (dayTotal === TOTAL_COOP_HENS) {
      subMsg = "Full coop! Every single hen laid an egg!";
    } else if (dayTotal > 0) {
      subMsg = `Awesome! ${boxesLaid} of 4 boxes laid ${dayTotal === 1 ? "an egg" : "eggs"} (${dayTotal} of ${TOTAL_COOP_HENS} hens).`;
    }
    document.getElementById("coop-summary-sub").textContent = subMsg;

    // 4 Box Cards
    const grid = document.getElementById("coop-boxes-grid");
    grid.innerHTML = COOP_BOXES.map((box) => {
      const count = clampCoopCount(log[box.id], box.maxEggs);
      const isFull = count >= box.maxEggs;
      const slotsHtml = Array.from({ length: box.maxEggs })
        .map((_, idx) => renderEggSlotSvg(idx < count, coopLastAnimatedBox === box.id && idx === count - 1))
        .join("");

      let btnText = "Tap: Laid an Egg!";
      if (box.maxEggs === 1) {
        btnText = count === 1 ? "1 Egg Laid! (Tap to Undo)" : "Tap: Laid an Egg!";
      } else {
        if (count === 0) btnText = "Tap: Add 1st Egg!";
        else if (count === 1) btnText = "1 Egg! Tap for 2nd Egg";
        else btnText = "2 Eggs Laid! (Tap to Reset)";
      }

      return `
        <article class="coop-box-card coop-box-${box.color} ${count > 0 ? "has-eggs" : ""}">
          <div class="coop-box-head">
            <div>
              <span class="coop-box-num">${escapeHtml(box.label)}</span>
              <span class="coop-hen-badge">${box.hens} ${box.hens === 1 ? "Hen" : "Hens"}</span>
            </div>
            <strong class="coop-box-score">${count} / ${box.maxEggs}</strong>
          </div>

          <div class="coop-box-stage">
            ${renderHenSvg(box.hens)}
            <div class="coop-egg-slots" aria-label="${count} of ${box.maxEggs} eggs laid">${slotsHtml}</div>
          </div>

          <div class="coop-box-actions">
            <button type="button" class="btn coop-tap-btn ${isFull ? "is-full" : count > 0 ? "is-partial" : ""}" data-coop-tap="${box.id}">
              ${escapeHtml(btnText)}
            </button>
            ${
              box.maxEggs > 1 && count > 0
                ? `<button type="button" class="btn btn-secondary btn-sm coop-minus-btn" data-coop-minus="${box.id}" aria-label="Remove 1 egg from ${escapeHtml(box.label)}">-1</button>`
                : ""
            }
          </div>
        </article>
      `;
    }).join("");

    coopLastAnimatedBox = null;

    grid.querySelectorAll("[data-coop-tap]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const boxId = btn.dataset.coopTap;
        const box = COOP_BOXES.find((b) => b.id === boxId);
        if (!box) return;
        const cur = clampCoopCount(log[boxId], box.maxEggs);
        const next = cur >= box.maxEggs ? 0 : cur + 1;
        log[boxId] = next;
        log.updatedAt = new Date().toISOString();
        coopLastAnimatedBox = next > cur ? boxId : null;
        saveState();
        renderCoop();
      });
    });

    grid.querySelectorAll("[data-coop-minus]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const boxId = btn.dataset.coopMinus;
        const box = COOP_BOXES.find((b) => b.id === boxId);
        if (!box) return;
        const cur = clampCoopCount(log[boxId], box.maxEggs);
        log[boxId] = Math.max(0, cur - 1);
        log.updatedAt = new Date().toISOString();
        coopLastAnimatedBox = null;
        saveState();
        renderCoop();
      });
    });

    // Weekly Data Record Table
    let weekTotal = 0;
    const rowsHtml = weekDays
      .map((d) => {
        const dLog = state.coopLogs[d.key] || defaultCoopDayLog();
        const b1 = clampCoopCount(dLog.box1, 1);
        const b2 = clampCoopCount(dLog.box2, 1);
        const b3 = clampCoopCount(dLog.box3, 1);
        const b4 = clampCoopCount(dLog.box4, 2);
        const total = b1 + b2 + b3 + b4;
        weekTotal += total;
        const rowCls = d.key === todayKey ? "is-today-row" : "";
        return `
          <tr class="${rowCls}">
            <td><strong>${d.shortDay}, ${d.dayNum}</strong>${d.key === todayKey ? ' <span class="coop-today-chip">Today</span>' : ""}</td>
            <td>${b1 === 1 ? "🥚 1" : "0"}</td>
            <td>${b2 === 1 ? "🥚 1" : "0"}</td>
            <td>${b3 === 1 ? "🥚 1" : "0"}</td>
            <td>${b4 > 0 ? `${"🥚".repeat(b4)} ${b4}` : "0"}</td>
            <td><strong>${total}</strong></td>
          </tr>
        `;
      })
      .join("");

    document.getElementById("coop-week-total-pill").textContent = `${weekTotal} ${weekTotal === 1 ? "Egg" : "Eggs"} This Week`;
    document.getElementById("coop-weekly-record").innerHTML = `
      <table class="report-table coop-record-table">
        <thead>
          <tr>
            <th>Day</th>
            <th>Box 1 (1 hen)</th>
            <th>Box 2 (1 hen)</th>
            <th>Box 3 (1 hen)</th>
            <th>Box 4 (2 hens)</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    `;
  }

  function stopRocketBreath(resetText) {
    if (breathTimer) {
      clearInterval(breathTimer);
      breathTimer = null;
    }
    breathRunning = false;
    const orb = document.getElementById("camp-breath-orb");
    const phaseEl = document.getElementById("camp-breath-phase");
    const btn = document.getElementById("camp-breath-start-btn");
    if (orb) orb.classList.remove("is-inhale", "is-hold", "is-exhale");
    if (btn) btn.textContent = "Start Rocket Breath";
    if (resetText && phaseEl) phaseEl.textContent = "Ready";
  }

  function startRocketBreath() {
    if (breathRunning) {
      stopRocketBreath(true);
      return;
    }
    breathRunning = true;
    const orb = document.getElementById("camp-breath-orb");
    const phaseEl = document.getElementById("camp-breath-phase");
    const statusEl = document.getElementById("camp-breath-status");
    const btn = document.getElementById("camp-breath-start-btn");
    btn.textContent = "Stop";

    const steps = [
      { cls: "is-inhale", label: "Breathe In", sec: 4 },
      { cls: "is-hold", label: "Hold", sec: 2 },
      { cls: "is-exhale", label: "Breathe Out", sec: 4 }
    ];
    let round = 1;
    let stepIdx = 0;
    let secLeft = steps[0].sec;

    const applyStep = () => {
      const s = steps[stepIdx];
      orb.classList.remove("is-inhale", "is-hold", "is-exhale");
      orb.classList.add(s.cls);
      phaseEl.textContent = `${s.label} (${secLeft})`;
      statusEl.textContent = `Round ${round} of 3 — Keep your shoulders relaxed and steady!`;
    };
    applyStep();

    breathTimer = setInterval(() => {
      secLeft -= 1;
      if (secLeft <= 0) {
        stepIdx += 1;
        if (stepIdx >= steps.length) {
          stepIdx = 0;
          round += 1;
          if (round > 3) {
            stopRocketBreath(false);
            phaseEl.textContent = "Calm! ★";
            statusEl.textContent = "Awesome! 3 rounds complete — Breathing checked off for today!";
            const dayLog = getCampDayLog(campSelectedDateKey);
            dayLog.dailyHabits.breathing = true;
            saveState();
            renderCamp();
            return;
          }
        }
        secLeft = steps[stepIdx].sec;
      }
      applyStep();
    }, 1000);
  }

  function getDaySchedule(dateKey) {
    if (!state.campSchedules) state.campSchedules = {};
    if (!state.campSchedules[dateKey]) {
      state.campSchedules[dateKey] = { placeVisit: "", blocks: [] };
    }
    if (!Array.isArray(state.campSchedules[dateKey].blocks)) {
      state.campSchedules[dateKey].blocks = [];
    }
    return state.campSchedules[dateKey];
  }

  function sortDayBlocks(blocks) {
    blocks.sort((a, b) => String(a.start).localeCompare(String(b.start)) || String(a.end).localeCompare(String(b.end)));
  }

  function nextEndSlot(startSlot) {
    const idx = CAMP_TIME_SLOTS.indexOf(startSlot);
    if (idx >= 0 && idx + 1 < CAMP_TIME_SLOTS.length) return CAMP_TIME_SLOTS[idx + 1];
    return "21:00";
  }

  function getBlockSpan(blk) {
    const sIdx = CAMP_TIME_SLOTS.indexOf(blk.start);
    if (sIdx < 0) return 1;
    const eIdx = blk.end === "21:00" ? CAMP_TIME_SLOTS.length : CAMP_TIME_SLOTS.indexOf(blk.end);
    if (eIdx <= sIdx) return 1;
    return Math.min(eIdx - sIdx, CAMP_TIME_SLOTS.length - sIdx);
  }

  function endSlotFromSpan(startSlot, span) {
    const sIdx = CAMP_TIME_SLOTS.indexOf(startSlot);
    if (sIdx < 0) return "05:30";
    const eIdx = sIdx + span;
    if (eIdx >= CAMP_TIME_SLOTS.length) return "21:00";
    return CAMP_TIME_SLOTS[eIdx];
  }

  function renderCampSchedule() {
    const weekObj = CAMP_SCHEDULE_WEEKS.find((w) => w.id === activeScheduleWeek) || CAMP_SCHEDULE_WEEKS[0];
    if (!weekObj) return;

    const weekTabsEl = document.getElementById("camp-sched-week-tabs");
    weekTabsEl.innerHTML = CAMP_SCHEDULE_WEEKS.map(
      (w) =>
        `<button type="button" class="filter-pill ${w.id === activeScheduleWeek ? "is-active" : ""}" data-sched-week="${escapeHtml(w.id)}" role="tab" aria-selected="${w.id === activeScheduleWeek}">${escapeHtml(w.label)}</button>`
    ).join("");

    weekTabsEl.querySelectorAll("[data-sched-week]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeScheduleWeek = btn.dataset.schedWeek;
        renderCampSchedule();
      });
    });

    const chipsWrap = document.getElementById("camp-preset-chips");
    chipsWrap.innerHTML = CAMP_SCHEDULE_PRESETS.map(
      (label) =>
        `<button type="button" class="camp-preset-chip" draggable="true" data-preset-label="${escapeHtml(label)}">+ ${escapeHtml(label)}</button>`
    ).join("");

    const slotCount = CAMP_TIME_SLOTS.length;

    const timeAxisHtml = CAMP_TIME_SLOTS.map((slot, idx) => {
      const lightCls =
        slot === "05:00"
          ? "is-predawn"
          : slot === "05:30"
          ? "is-dawn"
          : slot === "06:00"
          ? "is-sunrise"
          : "";
      const timeLabel =
        slot === "05:00"
          ? `🌙 ${slot}`
          : slot === "05:30"
          ? `✨ ${slot}`
          : slot === "06:00"
          ? `🌅 ${slot}`
          : slot;
      return `<div class="tb-axis-cell ${lightCls}" style="grid-row: ${idx + 1};">${timeLabel}</div>`;
    }).join("");

    const dayColumnsHtml = weekObj.days
      .map((dayInfo, dayIdx) => {
        const dKey = dayInfo.dateKey;
        const dSched = getDaySchedule(dKey);
        sortDayBlocks(dSched.blocks);
        const [dayName, dateLabel] = dayInfo.label.split("•").map((s) => s.trim());
        const nextDay = weekObj.days[dayIdx + 1];

        const coveredRows = new Set();
        const blockEls = [];
        dSched.blocks.forEach((blk) => {
          const sIdx = CAMP_TIME_SLOTS.indexOf(blk.start);
          if (sIdx < 0) return;
          const span = getBlockSpan(blk);
          for (let r = sIdx; r < sIdx + span; r += 1) coveredRows.add(r);
          const startHr = Number(String(blk.start).slice(0, 2));
          const periodCls =
            blk.start === "05:00"
              ? "is-predawn"
              : blk.start === "05:30"
              ? "is-dawn"
              : startHr < 12
              ? "is-morning"
              : startHr < 18
              ? "is-afternoon"
              : "is-evening";
          blockEls.push(`
            <div class="tb-grid-block ${periodCls} ${blk.done ? "is-done" : ""} ${span > 1 ? "is-multi" : ""} ${blk.sub ? "has-sub" : ""}" style="grid-row: ${sIdx + 1} / span ${span};" draggable="true" data-tb-drag="${dKey}|${escapeHtml(blk.id)}" data-tb-drop-slot="${dKey}|${blk.start}">
              <div class="tb-grid-block-row">
                <button type="button" class="xtile-check ${blk.done ? "is-checked" : ""}" data-tb-check="${dKey}|${escapeHtml(blk.id)}" aria-pressed="${Boolean(blk.done)}" title="Mark done">${blk.done ? "✓" : ""}</button>
                <input type="text" class="tb-title-input" data-tb-title="${dKey}|${escapeHtml(blk.id)}" value="${escapeHtml(blk.title)}" placeholder="Activity...">
                <div class="tb-span-btns">
                  ${span > 1 ? `<button type="button" class="tb-span-btn" data-tb-span="${dKey}|${escapeHtml(blk.id)}|-1" title="Shrink 30m">-30m</button>` : ""}
                  ${sIdx + span < slotCount ? `<button type="button" class="tb-span-btn" data-tb-span="${dKey}|${escapeHtml(blk.id)}|1" title="Block +30m">+30m</button>` : ""}
                  <button type="button" class="tb-del-btn" data-tb-del="${dKey}|${escapeHtml(blk.id)}" title="Remove">×</button>
                </div>
              </div>
              <input type="text" class="tb-sub-input" data-tb-sub="${dKey}|${escapeHtml(blk.id)}" value="${escapeHtml(blk.sub || "")}" placeholder="+ optional 2nd note...">
            </div>
          `);
        });

        const emptySlotsHtml = CAMP_TIME_SLOTS.map((slot, sIdx) => {
          if (coveredRows.has(sIdx)) return "";
          return `
            <div class="tb-empty-slot" style="grid-row: ${sIdx + 1};" data-tb-drop-slot="${dKey}|${slot}">
              <input type="text" class="tb-slot-quick-input" data-tb-quick="${dKey}|${slot}" placeholder="·">
            </div>
          `;
        }).join("");

        return `
          <div class="tb-day-col">
            <div class="tb-day-col-head">
              <div class="xtile-card-head">
                <div>
                  <strong>${escapeHtml(dayName)}</strong>
                  <span>${escapeHtml(dateLabel || "")}</span>
                </div>
                <div class="xtile-copy-actions">
                  ${nextDay ? `<button type="button" class="xtile-copy-btn" data-copy-next="${dKey}|${nextDay.dateKey}" title="Duplicate to ${escapeHtml(nextDay.label)}">→</button>` : ""}
                  <button type="button" class="xtile-copy-btn" data-copy-all="${dKey}" title="Duplicate to all 5 days">⧉ All</button>
                </div>
              </div>
              <div class="xtile-place-box">
                <span aria-hidden="true">📍</span>
                <input type="text" class="xtile-place-input" data-xtile-place="${dKey}" value="${escapeHtml(dSched.placeVisit || "")}" placeholder="Place visit (e.g. Museum)...">
              </div>
            </div>
            <div class="tb-day-slots" style="grid-template-rows: repeat(${slotCount}, 38px);">
              ${emptySlotsHtml}
              ${blockEls.join("")}
            </div>
          </div>
        `;
      })
      .join("");

    const boardEl = document.getElementById("camp-schedule-grid");
    boardEl.innerHTML = `
      <div class="tb-cal-wrap">
        <div class="tb-axis-col">
          <div class="tb-axis-head">Time</div>
          <div class="tb-axis-slots" style="grid-template-rows: repeat(${slotCount}, 38px);">${timeAxisHtml}</div>
        </div>
        <div class="tb-days-grid">${dayColumnsHtml}</div>
      </div>
    `;

    // Preset chips: drag or click (adds 30-min block at first open slot on first day)
    chipsWrap.querySelectorAll("[data-preset-label]").forEach((chip) => {
      chip.addEventListener("click", () => {
        const label = chip.dataset.presetLabel;
        const firstDay = weekObj.days[0];
        if (!firstDay) return;
        const dSched = getDaySchedule(firstDay.dateKey);
        const occupied = new Set();
        dSched.blocks.forEach((b) => {
          const si = CAMP_TIME_SLOTS.indexOf(b.start);
          const sp = getBlockSpan(b);
          for (let r = si; r < si + sp; r += 1) occupied.add(r);
        });
        const openIdx = CAMP_TIME_SLOTS.findIndex((_, i) => !occupied.has(i));
        const start = openIdx >= 0 ? CAMP_TIME_SLOTS[openIdx] : "05:00";
        dSched.blocks.push({
          id: "blk-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
          start,
          end: nextEndSlot(start),
          title: label,
          sub: "",
          done: false
        });
        saveState();
        renderCampSchedule();
      });
      chip.addEventListener("dragstart", (e) => {
        e.dataTransfer.setData("text/plain", JSON.stringify({ type: "preset", label: chip.dataset.presetLabel }));
      });
    });

    // Duplicate day blocks to next day or all 5 days
    const cloneBlocks = (srcBlocks) =>
      (srcBlocks || []).map((b, i) => ({
        id: "blk-" + Date.now() + "-" + i + "-" + Math.random().toString(36).slice(2, 5),
        start: b.start,
        end: b.end,
        title: b.title,
        sub: b.sub || "",
        done: false
      }));

    boardEl.querySelectorAll("[data-copy-next]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [srcKey, dstKey] = btn.dataset.copyNext.split("|");
        getDaySchedule(dstKey).blocks = cloneBlocks(getDaySchedule(srcKey).blocks);
        saveState();
        renderCampSchedule();
      });
    });

    boardEl.querySelectorAll("[data-copy-all]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const srcKey = btn.dataset.copyAll;
        const srcBlocks = getDaySchedule(srcKey).blocks;
        weekObj.days.forEach((d) => {
          if (d.dateKey !== srcKey) {
            getDaySchedule(d.dateKey).blocks = cloneBlocks(srcBlocks);
          }
        });
        saveState();
        renderCampSchedule();
      });
    });

    // Place visit inputs
    boardEl.querySelectorAll("[data-xtile-place]").forEach((inp) => {
      inp.addEventListener("input", (e) => {
        getDaySchedule(inp.dataset.xtilePlace).placeVisit = e.target.value;
        saveState();
      });
    });

    // Quick-fill empty slot on Enter or blur
    boardEl.querySelectorAll("[data-tb-quick]").forEach((inp) => {
      let committed = false;
      const commitQuick = () => {
        if (committed) return;
        const val = inp.value.trim();
        if (!val) return;
        committed = true;
        const [dKey, slot] = inp.dataset.tbQuick.split("|");
        getDaySchedule(dKey).blocks.push({
          id: "blk-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
          start: slot,
          end: nextEndSlot(slot),
          title: val,
          sub: "",
          done: false
        });
        saveState();
        renderCampSchedule();
      };
      inp.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          commitQuick();
        }
      });
      inp.addEventListener("blur", commitQuick);
    });

    // Block interactions: check, +30m/-30m stretch, delete, edit title/sub
    boardEl.querySelectorAll("[data-tb-check]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [dKey, bId] = btn.dataset.tbCheck.split("|");
        const blk = getDaySchedule(dKey).blocks.find((b) => b.id === bId);
        if (!blk) return;
        blk.done = !blk.done;
        saveState();
        renderCampSchedule();
      });
    });

    boardEl.querySelectorAll("[data-tb-span]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [dKey, bId, deltaStr] = btn.dataset.tbSpan.split("|");
        const blk = getDaySchedule(dKey).blocks.find((b) => b.id === bId);
        if (!blk) return;
        const curSpan = getBlockSpan(blk);
        const nextSpan = Math.max(1, curSpan + Number(deltaStr));
        blk.end = endSlotFromSpan(blk.start, nextSpan);
        saveState();
        renderCampSchedule();
      });
    });

    boardEl.querySelectorAll("[data-tb-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [dKey, bId] = btn.dataset.tbDel.split("|");
        const dSched = getDaySchedule(dKey);
        dSched.blocks = dSched.blocks.filter((b) => b.id !== bId);
        saveState();
        renderCampSchedule();
      });
    });

    boardEl.querySelectorAll("[data-tb-title]").forEach((inp) => {
      inp.addEventListener("input", (e) => {
        const [dKey, bId] = inp.dataset.tbTitle.split("|");
        const blk = getDaySchedule(dKey).blocks.find((b) => b.id === bId);
        if (blk) {
          blk.title = e.target.value;
          saveState();
        }
      });
    });

    boardEl.querySelectorAll("[data-tb-sub]").forEach((inp) => {
      inp.addEventListener("input", (e) => {
        const [dKey, bId] = inp.dataset.tbSub.split("|");
        const blk = getDaySchedule(dKey).blocks.find((b) => b.id === bId);
        if (blk) {
          blk.sub = e.target.value;
          saveState();
        }
      });
    });

    // Drag & Drop onto exact fixed time slot across any day
    boardEl.querySelectorAll("[data-tb-drag]").forEach((el) => {
      el.addEventListener("dragstart", (e) => {
        const [fromDay, blockId] = el.dataset.tbDrag.split("|");
        el.classList.add("is-dragging");
        e.dataTransfer.setData("text/plain", JSON.stringify({ type: "block", fromDay, blockId }));
      });
      el.addEventListener("dragend", () => {
        el.classList.remove("is-dragging");
      });
    });

    boardEl.querySelectorAll("[data-tb-drop-slot]").forEach((target) => {
      const [dstDay, dstSlot] = target.dataset.tbDropSlot.split("|");
      target.addEventListener("dragover", (e) => {
        e.preventDefault();
        target.classList.add("is-drag-over");
      });
      target.addEventListener("dragleave", () => {
        target.classList.remove("is-drag-over");
      });
      target.addEventListener("drop", (e) => {
        e.preventDefault();
        target.classList.remove("is-drag-over");
        let payload = null;
        try {
          payload = JSON.parse(e.dataTransfer.getData("text/plain"));
        } catch (_) {}
        if (!payload) return;
        const dstSched = getDaySchedule(dstDay);
        if (payload.type === "preset" && payload.label) {
          dstSched.blocks.push({
            id: "blk-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
            start: dstSlot,
            end: nextEndSlot(dstSlot),
            title: payload.label,
            sub: "",
            done: false
          });
        } else if (payload.type === "block" && payload.fromDay && payload.blockId) {
          const srcSched = getDaySchedule(payload.fromDay);
          const idx = srcSched.blocks.findIndex((b) => b.id === payload.blockId);
          if (idx >= 0) {
            const [moved] = srcSched.blocks.splice(idx, 1);
            const span = getBlockSpan(moved);
            moved.start = dstSlot;
            moved.end = endSlotFromSpan(dstSlot, span);
            dstSched.blocks.push(moved);
          }
        }
        saveState();
        renderCampSchedule();
      });
    });
  }

  function renderCampGrowthSheet() {
    const progress = getCampProgress();
    const summaryEl = document.getElementById("camp-growth-summary");
    summaryEl.innerHTML = CAMP_DAILY_HABITS.map((h) => {
      const count = progress.habitDone[h.id] || 0;
      const pct = Math.round((count / CAMP_DAYS.length) * 100);
      return `
        <div class="camp-growth-stat">
          <div class="camp-growth-stat-top">
            <span>${h.icon} ${escapeHtml(h.label)}</span>
            <strong>${count}/${CAMP_DAYS.length}</strong>
          </div>
          <div class="progress-track">
            <div class="progress-fill fill-emerald" style="width:${pct}%;"></div>
          </div>
        </div>
      `;
    }).join("");

    const headCols = CAMP_DAILY_HABITS.map((h) => `<th title="${escapeHtml(h.label)}">${h.icon}<br><small>${escapeHtml(h.label)}</small></th>`).join("");
    const rowsHtml = CAMP_DAYS.map((d) => {
      const log = state.campLogs[d.dateKey] || defaultCampDayLog();
      const habitCells = CAMP_DAILY_HABITS.map((h) => {
        const ok = isCampHabitDone(log, h);
        return `<td class="growth-cell ${ok ? "is-done" : ""}">${ok ? "✓" : "·"}</td>`;
      }).join("");
      const mDone = d.missions.filter((m) => (log.doneIds || []).includes(m.id)).length;
      return `
        <tr>
          <td><strong>Day ${d.day}</strong> (${escapeHtml(d.label)})</td>
          ${habitCells}
          <td>${mDone}/${d.missions.length}</td>
          <td>${log.coachChecked ? "✓" : "—"}</td>
        </tr>
      `;
    }).join("");

    document.getElementById("camp-growth-table-wrap").innerHTML = `
      <table class="report-table camp-growth-table">
        <thead>
          <tr>
            <th>Camp Day</th>
            ${headCols}
            <th>Theme</th>
            <th>Coach</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
      <div class="camp-growth-classes">
        <h3>Skill Classes Attended (16-Day Total)</h3>
        <div class="camp-classes-summary-grid">
          ${CAMP_CLASSES.map(
            (cl) => `
              <div class="camp-class-stat-pill">
                <span>${cl.icon} ${escapeHtml(cl.label)}</span>
                <strong>${progress.classCounts[cl.id] || 0}x</strong>
              </div>
            `
          ).join("")}
        </div>
      </div>
    `;
  }

  function renderCampBadgeSvg(catId) {
    switch (catId) {
      case "eq":
        // NASA Mission Control Patch (Circle, Indigo Sky, Orbital Ring & Steady Heart)
        return `
          <svg class="camp-patch-svg" viewBox="0 0 96 96" fill="none" aria-hidden="true">
            <circle cx="48" cy="48" r="44" fill="#1e1b4b" stroke="#fbbf24" stroke-width="4"/>
            <circle cx="48" cy="48" r="38" stroke="#818cf8" stroke-width="1.5" stroke-dasharray="4 3"/>
            <ellipse cx="48" cy="50" rx="30" ry="11" transform="rotate(-22 48 50)" stroke="#38bdf8" stroke-width="2.5"/>
            <path d="M48 64s-14-8.5-14-18.5c0-5 4-9 8.8-9 2.7 0 5.2 1.4 5.2 3.7 0-2.3 2.5-3.7 5.2-3.7 4.8 0 8.8 4 8.8 9C62 55.5 48 64 48 64z" fill="#c084fc" stroke="#ffffff" stroke-width="2"/>
            <circle cx="24" cy="28" r="2" fill="#fde047"/><circle cx="72" cy="26" r="2.2" fill="#fde047"/>
            <path d="M48 13l1.6 3.5 3.8.5-2.8 2.6.7 3.7L48 21.5l-3.3 1.8.7-3.7-2.8-2.6 3.8-.5z" fill="#fbbf24"/>
          </svg>`;
      case "esteem":
        // Orion Gold Shield Crest (Precious & Valued)
        return `
          <svg class="camp-patch-svg" viewBox="0 0 96 96" fill="none" aria-hidden="true">
            <path d="M48 6L84 19v25c0 22-15 38-36 46C27 82 12 66 12 44V19L48 6z" fill="#1e3a8a" stroke="#f59e0b" stroke-width="4"/>
            <path d="M48 13L77 24v20c0 18-12 31-29 38-17-7-29-20-29-38V24l29-11z" stroke="#fde68a" stroke-width="1.5"/>
            <path d="M48 23l6.5 13.5L69 38.6 58.5 49l2.5 14.5L48 56.5 35 63.5 37.5 49 27 38.6l14.5-2.1L48 23z" fill="#fbbf24" stroke="#ffffff" stroke-width="2"/>
            <path d="M22 60c4 8 10 14 18 18M74 60c-4 8-10 14-18 18" stroke="#fbbf24" stroke-width="2.5" stroke-linecap="round"/>
          </svg>`;
      case "patience":
        // Deep Space Orbit Hexagon Patch
        return `
          <svg class="camp-patch-svg" viewBox="0 0 96 96" fill="none" aria-hidden="true">
            <polygon points="48,6 84,27 84,69 48,90 12,69 12,27" fill="#0f766e" stroke="#fbbf24" stroke-width="4" stroke-linejoin="round"/>
            <polygon points="48,13 78,30 78,66 48,83 18,66 18,30" stroke="#99f6e4" stroke-width="1.5" stroke-dasharray="3 3"/>
            <circle cx="48" cy="48" r="14" fill="#2dd4bf" stroke="#ffffff" stroke-width="2.2"/>
            <ellipse cx="48" cy="48" rx="28" ry="8" transform="rotate(-18 48 48)" stroke="#fef08a" stroke-width="3"/>
            <circle cx="71" cy="39" r="3.5" fill="#ffffff"/>
          </svg>`;
      case "speaking":
        // Astronaut Flight Comms Wing Badge
        return `
          <svg class="camp-patch-svg" viewBox="0 0 96 96" fill="none" aria-hidden="true">
            <circle cx="48" cy="48" r="42" fill="#0369a1" stroke="#cbd5e1" stroke-width="4"/>
            <path d="M12 46h22l4 8H16l-4-8zM84 46H62l-4 8h22l4-8z" fill="#e2e8f0" stroke="#ffffff" stroke-width="1.5"/>
            <path d="M16 38h18l3 6H19l-3-6zM80 38H62l-3 6h18l3-6z" fill="#f8fafc"/>
            <circle cx="48" cy="48" r="16" fill="#0ea5e9" stroke="#fbbf24" stroke-width="3"/>
            <path d="M48 39v12M43 44a5 5 0 0 1 10 0v3a5 5 0 0 1-10 0v-3zM40 50a8 8 0 0 0 16 0M44 58h8" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round"/>
          </svg>`;
      case "appreciate":
        // Crew Appreciation Crest with Golden Chevrons
        return `
          <svg class="camp-patch-svg" viewBox="0 0 96 96" fill="none" aria-hidden="true">
            <circle cx="48" cy="48" r="44" fill="#9d174d" stroke="#fbbf24" stroke-width="4"/>
            <circle cx="48" cy="48" r="37" stroke="#fbcfe8" stroke-width="1.5"/>
            <path d="M28 65l20-10 20 10v7L48 62 28 72v-7z" fill="#fbbf24"/>
            <path d="M48 53s-15-9.5-15-20c0-5.2 4.2-9.5 9.2-9.5 2.8 0 5.8 1.5 5.8 4 0-2.5 3-4 5.8-4 5 0 9.2 4.3 9.2 9.5C63 43.5 48 53 48 53z" fill="#fda4af" stroke="#ffffff" stroke-width="2.2"/>
            <circle cx="24" cy="36" r="2.2" fill="#fde047"/><circle cx="72" cy="36" r="2.2" fill="#fde047"/>
          </svg>`;
      case "brave":
        // Police / Commander Star Crest Shield
        return `
          <svg class="camp-patch-svg" viewBox="0 0 96 96" fill="none" aria-hidden="true">
            <path d="M48 7l33 11v24c0 21-14 38-33 47C29 80 15 63 15 42V18L48 7z" fill="#c2410c" stroke="#fbbf24" stroke-width="4"/>
            <path d="M31 64l17-8 17 8" stroke="#fde047" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M31 72l17-8 17 8" stroke="#fde047" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M48 20c5.5 4.2 8.5 10.5 8.5 17.5 0 2.5-.5 5-1.3 7.2H40.8c-.8-2.2-1.3-4.7-1.3-7.2 0-7 3-13.3 8.5-17.5z" fill="#ffffff" stroke="#fde047" stroke-width="2"/>
            <circle cx="48" cy="33" r="3.2" fill="#38bdf8"/>
            <path d="M44 45l4 7 4-7" fill="#fde047"/>
          </svg>`;
      case "physical":
      default:
        // Engineer / Taekwondo Booster Patch
        return `
          <svg class="camp-patch-svg" viewBox="0 0 96 96" fill="none" aria-hidden="true">
            <circle cx="48" cy="48" r="44" fill="#065f46" stroke="#fbbf24" stroke-width="4"/>
            <circle cx="48" cy="48" r="37" stroke="#6ee7b7" stroke-width="1.5" stroke-dasharray="5 3"/>
            <path d="M16 56h64" stroke="#1e293b" stroke-width="10"/>
            <path d="M16 56h64" stroke="#fbbf24" stroke-width="2"/>
            <path d="M48 16l5 13h14l-11 8 4 13-12-8-12 8 4-13-11-8h14l5-13z" fill="#34d399" stroke="#ffffff" stroke-width="2"/>
            <path d="M38 69l10-6 10 6" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>
          </svg>`;
    }
  }

  function renderCampWorkshop() {
    const listEl = document.getElementById("camp-workshop-list");
    listEl.innerHTML = CAMP_WORKSHOPS.map(
      (w) => `
        <article class="camp-workshop-card">
          <div class="camp-workshop-head">
            <span class="section-tag tag-lavender">Phase ${w.phase}</span>
            <h3>${escapeHtml(w.title)}</h3>
            <p class="camp-workshop-goal"><strong>Goal:</strong> ${escapeHtml(w.goal)}</p>
          </div>
          <div class="camp-workshop-block is-script">
            <strong>What to Share (Parent Script):</strong>
            <p>${escapeHtml(w.script)}</p>
          </div>
          <div class="camp-workshop-block">
            <strong>Hands-On Activity / Object Lesson:</strong>
            <p>${escapeHtml(w.activity)}</p>
          </div>
          <div class="camp-workshop-block">
            <strong>Dinner-Table Discussion Questions:</strong>
            <ul>${w.questions.map((q) => `<li>${escapeHtml(q)}</li>`).join("")}</ul>
          </div>
          <div class="camp-workshop-prep">
            <strong>Prep &amp; Materials:</strong> ${escapeHtml(w.prep)}
          </div>
        </article>
      `
    ).join("");
  }

  function renderCamp() {
    renderTopbar();

    // Update sub-tabs
    document.querySelectorAll("[data-camp-tab]").forEach((btn) => {
      const isSel = btn.dataset.campTab === activeCampTab;
      btn.classList.toggle("is-active", isSel);
      btn.setAttribute("aria-selected", String(isSel));
    });
    document.getElementById("camp-panel-missions").classList.toggle("hidden", activeCampTab !== "missions");
    document.getElementById("camp-panel-schedule").classList.toggle("hidden", activeCampTab !== "schedule");
    document.getElementById("camp-panel-growth").classList.toggle("hidden", activeCampTab !== "growth");
    document.getElementById("camp-panel-workshop").classList.toggle("hidden", activeCampTab !== "workshop");

    const progress = getCampProgress();
    document.getElementById("camp-total-pill").textContent = `${progress.doneMissions} / ${progress.totalMissions} Done`;

    if (activeCampTab === "schedule") {
      renderCampSchedule();
      return;
    }
    if (activeCampTab === "growth") {
      renderCampGrowthSheet();
      return;
    }
    if (activeCampTab === "workshop") {
      renderCampWorkshop();
      return;
    }

    const todayKey = getTodayKey();
    const activeDayObj = CAMP_DAYS.find((d) => d.dateKey === campSelectedDateKey) || CAMP_DAYS[0];
    if (!activeDayObj) return;
    campSelectedDateKey = activeDayObj.dateKey;

    document.getElementById("camp-days-completed-pill").textContent = `${progress.doneDays} / ${progress.totalDays} Days Complete`;
    document.getElementById("camp-selected-day-label").textContent = `${activeDayObj.title} (${activeDayObj.label})`;

    // 3 Core Parent Value Rules
    const valuesBar = document.getElementById("camp-values-bar");
    if (valuesBar) {
      valuesBar.innerHTML = CAMP_CORE_VALUES.map(
        (v) => `
          <div class="camp-value-pill">
            <span class="camp-value-num">${escapeHtml(v.num)}</span>
            <div>
              <strong>${escapeHtml(v.title)}</strong>
              <p>${escapeHtml(v.desc)}</p>
            </div>
          </div>
        `
      ).join("");
    }

    // 4-Phase Bar
    const phasesBar = document.getElementById("camp-phases-bar");
    phasesBar.innerHTML = CAMP_PHASES.map((ph) => {
      const isCurrent = ph.id === activeDayObj.phase;
      return `
        <div class="camp-phase-chip ${isCurrent ? "is-active" : ""} camp-phase-${escapeHtml(ph.color)}">
          <strong>${escapeHtml(ph.title)}</strong>
          <span>${escapeHtml(ph.days)}</span>
        </div>
      `;
    }).join("");

    // 7 Skill Badges (NASA / Commander Mission Patches)
    const skillsGrid = document.getElementById("camp-skills-grid");
    skillsGrid.innerHTML = CAMP_CATEGORIES.map((cat) => {
      const total = progress.catTotals[cat.id] || 0;
      const done = progress.catDone[cat.id] || 0;
      const pct = total ? Math.round((done / total) * 100) : 0;
      const isEarned = total > 0 && done >= total;
      const isActive = done > 0 && !isEarned;
      const statusLabel = isEarned ? "★ EARNED" : isActive ? "IN PROGRESS" : "LOCKED";
      return `
        <div class="camp-skill-badge camp-skill-${escapeHtml(cat.color)} ${isEarned ? "is-earned" : isActive ? "is-active" : "is-locked"}">
          <div class="camp-patch-wrap">
            ${renderCampBadgeSvg(cat.id)}
            <span class="camp-patch-ribbon">${statusLabel}</span>
          </div>
          <div class="camp-skill-top">
            <strong>${escapeHtml(cat.label)}</strong>
            <span>${done}/${total}</span>
          </div>
          <p class="camp-skill-desc">${escapeHtml(cat.desc)}</p>
          <div class="progress-track">
            <div class="progress-fill fill-${escapeHtml(cat.color)}" style="width: ${pct}%;"></div>
          </div>
        </div>
      `;
    }).join("");

    // 16-Day Strip
    const strip = document.getElementById("camp-days-strip");
    strip.innerHTML = CAMP_DAYS.map((d) => {
      const dLog = state.campLogs[d.dateKey] || defaultCampDayLog();
      const mDone = d.missions.filter((m) => (dLog.doneIds || []).includes(m.id)).length;
      const hDone = CAMP_DAILY_HABITS.filter((h) => isCampHabitDone(dLog, h)).length;
      const totalDay = d.missions.length + CAMP_DAILY_HABITS.length;
      const doneDay = mDone + hDone;
      const isComplete = doneDay === totalDay && totalDay > 0;
      const cls = [
        "camp-day-pill",
        d.dateKey === campSelectedDateKey ? "is-selected" : "",
        d.dateKey === todayKey ? "is-today" : "",
        isComplete ? "is-complete" : ""
      ]
        .filter(Boolean)
        .join(" ");
      return `
        <button type="button" class="${cls}" data-camp-day="${d.dateKey}" role="tab" aria-selected="${d.dateKey === campSelectedDateKey}">
          <span class="camp-day-num">Day ${d.day}</span>
          <span class="camp-day-date">${escapeHtml(d.label)}</span>
          <span class="camp-day-score">${isComplete ? "★ Done" : `${doneDay}/${totalDay}`}</span>
        </button>
      `;
    }).join("");

    strip.querySelectorAll("[data-camp-day]").forEach((btn) => {
      btn.addEventListener("click", () => {
        campSelectedDateKey = btn.dataset.campDay;
        selectedSudokuCell = null;
        sudokuFeedbackMsg = "";
        renderCamp();
      });
    });

    // Selected Day Card
    const dayLog = getCampDayLog(activeDayObj.dateKey);
    const doneSet = new Set(dayLog.doneIds || []);
    const phaseObj = CAMP_PHASES.find((p) => p.id === activeDayObj.phase) || CAMP_PHASES[0];

    const dailyHabitsHtml = CAMP_DAILY_HABITS.map((h) => {
      const checked = isCampHabitDone(dayLog, h);
      if (h.id === "praise10" || h.id === "greet5") {
        const target = h.target || 10;
        const count = h.id === "praise10" ? dayLog.praiseCount || 0 : dayLog.greetCount || 0;
        const btnLabel = h.id === "praise10" ? "+1 Praise" : "+1 Greet";
        const subLabel = h.id === "praise10" ? `${count}/10 given today` : `${count}/5 greeted today`;
        return `
          <div class="camp-habit-tile ${checked ? "is-checked" : ""}">
            <button type="button" class="camp-habit-main" data-camp-habit="${escapeHtml(h.id)}" aria-pressed="${checked}">
              <span class="camp-habit-icon">${h.icon}</span>
              <span class="camp-habit-text">
                <strong>${escapeHtml(h.label)}</strong>
                <small>${subLabel}</small>
              </span>
              <span class="routine-checkbox-box" aria-hidden="true">${checked ? "✓" : ""}</span>
            </button>
            <button type="button" class="btn btn-secondary btn-sm camp-praise-plus" data-camp-counter-plus="${escapeHtml(h.id)}" ${count >= target ? "disabled" : ""}>${btnLabel}</button>
          </div>
        `;
      }
      return `
        <div class="camp-habit-tile ${checked ? "is-checked" : ""}">
          <button type="button" class="camp-habit-main" data-camp-habit="${escapeHtml(h.id)}" aria-pressed="${checked}">
            <span class="camp-habit-icon">${h.icon}</span>
            <span class="camp-habit-text">
              <strong>${escapeHtml(h.label)}</strong>
              <small>${escapeHtml(h.sub)}</small>
            </span>
            <span class="routine-checkbox-box" aria-hidden="true">${checked ? "✓" : ""}</span>
          </button>
        </div>
      `;
    }).join("");

    const scenarioHtml = activeDayObj.scenario
      ? `
        <div class="camp-scenario-box">
          <span class="section-tag tag-amber">Spot the Made-Up Standard</span>
          <p class="camp-scenario-q">${escapeHtml(activeDayObj.scenario.question)}</p>
          <div class="camp-scenario-opts">
            ${activeDayObj.scenario.options
              .map((opt, idx) => {
                const sel = dayLog.scenarioChoice === idx;
                const isRight = idx === activeDayObj.scenario.correctIndex;
                const cls = sel ? (isRight ? "is-correct" : "is-wrong") : "";
                return `<button type="button" class="camp-scenario-btn ${cls}" data-camp-scenario="${idx}">${escapeHtml(opt)}</button>`;
              })
              .join("")}
          </div>
          ${
            dayLog.scenarioChoice === activeDayObj.scenario.correctIndex
              ? `<p class="camp-scenario-fb">${escapeHtml(activeDayObj.scenario.feedback)}</p>`
              : dayLog.scenarioChoice !== null
              ? `<p class="camp-scenario-fb is-retry">Look closely—ads or teasing never decide your worth! Try the other choice.</p>`
              : ""
          }
        </div>
      `
      : "";

    const missionsHtml = activeDayObj.missions
      .map((m) => {
        const cat = CAMP_CATEGORIES.find((c) => c.id === m.cat) || { label: m.cat, color: "teal" };
        const checked = doneSet.has(m.id);
        return `
          <button type="button" class="camp-mission-btn ${checked ? "is-checked" : ""}" data-camp-mission="${escapeHtml(m.id)}" aria-pressed="${checked}">
            <span class="routine-checkbox-box" aria-hidden="true">${checked ? "✓" : ""}</span>
            <div class="camp-mission-body">
              <span class="section-tag tag-${escapeHtml(cat.color)}">${escapeHtml(cat.label)}</span>
              <p>${escapeHtml(m.text)}</p>
            </div>
            <span class="routine-star-mini" aria-hidden="true">★</span>
          </button>
        `;
      })
      .join("");

    const speakingStagesHtml = CAMP_SPEAKING_STAGES.map((st) => {
      const isCurrent = activeDayObj.day >= st.minDay && activeDayObj.day <= st.maxDay;
      const stageDone = CAMP_DAYS.some((d) => {
        if (d.day < st.minDay || d.day > st.maxDay) return false;
        const dLog = state.campLogs[d.dateKey];
        return Boolean(dLog && dLog.presented);
      });
      return `
        <div class="camp-speak-tier ${isCurrent ? "is-current" : ""} ${stageDone ? "is-done" : ""}">
          <div class="camp-speak-tier-top">
            <strong>${escapeHtml(st.label)}</strong>
            <span>${stageDone ? "✓ Done" : `Days ${st.minDay}–${st.maxDay}`}</span>
          </div>
          <small>${escapeHtml(st.desc)}</small>
        </div>
      `;
    }).join("");

    const dayCard = document.getElementById("camp-day-card");
    dayCard.innerHTML = `
      <div class="camp-day-card-head">
        <div>
          <span class="section-tag tag-${escapeHtml(phaseObj.color)}">${escapeHtml(phaseObj.title)} • ${escapeHtml(activeDayObj.label)}</span>
          <h2>${escapeHtml(activeDayObj.title)}</h2>
        </div>
      </div>

      <!-- Daily True Value Anchor -->
      <div class="camp-anchor-box ${dayLog.anchorRead ? "is-read" : ""}">
        <div>
          <span class="section-tag tag-rose">True Value Anchor</span>
          <p class="camp-anchor-text">${escapeHtml(activeDayObj.anchor)}</p>
        </div>
        <button type="button" id="camp-anchor-btn" class="btn ${dayLog.anchorRead ? "btn-primary" : "btn-secondary"} btn-sm">
          ${dayLog.anchorRead ? "✓ I Read & Believe It!" : "I Read & Believe It!"}
        </button>
      </div>

      ${scenarioHtml}

      <!-- Everyday Core Habits -->
      <div class="camp-section-block">
        <h3>10 Everyday Core Habits (All 16 Days)</h3>
        <div class="camp-habits-grid">${dailyHabitsHtml}</div>
      </div>

      <!-- Creativity Maker Challenge & Daily Brain Exercise (Sudoku) -->
      <div class="camp-dual-grid">
        <div class="camp-maker-box ${dayLog.creativityDone ? "is-done" : ""}">
          <div class="camp-maker-head">
            <div>
              <span class="section-tag tag-peach">Creativity Exercise • Build From Scraps</span>
              <h3>Today's Maker Challenge</h3>
            </div>
            <button type="button" id="camp-maker-btn" class="btn ${dayLog.creativityDone ? "btn-primary" : "btn-secondary"} btn-sm" aria-pressed="${Boolean(dayLog.creativityDone)}">
              ${dayLog.creativityDone ? "✓ Built It!" : "Mark Built"}
            </button>
          </div>
          <p class="camp-maker-prompt">${escapeHtml(CAMP_CREATIVITY_CHALLENGES[(activeDayObj.day - 1) % CAMP_CREATIVITY_CHALLENGES.length] || "Build something creative from straws, bolts, or scraps!")}</p>
          <input type="text" id="camp-maker-input" class="text-input" value="${escapeHtml(dayLog.creativityBuilt || "")}" placeholder="What did you build today?">
        </div>

        <div class="camp-sudoku-box ${dayLog.sudokuSolved ? "is-solved" : ""}" id="camp-sudoku-box">
          <div class="camp-maker-head">
            <div>
              <span class="section-tag tag-lavender">Brain Exercise • Easy 4×4 Sudoku</span>
              <h3>Daily Sudoku Challenge</h3>
            </div>
            <span class="streak-pill">${dayLog.sudokuSolved ? "★ Solved!" : "Fill 1–4"}</span>
          </div>
          <div class="camp-sudoku-wrap">
            <div class="camp-sudoku-grid" id="camp-sudoku-grid"></div>
            <div class="camp-sudoku-pad">
              <button type="button" class="camp-num-btn" data-sudoku-num="1">1</button>
              <button type="button" class="camp-num-btn" data-sudoku-num="2">2</button>
              <button type="button" class="camp-num-btn" data-sudoku-num="3">3</button>
              <button type="button" class="camp-num-btn" data-sudoku-num="4">4</button>
              <button type="button" class="camp-num-btn camp-num-clear" data-sudoku-num="0">Clear</button>
              <button type="button" id="camp-sudoku-check-btn" class="btn btn-primary btn-sm">Check Sudoku</button>
            </div>
          </div>
          <p class="camp-sudoku-fb" id="camp-sudoku-fb">${escapeHtml(sudokuFeedbackMsg || (dayLog.sudokuSolved ? "Awesome brain power! Today's Sudoku is solved!" : "Tap a blank square, then tap 1, 2, 3, or 4. Every row, column, and 2×2 box needs 1–4!"))}</p>
        </div>
      </div>

      <!-- 6 Skill Classes -->
      <div class="camp-section-block camp-classes-box">
        <div class="camp-classes-head">
          <div>
            <span class="section-tag tag-teal">Skill Classes</span>
            <h3>Today's Classes</h3>
          </div>
          <small class="card-sub">Tap any class you attended today!</small>
        </div>
        <div class="camp-classes-grid">
          ${CAMP_CLASSES.map((cl) => {
            const isAttended = Boolean(dayLog.classesDone && dayLog.classesDone[cl.id]);
            return `
              <button type="button" class="camp-class-btn ${isAttended ? "is-checked" : ""}" data-camp-class="${escapeHtml(cl.id)}" aria-pressed="${isAttended}">
                <span class="camp-habit-icon">${cl.icon}</span>
                <span class="camp-habit-text">
                  <strong>${escapeHtml(cl.label)}</strong>
                  <small>${escapeHtml(cl.sub)}</small>
                </span>
                <span class="routine-checkbox-box" aria-hidden="true">${isAttended ? "✓" : ""}</span>
              </button>
            `;
          }).join("")}
        </div>
        <input type="text" id="camp-class-note-input" class="text-input" style="margin-top: 10px;" value="${escapeHtml(dayLog.classNote || "")}" placeholder="What did you learn or make in class today?">
      </div>

      <!-- Phase Theme Missions -->
      <div class="camp-section-block">
        <h3>Today's Theme Missions</h3>
        <div class="camp-missions-list">${missionsHtml}</div>
      </div>

      <!-- Read or Watch, Summarize & Present (Public Speaking Stage) -->
      <div class="camp-speak-stage ${dayLog.presented ? "is-presented" : ""}">
        <div class="camp-speak-head">
          <div>
            <span class="section-tag tag-sky">Public Speaking • Read or Watch, Summarize &amp; Present</span>
            <h3>Share What You Read or Watched Out Loud</h3>
            <p class="camp-speak-affirm">You are precious and good enough to speak in public! Read a story or watch an educational video, write a short summary, and present it to your family.</p>
          </div>
          <button type="button" id="camp-present-btn" class="btn ${dayLog.presented ? "btn-primary" : "btn-secondary"} btn-sm" aria-pressed="${Boolean(dayLog.presented)}">
            ${dayLog.presented ? "✓ I Presented Out Loud!" : "I Presented Out Loud!"}
          </button>
        </div>
        <div class="camp-speak-ladder" aria-label="Public Speaking Challenge Phases">${speakingStagesHtml}</div>
        <div class="camp-speak-fields">
          <div class="form-field">
            <label for="camp-book-title-input">Book, Story, or Video I Read / Watched Today</label>
            <input type="text" id="camp-book-title-input" class="text-input" value="${escapeHtml(dayLog.bookTitle || "")}" placeholder="Example: Frog and Toad, or a rocket science video...">
          </div>
          <div class="form-field">
            <label for="camp-book-summary-input">My Summary (1. Who/what is it about? 2. What happened? 3. What did I learn or like?)</label>
            <textarea id="camp-book-summary-input" class="mini-textarea" rows="3" placeholder="Today I read or watched about...">${escapeHtml(dayLog.bookSummary || "")}</textarea>
          </div>
        </div>
      </div>

      <div class="camp-reflection-row">
        <div class="form-field" style="flex:1;">
          <label for="camp-reflection-input">My Bravest or Best Moment Today</label>
          <input type="text" id="camp-reflection-input" class="text-input" value="${escapeHtml(dayLog.reflection || "")}" placeholder="Example: I gave 10 praises and did my Taekwondo kicks!">
        </div>
        <div class="form-field" style="flex:1;">
          <label for="camp-parent-affirm-input">Parent / Coach Value Note</label>
          <input type="text" id="camp-parent-affirm-input" class="text-input" value="${escapeHtml(dayLog.parentAffirmation || "")}" placeholder="Ayah/Ibu: You are precious because...">
        </div>
        <button type="button" id="camp-coach-btn" class="btn ${dayLog.coachChecked ? "btn-primary" : "btn-secondary"} camp-coach-btn" aria-pressed="${Boolean(dayLog.coachChecked)}">
          ${dayLog.coachChecked ? "✓ Parent / Coach Verified" : "Parent / Coach Verify"}
        </button>
      </div>
    `;

    document.getElementById("camp-anchor-btn").addEventListener("click", () => {
      dayLog.anchorRead = !dayLog.anchorRead;
      saveState();
      renderCamp();
    });

    dayCard.querySelectorAll("[data-camp-scenario]").forEach((btn) => {
      btn.addEventListener("click", () => {
        dayLog.scenarioChoice = Number(btn.dataset.campScenario);
        saveState();
        renderCamp();
      });
    });

    dayCard.querySelectorAll("[data-camp-habit]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const hId = btn.dataset.campHabit;
        const cur = isCampHabitDone(dayLog, { id: hId });
        dayLog.dailyHabits[hId] = !cur;
        if (hId === "praise10") {
          dayLog.praiseCount = !cur ? 10 : 0;
        } else if (hId === "greet5") {
          dayLog.greetCount = !cur ? 5 : 0;
        }
        saveState();
        renderCamp();
      });
    });

    dayCard.querySelectorAll("[data-camp-counter-plus]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const hId = btn.dataset.campCounterPlus;
        if (hId === "praise10") {
          const next = Math.min(10, (dayLog.praiseCount || 0) + 1);
          dayLog.praiseCount = next;
          if (next >= 10) dayLog.dailyHabits.praise10 = true;
        } else if (hId === "greet5") {
          const next = Math.min(5, (dayLog.greetCount || 0) + 1);
          dayLog.greetCount = next;
          if (next >= 5) dayLog.dailyHabits.greet5 = true;
        }
        saveState();
        renderCamp();
      });
    });

    dayCard.querySelectorAll("[data-camp-mission]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const mId = btn.dataset.campMission;
        const idx = dayLog.doneIds.indexOf(mId);
        if (idx >= 0) dayLog.doneIds.splice(idx, 1);
        else dayLog.doneIds.push(mId);
        saveState();
        renderCamp();
      });
    });

    document.getElementById("camp-book-title-input").addEventListener("input", (e) => {
      dayLog.bookTitle = e.target.value;
      saveState();
    });

    document.getElementById("camp-book-summary-input").addEventListener("input", (e) => {
      dayLog.bookSummary = e.target.value;
      saveState();
    });

    document.getElementById("camp-present-btn").addEventListener("click", () => {
      dayLog.presented = !dayLog.presented;
      saveState();
      renderCamp();
    });

    document.getElementById("camp-reflection-input").addEventListener("input", (e) => {
      dayLog.reflection = e.target.value;
      saveState();
    });

    document.getElementById("camp-parent-affirm-input").addEventListener("input", (e) => {
      dayLog.parentAffirmation = e.target.value;
      saveState();
    });

    document.getElementById("camp-coach-btn").addEventListener("click", () => {
      dayLog.coachChecked = !dayLog.coachChecked;
      saveState();
      renderCamp();
    });

    // Creativity Maker handlers
    document.getElementById("camp-maker-input").addEventListener("input", (e) => {
      dayLog.creativityBuilt = e.target.value;
      saveState();
    });
    document.getElementById("camp-maker-btn").addEventListener("click", () => {
      dayLog.creativityDone = !dayLog.creativityDone;
      saveState();
      renderCamp();
    });

    // Skill Classes handlers
    dayCard.querySelectorAll("[data-camp-class]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const cId = btn.dataset.campClass;
        if (!dayLog.classesDone) dayLog.classesDone = {};
        dayLog.classesDone[cId] = !dayLog.classesDone[cId];
        saveState();
        renderCamp();
      });
    });
    document.getElementById("camp-class-note-input").addEventListener("input", (e) => {
      dayLog.classNote = e.target.value;
      saveState();
    });

    // Daily 4x4 Easy Sudoku render & handlers
    const pIdx = (activeDayObj.day - 1) % Math.max(1, CAMP_SUDOKU_SOLUTIONS.length);
    const sol = CAMP_SUDOKU_SOLUTIONS[pIdx] || [1,2,3,4, 3,4,1,2, 2,1,4,3, 4,3,2,1];
    const mask = CAMP_SUDOKU_MASKS[pIdx] || [1,0,1,0, 0,1,0,1, 1,0,0,1, 0,1,1,0];
    if (!Array.isArray(dayLog.sudokuGrid) || dayLog.sudokuGrid.length !== 16) {
      dayLog.sudokuGrid = sol.map((v, i) => (mask[i] ? v : 0));
    }
    const sudokuGridEl = document.getElementById("camp-sudoku-grid");
    const renderSudokuCells = (wrongIndices) => {
      const wrongSet = new Set(wrongIndices || []);
      sudokuGridEl.innerHTML = dayLog.sudokuGrid
        .map((val, idx) => {
          const isGiven = Boolean(mask[idx]);
          const isSel = selectedSudokuCell === idx;
          const isWrong = wrongSet.has(idx);
          const col = idx % 4;
          const row = Math.floor(idx / 4);
          const cls = [
            "sudoku-cell",
            isGiven ? "is-given" : "is-editable",
            isSel ? "is-selected" : "",
            isWrong ? "is-wrong" : "",
            col === 1 ? "box-right" : "",
            row === 1 ? "box-bottom" : ""
          ]
            .filter(Boolean)
            .join(" ");
          return `<button type="button" class="${cls}" data-sudoku-idx="${idx}" ${isGiven ? "disabled" : ""}>${val > 0 ? val : ""}</button>`;
        })
        .join("");

      sudokuGridEl.querySelectorAll("[data-sudoku-idx]").forEach((cellBtn) => {
        cellBtn.addEventListener("click", () => {
          selectedSudokuCell = Number(cellBtn.dataset.sudokuIdx);
          renderSudokuCells(wrongIndices);
        });
      });
    };
    renderSudokuCells([]);

    dayCard.querySelectorAll("[data-sudoku-num]").forEach((numBtn) => {
      numBtn.addEventListener("click", () => {
        if (selectedSudokuCell === null || mask[selectedSudokuCell]) {
          selectedSudokuCell = dayLog.sudokuGrid.findIndex((v, i) => !mask[i] && v === 0);
          if (selectedSudokuCell < 0) selectedSudokuCell = dayLog.sudokuGrid.findIndex((_, i) => !mask[i]);
        }
        if (selectedSudokuCell === null || selectedSudokuCell < 0 || mask[selectedSudokuCell]) return;
        dayLog.sudokuGrid[selectedSudokuCell] = Number(numBtn.dataset.sudokuNum);
        dayLog.sudokuSolved = false;
        sudokuFeedbackMsg = "";
        saveState();
        renderSudokuCells([]);
      });
    });

    document.getElementById("camp-sudoku-check-btn").addEventListener("click", () => {
      const wrong = [];
      for (let i = 0; i < 16; i += 1) {
        if (dayLog.sudokuGrid[i] !== sol[i]) wrong.push(i);
      }
      if (wrong.length === 0) {
        dayLog.sudokuSolved = true;
        dayLog.dailyHabits.sudoku = true;
        sudokuFeedbackMsg = "★ Awesome! You solved today's Sudoku and earned your Brain Exercise star!";
        saveState();
        renderCamp();
      } else {
        sudokuFeedbackMsg = "Almost! Check the highlighted pink squares and try again.";
        renderSudokuCells(wrong);
        document.getElementById("camp-sudoku-fb").textContent = sudokuFeedbackMsg;
      }
    });
  }

  function refreshAllVisible() {
    renderTopbar();
    if (activeView === "home") renderHome();
    else if (activeView === "routines") renderRoutines();
    else if (activeView === "tasks") renderTasksHub();
    else if (activeView === "projects") renderProjectsHub();
    else if (activeView === "coop") renderCoop();
    else if (activeView === "camp") renderCamp();
    else if (activeView === "report") renderReport();
    else if (activeView === "parent") renderParentPanel();
  }

  // ---------- Event Wiring ----------

  function openConfirm(title, desc, onConfirm) {
    document.getElementById("confirm-modal-title").textContent = title;
    document.getElementById("confirm-modal-desc").textContent = desc;
    pendingConfirmAction = onConfirm;
    document.getElementById("confirm-modal").classList.remove("hidden");
  }

  function initEvents() {
    // Topbar & Home Navigation
    document.getElementById("brand-home-btn").addEventListener("click", () => {
      renderHome();
      showView("home");
    });

    document.querySelectorAll(".nav-tab, [data-open-view]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const dest = btn.dataset.nav || btn.dataset.openView;
        if (dest === "home") {
          renderHome();
          showView("home");
        } else if (dest === "routines") {
          renderRoutines();
          showView("routines");
        } else if (dest === "tasks") {
          renderTasksHub();
          showView("tasks");
        } else if (dest === "projects") {
          renderProjectsHub();
          showView("projects");
        } else if (dest === "coop") {
          renderCoop();
          showView("coop");
        } else if (dest === "camp") {
          renderCamp();
          showView("camp");
        }
      });
    });

    document.getElementById("coop-jump-today-btn").addEventListener("click", () => {
      coopSelectedDateKey = getTodayKey();
      coopLastAnimatedBox = null;
      renderCoop();
    });

    // Camp sub-tabs, breathing pacer, schedule clear, growth print
    document.querySelectorAll("[data-camp-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCampTab = btn.dataset.campTab;
        renderCamp();
      });
    });

    document.getElementById("camp-breath-start-btn").addEventListener("click", startRocketBreath);

    document.getElementById("camp-schedule-clear-btn").addEventListener("click", () => {
      const weekObj = CAMP_SCHEDULE_WEEKS.find((w) => w.id === activeScheduleWeek);
      if (weekObj) {
        weekObj.days.forEach((d) => {
          state.campSchedules[d.dateKey] = { placeVisit: "", blocks: [] };
        });
      }
      saveState();
      renderCampSchedule();
    });

    document.getElementById("camp-print-growth-btn").addEventListener("click", () => {
      window.print();
    });

    document.getElementById("camp-print-workshop-btn").addEventListener("click", () => {
      window.print();
    });

    // Routines events
    document.getElementById("routine-book-input").addEventListener("input", (e) => {
      getDayLog(selectedDateKey).readingBook = e.target.value;
      saveState();
    });

    document.getElementById("routine-note-input").addEventListener("input", (e) => {
      getDayLog(selectedDateKey).note = e.target.value;
      saveState();
    });

    // Tasks Hub filters & Task Detail buttons
    document.querySelectorAll("[data-task-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeTaskFilter = btn.dataset.taskFilter;
        renderTasksHub();
      });
    });

    document.getElementById("back-to-tasks-btn").addEventListener("click", () => {
      renderTasksHub();
      showView("tasks");
    });

    document.getElementById("task-writing-textarea").addEventListener("input", (e) => {
      const task = TASKS.find((t) => t.id === currentTaskId);
      if (!task) return;
      state.tasks[task.id].writingText = e.target.value;
      document.getElementById("task-save-status").textContent = "Saved!";
      saveState();
      updateTaskWritingMetrics(task);
    });

    document.getElementById("task-clear-btn").addEventListener("click", () => {
      const task = TASKS.find((t) => t.id === currentTaskId);
      if (!task) return;
      openConfirm("Clear your writing?", "This will erase your sentences for this task so you can write a new answer.", () => {
        state.tasks[task.id].writingText = "";
        state.tasks[task.id].completedAt = null;
        document.getElementById("task-writing-textarea").value = "";
        document.getElementById("task-submit-feedback").classList.add("hidden");
        saveState();
        updateTaskWritingMetrics(task);
        renderTopbar();
      });
    });

    document.getElementById("task-submit-btn").addEventListener("click", () => {
      const task = TASKS.find((t) => t.id === currentTaskId);
      if (!task) return;
      const ts = state.tasks[task.id];
      if (!isTaskWritingReady(ts.writingText)) return;
      ts.completedAt = new Date().toISOString();
      saveState();
      const fb = document.getElementById("task-submit-feedback");
      fb.classList.remove("hidden");
      fb.textContent = `Awesome job, ${state.profile.studentName}! You finished "${task.title}" and earned 3 bright stars!`;
      updateTaskWritingMetrics(task);
      renderTopbar();
    });

    document.getElementById("prev-task-btn").addEventListener("click", () => {
      const idx = TASKS.findIndex((t) => t.id === currentTaskId);
      if (idx > 0) openTask(TASKS[idx - 1].id);
    });

    document.getElementById("next-task-btn").addEventListener("click", () => {
      const idx = TASKS.findIndex((t) => t.id === currentTaskId);
      if (idx >= 0 && idx < TASKS.length - 1) openTask(TASKS[idx + 1].id);
    });

    // Projects events
    document.getElementById("back-to-projects-btn").addEventListener("click", () => {
      renderProjectsHub();
      showView("projects");
    });

    document.getElementById("project-preview-poster-btn").addEventListener("click", () => {
      activeReportMode = "projects";
      renderReport();
      showView("report");
    });

    document.querySelectorAll(".project-step-checkbox").forEach((cb) => {
      cb.addEventListener("change", () => {
        const project = PROJECTS.find((p) => p.id === currentProjectId);
        if (!project) return;
        state.projects[project.id].completedSteps[Number(cb.dataset.step)] = cb.checked;
        saveState();
        renderProjectMilestones(project);
        renderTopbar();
      });
    });

    document.getElementById("project-plan-input").addEventListener("input", (e) => {
      if (!currentProjectId) return;
      state.projects[currentProjectId].planText = e.target.value;
      saveState();
    });

    document.getElementById("project-caption-input").addEventListener("input", (e) => {
      if (!currentProjectId) return;
      state.projects[currentProjectId].captionText = e.target.value;
      saveState();
    });

    document.getElementById("project-showcase-input").addEventListener("input", (e) => {
      if (!currentProjectId) return;
      state.projects[currentProjectId].showcaseText = e.target.value;
      saveState();
    });

    document.getElementById("project-complete-btn").addEventListener("click", () => {
      const project = PROJECTS.find((p) => p.id === currentProjectId);
      if (!project) return;
      const ps = state.projects[project.id];
      ps.completedSteps[3] = true;
      ps.completedAt = new Date().toISOString();
      saveState();
      renderProjectMilestones(project);
      renderTopbar();
      const fb = document.getElementById("project-submit-feedback");
      fb.classList.remove("hidden");
      fb.textContent = `Hooray, ${state.profile.studentName}! Your project "${project.title}" is saved! Click "Print Poster" anytime to print it.`;
    });

    // Report / My Book events
    document.getElementById("open-report-btn").addEventListener("click", () => {
      renderReport();
      showView("report");
    });

    document.getElementById("report-back-btn").addEventListener("click", () => {
      renderHome();
      showView("home");
    });

    document.querySelectorAll("[data-report-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeReportMode = btn.dataset.reportMode;
        renderReport();
      });
    });

    document.getElementById("copy-report-btn").addEventListener("click", (e) => {
      const txt = buildPlainTextReport();
      navigator.clipboard?.writeText(txt).then(() => {
        e.target.textContent = "Copied!";
        setTimeout(() => (e.target.textContent = "Copy Text"), 1400);
      });
    });

    document.getElementById("download-report-btn").addEventListener("click", () => {
      const blob = new Blob([buildPlainTextReport()], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `grade2-worksheet-${getTodayKey()}.txt`;
      a.click();
      URL.revokeObjectURL(url);
    });

    document.getElementById("print-report-btn").addEventListener("click", () => window.print());

    // Confirm Modal
    document.getElementById("confirm-cancel-btn").addEventListener("click", () => {
      document.getElementById("confirm-modal").classList.add("hidden");
      pendingConfirmAction = null;
    });
    document.getElementById("confirm-proceed-btn").addEventListener("click", () => {
      document.getElementById("confirm-modal").classList.add("hidden");
      if (typeof pendingConfirmAction === "function") pendingConfirmAction();
      pendingConfirmAction = null;
    });

    // Parent / Teacher Panel Auth & Actions
    const loginModal = document.getElementById("parent-login-modal");
    const passInput = document.getElementById("parent-password-input");
    const passErr = document.getElementById("parent-login-error");

    document.getElementById("open-parent-btn").addEventListener("click", () => {
      if (isParentUnlocked) {
        renderParentPanel();
        showView("parent");
        return;
      }
      passInput.value = "";
      passErr.classList.add("hidden");
      loginModal.classList.remove("hidden");
      passInput.focus();
    });

    document.getElementById("parent-modal-cancel-btn").addEventListener("click", () => {
      loginModal.classList.add("hidden");
    });

    document.getElementById("parent-login-form").addEventListener("submit", (e) => {
      e.preventDefault();
      if (PARENT_PASSCODES.includes(passInput.value.trim())) {
        isParentUnlocked = true;
        loginModal.classList.add("hidden");
        renderParentPanel();
        showView("parent");
      } else {
        passErr.classList.remove("hidden");
      }
    });

    document.getElementById("parent-logout-btn").addEventListener("click", () => {
      isParentUnlocked = false;
      renderHome();
      showView("home");
    });

    document.getElementById("parent-save-profile-btn").addEventListener("click", () => {
      const nameVal = document.getElementById("parent-student-name-input").value.trim() || "Little Explorer";
      state.profile.studentName = nameVal;
      state.profile.mascot = document.getElementById("parent-mascot-select").value;
      state.profile.greetingNote =
        document.getElementById("parent-subtitle-input").value.trim() || DATA.defaultProfile.greetingNote;
      saveState();
      renderParentPanel();
      const msg = document.getElementById("parent-profile-msg");
      msg.textContent = "Profile updated!";
      setTimeout(() => (msg.textContent = ""), 1600);
    });

    document.getElementById("parent-add-routine-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const titleInput = document.getElementById("new-routine-title");
      const title = titleInput.value.trim();
      if (!title) return;
      state.routines.push({
        id: "r-custom-" + Date.now(),
        group: document.getElementById("new-routine-group").value,
        title,
        active: true,
        custom: true
      });
      titleInput.value = "";
      saveState();
      renderParentPanel();
    });

    document.getElementById("parent-sync-btn").addEventListener("click", async () => {
      await pushStateToCloud();
      await pullStateFromCloud();
      renderParentPanel();
    });

    document.getElementById("parent-export-json-btn").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `grade2-backup-${getTodayKey()}.json`;
      a.click();
      URL.revokeObjectURL(url);
    });

    document.getElementById("parent-import-json-input").addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          state = normalizeState(JSON.parse(String(reader.result || "{}")));
          saveState();
          renderParentPanel();
        } catch (_) {}
      };
      reader.readAsText(file);
      e.target.value = "";
    });

    document.getElementById("parent-export-csv-btn").addEventListener("click", () => {
      const rows = [["Date", "Habits Done", "Total Habits", "Book Read", "Mood", "Note"]];
      Object.keys(state.routineLogs)
        .sort()
        .forEach((key) => {
          const log = state.routineLogs[key];
          rows.push([
            key,
            log.checkedIds.length,
            getActiveRoutines().length,
            log.readingBook || "",
            log.mood || "",
            log.note || ""
          ]);
        });
      const csv = rows
        .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
        .join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `grade2-routines-${getTodayKey()}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  // ---------- Boot ----------
  initEvents();
  renderHome();
  showView("home");
  pullStateFromCloud();
})();
