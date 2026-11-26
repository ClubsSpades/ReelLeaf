import {
  DOT_COLORS,
  TAB_COLORS,
  COVER_THEMES,
  PAPER_STYLES,
  HAND_FONTS,
  todayISO,
  escapeHtml,
  dotJitter,
  parseFieldLinkInfo,
  collectCalendarWatchMap,
  store,
} from './core.js';

export function getMergedFields(state, entry) {
  const tpl = (state.templates || []).find((t) => t.id === entry.templateId);
  const base = tpl?.fields || [];
  const extra = entry.extraFields || [];
  return [...base, ...extra];
}

export function getBadgeText(state, entry) {
  if (entry.badgeOverride) return entry.badgeOverride;
  const tpl = (state.templates || []).find((t) => t.id === entry.templateId);
  return tpl?.badgeText || 'MEDIA TRACKER';
}

export const RING_Y_POSITIONS = [13, 25, 37, 63, 75, 87];

// 7 Soft Translucent Vellum / Pressed-Paper Botanical Bookmark Tabs (与便签质感完全统一的淡彩硫酸纸模切书签！)
export const BOOKMARK_SHAPES = [
  { id: 'maple', label: '茶橘秋枫叶', color: '#fb923c', emoji: '🍁' },
  { id: 'sakura', label: '雾粉干花樱', color: '#f472b6', emoji: '🌸' },
  { id: 'clover', label: '豆绿四叶草', color: '#34d399', emoji: '🍀' },
  { id: 'moon', label: '雾蓝星月云', color: '#60a5fa', emoji: '🌙' },
  { id: 'butterfly', label: '灰紫干花蝶', color: '#a78bfa', emoji: '🦋' },
  { id: 'ginkgo', label: '暖杏银杏叶', color: '#facc15', emoji: '🍂' },
  { id: 'camellia', label: '茜粉山茶花', color: '#f87171', emoji: '🌺' },
];

export function resolveBookmarkShapeId(page) {
  if (page.tabShape && BOOKMARK_SHAPES.some((s) => s.id === page.tabShape)) {
    return page.tabShape;
  }
  const c = String(page.tabColor || '').toLowerCase();
  if (c === '#fb923c' || c.includes('ea580c')) return 'maple';
  if (c === '#f472b6') return 'sakura';
  if (c === '#34d399') return 'clover';
  if (c === '#60a5fa') return 'moon';
  if (c === '#a78bfa') return 'butterfly';
  if (c === '#facc15') return 'ginkgo';
  if (c === '#f87171') return 'camellia';
  return 'maple';
}

// Vintage Brown Kraft Cardstock + Colored Ribbon & Large Botanical Motif Side-Bookmarks (棕色牛皮纸配彩签 + 大号楷体字！)
export function renderBookmarkCharmSvg(shapeId, fullLabel = '', uidKey = '0') {
  const palette = {
    maple:     { ribbon: '#d97b43', ribbonDk: '#b45822', light: '#fde8d7' },
    sakura:    { ribbon: '#de7c99', ribbonDk: '#b55270', light: '#fce7ee' },
    clover:    { ribbon: '#5d9e73', ribbonDk: '#3d7852', light: '#e3f5e8' },
    moon:      { ribbon: '#5c8ec2', ribbonDk: '#3b6a9c', light: '#e3effb' },
    butterfly: { ribbon: '#8d73b8', ribbonDk: '#674d94', light: '#efe9fa' },
    ginkgo:    { ribbon: '#d4a238', ribbonDk: '#a67919', light: '#fcf3d7' },
    camellia:  { ribbon: '#d4636a', ribbonDk: '#a83e45', light: '#fce6e8' },
  };
  const pal = palette[shapeId] || palette.maple;

  const clean = String(fullLabel || '').trim();
  let labelSvg = '';
  if (clean.length <= 3) {
    labelSvg = `<text x="27" y="30.5" fill="#2d1b0e" style="font-family:var(--font-hand)" font-size="14" font-weight="700" text-anchor="middle" letter-spacing="0.5">${escapeHtml(clean)}</text>`;
  } else {
    const line1 = escapeHtml(clean.slice(0, 2));
    const line2 = escapeHtml(clean.slice(2, 4));
    labelSvg = `
      <text x="27" y="23.5" fill="#2d1b0e" style="font-family:var(--font-hand)" font-size="13" font-weight="700" text-anchor="middle" letter-spacing="1">${line1}</text>
      <text x="27" y="37.5" fill="#2d1b0e" style="font-family:var(--font-hand)" font-size="13" font-weight="700" text-anchor="middle" letter-spacing="1">${line2}</text>
    `;
  }

  let motifSvg = '';
  if (shapeId === 'maple') {
    motifSvg = `
      <g transform="translate(65, 26)">
        <path d="M -11 0 L -7 -7 L -4 -5 L 1 -13 L 3 -6 L 11 -9 L 7 -2 L 14 0 L 7 2 L 11 9 L 3 6 L 1 13 L -4 5 L -7 7 Z"
          fill="${pal.light}" fill-opacity="0.92" stroke="${pal.ribbonDk}" stroke-width="0.8" stroke-linejoin="round" />
        <path d="M -9 0 L 9 0 M -3 0 L 1 -8 M -3 0 L 1 8" stroke="${pal.ribbonDk}" stroke-width="0.75" stroke-linecap="round" opacity="0.7" />
      </g>`;
  } else if (shapeId === 'sakura') {
    motifSvg = `
      <g transform="translate(65, 26)">
        ${[0, 72, 144, 216, 288]
          .map(
            (ang) => `<path transform="rotate(${ang})" d="M 0 0 C -4 -4, -5.5 -11, -1.8 -12.5 L 0 -10.2 L 1.8 -12.5 C 5.5 -11, 4 -4, 0 0 Z" fill="${pal.light}" fill-opacity="0.93" stroke="${pal.ribbonDk}" stroke-width="0.65" />`
          )
          .join('')}
        <circle cx="0" cy="0" r="2.3" fill="#f3c969" />
      </g>`;
  } else if (shapeId === 'clover') {
    motifSvg = `
      <g transform="translate(65, 26)">
        ${[45, 135, 225, 315]
          .map(
            (ang) => `<path transform="rotate(${ang})" d="M 0 0 C -4.5 -3.5, -6 -10.5, -2 -12 L 0 -9.8 L 2 -12 C 6 -10.5, 4.5 -3.5, 0 0 Z" fill="${pal.light}" fill-opacity="0.92" stroke="${pal.ribbonDk}" stroke-width="0.65" />`
          )
          .join('')}
        <circle cx="0" cy="0" r="1.6" fill="${pal.ribbonDk}" />
      </g>`;
  } else if (shapeId === 'moon') {
    motifSvg = `
      <g transform="translate(65, 26)">
        <path d="M -9 6 C -11 6, -12 3, -10 0.5 C -10 -3.5, -5.5 -6, -1.5 -4.5 C 1 -8, 7.5 -7.5, 9.5 -3.5 C 13 -3, 14 1, 12 4.5 C 11.5 6.5, 9 7, 6 7 L -9 7 Z"
          fill="${pal.light}" fill-opacity="0.92" stroke="${pal.ribbonDk}" stroke-width="0.7" />
        <path d="M 2 -8.5 A 6.5 6.5 0 1 0 9.5 1 A 5.2 5.2 0 1 1 2 -8.5 Z" fill="#f7dc88" stroke="#b58928" stroke-width="0.6" />
      </g>`;
  } else if (shapeId === 'butterfly') {
    motifSvg = `
      <g transform="translate(65, 26) rotate(8)">
        <path d="M 0 -1 C -5.5 -10.5, -13 -11, -11.5 -3.5 C -11 1, -4.5 1.5, 0 0 C -6.5 3, -10 8.5, -6.5 11.5 C -2.8 12.5, -0.8 7.5, 0 2
                 C 0.8 7.5, 2.8 12.5, 6.5 11.5 C 10 8.5, 6.5 3, 0 0 C 4.5 1.5, 11 1, 11.5 -3.5 C 13 -11, 5.5 -10.5, 0 -1 Z"
          fill="${pal.light}" fill-opacity="0.92" stroke="${pal.ribbonDk}" stroke-width="0.65" />
        <line x1="0" y1="-5.5" x2="0" y2="6.5" stroke="${pal.ribbonDk}" stroke-width="1.2" stroke-linecap="round" />
      </g>`;
  } else if (shapeId === 'ginkgo') {
    motifSvg = `
      <g transform="translate(65, 26)">
        <path d="M -9 3 C -5 -6, 3 -12, 10 -9.5 C 13 -8, 13 -3, 8.5 0 L 4.5 1 L 9.5 2.5 C 13 5.5, 12 10.5, 8 11.5 C 1 13, -5 8, -9 3 Z"
          fill="${pal.light}" fill-opacity="0.93" stroke="${pal.ribbonDk}" stroke-width="0.7" />
      </g>`;
  } else {
    motifSvg = `
      <g transform="translate(65, 26)">
        ${[0, 60, 120, 180, 240, 300]
          .map((ang) => `<circle transform="rotate(${ang})" cx="0" cy="-6" r="5.5" fill="${pal.light}" fill-opacity="0.9" stroke="${pal.ribbonDk}" stroke-width="0.55" />`)
          .join('')}
        <circle cx="0" cy="0" r="2.8" fill="#f5d77f" />
      </g>`;
  }

  return `
    <svg viewBox="0 0 86 52" fill="none">
      <defs>
        <linearGradient id="kr-${uidKey}" x1="0" y1="6" x2="62" y2="46" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#e3caaa" />
          <stop offset="55%" stop-color="#d2b188" />
          <stop offset="100%" stop-color="#c19a6b" />
        </linearGradient>
      </defs>
      <!-- Colored Ribbon Flag Tail extending past the brown kraft tag ("配彩签") -->
      <path d="M 46 8 L 77 8 C 81 8, 83 11, 83 15 L 83 37 C 83 41, 81 44, 77 44 L 46 44 Z"
        fill="${pal.ribbon}" stroke="${pal.ribbonDk}" stroke-width="0.9" />
      <!-- Warm Brown Kraft Cardstock Base Tag tucked into the page edge -->
      <path d="M 1 6 L 47 6 L 53 13 L 53 39 L 47 46 L 1 46 Q 4 26 1 6 Z"
        fill="url(#kr-${uidKey})" stroke="#8d653b" stroke-width="0.95" stroke-linejoin="round" />
      <!-- Kraft inner saddle stitching -->
      <path d="M 6 9.5 L 45.5 9.5 L 49.5 14.5 L 49.5 37.5 L 45.5 42.5 L 6 42.5"
        stroke="rgba(96, 62, 28, 0.36)" stroke-width="0.8" stroke-dasharray="2.2 1.8" fill="none" />
      <!-- Page-edge tuck crease line -->
      <line x1="9.5" y1="7" x2="9.5" y2="45" stroke="rgba(78, 48, 20, 0.24)" stroke-width="0.8" />
      <!-- Antique brass eyelet between Kraft tag & Colored ribbon -->
      <circle cx="48.5" cy="26" r="2.3" fill="#3a2414" stroke="#b38748" stroke-width="1.2" />
      ${labelSvg}
      ${motifSvg}
    </svg>
  `;
}

