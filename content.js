(function () {
  const HOST_ID = '__lp_host__';

  if (document.getElementById(HOST_ID)) {
    const existing = document.getElementById(HOST_ID);
    const p = existing._shadow.getElementById('panel');
    if (p) p.style.display = 'flex';
    return;
  }

  const host = document.createElement('div');
  host.id = HOST_ID;
  Object.assign(host.style, {
    all: 'initial', position: 'fixed', zIndex: '2147483647', top: '0', left: '0'
  });
  document.documentElement.appendChild(host);
  const shadow = host.attachShadow({ mode: 'open' });
  host._shadow = shadow;

  const styleEl = document.createElement('style');
  styleEl.textContent = `
    * { box-sizing: border-box; margin: 0; padding: 0; }

    #panel {
      position: fixed; top: 20px; right: 20px;
      width: 390px; max-height: calc(100vh - 40px);
      background: #fff; border: 1px solid #e5e7eb;
      border-radius: 12px; box-shadow: 0 6px 28px rgba(0,0,0,0.14);
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-size: 13px; color: #111827;
      display: flex; flex-direction: column; overflow: hidden;
    }

    #hdr {
      display: flex; align-items: center; justify-content: space-between;
      padding: 12px 14px; background: #4f46e5; color: #fff;
      cursor: grab; border-radius: 12px 12px 0 0; flex-shrink: 0;
    }
    #hdr:active { cursor: grabbing; }
    .h-title { font-weight: 700; font-size: 14px; }

    #close-btn {
      background: none; border: none; color: rgba(255,255,255,.7);
      font-size: 16px; cursor: pointer; padding: 2px 6px;
      border-radius: 4px; line-height: 1;
    }
    #close-btn:hover { color: #fff; background: rgba(255,255,255,.15); }

    #body { padding: 12px; overflow-y: auto; flex: 1; }

    #pick-btn {
      width: 100%; padding: 9px; background: #4f46e5; color: #fff;
      border: none; border-radius: 8px; font-size: 13px; font-weight: 700;
      cursor: pointer; transition: background .15s;
    }
    #pick-btn:hover { background: #4338ca; }
    #pick-btn.active { background: #dc2626; }
    #pick-btn.active:hover { background: #b91c1c; }

    #status {
      margin-top: 10px; font-size: 12px; color: #6b7280;
      text-align: center; min-height: 18px;
    }

    #el-info {
      display: none; align-items: center; gap: 6px; flex-wrap: wrap;
      margin-top: 10px; padding: 8px 10px;
      background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px;
    }
    .tag { font-family: monospace; font-size: 12px; color: #4f46e5; font-weight: 700; }
    .preview { font-size: 11px; color: #6b7280; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 200px; }
    .shadow-badge { font-size: 10px; background: #fef3c7; color: #92400e; border-radius: 4px; padding: 2px 6px; font-weight: 700; }

    #results { margin-top: 10px; display: flex; flex-direction: column; gap: 8px; }

    .card { border: 1px solid #e5e7eb; border-radius: 8px; padding: 10px; }
    .card.best { border-color: #4f46e5; background: #fafaff; }
    .card.pw { border-color: #059669; background: #f0fdf4; }
    .card.best.pw { border-color: #059669; background: #ecfdf5; }

    .card-hdr { display: flex; align-items: center; justify-content: space-between; margin-bottom: 7px; }
    .type { font-size: 10px; font-weight: 800; color: #374151; text-transform: uppercase; letter-spacing: .06em; }
    .type.pw-type { color: #047857; }
    .badges { display: flex; gap: 4px; align-items: center; }
    .b-best { font-size: 10px; background: #ede9fe; color: #4f46e5; border-radius: 4px; padding: 2px 7px; font-weight: 700; }
    .b-pw   { font-size: 10px; background: #d1fae5; color: #065f46; border-radius: 4px; padding: 2px 7px; font-weight: 700; }
    .b-match { font-size: 10px; border-radius: 4px; padding: 2px 7px; font-weight: 600; }
    .b-match.u { background: #dcfce7; color: #166534; }
    .b-match.m { background: #fee2e2; color: #991b1b; }
    .b-match.q { background: #f3f4f6; color: #6b7280; }

    .val {
      display: flex; align-items: center; gap: 6px;
      background: #f3f4f6; border-radius: 6px; padding: 6px 8px; margin-bottom: 6px;
    }
    .card.pw .val { background: #ecfdf5; }
    code {
      font-family: 'Courier New', monospace; font-size: 11px; color: #1e293b;
      flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
    .cp {
      flex-shrink: 0; background: #fff; border: 1px solid #d1d5db;
      border-radius: 5px; font-size: 11px; padding: 3px 8px;
      cursor: pointer; color: #374151; font-weight: 600; transition: all .15s;
    }
    .cp:hover { background: #4f46e5; color: #fff; border-color: #4f46e5; }
    .card.pw .cp:hover { background: #059669; border-color: #059669; }

    .expl { font-size: 11px; color: #6b7280; line-height: 1.5; }
  `;
  shadow.appendChild(styleEl);

  const panel = document.createElement('div');
  panel.id = 'panel';
  panel.innerHTML = `
    <div id="hdr">
      <span class="h-title">⬡ Locator Picker</span>
      <button id="close-btn" title="Close">✕</button>
    </div>
    <div id="body">
      <button id="pick-btn">🎯 Pick Element</button>
      <div id="status">Click "Pick Element" then select any element on the page.</div>
      <div id="el-info"></div>
      <div id="results"></div>
    </div>
  `;
  shadow.appendChild(panel);

  const $pick   = shadow.getElementById('pick-btn');
  const $status = shadow.getElementById('status');
  const $info   = shadow.getElementById('el-info');
  const $res    = shadow.getElementById('results');
  const $hdr    = shadow.getElementById('hdr');

  const ov = document.createElement('div');
  Object.assign(ov.style, {
    position: 'fixed', pointerEvents: 'none', zIndex: '2147483646',
    border: '2px solid #4f46e5', background: 'rgba(79,70,229,.08)',
    borderRadius: '3px', display: 'none', boxSizing: 'border-box',
    transition: 'top .05s, left .05s, width .05s, height .05s',
  });
  document.documentElement.appendChild(ov);

  function posOv(el) {
    const r = el.getBoundingClientRect();
    Object.assign(ov.style, {
      display: 'block', top: r.top + 'px', left: r.left + 'px',
      width: r.width + 'px', height: r.height + 'px',
    });
  }
  function hideOv() { ov.style.display = 'none'; }

  let picking = false;

  function onHover(e) {
    if (host.contains(e.target)) { hideOv(); return; }
    posOv(e.target);
  }
  function onPick(e) {
    if (host.contains(e.target)) return;
    e.preventDefault(); e.stopPropagation();
    stopPicking();
    render(genLocators(e.target));
  }

  function startPicking() {
    picking = true;
    $pick.textContent = '⏹ Stop Picking';
    $pick.classList.add('active');
    $status.textContent = 'Hover over any element, then click to capture it.';
    document.addEventListener('mouseover', onHover, true);
    document.addEventListener('click', onPick, true);
    document.body.style.cursor = 'crosshair';
  }
  function stopPicking() {
    picking = false;
    $pick.textContent = '🎯 Pick Element';
    $pick.classList.remove('active');
    document.removeEventListener('mouseover', onHover, true);
    document.removeEventListener('click', onPick, true);
    document.body.style.cursor = '';
    hideOv();
  }

  $pick.addEventListener('click', () => picking ? stopPicking() : startPicking());
  shadow.getElementById('close-btn').addEventListener('click', () => {
    stopPicking(); ov.remove(); panel.style.display = 'none';
  });

  let drag = null;
  $hdr.addEventListener('mousedown', e => {
    const r = panel.getBoundingClientRect();
    drag = { ox: e.clientX - r.left, oy: e.clientY - r.top };
    e.preventDefault();
  });
  document.addEventListener('mousemove', e => {
    if (!drag) return;
    panel.style.right = 'auto';
    panel.style.left = Math.max(0, e.clientX - drag.ox) + 'px';
    panel.style.top  = Math.max(0, e.clientY - drag.oy) + 'px';
  });
  document.addEventListener('mouseup', () => drag = null);

  // ── Utilities ─────────────────────────────────────────────────────────────
  function esc(s) {
    return window.CSS?.escape ? CSS.escape(s) : s.replace(/[^a-zA-Z0-9_-]/g, c => '\\' + c);
  }
  function qAll(s) { try { return document.querySelectorAll(s).length; } catch { return null; } }
  function xCount(x) {
    try { return document.evaluate(x, document, null, XPathResult.ORDERED_NODE_SNAPSHOT_TYPE, null).snapshotLength; }
    catch { return null; }
  }
  function H(s) { return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
  function HA(s) { return String(s).replace(/"/g,'&quot;'); }
  function escAttr(v) { return v.replace(/\\/g,'\\\\').replace(/"/g,'\\"'); }
  function escSingle(v) { return v.replace(/\\/g,'\\\\').replace(/'/g,"\\'"); }

  // ── DOM Helpers ───────────────────────────────────────────────────────────
  const SKIP_CLS = /^(is-|has-|active|selected|focus|hover|open|disabled|js-)/;
  const IMPLICIT_ROLES = {
    button:'button', a:'link', input:'textbox', select:'combobox', textarea:'textbox',
    h1:'heading', h2:'heading', h3:'heading', h4:'heading', h5:'heading', h6:'heading',
    img:'img', nav:'navigation', main:'main', header:'banner', footer:'contentinfo',
    form:'form', table:'table', li:'listitem', ul:'list', ol:'list', dialog:'dialog'
  };

  function getRole(el) {
    return el.getAttribute('role') || IMPLICIT_ROLES[el.tagName.toLowerCase()] || null;
  }

  function getAssociatedLabel(el) {
    if (el.id) {
      try {
        const lbl = document.querySelector(`label[for="${CSS.escape(el.id)}"]`);
        if (lbl) return (lbl.textContent || '').trim();
      } catch {}
    }
    let p = el.parentElement;
    while (p && p.tagName !== 'BODY') {
      if (p.tagName === 'LABEL') return (p.textContent || '').trim();
      p = p.parentElement;
    }
    const lby = el.getAttribute('aria-labelledby');
    if (lby) {
      const ref = document.getElementById(lby);
      if (ref) return (ref.textContent || '').trim();
    }
    return null;
  }

  function isShadow(el) {
    let cur = el.parentNode;
    while (cur) { if (cur instanceof ShadowRoot) return true; cur = cur.parentNode; }
    return false;
  }

  // ── Unique CSS Selector ───────────────────────────────────────────────────
  // Builds the shortest CSS selector that matches exactly 1 element.
  function buildUniqueCSS(el) {
    const STABLE_CSS_ATTRS = ['data-testid','data-cy','data-qa','data-test','aria-label','name','placeholder'];

    function frag(e, withNth) {
      if (e.id) return '#' + esc(e.id);
      let s = e.tagName.toLowerCase();
      for (const attr of STABLE_CSS_ATTRS) {
        const v = e.getAttribute(attr);
        if (v && v.length < 120) { s += `[${attr}="${escAttr(v)}"]`; break; }
      }
      if (typeof e.className === 'string') {
        const cls = e.className.trim().split(/\s+/).filter(c => c && !SKIP_CLS.test(c)).slice(0, 2);
        if (cls.length) s += '.' + cls.map(esc).join('.');
      }
      if (withNth && e.parentElement) {
        const sibs = [...e.parentElement.children].filter(x => x.tagName === e.tagName);
        if (sibs.length > 1) s += `:nth-of-type(${sibs.indexOf(e) + 1})`;
      }
      return s;
    }

    // Try element alone (without positional)
    let sel = frag(el, false);
    if (qAll(sel) === 1) return sel;

    // Try element with nth-of-type
    sel = frag(el, true);
    if (qAll(sel) === 1) return sel;

    // Walk up ancestors, build the shortest path that becomes unique
    let path = frag(el, true);
    let cur = el.parentElement;
    let depth = 0;
    while (cur && cur !== document.documentElement && depth < 8) {
      // Try parent without positional first (shorter)
      const pf = frag(cur, false);
      if (qAll(pf + ' > ' + path) === 1) return pf + ' > ' + path;
      // Then with positional
      const pfn = frag(cur, true);
      const candidate = pfn + ' > ' + path;
      if (qAll(candidate) === 1) return candidate;
      path = pfn + ' > ' + path;
      if (cur.id) break; // id-anchored path is as specific as it gets
      cur = cur.parentElement;
      depth++;
    }
    return path;
  }

  // ── Unique XPath ──────────────────────────────────────────────────────────
  // Prefers attribute-anchored paths, walks up DOM to find unique ancestor,
  // falls back to absolute path (always structurally unique).
  function buildUniqueXPath(el) {
    const tag = el.tagName.toLowerCase();
    const STABLE_XP_ATTRS = ['aria-label','data-testid','data-cy','data-qa','data-test','name','placeholder'];

    function absPath(e) {
      const parts = [];
      let cur = e;
      while (cur && cur.nodeType === 1) {
        const par = cur.parentElement;
        if (par) {
          const sibs = [...par.children].filter(s => s.tagName === cur.tagName);
          parts.unshift(cur.tagName.toLowerCase() + (sibs.length > 1 ? `[${sibs.indexOf(cur)+1}]` : ''));
        } else {
          parts.unshift(cur.tagName.toLowerCase());
        }
        cur = par;
      }
      return '/' + parts.join('/');
    }

    // Direct attribute anchors on the element itself
    if (el.id) {
      const x = `//*[@id="${escAttr(el.id)}"]`;
      if (xCount(x) === 1) return x;
    }
    for (const attr of STABLE_XP_ATTRS) {
      const v = el.getAttribute(attr); if (!v) continue;
      const x1 = `//*[@${attr}="${escAttr(v)}"]`;
      if (xCount(x1) === 1) return x1;
      const x2 = `//${tag}[@${attr}="${escAttr(v)}"]`;
      if (xCount(x2) === 1) return x2;
    }

    // Text-based for semantic interactive elements
    const txt = (el.textContent || '').trim();
    if (txt && txt.length >= 2 && txt.length < 60 &&
        ['a','button','label','h1','h2','h3','h4','h5','h6'].includes(tag)) {
      const x = `//${tag}[normalize-space()="${escAttr(txt)}"]`;
      if (xCount(x) === 1) return x;
    }

    // Walk up to find a unique ancestor, then express path relative to it
    let cur = el.parentElement;
    while (cur && cur !== document.documentElement) {
      let anchor = null;
      if (cur.id) {
        anchor = `//*[@id="${escAttr(cur.id)}"]`;
      } else {
        for (const attr of ['data-testid','data-cy','data-qa','data-test','aria-label']) {
          const v = cur.getAttribute(attr);
          if (v) { anchor = `//*[@${attr}="${escAttr(v)}"]`; break; }
        }
      }
      if (anchor && xCount(anchor) === 1) {
        const sibs = [...el.parentElement.children].filter(s => s.tagName === el.tagName);
        const idx = sibs.length > 1 ? `[${sibs.indexOf(el)+1}]` : '';
        const candidate = `${anchor}//${tag}${idx}`;
        if (xCount(candidate) === 1) return candidate;
      }
      cur = cur.parentElement;
    }

    // Absolute path — always structurally unique
    return absPath(el);
  }

  // ── Playwright Locators ───────────────────────────────────────────────────
  function buildPlaywrightLocators(el) {
    const results = [];
    const tag = el.tagName.toLowerCase();
    const role = getRole(el);

    // getByTestId
    const tid = el.getAttribute('data-testid');
    if (tid) {
      results.push({
        type: 'Playwright · getByTestId', pw: true,
        value: `page.getByTestId('${escSingle(tid)}')`,
        count: qAll(`[data-testid="${escAttr(tid)}"]`),
        expl: 'Uses data-testid. Best choice for explicitly test-tagged elements. Add data-testid to elements you control.',
        score: 9
      });
    }

    // getByLabel — form fields with associated labels
    const labelTxt = getAssociatedLabel(el);
    if (labelTxt) {
      results.push({
        type: 'Playwright · getByLabel', pw: true,
        value: `page.getByLabel('${escSingle(labelTxt)}')`,
        count: null,
        expl: `Finds the form control associated with label "${labelTxt.slice(0,40)}". Mirrors how users perceive the page.`,
        score: 9
      });
    }

    // getByPlaceholder — inputs with placeholder text
    const ph = el.getAttribute('placeholder');
    if (ph) {
      results.push({
        type: 'Playwright · getByPlaceholder', pw: true,
        value: `page.getByPlaceholder('${escSingle(ph)}')`,
        count: qAll(`[placeholder="${escAttr(ph)}"]`),
        expl: `Finds input by placeholder text "${ph.slice(0,40)}". Stable as long as the placeholder copy doesn't change.`,
        score: 8
      });
    }

    // getByAltText — images
    const alt = el.getAttribute('alt');
    if (alt && tag === 'img') {
      results.push({
        type: 'Playwright · getByAltText', pw: true,
        value: `page.getByAltText('${escSingle(alt)}')`,
        count: qAll(`img[alt="${escAttr(alt)}"]`),
        expl: `Finds image by alt text "${alt.slice(0,40)}". Accessible and meaningful.`,
        score: 8
      });
    }

    // getByTitle — any element with title attribute
    const title = el.getAttribute('title');
    if (title) {
      results.push({
        type: 'Playwright · getByTitle', pw: true,
        value: `page.getByTitle('${escSingle(title)}')`,
        count: qAll(`[title="${escAttr(title)}"]`),
        expl: `Finds element by title attribute "${title.slice(0,40)}". Useful for icon buttons and tooltipped elements.`,
        score: 7
      });
    }

    // getByRole — with accessible name where available
    if (role) {
      const ariaLabel = el.getAttribute('aria-label');
      const visText   = (el.textContent || '').trim().slice(0, 60);
      const name      = ariaLabel || visText;
      const locVal = name
        ? `page.getByRole('${role}', { name: '${escSingle(name)}' })`
        : `page.getByRole('${role}')`;
      results.push({
        type: 'Playwright · getByRole', pw: true,
        value: locVal,
        count: null,
        expl: `Locates by ARIA role "${role}"${name ? ` with name "${name.slice(0,30)}"` : ''}. Recommended for interactive elements — mirrors how assistive tech sees the page.`,
        score: 7
      });
    }

    // getByText — visible text for non-input semantic elements
    const txt = (el.textContent || '').trim();
    if (txt && txt.length >= 2 && txt.length < 60 &&
        ['a','button','label','h1','h2','h3','h4','h5','h6','span','p','li'].includes(tag)) {
      results.push({
        type: 'Playwright · getByText', pw: true,
        value: `page.getByText('${escSingle(txt)}')`,
        count: null,
        expl: `Finds element by visible text "${txt.slice(0,40)}". Simple but may break if text changes.`,
        score: 5
      });
    }

    return results;
  }

  // ── Main Locator Generator ────────────────────────────────────────────────
  function genLocators(el) {
    const locs = [];
    const tag = el.tagName.toLowerCase();
    const inShadow = isShadow(el);

    // ID
    if (el.id) {
      const s = '#' + esc(el.id);
      locs.push({ type: 'ID', value: s, count: qAll(s),
        expl: 'Targets by id attribute. Most stable — use whenever available.', score: 10 });
    }

    // Test attributes (CSS)
    for (const attr of ['data-testid','data-cy','data-qa','data-test']) {
      const v = el.getAttribute(attr); if (!v) continue;
      const s = `[${attr}="${v}"]`;
      locs.push({ type: attr, value: s, count: qAll(s),
        expl: `Uses "${attr}", designed for testing. Resilient to style and layout changes.`, score: 9 });
    }

    // ARIA attributes (CSS)
    for (const attr of ['aria-label','aria-placeholder']) {
      const v = el.getAttribute(attr); if (!v) continue;
      const s = `[${attr}="${v}"]`;
      locs.push({ type: `ARIA · ${attr}`, value: s, count: qAll(s),
        expl: `Uses "${attr}" ARIA attribute. Accessibility-driven and test-tool friendly.`, score: 8 });
    }

    // Placeholder (CSS)
    const ph = el.getAttribute('placeholder');
    if (ph) {
      const s = `${tag}[placeholder="${ph}"]`;
      locs.push({ type: 'Placeholder', value: s, count: qAll(s),
        expl: 'Uses placeholder text. Good for search inputs and form fields.', score: 7 });
    }

    // Name attribute (CSS)
    const nm = el.getAttribute('name');
    if (nm) {
      const s = `${tag}[name="${nm}"]`;
      locs.push({ type: 'Name', value: s, count: qAll(s),
        expl: 'Uses name attribute. Reliable for form inputs and selects.', score: 7 });
    }

    // ARIA role (CSS)
    const role = el.getAttribute('role');
    if (role) {
      const s = `${tag}[role="${role}"]`;
      locs.push({ type: 'ARIA · role', value: s, count: qAll(s),
        expl: 'Combines tag and ARIA role. Semantically meaningful but may match multiple elements.', score: 7 });
    }

    // Alt text for images (CSS)
    if (tag === 'img') {
      const alt = el.getAttribute('alt');
      if (alt) {
        const s = `img[alt="${alt}"]`;
        locs.push({ type: 'Alt Text', value: s, count: qAll(s),
          expl: 'Targets image by alt text. Accessible and descriptive.', score: 7 });
      }
    }

    // Href for links (CSS)
    if (tag === 'a') {
      const href = el.getAttribute('href');
      if (href && !href.startsWith('javascript') && href.length < 120) {
        const s = `a[href="${href}"]`;
        locs.push({ type: 'Href', value: s, count: qAll(s),
          expl: 'Targets anchor by href value. Stable for consistent URL patterns.', score: 6 });
      }
    }

    // Playwright locators
    locs.push(...buildPlaywrightLocators(el));

    // Unique CSS Selector — shortest path that matches exactly 1 element
    const css = buildUniqueCSS(el);
    locs.push({ type: 'CSS Selector', value: css, count: qAll(css),
      expl: 'Shortest CSS path built to uniquely match this element. Walks up the DOM until unique.', score: 5 });

    // Unique XPath — attribute-anchored or ancestor-relative, absolute as last resort
    const xp = buildUniqueXPath(el);
    locs.push({ type: 'XPath', value: xp, count: xCount(xp),
      expl: 'Unique XPath — attribute-anchored where possible. Falls back to absolute structural path.', score: 3 });

    // Sort: unique locators first, then by score descending
    locs.sort((a, b) => {
      const au = a.count === 1, bu = b.count === 1;
      if (bu !== au) return bu ? -1 : 1;
      return b.score - a.score;
    });

    const best = locs.find(l => l.count === 1) || locs[0];
    if (best) best.best = true;

    return { locs, inShadow, tag, text: (el.textContent || '').trim().slice(0, 55) };
  }

  // ── Match badge ───────────────────────────────────────────────────────────
  function matchBadge(count, isPw) {
    if (isPw && count === null) return `<span class="b-match q">Playwright API</span>`;
    if (count === 1)   return `<span class="b-match u">✓ Unique</span>`;
    if (count === null) return `<span class="b-match q">? matches</span>`;
    return `<span class="b-match m">${count} matches</span>`;
  }

  // ── Render ────────────────────────────────────────────────────────────────
  function render({ locs, tag, text, inShadow }) {
    $status.textContent = `${locs.length} locators generated.`;
    $info.style.display = 'flex';
    $info.innerHTML = `
      <span class="tag">&lt;${H(tag)}&gt;</span>
      ${text ? `<span class="preview">"${H(text)}"</span>` : ''}
      ${inShadow ? '<span class="shadow-badge">⚠ Shadow DOM</span>' : ''}
    `;
    $res.innerHTML = locs.map(l => `
      <div class="card${l.best ? ' best' : ''}${l.pw ? ' pw' : ''}">
        <div class="card-hdr">
          <span class="type${l.pw ? ' pw-type' : ''}">${H(l.type)}</span>
          <span class="badges">
            ${l.best ? '<span class="b-best">⭐ Best Pick</span>' : ''}
            ${l.pw   ? '<span class="b-pw">Playwright</span>' : ''}
            ${matchBadge(l.count, l.pw)}
          </span>
        </div>
        <div class="val">
          <code title="${HA(l.value)}">${H(l.value)}</code>
          <button class="cp" data-v="${HA(l.value)}">Copy</button>
        </div>
        <div class="expl">${H(l.expl)}</div>
      </div>
    `).join('');

    shadow.querySelectorAll('.cp').forEach(btn => {
      btn.addEventListener('click', () => {
        navigator.clipboard.writeText(btn.dataset.v).then(() => {
          btn.textContent = '✓ Copied';
          setTimeout(() => btn.textContent = 'Copy', 1500);
        });
      });
    });
  }

})();
