import { useState } from "react";

export default function ReminderOptIn() {
  const [enabled, setEnabled] = useState(false);

  const enable = () => {
    chrome.runtime.sendMessage({ type: "ENABLE_REMINDERS" }, () =>
      setEnabled(true)
    );
  };

  const disable = () => {
    chrome.runtime.sendMessage({ type: "DISABLE_REMINDERS" }, () =>
      setEnabled(false)
    );
  };

  return (
    <div className="w-full max-w-md mx-auto p-6 bg-white rounded-2xl shadow-lg mt-4">
      <h3 className="font-semibold text-lg">Gentle reminders today?</h3>
      <p className="text-gray-500 text-sm mt-1">
        I’ll nudge you with a supportive message every few hours.
      </p>

      {!enabled ? (
        <button
          onClick={enable}
          className="mt-4 w-full bg-emerald-600 text-white rounded-xl py-2.5 font-medium hover:bg-emerald-700 transition"
        >
          Yes, send reminders
        </button>
      ) : (
        <button
          onClick={disable}
          className="mt-4 w-full bg-gray-200 text-gray-700 rounded-xl py-2.5 font-medium hover:bg-gray-300 transition"
        >
          Turn off reminders
        </button>
      )}
    </div>
  );
}