export function renderAddPagePaperclipSvg() {
  return `
    <svg viewBox="0 0 86 46" fill="none">
      <path d="M 1 7 L 56 7 L 64 23 L 56 39 L 1 39 Q 4 23 1 7 Z" fill="#dcc09c" stroke="#8d653b" stroke-width="0.95" stroke-linejoin="round" />
      <path d="M 6 10.5 L 53.5 10.5 L 59.5 23 L 53.5 35.5 L 6 35.5" stroke="rgba(96, 62, 28, 0.34)" stroke-width="0.8" stroke-dasharray="2.2 1.8" />
      <text x="32" y="28" fill="#2d1b0e" font-family="'Kaiti SC','STKaiti','KaiTi',serif" font-size="13.5" font-weight="700" text-anchor="middle">＋新页</text>
    </svg>
  `;
}

// 5 Paper-Harmonized Stationery Sticky Note Themes (natural muted tones + matching mini washi tape!)
export const PET_NOTE_THEMES = {
  quill: {
    id: 'quill',
    name: '随笔贴',
    bg: 'rgba(252, 247, 235, 0.88)',
    pinBg: 'rgba(252, 246, 232, 0.94)',
    accent: '#6e4f30',
    border: 'rgba(124, 92, 56, 0.26)',
    tape: 'rgba(196, 162, 122, 0.52)',
    rule: 'rgba(124, 92, 56, 0.10)',
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"/><line x1="16" y1="8" x2="2" y2="22"/><line x1="17.5" y1="15" x2="9" y2="15"/></svg>`,
  },
  film: {
    id: 'film',
    name: '剧情贴',
    bg: 'rgba(231, 241, 249, 0.87)',
    pinBg: 'rgba(226, 238, 249, 0.94)',
    accent: '#2e557c',
    border: 'rgba(54, 96, 138, 0.25)',
    tape: 'rgba(132, 168, 206, 0.52)',
    rule: 'rgba(54, 96, 138, 0.09)',
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="2" y="3" width="20" height="18" rx="2.5"/><line x1="7" y1="3" x2="7" y2="21"/><line x1="17" y1="3" x2="17" y2="21"/><line x1="2" y1="9" x2="7" y2="9"/><line x1="2" y1="15" x2="7" y2="15"/><line x1="17" y1="9" x2="22" y2="9"/><line x1="17" y1="15" x2="22" y2="15"/></svg>`,
  },
  heart: {
    id: 'heart',
    name: '高甜贴',
    bg: 'rgba(251, 235, 240, 0.88)',
    pinBg: 'rgba(250, 230, 237, 0.94)',
    accent: '#9c3b58',
    border: 'rgba(166, 68, 98, 0.25)',
    tape: 'rgba(224, 154, 174, 0.52)',
    rule: 'rgba(166, 68, 98, 0.09)',
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`,
  },
  key: {
    id: 'key',
    name: '伏笔贴',
    bg: 'rgba(249, 238, 214, 0.88)',
    pinBg: 'rgba(248, 234, 204, 0.94)',
    accent: '#8a5218',
    border: 'rgba(148, 92, 32, 0.26)',
    tape: 'rgba(208, 164, 106, 0.54)',
    rule: 'rgba(148, 92, 32, 0.10)',
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/></svg>`,
  },
  leaf: {
    id: 'leaf',
    name: '感悟贴',
    bg: 'rgba(232, 243, 232, 0.87)',
    pinBg: 'rgba(225, 240, 226, 0.94)',
    accent: '#32613b',
    border: 'rgba(58, 108, 68, 0.25)',
    tape: 'rgba(142, 184, 146, 0.52)',
    rule: 'rgba(58, 108, 68, 0.09)',
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`,
  },
};

export function resolvePetTheme(sticker) {
  if (sticker.iconType && PET_NOTE_THEMES[sticker.iconType]) {
    return PET_NOTE_THEMES[sticker.iconType];
  }
  const c = String(sticker.color || '');
  if (c.includes('212, 236') || c.includes('210, 236')) return PET_NOTE_THEMES.film;
  if (c.includes('222, 236') || c.includes('222, 235')) return PET_NOTE_THEMES.heart;
  if (c.includes('233, 198') || c.includes('231, 198')) return PET_NOTE_THEMES.key;
  if (c.includes('245, 222') || c.includes('245, 224')) return PET_NOTE_THEMES.leaf;
  return PET_NOTE_THEMES.quill;
}

/* =========================================================
   1. LOOSE-LEAF FIXED SHEET (6孔精确锁定百分比坐标 + 书角微卷)
   ========================================================= */
