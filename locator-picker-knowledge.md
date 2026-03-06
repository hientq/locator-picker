# Locator Picker Chrome Extension – Knowledge Base

> A complete reference for building a Chrome Extension that inspects live page DOM and generates ranked element locators. Written for AI agents to understand, reproduce, and extend this skill.

---

## 1. What This Extension Does

When a user visits any website and clicks the extension icon:
1. A **floating panel** is injected into the current page via a content script.
2. The user clicks **"Pick Element"** — the cursor turns into a crosshair.
3. Hovering highlights elements with a blue outline.
4. Clicking an element generates **all possible locators** for it, ranked by reliability.
5. Each locator shows a **uniqueness badge** (how many elements it matches on the page) and a plain-English explanation.
6. The user can **copy any locator** with one click.

---

## 2. Chrome Extension Architecture (Manifest V3)

### Required files
```
locator-picker/
├── manifest.json    # Extension config
├── popup.html       # Small popup UI (launch button)
├── popup.js         # Popup logic — injects content script into active tab
└── content.js       # Injected into the page — full panel + locator engine
```

### manifest.json — key fields
```json
{
  "manifest_version": 3,
  "name": "Locator Picker",
  "version": "1.0",
  "permissions": ["activeTab", "scripting"],
  "action": {
    "default_popup": "popup.html"
  }
}
```

**Why `activeTab` + `scripting`?**
- `activeTab` grants temporary access to the current tab when the user clicks the extension icon.
- `scripting` allows `chrome.scripting.executeScript()` to inject `content.js` into the tab.
- No `tabs` permission needed — `activeTab` is sufficient and less invasive.

### popup.js — inject content script on demand
```js
document.getElementById('launch').addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    files: ['content.js']
  });
  window.close(); // Close popup after injection
});
```

**Key pattern:** Always use `chrome.tabs.query({ active: true, currentWindow: true })` to get the current tab. Inject on user gesture, not automatically.

---

## 3. Content Script Design Patterns

### Pattern 1 – Shadow DOM isolation
Never inject raw CSS into the host page. Use a **Shadow DOM container** to fully isolate the panel's styles:

```js
const host = document.createElement('div');
host.id = '__lp_host__';
Object.assign(host.style, { all: 'initial', position: 'fixed', zIndex: '2147483647' });
document.documentElement.appendChild(host);

const shadow = host.attachShadow({ mode: 'open' });
// Append all styles and panel HTML into `shadow`, not `document.body`
```

**Why this matters:** Host pages have their own CSS. Without isolation, your panel's styles will conflict or be overridden.

### Pattern 2 – Idempotent injection
Always guard against double-injection:
```js
if (document.getElementById('__lp_host__')) {
  // Panel already exists — just show it again
  return;
}
```

### Pattern 3 – Hover overlay lives outside shadow
The hover highlight outline must cover full-page elements, so it is appended to `document.documentElement` (not shadow), with `pointerEvents: none` so it doesn't interfere with clicks:

```js
const ov = document.createElement('div');
Object.assign(ov.style, {
  position: 'fixed', pointerEvents: 'none', zIndex: '2147483646',
  border: '2px solid #4f46e5', background: 'rgba(79,70,229,.08)',
  display: 'none'
});
document.documentElement.appendChild(ov);
```

### Pattern 4 – Capture events at document level
Use the **capture phase** (`true` as the 3rd argument) so clicks are intercepted before the page's own handlers:
```js
document.addEventListener('click', onPick, true);   // capture phase
document.addEventListener('mouseover', onHover, true);
```

Always `e.preventDefault()` and `e.stopPropagation()` in `onPick` to prevent navigation or other page actions.

