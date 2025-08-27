// --- Minimal Background Script for Mindful Mornings ---

// Open the digest tab once each day when Chrome starts
const LAST_STARTUP_DATE = "lastStartupDate";

chrome.runtime.onStartup.addListener(async () => {
  const today = new Date().toISOString().slice(0, 10);
  const stored = await chrome.storage.local.get(LAST_STARTUP_DATE);

  if (stored[LAST_STARTUP_DATE] !== today) {
    await chrome.storage.local.set({ [LAST_STARTUP_DATE]: today });
    chrome.tabs.create({ url: chrome.runtime.getURL("index.html") });
  }
});

// Also on install, open the digest immediately
chrome.runtime.onInstalled.addListener(() => {
  chrome.tabs.create({ url: chrome.runtime.getURL("index.html") });
});