export function renderLoosePageHtml(page, pageIndex, side, opts = {}) {
  const { state, ui } = store;
  const reinforcements = page.holeReinforcements || {};
  const pages = state.pages || [];
  const canTurnPrev = pageIndex > 0;
  const canTurnNext = pageIndex < pages.length - 1;

  const renderHole = (yPct, idx) => {
    const c = reinforcements[idx] || '';
    return `
      <div class="punch-hole" style="top:${yPct}%" data-action="cycle-hole" data-page-id="${page.id}" data-hole="${idx}" title="点击更换护孔贴颜色">
        ${c ? `<span class="reinforcement" style="--hole-color:${c}"></span>` : ''}
      </div>
    `;
  };

  let bodyHtml = '';
  if (page.pageType === 'tracker') {
    bodyHtml = renderTrackerPageBody(page);
  } else if (page.pageType === 'calendar') {
    bodyHtml = renderCalendarPageBody(page);
  } else {
    bodyHtml = renderScrapbookPageBody(page);
  }

  // Realistic curled outer page corner on left/right sheets
  let cornerCurlHtml = '';
  if (!opts.isClone) {
    if (side === 'right' && canTurnNext) {
      cornerCurlHtml = `<div class="page-corner-curl curl-right" data-action="corner-turn-next" title="点击或向左拖动卷起书页翻到下一页"></div>`;
    } else if (side === 'left' && canTurnPrev) {
      cornerCurlHtml = `<div class="page-corner-curl curl-left" data-action="corner-turn-prev" title="点击或向右拖动卷起书页翻回上一页"></div>`;
    }
  }

  const innerSheet = `
    <article class="loose-page paper-${page.paperStyle || state.settings.defaultPaper || 'cream-plain'} size-${page.pageSize || 'full'}" data-page-id="${page.id}" data-side="${side}">
      <div class="punch-holes">
        ${RING_Y_POSITIONS.map((y, idx) => renderHole(y, idx)).join('')}
        <span class="spine-brand-stamp">ReelLeaf</span>
      </div>

      <header class="page-meta-bar">
        <div class="page-meta-left">
          <span class="page-num-pill">P.${String(pageIndex + 1).padStart(2, '0')}</span>
          <input
            class="page-title-input"
            data-bind="page-title"
            data-page-id="${page.id}"
            value="${escapeHtml(page.title)}"
            placeholder="内页标题..."
          />
        </div>
        ${
          ui.editMode
            ? `<div class="page-mini-actions">
                <button class="mini-icon-btn ${page.pageSize === 'narrow' ? 'active' : ''}" data-action="toggle-narrow" data-page-id="${page.id}">
                  ${page.pageSize === 'narrow' ? '窄页' : '全页'}
                </button>
                <button class="mini-icon-btn" data-action="cycle-paper" data-page-id="${page.id}">换纸纹</button>
                <button class="mini-icon-btn" data-action="page-settings" data-page-id="${page.id}">书签/页序 ⚙</button>
              </div>`
            : ''
        }
      </header>

      <div class="page-printed-surface ${ui.editMode ? 'edit-mode-surface' : ''}">
        ${
          ui.editMode && side === 'left'
            ? `<div class="edit-guide-banner">
                ✏️ <strong>内页编辑与说明模式已开启</strong>：现在可为作品设定总集数、增删字段、切换圆点贴颜色、新增剧集栏或调整纸张与侧边书签；设好后关闭左侧「编辑页」即可回到纯净书写打卡本（提示：按住 Shift 点集数可连选，按 Ctrl+V 可粘贴视频截图）。
              </div>`
            : ''
        }
        ${bodyHtml}
      </div>

      ${renderCollageLayerHtml(page, ui)}
      ${cornerCurlHtml}
    </article>
  `;

  if (opts.sheetOnly) return innerSheet;

  return `
    <div class="page-slot ${side}-slot">
      <div class="backing-sheet"></div>
      ${innerSheet}
    </div>
  `;
}

function renderTrackerPageBody(page) {
  const { state, ui } = store;
  const entries = page.entries || [];
  const cards = entries.map((entry) => renderTrackerCardHtml(page, entry, state, ui.editMode)).join('');
  const canFitMore = entries.length < 2;

  return `
    <div class="tracker-list">
      ${
        cards ||
        (ui.editMode
          ? `<div class="scrapbook-empty-hint">空白打卡页 · 点击下方添加追番或电视剧栏位并设定总集数</div>`
          : '')
      }
      ${
        ui.editMode
          ? `<div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:3px;">
              ${
                canFitMore
                  ? `
                <button class="card-chip-btn" data-action="add-entry" data-page-id="${page.id}" data-tpl-id="tpl-anime">🌸 +新增追番表格栏</button>
                <button class="card-chip-btn" data-action="add-entry" data-page-id="${page.id}" data-tpl-id="tpl-drama">🎬 +新增电视剧表格栏</button>
              `
                  : `<span style="font-size:10px; color:#7c654d;">💡 本页 2 个表格栏已满；写不下的长剧评可用左侧「透明贴」贴在书页上，或点底部「＋续新页」</span>`
              }
            </div>`
          : ''
      }
    </div>
  `;
}

