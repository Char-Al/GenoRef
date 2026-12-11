const STORAGE_KEY = "genoref.srs.v1";
const PREFS_KEY = "genoref.srs.prefs.v1";

const DAY = 24 * 60 * 60 * 1000;
const RELEARN_DELAY = 10 * 60 * 1000;
const MIN_EASE = 1.3;
const MAX_EASE = 3.0;
export const MASTERED_INTERVAL = 21 * DAY;

function safeParse(json, fallback) {
  try {
    return JSON.parse(json) ?? fallback;
  } catch {
    return fallback;
  }
}

export function loadProgress() {
  if (typeof localStorage === "undefined") return {};
  return safeParse(localStorage.getItem(STORAGE_KEY) ?? "{}", {});
}

function persist(progress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    void 0;
  }
}

function computeNext(card, rating, now) {
  const next = { ...card };
  switch (rating) {
    case "again":
      next.lapses = card.lapses + 1;
      next.reps = 0;
      next.interval = RELEARN_DELAY;
      next.ease = Math.max(MIN_EASE, card.ease - 0.2);
      break;
    case "hard":
      next.interval =
        card.reps === 0 ? DAY : Math.max(DAY, card.interval * 1.2);
      next.ease = Math.max(MIN_EASE, card.ease - 0.15);
      next.reps = card.reps + 1;
      break;
    case "good":
      next.interval =
        card.reps === 0
          ? DAY
          : card.reps === 1
            ? 3 * DAY
            : card.interval * card.ease;
      next.reps = card.reps + 1;
      break;
    case "easy":
      next.interval =
        card.reps === 0
          ? 3 * DAY
          : card.reps === 1
            ? 5 * DAY
            : card.interval * card.ease * 1.3;
      next.ease = Math.min(MAX_EASE, card.ease + 0.15);
      next.reps = card.reps + 1;
      break;
    default:
      return null;
  }
  next.due = now + next.interval;
  next.last = now;
  return next;
}

export function rateCard(id, rating, { dueNow = false } = {}) {
  const progress = loadProgress();
  const now = Date.now();
  const card = progress[id] ?? {
    ease: 2.5,
    interval: 0,
    reps: 0,
    lapses: 0,
    due: now,
    last: 0,
  };
  const next = computeNext(card, rating, now);
  if (!next) return null;
  if (dueNow) next.due = now;
  progress[id] = next;
  persist(progress);
  return next;
}

export function previewInterval(id, rating) {
  const progress = loadProgress();
  const card = progress[id] ?? {
    ease: 2.5,
    interval: 0,
    reps: 0,
    lapses: 0,
  };
  const next = computeNext(card, rating, Date.now());
  return next ? next.interval : null;
}

export function resetProgress(ids) {
  const progress = loadProgress();
  ids.forEach((id) => delete progress[id]);
  persist(progress);
}

export function deckStats(pathologies) {
  const progress = loadProgress();
  const now = Date.now();
  let due = 0;
  let fresh = 0;
  let learning = 0;
  let mastered = 0;
  pathologies.forEach((p) => {
    const card = progress[p.id];
    if (!card) {
      fresh += 1;
      return;
    }
    if (card.interval >= MASTERED_INTERVAL) mastered += 1;
    else if (card.due <= now) due += 1;
    else learning += 1;
  });
  return { due, fresh, learning, mastered, total: pathologies.length };
}

function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function buildSession(
  pathologies,
  { includeAll = false, maxNew = 10, size = 20 } = {}
) {
  const progress = loadProgress();
  const now = Date.now();
  const due = [];
  const fresh = [];

  pathologies.forEach((p) => {
    const card = progress[p.id];
    if (!card) fresh.push(p.id);
    else if (card.due <= now) due.push(p.id);
  });

  due.sort((a, b) => progress[a].due - progress[b].due);

  let ids;
  if (includeAll) {
    ids = shuffle(pathologies.map((p) => p.id));
  } else {
    ids = [...due, ...shuffle(fresh).slice(0, maxNew)];
  }

  return ids.slice(0, Math.min(size, ids.length));
}

export function formatInterval(ms) {
  if (ms == null) return "";
  if (ms < 60 * 60 * 1000) return `${Math.round(ms / (60 * 1000))} min`;
  if (ms < DAY) return `${Math.round(ms / (60 * 60 * 1000))} h`;
  if (ms < 30 * DAY) return `${Math.round(ms / DAY)} j`;
  return `${Math.round(ms / (30 * DAY))} mois`;
}

export function loadPrefs() {
  if (typeof localStorage === "undefined") return {};
  return safeParse(localStorage.getItem(PREFS_KEY) ?? "{}", {});
}

export function savePrefs(prefs) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    void 0;
  }
}
