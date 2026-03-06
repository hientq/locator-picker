const BLOCKED = /^(chrome|chrome-extension|edge|about|data|devtools):\/\//i;

async function init() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const url = tab.url || '';

  if (BLOCKED.test(url)) {
    document.getElementById('launch').style.display = 'none';
    document.getElementById('desc').style.display = 'none';
    document.getElementById('err').style.display = 'block';
    return;
  }

  document.getElementById('launch').addEventListener('click', async () => {
    try {
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ['content.js']
      });
    } catch (e) {
      console.error('Injection failed:', e);
    }
    window.close();
  });
}

init();