function renderTrackerCardHtml(page, entry, state, editMode = false) {
  const badgeText = getBadgeText(state, entry);
  const allFields = getMergedFields(state, entry);
  const headerFields = allFields.filter((f) => f.position === 'header');
  const marginFields = allFields.filter((f) => f.position === 'margin');

  const watchedCount = Object.keys(entry.episodes || {}).length;
  const totalEp = Math.max(1, Number(entry.totalEpisodes || 12));
  const cols = Math.max(4, Math.min(15, Number(entry.gridColumns || 10)));

  const starsHtml = [1, 2, 3, 4, 5]
    .map(
      (n) => `
      <button
        type="button"
        class="star-btn ${entry.rating >= n ? 'filled' : ''}"
        data-action="set-rating"
        data-page-id="${page.id}"
        data-entry-id="${entry.id}"
        data-star="${n}"
      >${entry.rating >= n ? '★' : '☆'}</button>
    `
    )
    .join('');

  const headerFieldsHtml = headerFields
    .map((f) => {
      const val = entry.fieldValues?.[f.id] || '';
      const boundUrl = entry.fieldLinks?.[f.id] || '';
      const isPlatformOrUrl = f.id === 'platform' || f.type === 'url';
      const fieldKey = `${entry.id}::${f.id}`;
      const isEditingThisLink = store.ui.editingLinkFieldKey === fieldKey;

      if (isPlatformOrUrl && !isEditingThisLink) {
        const linkInfo = parseFieldLinkInfo(val, boundUrl);
        if (linkInfo.hasLink) {
          return `
            <div class="custom-header-field">
              <span class="ink-label">${escapeHtml(f.label)}:</span>
              <div class="platform-link-box">
                <a
                  class="platform-jump-link"
                  href="${escapeHtml(linkInfo.href)}"
                  target="_blank"
                  rel="noopener noreferrer"
                  title="点击直接打开：${escapeHtml(linkInfo.href)}"
                >
                  <span>${escapeHtml(linkInfo.label)}</span>
                  <span class="platform-jump-arrow">↗</span>
                </a>
                <button
                  type="button"
                  class="platform-mini-edit-btn"
                  data-action="edit-platform-link"
                  data-page-id="${page.id}"
                  data-entry-id="${entry.id}"
                  data-field-id="${f.id}"
                  title="修改平台名称或跳转链接"
                >✎</button>
              </div>
            </div>
          `;
        }
      }

      const linkBtnHtml = isPlatformOrUrl
        ? `<button
            type="button"
            class="platform-mini-edit-btn"
            data-action="bind-platform-url"
            data-page-id="${page.id}"
            data-entry-id="${entry.id}"
            data-field-id="${f.id}"
            title="填入或修改点击跳转网址（也可直接在框里粘贴 https:// 链接）"
          >🔗</button>`
        : '';

      if (f.type === 'select' && f.options?.length) {
        const listId = `dl-${entry.id}-${f.id}`;
        return `
          <div class="custom-header-field">
            <span class="ink-label">${escapeHtml(f.label)}:</span>
            <input
              class="field-inline-input"
              list="${listId}"
              data-bind="entry-field"
              data-link-capable="${isPlatformOrUrl ? '1' : ''}"
              data-page-id="${page.id}"
              data-entry-id="${entry.id}"
              data-field-id="${f.id}"
              value="${escapeHtml(val)}"
              placeholder="${escapeHtml(isPlatformOrUrl ? '填平台或粘贴播放网址...' : f.placeholder || '选择或输入...')}"
            />
            ${linkBtnHtml}
            <datalist id="${listId}">
              ${f.options.map((opt) => `<option value="${escapeHtml(opt)}"></option>`).join('')}
            </datalist>
          </div>
        `;
      }
      return `
        <div class="custom-header-field">
          <span class="ink-label">${escapeHtml(f.label)}:</span>
          <input
            class="field-inline-input"
            data-bind="entry-field"
            data-link-capable="${isPlatformOrUrl ? '1' : ''}"
            data-page-id="${page.id}"
            data-entry-id="${entry.id}"
            data-field-id="${f.id}"
            value="${escapeHtml(val)}"
            placeholder="${escapeHtml(editMode ? f.placeholder || '点击填写...' : '')}"
          />
          ${linkBtnHtml}
        </div>
      `;
    })
    .join('');

  const marginFieldsHtml = marginFields
    .map((f) => {
      const val = entry.fieldValues?.[f.id] || '';
      return `
        <div class="margin-plot-box">
          <label>${escapeHtml(f.label)}</label>
          <textarea
            class="margin-plot-textarea"
            data-bind="entry-field"
            data-page-id="${page.id}"
            data-entry-id="${entry.id}"
            data-field-id="${f.id}"
            placeholder="${escapeHtml(f.placeholder || '补充主要内容或贴透明便利贴...')}"
          >${escapeHtml(val)}</textarea>
        </div>
      `;
    })
    .join('');

  const epCells = [];
  for (let i = 1; i <= totalEp; i++) {
    const mark = entry.episodes?.[i];
    const numStr = String(i).padStart(2, '0');
    const tip = mark
      ? `第 ${numStr} 集 · 标记于 ${mark.watchedAt}（点击取消，Shift+点击连选）`
      : `点击标记第 ${numStr} 集已看（Shift+点击连选区间）`;
    epCells.push(`
      <div
        class="ep-cell ${mark ? 'marked' : ''}"
        data-action="toggle-ep"
        data-page-id="${page.id}"
        data-entry-id="${entry.id}"
        data-ep="${i}"
        title="${escapeHtml(tip)}"
      >
        ${
          mark
            ? `<span class="ep-dot-sticker" style="--dot-bg:${mark.color || entry.dotColor}; ${dotJitter(i)}"></span>`
            : ''
        }
        <span class="ep-num">${numStr}</span>
      </div>
    `);
  }

  const swatchesHtml = DOT_COLORS.map(
    (c) => `
    <span
      class="dot-swatch ${entry.dotColor === c.value ? 'selected' : ''}"
      style="background:${c.value}"
      data-action="set-dot-color"
      data-page-id="${page.id}"
      data-entry-id="${entry.id}"
      data-color="${c.value}"
      title="圆点贴颜色：${c.label}"
    ></span>
  `
  ).join('');

  return `
    <section class="tracker-card" data-entry-id="${entry.id}">
      <div class="tracker-row-title">
        <div class="tracker-title-left">
          <span class="ink-label">TITLE:</span>
          <input
            class="hand-title-input"
            data-bind="entry-prop"
            data-prop="title"
            data-page-id="${page.id}"
            data-entry-id="${entry.id}"
            value="${escapeHtml(entry.title)}"
            placeholder="${editMode ? '输入番名 / 剧名...' : ''}"
          />
        </div>
        ${
          editMode
            ? `<span
                class="tracker-badge-text"
                style="background:rgba(180,126,64,0.14); padding:1px 5px; border-radius:4px;"
                data-action="open-entry-config"
                data-page-id="${page.id}"
                data-entry-id="${entry.id}"
              >${escapeHtml(badgeText)} · 编辑设定 ⚙</span>`
            : `<span class="tracker-badge-text" style="cursor:default;">${escapeHtml(badgeText)}</span>`
        }
      </div>

      <div class="tracker-row-meta">
        <div class="meta-cell">
          <span class="ink-label">DATE:</span>
          <input
            class="date-inline-input"
            data-bind="entry-prop"
            data-prop="startDate"
            data-page-id="${page.id}"
            data-entry-id="${entry.id}"
            value="${escapeHtml(entry.startDate || '')}"
            placeholder="${editMode ? '2026.11' : ''}"
          />
          <span style="color:#6d5e52; font-size:11px;">→</span>
          <input
            class="date-inline-input"
            data-bind="entry-prop"
            data-prop="endDate"
            data-page-id="${page.id}"
            data-entry-id="${entry.id}"
            value="${escapeHtml(entry.endDate || '')}"
            placeholder="${editMode ? '在追' : ''}"
          />
        </div>
        <div class="meta-cell">
          <span class="ink-label">RATING</span>
          <div class="star-group">${starsHtml}</div>
        </div>
      </div>

      <div class="tracker-custom-headers">
        ${headerFieldsHtml}
      </div>

      <div class="tracker-body-split">
        <div class="tracker-margin-col">
          <textarea
            class="margin-hand-note"
            data-bind="entry-prop"
            data-prop="marginNote"
            data-page-id="${page.id}"
            data-entry-id="${entry.id}"
            placeholder="${editMode ? '随手批注区...' : ''}"
          >${escapeHtml(entry.marginNote || '')}</textarea>
          ${marginFieldsHtml}
        </div>

        <div class="episode-grid-wrap">
          <div class="episode-grid-toolbar">
            <span class="ep-progress-text">${watchedCount}/${totalEp}</span>
            ${editMode ? `<div class="dot-palette-inline">${swatchesHtml}</div>` : ''}
          </div>
          <div class="episode-grid" style="--ep-cols:${cols}">
            ${epCells.join('')}
          </div>
        </div>
      </div>

      ${
        editMode
          ? `<div class="tracker-card-footer">
              <button
                class="card-chip-btn"
                data-action="quick-change-total"
                data-page-id="${page.id}"
                data-entry-id="${entry.id}"
              >🔢 设定总集数 (${totalEp})</button>
              <button
                class="card-chip-btn"
                data-action="open-entry-config"
                data-page-id="${page.id}"
                data-entry-id="${entry.id}"
              >🧩 增删字段 / 删此栏</button>
              <button
                class="card-chip-btn"
                data-action="open-moment-modal"
                data-page-id="${page.id}"
                data-entry-id="${entry.id}"
              >📸 区间打卡贴图</button>
            </div>`
          : ''
      }
    </section>
  `;
}

/* =========================================================
   2. MONTHLY CALENDAR LOOSE-LEAF PAGE
   ========================================================= */
function renderCalendarPageBody() {
  const { state, ui } = store;
  const watchMap = collectCalendarWatchMap(state);
  const [yearStr, monthStr] = (ui.calendarMonth || todayISO().slice(0, 7)).split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);

  const firstDay = new Date(year, month - 1, 1);
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month, 0).getDate();
  const prevMonthDays = new Date(year, month - 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < 42; i++) {
    const dayOffset = i - startOffset + 1;
    let cellYear = year;
    let cellMonth = month;
    let cellDay = dayOffset;
    let otherMonth = false;

    if (dayOffset <= 0) {
      otherMonth = true;
      cellDay = prevMonthDays + dayOffset;
      cellMonth = month - 1;
      if (cellMonth <= 0) { cellMonth = 12; cellYear -= 1; }
    } else if (dayOffset > daysInMonth) {
      otherMonth = true;
      cellDay = dayOffset - daysInMonth;
      cellMonth = month + 1;
      if (cellMonth > 12) { cellMonth = 1; cellYear += 1; }
    }

    if (i >= 35 && otherMonth && dayOffset > daysInMonth && i % 7 === 0) break;

    const dateISO = `${cellYear}-${String(cellMonth).padStart(2, '0')}-${String(cellDay).padStart(2, '0')}`;
    const items = watchMap[dateISO] || [];
    const isToday = dateISO === todayISO();
    const isSelected = dateISO === ui.selectedCalendarDate;

    cells.push(`
      <div
        class="cal-cell ${otherMonth ? 'other-month' : ''} ${isSelected ? 'selected-day' : ''}"
        data-action="select-cal-date"
        data-date="${dateISO}"
      >
        <div class="cal-day-num">
          <span>${cellDay}</span>
          ${isToday ? `<span class="cal-today-dot">今</span>` : ''}
        </div>
        ${items
          .slice(0, 2)
          .map(
            (it) => `
          <div class="cal-watch-pill" style="background:${it.dotColor}" title="${escapeHtml(it.entryTitle)} ${escapeHtml(it.episodesLabel)}">
            ${escapeHtml(it.entryTitle)} ${escapeHtml(it.episodesLabel)}
          </div>
        `
          )
          .join('')}
        ${items.length > 2 ? `<div style="font-size:8px; color:#6b5a4d;">+${items.length - 2}</div>` : ''}
      </div>
    `);
  }

  const selectedDate = ui.selectedCalendarDate || todayISO();
  const selectedItems = watchMap[selectedDate] || [];

  return `
    <div class="calendar-page-wrap">
      <div class="cal-header">
        <div>
          <div class="ink-label">MONTHLY WATCH LOG</div>
          <div class="cal-month-title">${year} 年 ${String(month).padStart(2, '0')} 月</div>
        </div>
        <div style="display:flex; gap:4px;">
          <button class="mini-icon-btn" data-action="cal-shift" data-delta="-1">◀</button>
          <button class="mini-icon-btn" data-action="cal-today">本月</button>
          <button class="mini-icon-btn" data-action="cal-shift" data-delta="1">▶</button>
        </div>
      </div>

      <div class="cal-weekdays">
        <span>一</span><span>二</span><span>三</span><span>四</span><span>五</span><span>六</span><span>日</span>
      </div>

      <div class="cal-grid">${cells.join('')}</div>

      <div class="cal-day-detail">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:5px;">
          <strong style="font-size:11.5px;">📌 ${escapeHtml(selectedDate)} 记录 (${selectedItems.length})</strong>
          <button class="card-chip-btn" data-action="log-on-date" data-date="${selectedDate}">+ 补录此日</button>
        </div>
        ${
          selectedItems.length === 0
            ? `<div style="font-size:11px; color:#7c6b5d;">当日暂无打卡记录</div>`
            : selectedItems
                .map(
                  (it) => `
                <div style="display:flex; justify-content:space-between; align-items:center; padding:4px 6px; margin-bottom:4px; border-radius:6px; background:#fff; border:1px solid rgba(90,74,60,0.14); font-size:11px;">
                  <span><strong style="color:${it.dotColor};">●</strong> ${escapeHtml(it.entryTitle)} · ${escapeHtml(it.episodesLabel)} ${it.note ? `— ${escapeHtml(it.note)}` : ''}</span>
                  <button class="mini-icon-btn" data-action="jump-to-page" data-page-id="${it.pageId}">翻去 →</button>
                </div>
              `
                )
                .join('')
        }
      </div>
    </div>
  `;
}