### Pattern 5 – Draggable panel
```js
let drag = null;
$hdr.addEventListener('mousedown', e => {
  const r = panel.getBoundingClientRect();
  drag = { ox: e.clientX - r.left, oy: e.clientY - r.top };
  e.preventDefault();
});
document.addEventListener('mousemove', e => {
  if (!drag) return;
  panel.style.right = 'auto'; // Must clear 'right' when using 'left'
  panel.style.left = Math.max(0, e.clientX - drag.ox) + 'px';
  panel.style.top  = Math.max(0, e.clientY - drag.oy) + 'px';
});
document.addEventListener('mouseup', () => drag = null);
```

---

## 4. Locator Types — Priority & Logic

Locators are ranked by **stability score** (10 = most stable):

| Priority | Type | Score | When available |
|---|---|---|---|
| 1 | `#id` | 10 | Element has a non-empty `id` attribute |
| 2 | `data-testid`, `data-cy`, `data-qa`, `data-test` | 9 | Element has test-specific attributes |
| 3 | ARIA label (`aria-label`, `aria-placeholder`) | 8 | Element has ARIA labeling attributes |
| 4 | ARIA role + tag | 7 | Element has `role` attribute |
| 5 | `name` attribute | 7 | Form inputs, selects, textareas |
| 6 | CSS Selector (path) | 5 | Always available (built from DOM tree) |
| 7 | XPath Relative | 4 | Always available (anchored to stable attr) |
| 8 | XPath Absolute | 1 | Always available (full structural path) |

**Best pick rule:** Among all generated locators, the highest-scored one that also matches exactly 1 element on the page is the Best Pick. If none are unique, the highest-scored locator wins regardless.

---

## 5. Locator Generation Algorithms

### CSS Selector builder
```js
function buildCSS(el) {
  if (el.id) return '#' + CSS.escape(el.id);
  const parts = [];
  let cur = el;
  const SKIP_CLS = /^(is-|has-|active|selected|focus|hover|open|disabled|js-)/;
  while (cur && cur !== document.documentElement) {
    if (cur.id) { parts.unshift('#' + CSS.escape(cur.id)); break; }
    let p = cur.tagName.toLowerCase();
    // Use up to 2 stable class names (skip state-based classes)
    if (typeof cur.className === 'string') {
      const cls = cur.className.trim().split(/\s+/)
        .filter(c => c && !SKIP_CLS.test(c)).slice(0, 2);
      if (cls.length) p += '.' + cls.map(c => CSS.escape(c)).join('.');
    }
    // Add :nth-of-type only if siblings of same tag exist
    const par = cur.parentElement;
    if (par) {
      const sibs = [...par.children].filter(s => s.tagName === cur.tagName);
      if (sibs.length > 1) p += `:nth-of-type(${sibs.indexOf(cur) + 1})`;
    }
    parts.unshift(p);
    cur = cur.parentElement;
  }
  return parts.join(' > ') || el.tagName.toLowerCase();
}
```

**Key insight:** Skip dynamic/state-based classes (`active`, `is-open`, etc.) as they change at runtime and would produce broken selectors.

### XPath Absolute builder
```js
function buildXPathAbs(el) {
  const parts = [];
  let cur = el;
  while (cur && cur.nodeType === 1) {
    const par = cur.parentElement;
    if (par) {
      const sibs = [...par.children].filter(s => s.tagName === cur.tagName);
      parts.unshift(cur.tagName.toLowerCase() + (sibs.length > 1 ? `[${sibs.indexOf(cur)+1}]` : ''));
    } else {
      parts.unshift(cur.tagName.toLowerCase());
    }
    cur = cur.parentElement;
  }
  return '/' + parts.join('/');
}
```

### XPath Relative builder (attribute-anchored)
Priority order for anchoring:
1. `id` → `//*[@id="..."]`
2. `aria-label` → `//*[@aria-label="..."]`
3. `data-testid` → `//*[@data-testid="..."]`
4. `name` → `//tag[@name="..."]`
5. Text content (short, semantic tags only) → `//button[normalize-space()="Submit"]`
6. First class → `//tag[contains(@class,"...")]`

