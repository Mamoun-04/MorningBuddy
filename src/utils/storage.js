export async function getLocal(keys) {
    return new Promise((resolve) => chrome.storage.local.get(keys, resolve));
  }
  
  export async function setLocal(obj) {
    return new Promise((resolve) => chrome.storage.local.set(obj, resolve));
  }
  