/* =========================================================
   3. SCRAPBOOK & LOCKED COLLAGE + TRANSLUCENT PET STICKY NOTES
   ========================================================= */
function renderScrapbookPageBody() {
  if (!store.ui.editMode) return '';
  return `
    <div class="scrapbook-empty-hint">
      🎨 <strong>自由拼贴页用法说明</strong> · 点左侧「透明贴 / 贴纸盒」或直接按 <code>Ctrl/Cmd + V</code> 粘贴视频截图，所有贴纸与便利贴都固定在书页原位！
    </div>
  `;
}

export function renderCollageLayerHtml(page, ui) {
  const stickers = (page.stickers || []).slice().sort((a, b) => (a.zIndex || 1) - (b.zIndex || 1));

  return `
    <div class="collage-layer" data-collage-page="${page.id}">
      ${stickers
        .map((s) => {
          const isCollapsedPet = s.kind === 'pet-note' && Boolean(s.collapsed);
          const isSelected = !isCollapsedPet && ui.selectedStickerId === s.id && ui.selectedStickerPageId === page.id;
          let inner = '';

          if (s.kind === 'pet-note') {
            const theme = resolvePetTheme(s);
            const justAnim = ui.justToggledStickerId === s.id;
            const styleVars = `--st-color:${theme.bg}; --pin-bg:${theme.pinBg}; --pet-accent:${theme.accent}; --pet-border:${theme.border}; --pet-tape:${theme.tape}; --pet-rule:${theme.rule};`;

            if (isCollapsedPet) {
              const firstLine = (s.content || '').split('\n')[0].trim() || `${theme.name}`;
              const shortTag = firstLine.replace(/^《.*?》/, '').trim().slice(0, 4) || theme.name.slice(0, 2);
              inner = `
                <div
                  class="pet-collapsed-pin ${justAnim ? 'just-collapsed' : ''}"
                  style="${styleVars}"
                  data-pet-collapsed="1"
                  title="点击展开${theme.name}（也可拖动位置）"
                >
                  ${theme.svg}
                  <span class="pet-pin-short">${escapeHtml(shortTag)}</span>
                  <span class="pet-pin-preview">${escapeHtml(firstLine)} · 点击展开</span>
                </div>
              `;
            } else {
              inner = `
                <div class="sticker-pet-note ${justAnim ? 'just-expanded' : ''}" style="${styleVars}">
                  <span class="pet-washi-strip"></span>
                  <div class="pet-adhesive-bar">
                    <button
                      type="button"
                      class="pet-type-chip"
                      data-no-drag="1"
                      data-action="cycle-pet-theme"
                      data-page-id="${page.id}"
                      data-sticker-id="${s.id}"
                      title="点击切换便利贴图标与纸色"
                    >
                      ${theme.svg}
                      <span>${theme.name}</span>
                    </button>
                    <div class="pet-bar-actions" data-no-drag="1">
                      <button
                        type="button"
                        class="pet-collapse-btn"
                        data-action="collapse-pet"
                        data-page-id="${page.id}"
                        data-sticker-id="${s.id}"
                        title="折起成纸边小索引贴"
                      >收起</button>
                      <button
                        type="button"
                        class="pet-del-btn"
                        data-action="st-del-direct"
                        data-page-id="${page.id}"
                        data-sticker-id="${s.id}"
                        title="撕掉便利贴"
                      >×</button>
                    </div>
                  </div>
                  <textarea
                    class="pet-note-editor"
                    data-no-drag="1"
                    data-bind="sticker-text"
                    data-page-id="${page.id}"
                    data-sticker-id="${s.id}"
                    placeholder="在便签纸上写字..."
                  >${escapeHtml(s.content || '')}</textarea>
                  <span
                    class="pet-dog-ear"
                    data-no-drag="1"
                    data-action="collapse-pet"
                    data-page-id="${page.id}"
                    data-sticker-id="${s.id}"
                    title="点击折角也可收起便利贴"
                  ></span>
                </div>
              `;
            }
          } else if (s.kind === 'emoji') {
            inner = `<div class="sticker-emoji">${escapeHtml(s.content)}</div>`;
          } else if (s.kind === 'stamp') {
            inner = `<div class="sticker-stamp" style="--st-color:${s.color || '#c92a2a'}">${escapeHtml(s.content)}</div>`;
          } else if (s.kind === 'washi') {
            inner = `<div class="sticker-washi washi-${escapeHtml(s.content)}"></div>`;
          } else if (s.kind === 'note') {
            inner = `<div class="sticker-note" style="--st-color:${s.color || '#fff3bf'}">${escapeHtml(s.content)}</div>`;
          } else if (s.kind === 'image') {
            inner = `
              <div class="sticker-polaroid">
                <img src="${escapeHtml(s.content)}" alt="剧照贴纸" />
                ${s.caption ? `<div class="sticker-polaroid-cap">${escapeHtml(s.caption)}</div>` : ''}
              </div>
            `;
          }

          const toolbar = isSelected && s.kind !== 'pet-note'
            ? `
            <div class="sticker-toolbar" data-no-drag="1">
              <button data-action="st-rot" data-dir="-8" title="左旋">↺</button>
              <button data-action="st-rot" data-dir="8" title="右旋">↻</button>
              <button data-action="st-scale" data-dir="-0.1" title="缩小">－</button>
              <button data-action="st-scale" data-dir="0.1" title="放大">＋</button>
              ${
                s.kind === 'image' || s.kind === 'stamp' || s.kind === 'note'
                  ? `<button data-action="st-edit-text" title="改文字">✎</button>`
                  : ''
              }
              <button data-action="st-del" title="撕下" style="color:#ffa8a8;">✕</button>
            </div>
          `
            : '';

          // When a margin icon pin expands, keep the unfolded sticky note safely inside the page bounds!
          const dispX =
            s.kind === 'pet-note' && !isCollapsedPet ? Math.max(28, Math.min(72, s.x)) : s.x;
          const dispY =
            s.kind === 'pet-note' && !isCollapsedPet ? Math.max(15, Math.min(84, s.y)) : s.y;

          return `
            <div
              class="sticker-node ${isSelected ? 'selected' : ''}"
              data-sticker-id="${s.id}"
              data-page-id="${page.id}"
              style="left:${dispX}%; top:${dispY}%; --rot:${isCollapsedPet ? 0 : s.rotation || 0}deg; --scl:${isCollapsedPet ? 1 : s.scale || 1}; z-index:${isCollapsedPet ? (s.zIndex || 2) + 10 : (s.zIndex || 2) + 14};"
            >
              ${toolbar}
              ${inner}
            </div>
          `;
        })
        .join('')}
    </div>
  `;
}