### Uniqueness check
```js
function qAll(selector) {
  try { return document.querySelectorAll(selector).length; } catch { return null; }
}
function xCount(xpath) {
  try {
    return document.evaluate(xpath, document, null,
      XPathResult.ORDERED_NODE_SNAPSHOT_TYPE, null).snapshotLength;
  } catch { return null; }
}
```
- Returns `1` → **Unique** (green badge ✓)
- Returns `>1` → **N matches** (red badge)
- Returns `null` → **? matches** (grey badge, selector threw error)

### Shadow DOM detection
```js
function isShadow(el) {
  let cur = el.parentNode;
  while (cur) {
    if (cur instanceof ShadowRoot) return true;
    cur = cur.parentNode;
  }
  return false;
}
```
If the element is inside a Shadow Root, display a warning badge — standard `document.querySelector` won't reach it.

---

## 6. Security & Safety Considerations

- **Never trust element text content** to build locators automatically without validation — text can change or contain XSS.
- **Escape all values** before inserting into CSS selectors (`CSS.escape()`) or XPath strings (manual quote escaping).
- **Always HTML-escape** before inserting locator values into `innerHTML`:
  ```js
  function H(s) {
    return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }
  ```
- **Use `data-v` attributes + `addEventListener`** for copy buttons — never use `onclick="..."` with raw user-derived data in HTML.

---

## 7. UX Patterns

| Pattern | Implementation |
|---|---|
| Crosshair cursor during pick mode | `document.body.style.cursor = 'crosshair'` → restore on stop |
| Toggle button state | Add/remove `.active` class + change button text |
| Non-destructive close | Hide panel (`display:none`), don't remove from DOM |
| Copy feedback | Change button text to "✓ Copied" for 1500ms then restore |
| Scroll overflow | Panel uses `max-height: calc(100vh - 40px)` + `overflow-y: auto` on body |

---

## 8. Common Pitfalls

| Pitfall | Fix |
|---|---|
| Panel styles broken by host page CSS | Use Shadow DOM isolation |
| Content script runs twice | Guard with `getElementById` check at top |
| Click picks panel itself | Check `host.contains(e.target)` and return early |
| Drag leaves gap between cursor and panel | Store offset at `mousedown` (`ox`, `oy`) |
| CSS selector breaks on dynamic classes | Filter out state-based class names |
| XPath breaks on page re-render | Prefer attribute-anchored relative XPath over absolute |
| `right` and `left` conflict when dragging | Set `panel.style.right = 'auto'` before updating `left` |

---

## 9. Extending This Extension

Ideas for additional features an AI agent could implement:

- **Playwright/Cypress/Selenium output format** — wrap locators in framework-specific syntax, e.g. `cy.get('#id')`, `page.locator('#id')`.
- **Locator history** — store previously picked locators using `chrome.storage.local`.
- **Export to JSON/CSV** — batch export multiple picked locators.
- **Locator validation mode** — paste a locator, highlight all matching elements on the page.
- **Shadow DOM deep piercing** — use `shadowRoot.querySelector()` recursively for nested shadow trees.
- **iframe support** — inject content script into iframes using `allFrames: true` in `executeScript`.
- **Right-click context menu** — trigger picker via `chrome.contextMenus` API instead of popup.

---

## 10. Quick Reference — Key Chrome Extension APIs Used

```js
// Query active tab
chrome.tabs.query({ active: true, currentWindow: true })

// Inject content script
chrome.scripting.executeScript({ target: { tabId }, files: ['content.js'] })

// CSS escape (built-in browser API)
CSS.escape(str)

// XPath evaluation
document.evaluate(xpath, document, null, XPathResult.ORDERED_NODE_SNAPSHOT_TYPE, null)

// Copy to clipboard (content script has access)
navigator.clipboard.writeText(str)

// Shadow DOM attachment
element.attachShadow({ mode: 'open' })
```
