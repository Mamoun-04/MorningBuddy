import { useEffect, useMemo, useRef, useState } from "react";

/** --------- Config: quotes & supportive messages --------- */
const QUOTES = [
  "“Every morning we are born again. What we do today matters most.” — Buddha",
  "“With the new day comes new strength and new thoughts.” — Eleanor Roosevelt",
  "“Small steps today. Big change tomorrow.”",
  "“Rise up, start fresh, see the bright opportunity in each new day.”",
  "“What you do today can improve all your tomorrows.” — Ralph Marston",
];

const MOOD_EMOJI = ["😞", "😐", "🙂", "😊", "🤩"];

const MOOD_MESSAGES = {
  1: [
    "Rough start, but today is a fresh page.",
    "Be gentle with yourself—one tiny win is enough.",
    "Breathe. You’re allowed slow days.",
  ],
  2: [
    "Ease in—no rush. One simple step.",
    "Steady pace > perfect pace.",
    "Focus on one small task to get rolling.",
  ],
  3: [
    "Balanced. Set one clear intention.",
    "Good foundation—protect your focus.",
    "Pick your #1 thing and start there.",
  ],
  4: [
    "Great energy! Channel it into your top priority.",
    "You’ve got momentum—keep it simple and focused.",
    "Share a little kindness today too.",
  ],
  5: [
    "Amazing mood—spread it and inspire someone!",
    "Ride the wave—knock out your #1 thing first.",
    "Shine, but don’t forget water and breaks 😄",
  ],
};

/** --------- Storage helpers (works in dev & extension) --------- */
const hasChromeStorage =
  typeof chrome !== "undefined" && chrome?.storage?.local;

async function getLog() {
  if (hasChromeStorage) {
    return new Promise((resolve) =>
      chrome.storage.local.get(["mm_log"], ({ mm_log }) =>
        resolve(Array.isArray(mm_log) ? mm_log : [])
      )
    );
  }
  const raw = localStorage.getItem("mm_log");
  return raw ? JSON.parse(raw) : [];
}

async function setLog(next) {
  if (hasChromeStorage) {
    return new Promise((resolve) =>
      chrome.storage.local.set({ mm_log: next }, resolve)
    );
  }
  localStorage.setItem("mm_log", JSON.stringify(next));
}

/** --------- Auto-grow textarea component --------- */
function AutoGrowTextarea({ value, onChange, placeholder, minRows = 3 }) {
  const ref = useRef(null);

  // Grow on mount & whenever value changes
  useEffect(() => {
    if (!ref.current) return;
    ref.current.style.height = "auto";
    ref.current.style.height = ref.current.scrollHeight + "px";
  }, [value]);

  return (
    <textarea
      ref={ref}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={minRows}
      style={{ resize: "none", overflow: "hidden" }}
      className="w-full mt-1 p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-400"
    />
  );
}

/** --------- Main component --------- */
export default function MorningDigest() {
  const [journal, setJournal] = useState("");
  const [goal, setGoal] = useState("");
  const [mood, setMood] = useState(3);
  const [saved, setSaved] = useState(false);

  const todaysQuote = useMemo(() => {
    const day = new Date().getDate();
    return QUOTES[day % QUOTES.length];
  }, []);

  const todayISO = useMemo(() => new Date().toISOString().slice(0, 10), []);

  // Prefill if today already has an entry
  useEffect(() => {
    (async () => {
      const log = await getLog();
      const existing = log.find((e) => e.date === todayISO);
      if (existing) {
        setJournal(existing.journal ?? "");
        setGoal(existing.goal ?? "");
        setMood(existing.mood ?? 3);
      }
    })();
  }, [todayISO]);

  const supportiveMessage = useMemo(() => {
    const bank = MOOD_MESSAGES[mood] ?? [];
    if (!bank.length) return "";
    const i = new Date().getMinutes() % bank.length; // small variety
    return bank[i];
  }, [mood]);

  async function handleStartDay() {
    // Save entry
    const log = await getLog();
    const entry = { date: todayISO, journal, goal, mood };
    const idx = log.findIndex((e) => e.date === todayISO);
    if (idx >= 0) log[idx] = entry;
    else log.push(entry);
    await setLog(log);
    setSaved(true);

    // Auto-close ONLY when running as an extension popup
    const isExtensionPopup =
      typeof chrome !== "undefined" &&
      chrome?.runtime?.id &&
      window.location.protocol === "chrome-extension:";
    if (isExtensionPopup) {
      setTimeout(() => window.close(), 300);
    }
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg p-5 h-full flex flex-col">
      {/* Greeting */}
      <div className="text-center">
        <h2 className="text-xl font-bold">Good morning! 🌞</h2>
        <p className="text-gray-600 text-sm mt-1">
          Great to see you again. Before you dive into your busy day…
        </p>
      </div>

      {/* Quote */}
      <div className="mt-3 p-3 bg-gradient-to-r from-emerald-50 to-teal-50 border rounded-xl">
        <p className="text-sm italic text-gray-700">{todaysQuote}</p>
      </div>

      {/* Journal */}
      <div className="mt-3 flex-1">
        <label className="block text-sm font-medium text-gray-700">
          Jot a few lines
        </label>
        <AutoGrowTextarea
          value={journal}
          onChange={setJournal}
          placeholder="What’s on your mind right now?"
          minRows={3}
        />
      </div>

      {/* Goal */}
      <div className="mt-3">
        <label className="block text-sm font-medium text-gray-700">
          Today’s small goal
        </label>
        <AutoGrowTextarea
          value={goal}
          onChange={setGoal}
          placeholder="One small thing you’d like to accomplish"
          minRows={2}
        />
      </div>

      {/* Mood */}
      <div className="mt-3">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium text-gray-700">Mood</label>
          <span className="text-xs text-gray-500">tap to select</span>
        </div>

        <div className="flex justify-between mt-2">
          {MOOD_EMOJI.map((emoji, i) => {
            const value = i + 1;
            const selected = value === mood;
            return (
              <button
                key={value}
                onClick={() => setMood(value)}
                className={`h-10 w-10 rounded-full text-2xl leading-10 transition
                  ${selected ? "ring-2 ring-emerald-500 scale-110" : "opacity-80 hover:opacity-100"}`}
              >
                {emoji}
              </button>
            );
          })}
        </div>

        {supportiveMessage && (
          <p className="mt-2 text-xs text-gray-600 text-center">{supportiveMessage}</p>
        )}
      </div>

      {/* Start button */}
      <button
        onClick={handleStartDay}
        className="mt-4 w-full bg-emerald-600 text-white rounded-xl py-2.5 font-semibold hover:bg-emerald-700 transition"
      >
        START THE DAY ✨
      </button>

      {/* Saved confirmation */}
      {saved && (
        <div className="mt-2 text-center text-sm text-emerald-700">
          You’re set — have a lovely day!
        </div>
      )}
    </div>
  );
}