/* =========================================================
   4. FLOATING STATIONERY TRAY (透明便利贴 + 贴纸盒)
   ========================================================= */
export function renderStationeryTrayHtml() {
  const { state, ui } = store;
  if (!ui.activeDrawer) return '';

  const allItems = (state.stickerPacks || []).flatMap((p) => p.items || []);
  const petItems = allItems.filter((i) => i.kind === 'pet-note');
  const otherItems = allItems.filter((i) => i.kind !== 'pet-note');
  const targetPages = getVisiblePages();

  return `
    <aside class="stationery-tray">
      <div class="tray-head">
        <strong>${ui.activeDrawer === 'pet' ? '📝 仿真透明便利贴盒' : '✨ 手账贴纸与胶带盒'}</strong>
        <button class="mini-icon-btn" data-action="close-drawer">收起 ✕</button>
      </div>

      ${
        targetPages.length > 1
          ? `<div style="display:flex; gap:5px;">
              ${targetPages
                .map(
                  (p, idx) => `
                <button
                  class="mini-icon-btn ${(ui.selectedStickerPageId || targetPages[0].id) === p.id ? 'active' : ''}"
                  style="flex:1; justify-content:center; padding:4px;"
                  data-action="pick-sticker-target"
                  data-page-id="${p.id}"
                >贴到${idx === 0 ? '左页' : '右页'} (P.${state.pages.indexOf(p) + 1})</button>
              `
                )
                .join('')}
            </div>`
          : ''
      }

      <div class="tray-scroll">
        <div>
          <div class="tray-section-title">半透明硫酸纸 / PET 便利贴（写不下时贴在书上）</div>
          <div class="pet-note-swatches">
            ${petItems
              .map((item) => {
                const th = resolvePetTheme(item);
                return `
              <button
                class="pet-swatch-btn"
                style="background:${item.color}; border-color:${th.border};"
                data-action="place-sticker"
                data-item-id="${item.id}"
              >
                <span style="display:inline-flex; align-items:center; gap:7px; color:${th.accent}; font-weight:600;">
                  <span style="width:17px; height:17px; display:inline-grid; place-items:center;">${th.svg}</span>
                  <span>${escapeHtml(item.label)}</span>
                </span>
                <span style="font-size:10px; opacity:0.65;">贴上</span>
              </button>
            `;
              })
              .join('')}
          </div>
        </div>

        <div>
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:5px;">
            <span class="tray-section-title" style="margin:0;">和纸胶带 · 印章 · 通用贴纸</span>
            <label class="mini-icon-btn" style="cursor:pointer;">
              🖼️ 传贴纸/剧照
              <input type="file" accept="image/*" hidden data-action="upload-custom-sticker" />
            </label>
          </div>
          <div class="sticker-grid-items">
            ${otherItems
              .map((item) => {
                let preview = '';
                if (item.kind === 'emoji') preview = `<span style="font-size:15px;">${escapeHtml(item.content)}</span>`;
                else if (item.kind === 'stamp') preview = `<span style="color:${item.color}; font-weight:700; font-size:10px;">印</span>`;
                else if (item.kind === 'washi') preview = `<span style="display:inline-block; width:16px; height:8px; border-radius:2px; background:${item.color || '#ccc'}; flex-shrink:0;"></span>`;
                else if (item.kind === 'image') preview = `<img src="${escapeHtml(item.content)}" style="width:16px; height:16px; object-fit:cover; border-radius:2px; flex-shrink:0;" />`;

                return `
                  <button
                    class="drawer-sticker-btn"
                    data-action="place-sticker"
                    data-item-id="${item.id}"
                  >
                    ${preview}
                    <span style="overflow:hidden; text-overflow:ellipsis;">${escapeHtml(item.label)}</span>
                  </button>
                `;
              })
              .join('')}
          </div>
        </div>
      </div>
    </aside>
  `;
}

export function getVisiblePages() {
  const { state, ui } = store;
  const pages = state?.pages || [];
  if (!pages.length) return [];
  const idx = Math.max(0, Math.min(pages.length - 1, ui.leftIndex));
  if (ui.singleMode) return [pages[idx]];
  const out = [pages[idx]];
  if (idx + 1 < pages.length) out.push(pages[idx + 1]);
  return out;
}

/* =========================================================
   5. MODALS (打卡自动贴成透明便利贴与拍立得照片，绝不撑长页面！)
   ========================================================= */
export function renderModalHtml() {
  const { state, ui } = store;
  const modal = ui.modal;
  if (!modal) return '';

  if (modal.type === 'moment') return renderMomentModal(state, modal.payload);
  if (modal.type === 'entry-config') return renderEntryConfigModal(state, modal.payload);
  if (modal.type === 'new-page') return renderNewPageModal(state);
  if (modal.type === 'page-settings') return renderPageSettingsModal(state, modal.payload);
  if (modal.type === 'studio') return renderStudioModal(state, modal.payload);
  return '';
}

function renderMomentModal(state, payload) {
  const allEntries = [];
  for (const p of state.pages) {
    if (p.pageType === 'tracker') {
      for (const e of p.entries || []) {
        allEntries.push({ pageId: p.id, entry: e });
      }
    }
  }
  if (!allEntries.length) return '';

  const chosen = allEntries.find((x) => x.entry.id === payload.entryId) || allEntries[0];
  const entry = chosen.entry;
  const watchedNums = Object.keys(entry.episodes || {}).map(Number);
  const nextEp = watchedNums.length ? Math.min(entry.totalEpisodes, Math.max(...watchedNums) + 1) : 1;
  const fromEp = payload.fromEp ?? nextEp;
  const toEp = payload.toEp ?? nextEp;
  const date = payload.date || todayISO();
  const stagedImages = payload.images || [];

  return `
    <div class="modal-backdrop" data-action="close-modal-backdrop">
      <div class="modal-panel">
        <div class="modal-head">
          <h3>📝 区间集数打卡 · 贴透明便利贴与剧照</h3>
          <button class="mini-icon-btn" data-action="close-modal">✕ 关闭</button>
        </div>
        <form id="moment-form" class="form-grid">
          <div class="form-field">
            <label>选择作品</label>
            <select class="form-select" name="entryCombined" id="moment-entry-select">
              ${allEntries
                .map(
                  (x) => `
                <option value="${x.pageId}::${x.entry.id}" ${x.entry.id === entry.id ? 'selected' : ''}>
                  ${escapeHtml(x.entry.title || '未命名作品')}（共 ${x.entry.totalEpisodes} 集）
                </option>`
                )
                .join('')}
            </select>
          </div>

          <div style="display:grid; grid-template-columns: 1.2fr 0.9fr 0.9fr; gap:10px;">
            <div class="form-field">
              <label>观看日期（同步月历）</label>
              <input type="date" class="form-input" name="date" value="${escapeHtml(date)}" required />
            </div>
            <div class="form-field">
              <label>从第几集</label>
              <input type="number" min="1" max="999" class="form-input" name="fromEp" value="${fromEp}" required />
            </div>
            <div class="form-field">
              <label>看到第几集</label>
              <input type="number" min="1" max="999" class="form-input" name="toEp" value="${toEp}" required />
            </div>
          </div>

          <div class="form-field">
            <label>剧情回顾与感悟（将自动生成一张「半透明便利贴」贴在该书页上，不撑长页面！）</label>
            <textarea class="form-textarea" rows="3" name="note" placeholder="写下重要剧情或感悟，提交后会自动变成半透明便利贴贴在书页上，可随意拖动或掀起...">${escapeHtml(payload.note || '')}</textarea>
          </div>

          <div class="form-field">
            <label>附带剧照插图（直接按 Ctrl/Cmd + V 粘贴截图，将自动贴成书页拍立得！）</label>
            <label class="paste-dropzone">
              <div>📥 按 <strong>Ctrl+V / Cmd+V</strong> 粘贴截图，或点击上传图片</div>
              <input type="file" accept="image/*" multiple hidden id="moment-file-input" />
            </label>
            ${
              stagedImages.length
                ? `<div class="moment-photos-row" style="margin-top:6px;">
                    ${stagedImages
                      .map(
                        (img, idx) => `
                      <div class="photo-frame" style="width:145px; cursor:default;">
                        <img src="${escapeHtml(img.url)}" alt="截图" />
                        <input
                          class="form-input"
                          style="margin-top:4px; padding:2px 4px; font-size:11px;"
                          placeholder="照片注脚..."
                          data-staged-cap="${idx}"
                          value="${escapeHtml(img.caption || '')}"
                        />
                        <button type="button" class="mini-icon-btn" style="margin-top:3px; color:#c92a2a;" data-action="remove-staged-img" data-idx="${idx}">移除</button>
                      </div>
                    `
                      )
                      .join('')}
                  </div>`
                : ''
            }
          </div>

          <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:4px;">
            <button type="button" class="desk-btn" data-action="close-modal">取消</button>
            <button type="submit" class="desk-btn primary">✓ 盖上圆点贴并贴到书页 & 月历</button>
          </div>
        </form>
      </div>
    </div>
  `;
}

