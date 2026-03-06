# ⬡ Locator Picker

A lightweight Chrome Extension that lets you hover and click any element on a webpage to instantly generate clean, ranked locators — ready to copy for Playwright, Cypress, Selenium, or any test automation tool.

---

## What It Does

1. Click the extension icon on any website
2. Click **"Launch on Page"** — a floating panel appears
3. Click **"Pick Element"** — your cursor turns into a crosshair
4. Hover to highlight elements, then click one
5. See all locators ranked by reliability, with a uniqueness badge
6. Click **Copy** on any locator — done!

---

## Locator Types (ranked best → least stable)

| # | Type | Example |
|---|------|---------|
| 1 | ID | `#submit-btn` |
| 2 | Test attribute | `[data-testid="login-form"]` |
| 3 | ARIA label | `[aria-label="Search"]` |
| 4 | ARIA role | `[role="button"]` |
| 5 | Name attribute | `[name="email"]` |
| 6 | CSS Selector | `form.login > button:nth-of-type(2)` |
| 7 | XPath Relative | `//button[normalize-space()="Submit"]` |
| 8 | XPath Absolute | `/html/body/form/div/button` |

Each locator shows a badge:
- **✓ Unique** (green) — matches exactly 1 element on the page
- **N matches** (red) — matches multiple elements
- **? matches** (grey) — could not be evaluated

---

## Installation

> No Chrome Web Store listing yet — install manually as an unpacked extension.

1. **Download or clone this repository**

   ```bash
   git clone https://github.com/your-username/locator-picker.git
   ```

2. **Open Chrome** and go to `chrome://extensions`

3. **Enable Developer Mode** (toggle in the top-right corner)

4. Click **"Load unpacked"** and select the `locator-picker` folder

5. The **⬡ Locator Picker** icon will appear in your Chrome toolbar

---

## How to Use

### Basic workflow

1. Navigate to any website (does **not** work on `chrome://` internal pages)
2. Click the **⬡ Locator Picker** icon in the toolbar
3. Click **🎯 Launch on Page**
4. In the floating panel, click **Pick Element**
5. Hover over any element — it gets highlighted with a blue outline
6. Click the element — locators appear in the panel
7. Click **Copy** next to any locator to copy it to clipboard
8. Click **Pick Element** again to pick another, or drag the panel to move it

### Tips

- The **Best Pick** is highlighted at the top — use it first
- Prefer locators with a **✓ Unique** badge for reliable test selectors
- If you see a **Shadow DOM** warning, the element is inside a shadow root and standard selectors may not reach it from outside
- The panel can be dragged around the page by its header
- Closing the panel hides it — click **Launch on Page** again to bring it back

---

## File Structure

```
locator-picker/
├── manifest.json    # Chrome extension config (Manifest V3)
├── popup.html       # Extension popup UI
├── popup.js         # Popup logic — injects content script into the active tab
└── content.js       # Main engine — floating panel, hover highlight, locator generator
```

---

## Permissions Used

| Permission | Reason |
|---|---|
| `activeTab` | Access the current tab when the user clicks the icon |
| `scripting` | Inject the content script into the page |

No data is collected, stored, or sent anywhere. Everything runs locally in your browser.

---

## Use Cases

- **QA / Test Engineers** — quickly get reliable selectors for Playwright, Cypress, or Selenium tests
- **Developers** — inspect element identifiers without opening DevTools
- **Automation beginners** — understand which locator strategy is best for any element

---

## Roadmap / Ideas

- [ ] Output in framework syntax: `cy.get(...)`, `page.locator(...)`, `driver.findElement(...)`
- [ ] Locator history — save previously picked locators
- [ ] Export picked locators to JSON / CSV
- [ ] Paste a locator to highlight all matching elements on the page
- [ ] Support elements inside iframes
- [ ] Right-click context menu trigger

---

## License

MIT