function renderEntryConfigModal(state, { pageId, entryId }) {
  const page = state.pages.find((p) => p.id === pageId);
  const entry = page?.entries.find((e) => e.id === entryId);
  if (!entry) return '';
  const tpl = state.templates.find((t) => t.id === entry.templateId);

  return `
    <div class="modal-backdrop" data-action="close-modal-backdrop">
      <div class="modal-panel">
        <div class="modal-head">
          <h3>🧩 作品自定义设置 · 《${escapeHtml(entry.title || '未命名')}》</h3>
          <button class="mini-icon-btn" data-action="close-modal">✕</button>
        </div>

        <div class="form-grid">
          <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:10px;">
            <div class="form-field">
              <label>总集数</label>
              <input type="number" min="1" max="999" class="form-input" id="cfg-total-ep" value="${entry.totalEpisodes}" />
            </div>
            <div class="form-field">
              <label>每行格子数</label>
              <input type="number" min="4" max="15" class="form-input" id="cfg-grid-cols" value="${entry.gridColumns || 10}" />
            </div>
            <div class="form-field">
              <label>右上角标</label>
              <input type="text" class="form-input" id="cfg-badge" value="${escapeHtml(entry.badgeOverride || tpl?.badgeText || 'TRACKER')}" />
            </div>
          </div>

          <div style="border-top:1px dashed rgba(84,71,61,0.25); padding-top:10px;">
            <div style="font-size:12.5px; font-weight:700; margin-bottom:6px;">✨ 自定义补充字段（如主演、导演、声优、OST）</div>
            <div style="display:flex; flex-direction:column; gap:5px; margin-bottom:8px;">
              ${(entry.extraFields || [])
                .map(
                  (f) => `
                <div style="display:flex; justify-content:space-between; align-items:center; background:#f5efe4; padding:4px 8px; border-radius:6px; font-size:12px;">
                  <span><strong>${escapeHtml(f.label)}</strong></span>
                  <button class="mini-icon-btn" data-action="del-extra-field" data-page-id="${pageId}" data-entry-id="${entryId}" data-field-id="${f.id}" style="color:#c92a2a;">删</button>
                </div>`
                )
                .join('')}
            </div>

            <div style="display:grid; grid-template-columns: 1.2fr 1fr auto; gap:8px; align-items:end;">
              <div class="form-field">
                <label>新字段名</label>
                <input type="text" class="form-input" id="new-extra-label" placeholder="如：主演 / 声优 / OST" />
              </div>
              <div class="form-field">
                <label>位置</label>
                <select class="form-select" id="new-extra-pos">
                  <option value="header">顶部信息行</option>
                  <option value="margin">左侧批注区</option>
                </select>
              </div>
              <button class="desk-btn" data-action="add-extra-field" data-page-id="${pageId}" data-entry-id="${entryId}">+ 添加</button>
            </div>
          </div>

          <div style="display:flex; justify-content:space-between; border-top:1px solid rgba(84,71,61,0.18); padding-top:12px;">
            <button class="desk-btn" style="color:#c92a2a;" data-action="delete-entry" data-page-id="${pageId}" data-entry-id="${entryId}">🗑️ 删除此栏</button>
            <button class="desk-btn primary" data-action="save-entry-config" data-page-id="${pageId}" data-entry-id="${entryId}">保存</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderNewPageModal(state) {
  return `
    <div class="modal-backdrop" data-action="close-modal-backdrop">
      <div class="modal-panel">
        <div class="modal-head">
          <h3>➕ 往 6 孔活页本续加新内页</h3>
          <button class="mini-icon-btn" data-action="close-modal">✕</button>
        </div>
        <form id="new-page-form" class="form-grid">
          <div class="form-field">
            <label>内页模板类型</label>
            <select class="form-select" name="kind">
              ${state.templates
                .map((t) => `<option value="tpl::${t.id}">${escapeHtml(t.icon || '📒')} ${escapeHtml(t.name)}</option>`)
                .join('')}
              <option value="type::scrapbook">🎨 纯自由拼贴画报页</option>
              <option value="type::calendar">📅 观影追番月历联动页</option>
            </select>
          </div>

          <div style="display:grid; grid-template-columns:1fr 1fr 0.8fr; gap:10px;">
            <div class="form-field">
              <label>内页标题</label>
              <input class="form-input" name="title" placeholder="如：十月新番 / 悬疑剧" required />
            </div>
            <div class="form-field">
              <label>右侧彩色索引贴（可留空）</label>
              <input class="form-input" name="tabLabel" placeholder="如：十月番" maxlength="8" />
            </div>
            <div class="form-field">
              <label>续加几页</label>
              <input type="number" min="1" max="30" class="form-input" name="count" value="2" required />
            </div>
          </div>

          <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
            <div class="form-field">
              <label>纸张宽幅</label>
              <select class="form-select" name="pageSize">
                <option value="full">标准全宽活页</option>
                <option value="narrow">窄幅书签折页</option>
              </select>
            </div>
            <div class="form-field">
              <label>纸张肌理</label>
              <select class="form-select" name="paperStyle">
                ${PAPER_STYLES.map((p) => `<option value="${p.id}">${p.label}</option>`).join('')}
              </select>
            </div>
          </div>

          <div class="form-field">
            <label>右侧异形物件书签贴造型</label>
            <select class="form-select" name="tabShape">
              ${BOOKMARK_SHAPES.map(
                (sh) => `<option value="${sh.id}">${sh.emoji} ${sh.label}</option>`
              ).join('')}
            </select>
          </div>

          <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:6px;">
            <button type="button" class="desk-btn" data-action="close-modal">取消</button>
            <button type="submit" class="desk-btn primary">扣入活页环</button>
          </div>
        </form>
      </div>
    </div>
  `;
}

function renderPageSettingsModal(state, { pageId }) {
  const idx = state.pages.findIndex((p) => p.id === pageId);
  const page = state.pages[idx];
  if (!page) return '';

  return `
    <div class="modal-backdrop" data-action="close-modal-backdrop">
      <div class="modal-panel" style="max-width:460px;">
        <div class="modal-head">
          <h3>🏷️ 第 ${idx + 1} 页活页设置</h3>
          <button class="mini-icon-btn" data-action="close-modal">✕</button>
        </div>
        <div class="form-grid">
          <div class="form-field">
            <label>右侧索引贴文字（留空隐藏）</label>
            <input class="form-input" id="ps-tab-label" value="${escapeHtml(page.tabLabel || '')}" maxlength="8" />
          </div>
          <div class="form-field">
            <label>选择侧边书签贴造型（枫叶 / 樱花 / 四叶草 / 星月 / 蝴蝶 / 银杏）</label>
            <div class="shape-picker-grid">
              ${BOOKMARK_SHAPES.map((sh) => {
                const currShape = resolveBookmarkShapeId(page);
                return `
                  <button
                    type="button"
                    class="shape-pick-btn ${currShape === sh.id ? 'selected' : ''}"
                    data-action="pick-page-tab-shape"
                    data-page-id="${page.id}"
                    data-shape="${sh.id}"
                    data-color="${sh.color}"
                  >
                    <span>${sh.emoji}</span>
                    <span>${sh.label}</span>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
          <div class="form-field">
            <label>移动页序</label>
            <div style="display:flex; gap:8px;">
              <button class="desk-btn" data-action="move-page" data-page-id="${page.id}" data-dir="-1" ${idx === 0 ? 'disabled' : ''}>⬅ 前移</button>
              <button class="desk-btn" data-action="move-page" data-page-id="${page.id}" data-dir="1" ${idx === state.pages.length - 1 ? 'disabled' : ''}>后移 ➡</button>
            </div>
          </div>
          <div style="display:flex; justify-content:space-between; border-top:1px solid rgba(84,71,61,0.18); padding-top:12px;">
            <button class="desk-btn" style="color:#c92a2a;" data-action="delete-page" data-page-id="${page.id}" ${state.pages.length <= 1 ? 'disabled' : ''}>🗑️ 取下此页</button>
            <button class="desk-btn primary" data-action="save-page-settings" data-page-id="${page.id}">保存</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderStudioModal(state, payload = {}) {
  const tab = payload.tab || 'appearance';
  const editingTplId = payload.tplId || state.templates[0]?.id;
  const tpl = state.templates.find((t) => t.id === editingTplId) || state.templates[0];

  return `
    <div class="modal-backdrop" data-action="close-modal-backdrop">
      <div class="modal-panel" style="max-width:700px;">
        <div class="modal-head">
          <h3>🛠️ 手账外观、开源模板与隐私工坊</h3>
          <button class="mini-icon-btn" data-action="close-modal">✕ 关闭</button>
        </div>

        <div style="display:flex; gap:8px; margin-bottom:12px; flex-wrap:wrap;">
          <button class="desk-btn ${tab === 'appearance' ? 'active' : ''}" data-action="studio-tab" data-tab="appearance">📔 书衣皮套与活页环</button>
          <button class="desk-btn ${tab === 'templates' ? 'active' : ''}" data-action="studio-tab" data-tab="templates">🧬 自定义模板 & 开源JSON</button>
          <button class="desk-btn ${tab === 'privacy' ? 'active' : ''}" data-action="studio-tab" data-tab="privacy">🔒 隐私密码锁 & 备份</button>
        </div>

        ${
          tab === 'appearance'
            ? `
          <div class="form-grid">
            <div class="form-field">
              <label>手账本名称</label>
              <input class="form-input" id="st-binder-title" value="${escapeHtml(state.settings.binderTitle)}" />
            </div>
            <div class="form-field">
              <label>皮革外壳材质</label>
              <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(170px, 1fr)); gap:8px;">
                ${COVER_THEMES.map(
                  (c) => `<button class="desk-btn ${state.settings.coverTheme === c.id ? 'active' : ''}" data-action="set-cover-theme" data-theme="${c.id}">${c.label}</button>`
                ).join('')}
              </div>
            </div>
            <div class="form-field">
              <label>手写字体风格</label>
              <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(180px, 1fr)); gap:8px;">
                ${HAND_FONTS.map(
                  (f) => `<button class="desk-btn ${(state.settings.handFont || 'wenkai') === f.id ? 'active' : ''}" data-action="set-hand-font" data-font="${f.id}">${f.label}</button>`
                ).join('')}
              </div>
            </div>
            <div class="form-field">
              <label>6 孔金属活页环颜色</label>
              <div style="display:flex; gap:8px; flex-wrap:wrap;">
                <button class="desk-btn ${state.settings.ringColor === 'silver' ? 'active' : ''}" data-action="set-ring-color" data-ring="silver">🪙 经典亮银</button>
                <button class="desk-btn ${state.settings.ringColor === 'brass' ? 'active' : ''}" data-action="set-ring-color" data-ring="brass">✨ 复古黄铜</button>
                <button class="desk-btn ${state.settings.ringColor === 'matte-black' ? 'active' : ''}" data-action="set-ring-color" data-ring="matte-black">🖤 哑光黑</button>
              </div>
            </div>
            <div style="display:flex; justify-content:flex-end;">
              <button class="desk-btn primary" data-action="save-studio-appearance">完成</button>
            </div>
          </div>`
            : ''
        }

        ${
          tab === 'templates'
            ? `
          <div class="form-grid">
            <div style="display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap;">
              <div style="display:flex; gap:6px; flex-wrap:wrap;">
                ${state.templates
                  .map(
                    (t) => `<button class="mini-icon-btn ${t.id === tpl.id ? 'active' : ''}" data-action="select-studio-tpl" data-tpl-id="${t.id}">${escapeHtml(t.icon || '📒')} ${escapeHtml(t.name)}</button>`
                  )
                  .join('')}
              </div>
              <div style="display:flex; gap:6px;">
                <button class="mini-icon-btn" data-action="create-new-tpl">+ 新建模板</button>
                <label class="mini-icon-btn" style="cursor:pointer;">📥 导入JSON<input type="file" accept=".json,application/json" hidden data-action="import-tpl-json" /></label>
              </div>
            </div>
            ${
              tpl
                ? `
              <div style="border:1px solid rgba(84,71,61,0.22); border-radius:12px; padding:12px; background:#fffefb;">
                <div style="display:grid; grid-template-columns: 60px 1.2fr 1.2fr 0.8fr; gap:8px; margin-bottom:10px;">
                  <div class="form-field"><label>图标</label><input class="form-input" id="tpl-icon" value="${escapeHtml(tpl.icon || '📒')}" /></div>
                  <div class="form-field"><label>模板名</label><input class="form-input" id="tpl-name" value="${escapeHtml(tpl.name)}" /></div>
                  <div class="form-field"><label>右上角标</label><input class="form-input" id="tpl-badge" value="${escapeHtml(tpl.badgeText)}" /></div>
                  <div class="form-field"><label>默认集数</label><input type="number" min="1" max="999" class="form-input" id="tpl-def-ep" value="${tpl.defaultTotalEpisodes || 12}" /></div>
                </div>
                <div style="display:flex; flex-direction:column; gap:5px; margin-bottom:10px;">
                  ${tpl.fields
                    .map(
                      (f) => `
                    <div style="display:flex; justify-content:space-between; align-items:center; padding:4px 8px; background:#f8f4ec; border-radius:6px; font-size:12px;">
                      <span><strong>${escapeHtml(f.label)}</strong> (${f.position === 'header' ? '顶部单行' : '左侧多行'})</span>
                      <button class="mini-icon-btn" data-action="del-tpl-field" data-tpl-id="${tpl.id}" data-field-id="${f.id}" style="color:#c92a2a;">删</button>
                    </div>`
                    )
                    .join('')}
                </div>
                <div style="display:grid; grid-template-columns:1.2fr 1fr auto; gap:8px; align-items:end; margin-bottom:10px;">
                  <div class="form-field"><label>新增字段名</label><input class="form-input" id="tpl-new-field-label" placeholder="如：声优 / 导演 / 原作" /></div>
                  <div class="form-field"><label>区域</label><select class="form-select" id="tpl-new-field-pos"><option value="header">顶部信息行</option><option value="margin">左侧多行框</option></select></div>
                  <button class="desk-btn" data-action="add-tpl-field" data-tpl-id="${tpl.id}">+ 添加</button>
                </div>
                <div style="display:flex; justify-content:space-between;">
                  <button class="desk-btn" data-action="export-tpl-json" data-tpl-id="${tpl.id}">📤 导出模板 JSON</button>
                  <button class="desk-btn primary" data-action="save-tpl-meta" data-tpl-id="${tpl.id}">✓ 保存模板</button>
                </div>
              </div>`
                : ''
            }
          </div>`
            : ''
        }

        ${
          tab === 'privacy'
            ? `
          <div class="form-grid">
            <div class="form-field">
              <label>私人访问密码锁（${store.auth.passwordEnabled ? '🟢 已启用' : '⚪ 未启用'}）</label>
              <div style="display:flex; gap:8px;">
                <input type="password" class="form-input" id="privacy-pass-input" placeholder="输入密码（留空可取消密码锁）" />
                <button class="desk-btn primary" data-action="save-password">保存密码</button>
                ${store.auth.passwordEnabled ? `<button class="desk-btn" data-action="lock-now">立即锁屏</button>` : ''}
              </div>
            </div>
            <div style="border-top:1px solid rgba(84,71,61,0.2); padding-top:12px; display:flex; gap:8px; flex-wrap:wrap;">
              <button class="desk-btn" data-action="export-full-backup">💾 导出全量 JSON 备份</button>
              <label class="desk-btn" style="cursor:pointer;">📂 恢复备份<input type="file" accept=".json,application/json" hidden data-action="import-full-backup" /></label>
              <button class="desk-btn" style="color:#b05239;" data-action="reset-demo-seed">🔄 重置初始示例</button>
            </div>
          </div>`
            : ''
        }
      </div>
    </div>
  `;
}
