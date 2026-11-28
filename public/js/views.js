import {
  DOT_COLORS,
  COVER_THEMES,
  PAPER_STYLES,
  DIVIDER_THEMES,
  HAND_FONTS,
  PRESET_SCENES,
  SCENE_FRIEREN_LOTUS,
  SCENE_FRIEREN_METEOR,
  SCENE_DUNGEON_HEARTH,
  SCENE_OSLO_NIGHT,
  todayISO,
  escapeHtml,
  stripHtmlTags,
  renderRichHandHtml,
  dotJitter,
  parseFieldLinkInfo,
  formatAirScheduleSummary,
  getBinderSections,
  getSectionForPageIndex,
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

export const BOOKMARK_SHAPES = [
  { id: 'maple', label: '茶橘秋枫叶', color: '#fb923c', emoji: '🍁' },
  { id: 'sakura', label: '雾粉干花樱', color: '#f472b6', emoji: '🌸' },
  { id: 'clover', label: '豆绿四叶草', color: '#34d399', emoji: '🍀' },
  { id: 'moon', label: '雾蓝星月云', color: '#60a5fa', emoji: '🌙' },
  { id: 'butterfly', label: '灰紫干花蝶', color: '#a78bfa', emoji: '🦋' },
  { id: 'ginkgo', label: '暖杏银杏叶', color: '#facc15', emoji: '🍂' },
  { id: 'camellia', label: '茜粉山茶花', color: '#f87171', emoji: '🌺' },
];

export const CRAFT_PRESETS = [
  {
    id: 'craft-pocket',
    name: '硫酸纸剧照插袋',
    badge: '抽拉透卡',
    desc: '半透明磨砂硫酸纸口袋，把上传的剧照做成小卡塞进袋里，单击即可顺滑抽出欣赏全图。',
    defaultData: () => ({
      kind: 'craft-pocket',
      title: '名场面剧照透卡袋',
      pocketTint: 'vellum-white',
      pulledOut: false,
      activeCardIdx: 0,
      cards: [
        { url: SCENE_FRIEREN_LOTUS, caption: '点击「抽卡」抽出欣赏 · 可上传自己的截图' },
      ],
    }),
  },
  {
    id: 'craft-flip',
    name: '双面折页翻翻卡',
    badge: '3D掀页',
    desc: '顶部和纸胶带铰链粘贴，封面展示海报或悬念标题，单击沿折痕 3D 掀开书写防剧透心里话。',
    defaultData: () => ({
      kind: 'craft-flip',
      coverTitle: '🎬 秘密剧评翻翻卡',
      coverSubtitle: '点击掀开翻翻卡 ↗',
      coverImage: SCENE_DUNGEON_HEARTH,
      insideText: '在这里写下怕剧透的隐藏感悟、伏笔猜测或名台词…',
      cardTheme: 'cream',
      flipped: false,
    }),
  },
  {
    id: 'craft-waterfall',
    name: '阶梯瀑布拉拉卡',
    badge: '连环分镜',
    desc: '手账经典网红机关！多张连续分镜阶梯叠放，拉动底部黄铜鸡眼扣拉手即可逐层翻开。',
    defaultData: () => ({
      kind: 'craft-waterfall',
      title: '连续分镜瀑布卡',
      stepIndex: 0,
      frames: [
        { url: SCENE_FRIEREN_METEOR, caption: '分镜 ① · 流星划过夜空' },
        { url: SCENE_FRIEREN_LOTUS, caption: '分镜 ② · 镜莲华银戒' },
        { url: SCENE_OSLO_NIGHT, caption: '分镜 ③ · 21:21 街角重逢' },
      ],
    }),
  },
  {
    id: 'craft-ticket',
    name: '观影票根腰封夹',
    badge: '锯齿票根',
    desc: '牛皮纸腰封条斜夹锯齿冲孔纪念票根，记录观看场次、集数座位与金句印戳。',
    defaultData: () => ({
      kind: 'craft-ticket',
      movieTitle: '私人放映纪念票根',
      metaLine: `${todayISO().replace(/-/g, '.')} · EP.01 · 书房剧场`,
      quote: '“把喜欢的画面留在纸页之间。”',
      stampText: 'ADMIT ONE',
      ticketColor: 'burgundy',
      imageUrl: SCENE_OSLO_NIGHT,
    }),
  },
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

// Paper-Fused Die-Cut Vertical Index Tabs (tucked directly into the right paper stack edge inside the leather cover!)
export function renderBookmarkCharmSvg(shapeId, fullLabel = '', uidKey = '0', isDivider = false) {
  const palette = {
    maple:     { edge: '#c96f3b', edgeDk: '#9c4e21', tint: '#fbf2ea', ink: '#4a2814' },
    sakura:    { edge: '#d47491', edgeDk: '#a34a66', tint: '#fcf0f4', ink: '#4d2231' },
    clover:    { edge: '#58946d', edgeDk: '#3a6e4c', tint: '#eef6f0', ink: '#1f3d2b' },
    moon:      { edge: '#5884b5', edgeDk: '#395f8c', tint: '#eef3fa', ink: '#1f334d' },
    butterfly: { edge: '#866cb0', edgeDk: '#5f4687', tint: '#f3effa', ink: '#32224d' },
    ginkgo:    { edge: '#c99732', edgeDk: '#966d18', tint: '#fbf6e8', ink: '#47330e' },
    camellia:  { edge: '#c95b62', edgeDk: '#99383e', tint: '#fcf0f1', ink: '#4d1f23' },
  };
  const pal = palette[shapeId] || palette.maple;

  const chars = Array.from(String(fullLabel || '').trim()).slice(0, 4);
  const w = isDivider ? 38 : 35;
  const h = 60; // Uniform matched height so 2-char and 3-char tabs align like a bespoke set!

  const startY =
    chars.length === 1
      ? 35
      : chars.length === 2
      ? 26.5
      : chars.length === 3
      ? 21.5
      : 17.5;
  const stepY = chars.length === 2 ? 17 : chars.length === 3 ? 13.8 : 11.8;
  const fontSize = chars.length >= 4 ? 11 : 12.2;

  const textSvg = chars
    .map(
      (ch, idx) =>
        `<text x="${isDivider ? 17 : 15}" y="${(startY + idx * stepY).toFixed(1)}" fill="${isDivider ? '#2f1d10' : pal.ink}" style="font-family:var(--font-hand)" font-size="${fontSize}" font-weight="700" text-anchor="middle">${escapeHtml(ch)}</text>`
    )
    .join('');

  const bodyFill = isDivider ? `url(#divkr-${uidKey})` : pal.tint;
  const bodyStroke = isDivider ? '#9c754b' : 'rgba(130, 106, 82, 0.38)';

  return `
    <svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" fill="none">
      <defs>
        <linearGradient id="divkr-${uidKey}" x1="0" y1="0" x2="${w}" y2="${h}" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#f2dfc4" />
          <stop offset="100%" stop-color="#dfc29b" />
        </linearGradient>
        <linearGradient id="crease-${uidKey}" x1="0" y1="0" x2="8" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="rgba(32, 18, 8, 0.26)" />
          <stop offset="100%" stop-color="rgba(32, 18, 8, 0)" />
        </linearGradient>
      </defs>
      <!-- Die-cut tapered index tab body emerging seamlessly from the page edge -->
      <path d="M 0 1 L ${w - 8} 3.5 Q ${w - 1} 4.5 ${w - 1} 11 L ${w - 1} ${h - 11} Q ${w - 1} ${h - 4.5} ${w - 8} ${h - 3.5} L 0 ${h - 1} Z"
        fill="${bodyFill}" stroke="${bodyStroke}" stroke-width="0.9" />
      <!-- Colored outer fore-edge index band (Midori / Hobonichi style) -->
      <path d="M ${w - 6.5} 3.8 L ${w - 5} 4 Q ${w - 1} 4.8 ${w - 1} 11 L ${w - 1} ${h - 11} Q ${w - 1} ${h - 4.8} ${w - 5} ${h - 4} L ${w - 6.5} ${h - 3.8} Z"
        fill="${pal.edge}" />
      <!-- Fine saddle stitching line -->
      <path d="M 4 5.5 L ${w - 9.5} 7 L ${w - 9.5} ${h - 7} L 4 ${h - 5.5}"
        stroke="${isDivider ? 'rgba(104, 68, 32, 0.34)' : 'rgba(120, 96, 74, 0.2)'}" stroke-width="0.75" stroke-dasharray="2 1.8" fill="none" />
      ${isDivider ? `<circle cx="17" cy="9" r="1.7" fill="${pal.edge}" stroke="${pal.edgeDk}" stroke-width="0.6" />` : ''}
      <!-- Left spine tuck shadow so tab fuses organically into the paper sheet -->
      <rect x="0" y="1" width="7" height="${h - 2}" fill="url(#crease-${uidKey})" />
      ${textSvg}
    </svg>
  `;
}

export function renderAddPagePaperclipSvg() {
  return `
    <svg viewBox="0 0 34 40" width="34" height="40" fill="none">
      <path d="M 0 2 L 26 4.5 Q 33 5.5 33 11.5 L 33 28.5 Q 33 34.5 26 35.5 L 0 38 Z"
        fill="rgba(246, 236, 220, 0.9)" stroke="rgba(138, 108, 76, 0.45)" stroke-width="0.9" stroke-dasharray="2.4 1.6" />
      <text x="16" y="24.5" fill="#5c3d24" font-family="var(--font-sans)" font-size="14" font-weight="700" text-anchor="middle">＋</text>
    </svg>
  `;
}

export const PET_NOTE_THEMES = {
  quill: {
    id: 'quill',
    name: '随笔贴',
    bg: 'rgba(252, 247, 235, 0.88)',
    pinBg: 'rgba(252, 246, 232, 0.94)',
    accent: '#6e4f30',
    border: 'rgba(124, 92, 56, 0.26)',
    tape: 'rgba(196, 162, 122, 0.54)',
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
    tape: 'rgba(132, 168, 206, 0.54)',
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
    tape: 'rgba(224, 154, 174, 0.54)',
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
    tape: 'rgba(208, 164, 106, 0.56)',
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
    tape: 'rgba(142, 184, 146, 0.54)',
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
   1. LOOSE-LEAF FIXED SHEET (支持分隔卡、6孔护孔贴与外侧翻页边)
   ========================================================= */
export function renderLoosePageHtml(page, pageIndex, side, opts = {}) {
  const { state, ui } = store;
  const reinforcements = page.holeReinforcements || {};
  const pages = state.pages || [];
  const canTurnPrev = pageIndex > 0;
  const canTurnNext = pageIndex < pages.length - 1;
  const isDivider = page.pageType === 'divider';

  const renderHole = (yPct, idx) => {
    const c = reinforcements[idx] || (isDivider && (idx === 0 || idx === 5) ? '#b38748' : '');
    return `
      <div class="punch-hole" style="top:${yPct}%" data-action="cycle-hole" data-page-id="${page.id}" data-hole="${idx}" title="点击更换护孔贴颜色">
        ${c ? `<span class="reinforcement" style="--hole-color:${c}"></span>` : ''}
      </div>
    `;
  };

  let bodyHtml = '';
  if (isDivider) {
    bodyHtml = renderDividerPageBody(page, pageIndex);
  } else if (page.pageType === 'tracker') {
    bodyHtml = renderTrackerPageBody(page);
  } else if (page.pageType === 'calendar') {
    bodyHtml = renderCalendarPageBody(page);
  } else {
    bodyHtml = renderScrapbookPageBody(page);
  }

  let cornerCurlHtml = '';
  let foreEdgeHtml = '';
  if (!opts.isClone) {
    if (side === 'right' && canTurnNext) {
      cornerCurlHtml = `<div class="page-corner-curl curl-right" data-turn-handle="next" data-action="corner-turn-next" title="点击翻到下一页，或按住向左拖动翻页"></div>`;
      foreEdgeHtml = `<div class="page-fore-edge edge-right" data-turn-handle="next" title="按住书口向左拖动翻页"></div>`;
    } else if (side === 'left' && canTurnPrev) {
      cornerCurlHtml = `<div class="page-corner-curl curl-left" data-turn-handle="prev" data-action="corner-turn-prev" title="点击翻回上一页，或按住向右拖动翻页"></div>`;
      foreEdgeHtml = `<div class="page-fore-edge edge-left" data-turn-handle="prev" title="按住书口向右拖动翻页"></div>`;
    }
  }

  const sec = getSectionForPageIndex(state, pageIndex);
  const secBadge = !isDivider && sec && sec.dividerPage
    ? `<span class="page-sec-tag" data-action="jump-index" data-index="${sec.dividerIndex}" title="所属区域：${escapeHtml(sec.name)}（点击返回本区分隔卡）">${escapeHtml(sec.name)}</span>`
    : '';

  const divThemeClass = isDivider ? `divider-sheet div-theme-${page.dividerTheme || 'kraft-archival'}` : '';
  const paperClass = isDivider ? '' : `paper-${page.paperStyle || state.settings.defaultPaper || 'cream-plain'}`;

  const innerSheet = `
    <article class="loose-page ${paperClass} ${divThemeClass}" data-page-id="${page.id}" data-side="${side}">
      <div class="punch-holes">
        ${RING_Y_POSITIONS.map((y, idx) => renderHole(y, idx)).join('')}
        <span class="spine-brand-stamp">ReelLeaf</span>
      </div>

      <header class="page-meta-bar">
        <div class="page-meta-left">
          <span class="page-num-pill">${isDivider ? 'DIV' : `P.${String(pageIndex + 1).padStart(2, '0')}`}</span>
          ${secBadge}
          <input
            class="page-title-input"
            data-bind="page-title"
            data-page-id="${page.id}"
            value="${escapeHtml(page.title)}"
            placeholder="内页标题..."
          />
        </div>
        <div class="page-mini-actions">
          ${
            ui.editMode
              ? `
                ${
                  !isDivider
                    ? `<button class="mini-icon-btn" data-action="cycle-paper" data-page-id="${page.id}">换纸纹</button>`
                    : `<button class="mini-icon-btn" data-action="cycle-divider-theme" data-page-id="${page.id}">换卡纸</button>`
                }
                <button class="mini-icon-btn" data-action="page-settings" data-page-id="${page.id}">书签/页序 ⚙</button>
              `
              : page.tabLabel || isDivider
              ? `<button class="mini-icon-btn" data-action="page-settings" data-page-id="${page.id}" title="调整侧边书签与页序">🏷️ ${escapeHtml(page.tabLabel || '书签')}</button>`
              : `<button class="mini-icon-btn subtle-add-bm" data-action="page-settings" data-page-id="${page.id}" title="为此页添加或管理侧边书签">+书签</button>`
          }
        </div>
      </header>

      <div class="page-printed-surface ${ui.editMode ? 'edit-mode-surface' : ''}">
        ${bodyHtml}
      </div>

      ${renderCollageLayerHtml(page, ui)}
      ${foreEdgeHtml}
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

/* =========================================================
   1B. SECTION DIVIDER CARD (区域分隔卡 · 位于该区第1页前 · 挂载侧边书签)
   ========================================================= */
function renderDividerPageBody(page) {
  const { state } = store;
  const sections = getBinderSections(state);
  const sec = sections.find((s) => s.id === page.id);
  const secNum = String(sec?.sectionNum || 1).padStart(2, '0');
  const secName = page.sectionName || page.tabLabel || page.title || '分区';
  const contentPages = sec?.contentPages || [];
  const shapeObj = BOOKMARK_SHAPES.find((b) => b.id === resolveBookmarkShapeId(page)) || BOOKMARK_SHAPES[0];

  const rowsHtml = contentPages.length
    ? contentPages
        .map((cp) => {
          const absIdx = state.pages.indexOf(cp);
          const entryNames =
            cp.pageType === 'tracker' && cp.entries?.length
              ? cp.entries
                  .map((en) => {
                    const watched = Object.keys(en.episodes || {}).length;
                    return `${en.title || '待填作品'} (${watched}/${en.totalEpisodes})`;
                  })
                  .join(' · ')
              : cp.pageType === 'calendar'
              ? '按日汇总追剧打卡足迹'
              : '自由拼贴与手账互动机关页';

          return `
            <div class="divider-index-row" data-action="jump-to-page" data-page-id="${cp.id}" title="点击直接翻到 P.${String(absIdx + 1).padStart(2, '0')}">
              <span class="div-row-pnum">P.${String(absIdx + 1).padStart(2, '0')}</span>
              <span class="div-row-title">${escapeHtml(cp.title)}</span>
              <span class="div-row-dots"></span>
              <span class="div-row-sub">${escapeHtml(entryNames)}</span>
            </div>
          `;
        })
        .join('')
    : `<div class="divider-empty-tip">本区域尚无内页，点击下方按钮即可在此分隔卡后添加第 1 页</div>`;

  return `
    <div class="divider-card-body">
      <div class="divider-ornament-frame">
        <div class="divider-top-kicker">
          <span>SECTION ${secNum} · ARCHIVAL DIVIDER</span>
          <span class="divider-bookmark-pill" data-action="page-settings" data-page-id="${page.id}" title="点击更换贴在此分隔卡边缘的书签">
            ${shapeObj.emoji} 侧边书签：${escapeHtml(page.tabLabel || '未贴书签')}
          </span>
        </div>

        <div class="divider-hero-box">
          <div class="divider-sec-label">AREA / 区域名称</div>
          <input
            class="divider-main-title-input"
            data-bind="section-name"
            data-page-id="${page.id}"
            value="${escapeHtml(secName)}"
            placeholder="输入区域名（如：美剧 / 动漫 / 电影）..."
          />
          <input
            class="divider-quote-input"
            data-bind="section-quote"
            data-page-id="${page.id}"
            value="${escapeHtml(page.sectionQuote || '')}"
            placeholder="写一句本区域的题记或心情寄语..."
          />
        </div>

        <div class="divider-catalog-wrap">
          <div class="divider-catalog-head">
            <span>CONTENTS · 本区域内页目录 (${contentPages.length} 页)</span>
            <span>点击条目直达 ↗</span>
          </div>
          <div class="divider-catalog-list">
            ${rowsHtml}
          </div>
        </div>

        <div class="divider-footer-bar">
          <button
            type="button"
            class="divider-stamp-btn primary"
            data-action="quick-add-in-section"
            data-section-id="${page.id}"
          >＋ 在「${escapeHtml(secName)}」区域最后一页后加新页</button>
          <button
            type="button"
            class="divider-stamp-btn"
            data-action="cycle-divider-theme"
            data-page-id="${page.id}"
          >🎨 换分隔卡材质</button>
        </div>
      </div>
    </div>
  `;
}

/* =========================================================
   1C. TRACKER PAGE & INDEPENDENT PER-ENTRY CARD BACKGROUND
   ========================================================= */
function renderTrackerPageBody(page) {
  const { state, ui } = store;
  const entries = page.entries || [];
  const cards = entries.map((entry) => renderTrackerCardHtml(page, entry, state, ui.editMode)).join('');
  const canFitMore = entries.length < 2;

  return `
    <div class="tracker-list">
      ${
        cards ||
        `<div class="scrapbook-empty-hint">
          空白打卡页 ·
          <button class="card-chip-btn" data-action="add-entry" data-page-id="${page.id}" data-tpl-id="tpl-anime">🌸 +追番卡片</button>
          <button class="card-chip-btn" data-action="add-entry" data-page-id="${page.id}" data-tpl-id="tpl-drama">🎬 +剧集卡片</button>
        </div>`
      }
      ${
        ui.editMode && canFitMore
          ? `<div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:2px;">
              <button class="card-chip-btn" data-action="add-entry" data-page-id="${page.id}" data-tpl-id="tpl-anime">🌸 +新增追番卡片栏</button>
              <button class="card-chip-btn" data-action="add-entry" data-page-id="${page.id}" data-tpl-id="tpl-drama">🎬 +新增剧集卡片栏</button>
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

  const cardBg = entry.cardBg?.url ? entry.cardBg : null;
  const bgMode = cardBg?.mode || 'side';
  const bgVeil = cardBg?.veil ?? 0.78;
  const bgPosY = cardBg?.posY ?? 50;

  // Every card adopts the cohesive Page-3 rounded card look: custom image OR soft accent wash!
  const bgLayerHtml = cardBg
    ? `
      <div class="entry-bg-layer mode-${escapeHtml(bgMode)}" style="--bg-veil:${bgVeil}; --bg-posy:${bgPosY}%;">
        <div class="entry-bg-photo" style="background-image:url('${escapeHtml(cardBg.url)}')"></div>
        <div class="entry-bg-vellum"></div>
      </div>
    `
    : `
      <div class="entry-bg-layer mode-default-wash" style="--card-tint:${entry.dotColor || '#4c6ef5'};"></div>
    `;

  const schedSummary = formatAirScheduleSummary(entry.airSchedule);
  const isCompleted =
    entry.status === 'completed' || String(entry.endDate || '').trim() === '完结';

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
          <div
            class="margin-plot-textarea rich-hand-editable"
            contenteditable="true"
            spellcheck="false"
            data-rich-bind="entry-field"
            data-page-id="${page.id}"
            data-entry-id="${entry.id}"
            data-field-id="${f.id}"
            data-placeholder="${escapeHtml(f.placeholder || '记录核心剧情（框选文字可用荧光笔标记）...')}"
          >${renderRichHandHtml(val)}</div>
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
    <section class="tracker-card unified-card ${cardBg ? `has-card-bg bg-mode-${escapeHtml(bgMode)}` : 'has-soft-wash'}" data-entry-id="${entry.id}">
      ${bgLayerHtml}

      <div class="tracker-card-fg">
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

          <div class="tracker-title-right-tools">
            ${
              cardBg
                ? `<button
                    type="button"
                    class="entry-peek-btn"
                    title="悬停此处暂时掀开蒙版欣赏完整原图"
                  >👁️</button>`
                : ''
            }
            <button
              type="button"
              class="entry-bg-quick-btn ${cardBg ? 'has-bg' : ''}"
              data-action="open-card-bg"
              data-page-id="${page.id}"
              data-entry-id="${entry.id}"
              title="单独更换《${escapeHtml(entry.title || '本栏')}》的卡片背景图"
            >🖼️${editMode ? ' 底图' : ''}</button>
            ${
              editMode
                ? `<button
                    type="button"
                    class="entry-bg-quick-btn"
                    style="opacity:1;"
                    data-action="quick-change-total"
                    data-page-id="${page.id}"
                    data-entry-id="${entry.id}"
                    title="修改总集数"
                  >🔢 ${totalEp}集</button>
                  <button
                    type="button"
                    class="entry-bg-quick-btn"
                    style="opacity:1;"
                    data-action="open-entry-config"
                    data-page-id="${page.id}"
                    data-entry-id="${entry.id}"
                    title="增删字段或移除此卡片"
                  >⚙ 字段</button>`
                : `<span class="tracker-badge-text" style="cursor:default;">${escapeHtml(badgeText)}</span>`
            }
          </div>
        </div>

        <div class="tracker-row-meta">
          <div class="meta-cell meta-date-cell">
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
            <span style="color:#6d5e52; font-size:11px; flex-shrink:0;">→</span>
            <input
              class="date-inline-input end-status-input"
              data-bind="entry-prop"
              data-prop="endDate"
              data-page-id="${page.id}"
              data-entry-id="${entry.id}"
              value="${escapeHtml(entry.endDate || '')}"
              placeholder="${editMode ? '在追' : ''}"
            />
            ${
              !isCompleted && schedSummary
                ? `<button
                    type="button"
                    class="air-sched-chip active"
                    data-action="open-air-schedule"
                    data-page-id="${page.id}"
                    data-entry-id="${entry.id}"
                    title="追更排期已同步至月历：${escapeHtml(schedSummary)}（点击可修订）"
                  >📅 ${escapeHtml(schedSummary)}</button>`
                : !isCompleted || editMode
                ? `<button
                    type="button"
                    class="air-sched-chip"
                    data-action="open-air-schedule"
                    data-page-id="${page.id}"
                    data-entry-id="${entry.id}"
                    title="设置每周更新排期（如每周五单更、周一至五单更+周六双更），月历未来日期将自动预告！"
                  >📅 排期</button>`
                : ''
            }
          </div>
          <div class="meta-cell meta-rating-cell">
            <span class="ink-label">RATING</span>
            <div class="star-group">${starsHtml}</div>
          </div>
        </div>

        <div class="tracker-custom-headers">
          ${headerFieldsHtml}
        </div>

        <div class="tracker-body-split">
          <div class="tracker-margin-col">
            <div
              class="margin-hand-note rich-hand-editable"
              contenteditable="true"
              spellcheck="false"
              data-rich-bind="entry-prop"
              data-prop="marginNote"
              data-page-id="${page.id}"
              data-entry-id="${entry.id}"
              data-placeholder="${editMode ? '随手批注（框选文字可涂荧光笔）...' : ''}"
            >${renderRichHandHtml(entry.marginNote || '')}</div>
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
      </div>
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
    const isFuture = dateISO > todayISO();
    const isSelected = dateISO === ui.selectedCalendarDate;

    cells.push(`
      <div
        class="cal-cell ${otherMonth ? 'other-month' : ''} ${isSelected ? 'selected-day' : ''} ${isFuture ? 'future-day' : ''}"
        data-action="select-cal-date"
        data-date="${dateISO}"
      >
        <div class="cal-day-num">
          <span>${cellDay}</span>
          ${isToday ? `<span class="cal-today-dot">今</span>` : ''}
        </div>
        ${items
          .slice(0, 2)
          .map((it) => {
            const isUpcoming = it.recordKind === 'upcoming';
            const shortName = String(it.entryTitle || '')
              .replace(/^葬送的/, '')
              .replace(/\s+第.+$/, '')
              .slice(0, 4);
            const shortEp = String(it.episodesLabel || '')
              .replace(/Ep\./g, '')
              .replace(/·收官$/, '★');
            return `
              <div
                class="cal-watch-pill ${isUpcoming ? 'upcoming' : 'watched'}"
                style="--pill-c:${it.dotColor}; ${isUpcoming ? '' : `background:${it.dotColor}`}"
                title="${escapeHtml(it.entryTitle)} · ${escapeHtml(it.episodesLabel)}${it.note ? ` (${escapeHtml(it.note)})` : ''}"
              >
                ${escapeHtml(shortName)} ${escapeHtml(shortEp)}
              </div>
            `;
          })
          .join('')}
        ${items.length > 2 ? `<div style="font-size:8px; color:#6b5a4d;">+${items.length - 2}</div>` : ''}
      </div>
    `);
  }

  const today = todayISO();
  const selectedDate = ui.selectedCalendarDate || today;
  const isSelectedFuture = selectedDate > today;
  const selectedItems = watchMap[selectedDate] || [];

  return `
    <div class="calendar-page-wrap">
      <div class="cal-header">
        <div>
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <span class="ink-label">WATCH & AIRING CALENDAR</span>
            <span class="cal-legend-inline">
              <span class="leg-watched">● 过去：已看实录</span>
              <span class="leg-upcoming">◌ 未来：追更排期</span>
            </span>
          </div>
          <div class="cal-month-title">${year} 年 ${String(month).padStart(2, '0')} 月</div>
        </div>
        <div style="display:flex; gap:4px;">
          <button class="mini-icon-btn" data-action="cal-shift" data-delta="-1" title="上个月">◀</button>
          <button class="mini-icon-btn" data-action="cal-today">本月</button>
          <button class="mini-icon-btn" data-action="cal-shift" data-delta="1" title="下个月（查看未来追剧排期）">▶</button>
        </div>
      </div>

      <div class="cal-weekdays">
        <span>一</span><span>二</span><span>三</span><span>四</span><span>五</span><span>六</span><span>日</span>
      </div>

      <div class="cal-grid">${cells.join('')}</div>

      <div class="cal-day-detail">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:5px;">
          <strong style="font-size:11.5px;">
            ${isSelectedFuture ? '⏳' : '📌'} ${escapeHtml(selectedDate)} ${isSelectedFuture ? `预计播出排期 (${selectedItems.length})` : `观看记录 (${selectedItems.length})`}
          </strong>
          ${
            !isSelectedFuture
              ? `<button class="card-chip-btn" data-action="log-on-date" data-date="${selectedDate}">+ 补录此日</button>`
              : `<span style="font-size:10px; color:#6e5b4b;">随书页增删修订实时自动同步</span>`
          }
        </div>
        ${
          selectedItems.length === 0
            ? `<div style="font-size:11px; color:#7c6b5d;">${isSelectedFuture ? '当日暂无在追剧集更新（可在任意在追作品卡片点「📅 排期」设置更新日）' : '当日暂无打卡记录'}</div>`
            : selectedItems
                .map((it) => {
                  const isUp = it.recordKind === 'upcoming';
                  return `
                    <div class="cal-detail-row ${isUp ? 'is-upcoming' : ''}">
                      <span style="min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">
                        <strong style="color:${it.dotColor};">${isUp ? '⏳' : '●'}</strong>
                        <strong>${escapeHtml(it.entryTitle)}</strong> · ${escapeHtml(it.episodesLabel)}
                        ${it.note ? `<span style="color:#6d5c4e;"> — ${escapeHtml(it.note)}</span>` : ''}
                      </span>
                      <span style="display:inline-flex; gap:4px; flex-shrink:0;">
                        ${
                          isUp
                            ? `<button class="mini-icon-btn" data-action="open-air-schedule" data-page-id="${it.pageId}" data-entry-id="${it.entryId}">改排期</button>`
                            : ''
                        }
                        <button class="mini-icon-btn" data-action="jump-to-page" data-page-id="${it.pageId}">翻去 →</button>
                      </span>
                    </div>
                  `;
                })
                .join('')
        }
      </div>
    </div>
  `;
}

/* =========================================================
   3. SCRAPBOOK + STICKY NOTES + 4 INTERACTIVE CRAFT MECHANISMS
   ========================================================= */
function renderScrapbookPageBody() {
  if (!store.ui.editMode) return '';
  return `
    <div class="scrapbook-empty-hint">
      🎨 <strong>自由拼贴与机关画报页</strong> · 点左侧「机关盒 / 透明贴 / 贴纸盒」或按 <code>Ctrl/Cmd + V</code> 粘贴截图！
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
          const isCraft = String(s.kind || '').startsWith('craft-');
          const isSelected = !isCollapsedPet && !isCraft && ui.selectedStickerId === s.id && ui.selectedStickerPageId === page.id;
          let inner = '';

          if (s.kind === 'pet-note') {
            const theme = resolvePetTheme(s);
            const justAnim = ui.justToggledStickerId === s.id;
            const styleVars = `--st-color:${theme.bg}; --pin-bg:${theme.pinBg}; --pet-accent:${theme.accent}; --pet-border:${theme.border}; --pet-tape:${theme.tape}; --pet-rule:${theme.rule};`;

            if (isCollapsedPet) {
              const plain = stripHtmlTags(s.content || '');
              const firstLine = plain.split('\n')[0].trim() || `${theme.name}`;
              const shortTag = firstLine.replace(/^《.*?》/, '').trim().slice(0, 4) || theme.name.slice(0, 2);
              inner = `
                <div
                  class="pet-collapsed-pin ${justAnim ? 'just-collapsed' : ''}"
                  style="${styleVars}"
                  data-pet-collapsed="1"
                  title="点击展开${theme.name}（按住可拖动位置）"
                >
                  ${theme.svg}
                  <span class="pet-pin-short">${escapeHtml(shortTag)}</span>
                  <span class="pet-pin-preview">${escapeHtml(firstLine)} · 点击展开</span>
                </div>
              `;
            } else {
              inner = `
                <div class="sticker-pet-note ${justAnim ? 'just-expanded' : ''}" style="${styleVars}">
                  <span class="pet-washi-strip" title="按住胶带或顶栏可自由拖动便利贴"></span>
                  <div class="pet-adhesive-bar" title="按住顶栏拖动位置">
                    <button
                      type="button"
                      class="pet-type-chip"
                      data-action="cycle-pet-theme"
                      data-page-id="${page.id}"
                      data-sticker-id="${s.id}"
                      title="单击切换便利贴纸色，按住可拖动"
                    >
                      ${theme.svg}
                      <span>${theme.name}</span>
                      <span class="pet-grip-dots">⋮⋮</span>
                    </button>
                    <div class="pet-bar-actions" data-no-drag="1">
                      <button
                        type="button"
                        class="pet-collapse-btn"
                        data-action="collapse-pet"
                        data-page-id="${page.id}"
                        data-sticker-id="${s.id}"
                        title="折起成纸边小索引签"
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
                  <div
                    class="pet-note-editor rich-hand-editable"
                    contenteditable="true"
                    spellcheck="false"
                    data-no-drag="1"
                    data-rich-bind="sticker-text"
                    data-page-id="${page.id}"
                    data-sticker-id="${s.id}"
                    data-placeholder="在便签纸上写字（框选可涂荧光笔）..."
                  >${renderRichHandHtml(s.content || '')}</div>
                </div>
              `;
            }
          } else if (s.kind === 'craft-pocket') {
            inner = renderCraftPocketHtml(page, s);
          } else if (s.kind === 'craft-flip') {
            inner = renderCraftFlipHtml(page, s);
          } else if (s.kind === 'craft-waterfall') {
            inner = renderCraftWaterfallHtml(page, s);
          } else if (s.kind === 'craft-ticket') {
            inner = renderCraftTicketHtml(page, s);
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

          const toolbar = isSelected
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

          const dispX =
            (s.kind === 'pet-note' && !isCollapsedPet) || isCraft
              ? Math.max(22, Math.min(76, s.x))
              : s.x;
          const dispY =
            (s.kind === 'pet-note' && !isCollapsedPet) || isCraft
              ? Math.max(16, Math.min(83, s.y))
              : s.y;

          const extraZ =
            (s.kind === 'craft-pocket' && s.pulledOut) || (s.kind === 'craft-flip' && s.flipped)
              ? 28
              : isCollapsedPet
              ? 10
              : 14;

          return `
            <div
              class="sticker-node ${isSelected ? 'selected' : ''} ${isCraft ? 'craft-node' : ''}"
              data-sticker-id="${s.id}"
              data-page-id="${page.id}"
              style="left:${dispX}%; top:${dispY}%; --rot:${isCollapsedPet ? 0 : s.rotation || 0}deg; --scl:${isCollapsedPet ? 1 : s.scale || 1}; z-index:${(s.zIndex || 2) + extraZ};"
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

/* ---------- 4 Authentic Paper Crafting Mechanisms ---------- */

function renderCraftPocketHtml(page, s) {
  const cards = s.cards?.length ? s.cards : [{ url: SCENE_FRIEREN_LOTUS, caption: '剧照透卡' }];
  const idx = Math.max(0, Math.min(cards.length - 1, Number(s.activeCardIdx || 0)));
  const activeCard = cards[idx];
  const pulled = Boolean(s.pulledOut);
  const tint = s.pocketTint || 'vellum-white';

  return `
    <div class="craft-pocket-widget tint-${escapeHtml(tint)} ${pulled ? 'is-pulled' : ''}">
      <span class="craft-corner-tape"></span>

      <!-- Photo Card tucked inside the translucent vellum sleeve -->
      <div
        class="pocket-inner-card"
        data-no-drag="1"
        data-action="craft-pocket-toggle"
        data-page-id="${page.id}"
        data-sticker-id="${s.id}"
        title="${pulled ? '点击将剧照卡塞回硫酸纸袋' : '点击从硫酸纸插袋中抽出剧照卡'}"
      >
        <div class="pocket-card-ribbon">${pulled ? '▼ 塞回插袋' : '▲ 抽卡赏图'}</div>
        <img src="${escapeHtml(activeCard.url)}" alt="透卡" />
        <div class="pocket-card-caption">${escapeHtml(activeCard.caption || '')}</div>
      </div>

      <!-- Translucent Vellum Envelope Sleeve (drag handle!) -->
      <div class="pocket-vellum-sleeve" title="按住硫酸纸袋身可拖动位置">
        <div class="pocket-thumb-notch"></div>
        <div class="pocket-stitch-frame">
          <div class="pocket-label-text">${escapeHtml(s.title || '硫酸纸剧照插袋')}</div>
          <div class="pocket-actions-row" data-no-drag="1">
            ${
              cards.length > 1
                ? `<button type="button" class="craft-mini-btn" data-action="craft-pocket-cycle" data-page-id="${page.id}" data-sticker-id="${s.id}" title="切换袋中下一张小卡">${idx + 1}/${cards.length} ↻</button>`
                : ''
            }
            <button type="button" class="craft-mini-btn" data-action="craft-pocket-toggle" data-page-id="${page.id}" data-sticker-id="${s.id}">
              ${pulled ? '收回' : '抽出'}
            </button>
            <button type="button" class="craft-mini-btn" data-action="open-craft-edit" data-page-id="${page.id}" data-sticker-id="${s.id}" title="上传/增删袋中剧照小卡">📷</button>
            <button type="button" class="craft-mini-btn del" data-action="st-del-direct" data-page-id="${page.id}" data-sticker-id="${s.id}" title="取下机关">×</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderCraftFlipHtml(page, s) {
  const flipped = Boolean(s.flipped);
  const theme = s.cardTheme || 'cream';

  return `
    <div class="craft-flip-widget theme-${escapeHtml(theme)} ${flipped ? 'is-flipped' : ''}">
      <!-- Top Washi Hinge (Drag Handle!) -->
      <div class="flip-washi-hinge" title="按住顶部和纸胶带折痕可拖动翻翻卡">
        <span class="flip-hinge-grip">⋮⋮ 翻翻卡</span>
        <div class="flip-hinge-btns" data-no-drag="1">
          <button type="button" class="craft-mini-btn" data-action="open-craft-edit" data-page-id="${page.id}" data-sticker-id="${s.id}" title="更换翻翻卡封面图片与标题">📷</button>
          <button type="button" class="craft-mini-btn del" data-action="st-del-direct" data-page-id="${page.id}" data-sticker-id="${s.id}" title="取下机关">×</button>
        </div>
      </div>

      <div class="flip-stage-box">
        <!-- Revealed Inside Sheet -->
        <div class="flip-inside-sheet">
          <div
            class="flip-inside-editor rich-hand-editable"
            contenteditable="true"
            spellcheck="false"
            data-no-drag="1"
            data-rich-bind="craft-inside"
            data-page-id="${page.id}"
            data-sticker-id="${s.id}"
            data-placeholder="写下掀开才看得到的隐藏笔记..."
          >${renderRichHandHtml(s.insideText || '')}</div>
          <button
            type="button"
            class="flip-corner-trigger close"
            data-no-drag="1"
            data-action="craft-flip-toggle"
            data-page-id="${page.id}"
            data-sticker-id="${s.id}"
          >合上 ↙</button>
        </div>

        <!-- 3D Dual-Faced Hinged Front Cover Flap -->
        <div
          class="flip-cover-leaf"
          data-no-drag="1"
          data-action="craft-flip-toggle"
          data-page-id="${page.id}"
          data-sticker-id="${s.id}"
          title="点击掀开翻翻卡查看内部笔记"
        >
          <div class="flip-leaf-front">
            ${
              s.coverImage
                ? `<img class="flip-cover-img" src="${escapeHtml(s.coverImage)}" alt="翻翻卡封面" />`
                : `<div class="flip-cover-pattern"></div>`
            }
            <div class="flip-cover-overlay">
              <div class="flip-cover-title">${escapeHtml(s.coverTitle || '手账翻翻卡')}</div>
              <div class="flip-cover-sub">${escapeHtml(s.coverSubtitle || '点击掀开 ↗')}</div>
            </div>
          </div>
          <div class="flip-leaf-back">
            <span>✦ SECRET MEMO · 翻页内侧 ✦</span>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderCraftWaterfallHtml(page, s) {
  const frames = s.frames?.length
    ? s.frames
    : [{ url: SCENE_FRIEREN_METEOR, caption: '分镜 ①' }];
  const activeIdx = Math.max(0, Math.min(frames.length - 1, Number(s.stepIndex || 0)));
  const activeFrame = frames[activeIdx];

  return `
    <div class="craft-waterfall-widget">
      <div class="wf-header-strip" title="按住顶栏拖动瀑布卡">
        <span class="wf-title">${escapeHtml(s.title || '瀑布拉拉卡')}</span>
        <div class="wf-head-btns" data-no-drag="1">
          <button type="button" class="craft-mini-btn" data-action="open-craft-edit" data-page-id="${page.id}" data-sticker-id="${s.id}" title="上传或编辑多张瀑布流分镜">📷</button>
          <button type="button" class="craft-mini-btn del" data-action="st-del-direct" data-page-id="${page.id}" data-sticker-id="${s.id}">×</button>
        </div>
      </div>

      <div class="wf-steps-bar" data-no-drag="1">
        ${frames
          .map(
            (fr, i) => `
          <button
            type="button"
            class="wf-tier-tab ${i === activeIdx ? 'active' : ''}"
            data-action="craft-waterfall-step"
            data-page-id="${page.id}"
            data-sticker-id="${s.id}"
            data-step="${i}"
          >0${i + 1}</button>
        `
          )
          .join('')}
      </div>

      <div class="wf-active-frame" data-no-drag="1" data-action="craft-waterfall-pull" data-page-id="${page.id}" data-sticker-id="${s.id}" title="点击翻到下一层分镜">
        <img src="${escapeHtml(activeFrame.url)}" alt="分镜" />
        <div class="wf-frame-cap">${escapeHtml(activeFrame.caption || `分镜 0${activeIdx + 1}`)}</div>
      </div>

      <button
        type="button"
        class="wf-pull-tab"
        data-no-drag="1"
        data-action="craft-waterfall-pull"
        data-page-id="${page.id}"
        data-sticker-id="${s.id}"
        title="点击拉手依次翻开下一张分镜卡"
      >
        <span class="wf-brass-eyelet"></span>
        <span>▼ 拉动切换 (${activeIdx + 1}/${frames.length})</span>
      </button>
    </div>
  `;
}

function renderCraftTicketHtml(page, s) {
  const color = s.ticketColor || 'burgundy';
  return `
    <div class="craft-ticket-widget color-${escapeHtml(color)}" title="按住票根夹可拖动位置">
      <div class="ticket-belly-band"></div>
      <div class="perforated-ticket">
        <div class="ticket-main-part">
          ${s.imageUrl ? `<img class="ticket-thumb" src="${escapeHtml(s.imageUrl)}" alt="票根配图" />` : ''}
          <div class="ticket-info">
            <div class="ticket-title">${escapeHtml(s.movieTitle || '观影纪念票根')}</div>
            <div class="ticket-meta">${escapeHtml(s.metaLine || 'PRIVATE SCREENING')}</div>
            <div class="ticket-quote">${escapeHtml(s.quote || '')}</div>
          </div>
        </div>
        <div class="ticket-stub-part">
          <span class="ticket-stamp">${escapeHtml(s.stampText || 'ADMIT ONE')}</span>
          <span class="ticket-barcode"></span>
        </div>
      </div>
      <div class="ticket-hover-tools" data-no-drag="1">
        <button type="button" class="craft-mini-btn" data-action="open-craft-edit" data-page-id="${page.id}" data-sticker-id="${s.id}" title="编辑票根文字与配图">✎ 改票面</button>
        <button type="button" class="craft-mini-btn del" data-action="st-del-direct" data-page-id="${page.id}" data-sticker-id="${s.id}" title="取下票根">×</button>
      </div>
    </div>
  `;
}

/* =========================================================
   4. FLOATING STATIONERY TRAY (透明贴 + 机关盒 + 贴纸盒)
   ========================================================= */
export function renderStationeryTrayHtml() {
  const { state, ui } = store;
  if (!ui.activeDrawer) return '';

  const allItems = (state.stickerPacks || []).flatMap((p) => p.items || []);
  const petItems = allItems.filter((i) => i.kind === 'pet-note');
  const otherItems = allItems.filter((i) => i.kind !== 'pet-note');
  const targetPages = getVisiblePages();

  const targetPickerHtml =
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
            >放到${idx === 0 ? '左页' : '右页'} (${p.pageType === 'divider' ? '分隔卡' : `P.${state.pages.indexOf(p) + 1}`})</button>
          `
            )
            .join('')}
        </div>`
      : '';

  if (ui.activeDrawer === 'pages') {
    const pages = state.pages || [];
    return `
      <aside class="stationery-tray tray-pages">
        <div class="tray-head">
          <strong>🗂️ 全书页序与隔板编排 (${pages.length})</strong>
          <button class="mini-icon-btn" data-action="close-drawer">收起 ✕</button>
        </div>

        <div style="display:flex; gap:6px;">
          <button type="button" class="mini-icon-btn" style="flex:1; justify-content:center; padding:4px 6px;" data-action="open-new-page" data-mode="page">＋ 加新书页</button>
          <button type="button" class="mini-icon-btn" style="flex:1; justify-content:center; padding:4px 6px;" data-action="open-new-page" data-mode="divider">🗂️ 加隔档板</button>
        </div>

        <div class="po-hint-bar">💡 按住任意行上下拖动即可编排页序；单击翻至该页</div>

        <div class="tray-scroll page-order-list" data-page-order-list="1">
          ${pages
            .map((p, idx) => {
              const isDivider = p.pageType === 'divider';
              const isCal = p.pageType === 'calendar';
              const isScrap = p.pageType === 'scrapbook';
              const isViewing = ui.singleMode
                ? idx === ui.leftIndex
                : idx === ui.leftIndex || idx === ui.leftIndex + 1;
              const isPendingDel = ui.pendingDeletePageId === p.id;

              let subText = '';
              if (isDivider) {
                subText = `区域隔档板${p.tabLabel ? ` · 书签「${p.tabLabel}」` : ''}`;
              } else if (isCal) {
                subText = '过去打卡实录 & 未来追更排期';
              } else if (isScrap) {
                subText = `互动机关与拼贴 (${(p.stickers || []).length} 个元素)`;
              } else {
                const names = (p.entries || [])
                  .map((e) => e.title || '未命名')
                  .join(' · ');
                subText = names || '空白追剧打卡页';
              }

              const badgeLabel = isDivider
                ? '隔板'
                : isCal
                ? `P.${String(idx + 1).padStart(2, '0')} 历`
                : `P.${String(idx + 1).padStart(2, '0')}`;

              const titleText = isDivider ? p.sectionName || p.title : p.title;

              return `
                <div
                  class="page-order-row ${isDivider ? 'is-divider-row' : ''} ${isCal ? 'is-cal-row' : ''} ${isViewing ? 'is-viewing' : ''}"
                  data-order-idx="${idx}"
                  data-page-id="${p.id}"
                >
                  <span class="po-grip" title="按住上下拖动调整页序">⋮⋮</span>
                  <span class="po-badge ${isDivider ? 'div' : isCal ? 'cal' : ''}">${escapeHtml(badgeLabel)}</span>
                  <div class="po-info">
                    <div class="po-title-line">
                      <span class="po-title">${escapeHtml(titleText || '未命名页')}</span>
                      ${
                        !isDivider && p.tabLabel
                          ? `<span class="po-mini-bm">🏷️${escapeHtml(p.tabLabel)}</span>`
                          : ''
                      }
                    </div>
                    <div class="po-sub">${escapeHtml(subText)}</div>
                  </div>
                  ${
                    pages.length > 1
                      ? `<div class="po-actions" data-no-row-drag="1">
                          ${
                            isPendingDel
                              ? `<button type="button" class="po-del-btn confirm" data-action="drawer-confirm-del-page" data-page-id="${p.id}" title="再次点击立即删除">确认删</button>`
                              : `<button type="button" class="po-del-btn" data-action="drawer-ask-del-page" data-page-id="${p.id}" title="单独删除此${isDivider ? '隔档板' : '页'}">🗑️</button>`
                          }
                        </div>`
                      : ''
                  }
                </div>
              `;
            })
            .join('')}
        </div>
      </aside>
    `;
  }

  if (ui.activeDrawer === 'crafts') {
    return `
      <aside class="stationery-tray tray-wide">
        <div class="tray-head">
          <strong>🎁 活页手账小机关盒</strong>
          <button class="mini-icon-btn" data-action="close-drawer">收起 ✕</button>
        </div>
        ${targetPickerHtml}
        <div class="tray-scroll">
          <div class="tray-section-title">点击即可贴入当前书页 · 支持传图与真实翻拉互动</div>
          <div class="craft-drawer-list">
            ${CRAFT_PRESETS.map(
              (c) => `
              <div class="craft-drawer-card">
                <div class="craft-drawer-top">
                  <strong>${escapeHtml(c.name)}</strong>
                  <span class="craft-badge-pill">${escapeHtml(c.badge)}</span>
                </div>
                <p>${escapeHtml(c.desc)}</p>
                <button
                  type="button"
                  class="desk-btn primary"
                  style="width:100%; justify-content:center; padding:5px 10px; font-size:11.5px;"
                  data-action="place-craft"
                  data-craft-id="${c.id}"
                >＋ 贴入书页并体验机关</button>
              </div>
            `
            ).join('')}
          </div>
        </div>
      </aside>
    `;
  }

  return `
    <aside class="stationery-tray">
      <div class="tray-head">
        <strong>${ui.activeDrawer === 'pet' ? '📝 仿真透明便利贴盒' : '✨ 手账贴纸与胶带盒'}</strong>
        <button class="mini-icon-btn" data-action="close-drawer">收起 ✕</button>
      </div>

      ${targetPickerHtml}

      <div class="tray-scroll">
        ${
          ui.activeDrawer === 'pet'
            ? `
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
          </div>`
            : `
          <div>
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:5px;">
              <span class="tray-section-title" style="margin:0;">和纸胶带 · 印章 · 拍立得贴纸</span>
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
          </div>`
        }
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
   5. MODALS (按区域加页 / 分隔卡与书签管理 / 单栏独立背景 / 机关编辑器)
   ========================================================= */
export function renderModalHtml() {
  const { state, ui } = store;
  const modal = ui.modal;
  if (!modal) return '';

  if (modal.type === 'moment') return renderMomentModal(state, modal.payload);
  if (modal.type === 'air-schedule') return renderAirScheduleModal(state, modal.payload);
  if (modal.type === 'entry-config') return renderEntryConfigModal(state, modal.payload);
  if (modal.type === 'card-bg') return renderCardBgModal(state, modal.payload);
  if (modal.type === 'craft-edit') return renderCraftEditModal(state, modal.payload);
  if (modal.type === 'new-page') return renderNewPageModal(state, modal.payload);
  if (modal.type === 'page-settings') return renderPageSettingsModal(state, modal.payload);
  if (modal.type === 'studio') return renderStudioModal(state, modal.payload);
  return '';
}

function renderAirScheduleModal(state, payload = {}) {
  const { pageId, entryId } = payload;
  const page = state.pages.find((p) => p.id === pageId);
  const entry = page?.entries?.find((e) => e.id === entryId);
  if (!entry) return '';

  const watchedNums = Object.keys(entry.episodes || {}).map(Number);
  const maxWatched = watchedNums.length ? Math.max(...watchedNums) : 0;

  // Draft stored in modal.payload.draft so clicking weekdays / presets updates live before saving
  if (!payload.draft) {
    const existing = entry.airSchedule || {};
    payload.draft = {
      enabled: existing.enabled ?? true,
      weekdayCounts: { ...(existing.weekdayCounts || { 5: 1 }) },
      airedUpTo: typeof existing.airedUpTo === 'number' ? existing.airedUpTo : maxWatched,
      airTime: existing.airTime || '20:00',
      anchorDate: existing.anchorDate || '',
    };
  }
  const draft = payload.draft;
  const wdLabels = [
    { d: 1, name: '周一' },
    { d: 2, name: '周二' },
    { d: 3, name: '周三' },
    { d: 4, name: '周四' },
    { d: 5, name: '周五' },
    { d: 6, name: '周六' },
    { d: 7, name: '周日' },
  ];
  const summaryText = formatAirScheduleSummary({ enabled: true, weekdayCounts: draft.weekdayCounts });
  const nextStartEp = Math.min(entry.totalEpisodes, Math.max(1, Number(draft.airedUpTo || 0) + 1));

  return `
    <div class="modal-backdrop" data-action="close-modal-backdrop">
      <div class="modal-panel" style="max-width:580px;">
        <div class="modal-head">
          <h3>📅 追剧更新排期 · 《${escapeHtml(entry.title || '未命名作品')}》</h3>
          <button class="mini-icon-btn" data-action="close-modal">✕ 关闭</button>
        </div>

        <div class="form-grid">
          <div style="font-size:12px; color:#5e4d3e; background:#f7f1e5; padding:8px 10px; border-radius:8px; line-height:1.48;">
            💡 <strong>月历过去与未来自动分工</strong>：过去日期记录你在本子上打过卡的集数；未来日期将按下方规则自动推算《${escapeHtml(entry.title || '本剧')}》每一天更新第几集（共 ${entry.totalEpisodes} 集）。若后续修改集数、标为完结或删除书页，月历将自动同步更新！
          </div>

          <div class="form-field">
            <label>⚡ 一键套用常见排播模板</label>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <button type="button" class="mini-icon-btn" data-action="sched-preset" data-preset="fri-1">🌸 每周五单更</button>
              <button type="button" class="mini-icon-btn" data-action="sched-preset" data-preset="sat-1">🌸 每周六单更</button>
              <button type="button" class="mini-icon-btn" data-action="sched-preset" data-preset="wknd-1">🎬 周六日各1集</button>
              <button type="button" class="mini-icon-btn" data-action="sched-preset" data-preset="mon5-sat2">📺 周一至五单更 + 周六双更</button>
              <button type="button" class="mini-icon-btn" data-action="sched-preset" data-preset="daily-2">🔥 每日双更</button>
              <button type="button" class="mini-icon-btn" data-action="sched-preset" data-preset="clear">🧹 清空</button>
            </div>
          </div>

          <div class="form-field">
            <label>🗓️ 点击星期卡片自由组合（每点一次切换：不更 → 单更1集 → 双更2集 → 3集 → 4集）</label>
            <div class="sched-weekday-grid">
              ${wdLabels
                .map(({ d, name }) => {
                  const cnt = Number(draft.weekdayCounts?.[d] || 0);
                  const badge = cnt === 0 ? '休' : cnt === 1 ? '单更 (1集)' : cnt === 2 ? '双更 (2集)' : `${cnt} 集`;
                  return `
                    <button
                      type="button"
                      class="sched-day-card ${cnt > 0 ? 'active' : ''} ${cnt >= 2 ? 'multi' : ''}"
                      data-action="cycle-sched-day"
                      data-day="${d}"
                    >
                      <span class="sched-day-name">${name}</span>
                      <span class="sched-day-cnt">${badge}</span>
                    </button>
                  `;
                })
                .join('')}
            </div>
          </div>

          <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:10px;">
            <div class="form-field">
              <label>目前已更新至第几集</label>
              <input type="number" min="0" max="${entry.totalEpisodes}" class="form-input" id="sched-aired-upto" value="${draft.airedUpTo}" />
            </div>
            <div class="form-field">
              <label>更新时间点（选填）</label>
              <input type="text" class="form-input" id="sched-air-time" value="${escapeHtml(draft.airTime || '')}" placeholder="如 20:00 / 23:00" />
            </div>
            <div class="form-field">
              <label>起算/开播日（默认次日起）</label>
              <input type="date" class="form-input" id="sched-anchor-date" value="${escapeHtml(draft.anchorDate || '')}" />
            </div>
          </div>

          <div style="font-size:12px; color:#3b291c; background:#efe5d4; padding:7px 10px; border-radius:7px;">
            📌 <strong>排期预览</strong>：${
              summaryText
                ? `按「<strong>${escapeHtml(summaryText)}</strong>」，未来日期将从 <strong>Ep.${String(nextStartEp).padStart(2, '0')}</strong> 自动排播至 <strong>Ep.${String(entry.totalEpisodes).padStart(2, '0')}</strong> 收官。`
                : '当前未选择任何更新星期（点击上方周一至周日卡片即可开启）。'
            }
          </div>

          <div style="display:flex; justify-content:space-between; border-top:1px solid rgba(84,71,61,0.18); padding-top:10px;">
            <button
              type="button"
              class="desk-btn"
              style="color:#b93829;"
              data-action="disable-air-schedule"
              data-page-id="${pageId}"
              data-entry-id="${entryId}"
            >🔕 停用此剧更新预告</button>
            <div style="display:flex; gap:8px;">
              <button type="button" class="desk-btn" data-action="close-modal">取消</button>
              <button
                type="button"
                class="desk-btn primary"
                data-action="save-air-schedule"
                data-page-id="${pageId}"
                data-entry-id="${entryId}"
              >✓ 保存排期并同步至月历</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderCardBgModal(state, { pageId, entryId }) {
  const page = state.pages.find((p) => p.id === pageId);
  const entry = page?.entries?.find((e) => e.id === entryId);
  if (!entry) return '';

  const cfg = entry.cardBg || { url: '', mode: 'vellum', veil: 0.78, posY: 50 };

  return `
    <div class="modal-backdrop" data-action="close-modal-backdrop">
      <div class="modal-panel" style="max-width:580px;">
        <div class="modal-head">
          <h3>🖼️ 单独设置《${escapeHtml(entry.title || '本栏作品')}》的内页背景</h3>
          <button class="mini-icon-btn" data-action="close-modal">✕ 关闭</button>
        </div>

        <div class="form-grid">
          <div style="font-size:12px; color:#5e4d3e; background:#f7f1e5; padding:8px 10px; border-radius:8px; line-height:1.5;">
            💡 <strong>上下分栏独立设计</strong>：此处更换的背景仅作用于<strong>《${escapeHtml(entry.title || '当前作品')}》</strong>这一半区域，同页另一部作品完全不受影响，且横线与集数表格结构保持不变。内置<strong>硫酸纸柔雾叠层</strong>确保深色手写字清晰易读！
          </div>

          <div class="form-field">
            <label>上传动漫/影视截图（也支持直接按 Ctrl/Cmd + V 粘贴剪贴板截图）</label>
            <label class="paste-dropzone">
              <div>📥 点击选择本地图片，或直接按 <strong>Ctrl+V / Cmd+V</strong> 粘贴截图作为此栏底纹</div>
              <input type="file" accept="image/*" hidden id="card-bg-file-input" data-page-id="${pageId}" data-entry-id="${entryId}" />
            </label>
          </div>

          <div class="form-field">
            <label>或一键选用内置意境场景示例</label>
            <div style="display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:7px;">
              ${PRESET_SCENES.map(
                (sc) => `
                <button
                  type="button"
                  class="desk-btn ${cfg.url === sc.url ? 'active' : ''}"
                  style="font-size:11.5px; padding:6px 8px;"
                  data-action="pick-preset-card-bg"
                  data-page-id="${pageId}"
                  data-entry-id="${entryId}"
                  data-url="${escapeHtml(sc.url)}"
                >${escapeHtml(sc.label)}</button>
              `
              ).join('')}
            </div>
          </div>

          <div class="form-field">
            <label>图文融合排版模式（解决图片干扰文字可读性问题）</label>
            <div style="display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); gap:8px;">
              <button
                type="button"
                class="desk-btn ${(cfg.mode || 'vellum') === 'vellum' ? 'active' : ''}"
                style="justify-content:center; font-size:12px;"
                data-action="set-card-bg-mode"
                data-page-id="${pageId}"
                data-entry-id="${entryId}"
                data-mode="vellum"
              >🌫️ 硫酸纸柔雾底纹</button>
              <button
                type="button"
                class="desk-btn ${cfg.mode === 'side' ? 'active' : ''}"
                style="justify-content:center; font-size:12px;"
                data-action="set-card-bg-mode"
                data-page-id="${pageId}"
                data-entry-id="${entryId}"
                data-mode="side"
              >🌗 左文右图渐隐</button>
              <button
                type="button"
                class="desk-btn ${cfg.mode === 'banner' ? 'active' : ''}"
                style="justify-content:center; font-size:12px;"
                data-action="set-card-bg-mode"
                data-page-id="${pageId}"
                data-entry-id="${entryId}"
                data-mode="banner"
              >🎞️ 顶栏宽银幕头图</button>
            </div>
          </div>

          <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
            <div class="form-field">
              <label>硫酸纸护眼柔雾浓度：<strong>${Math.round((cfg.veil ?? 0.78) * 100)}%</strong>（越高字越清晰）</label>
              <input
                type="range"
                min="35"
                max="94"
                value="${Math.round((cfg.veil ?? 0.78) * 100)}"
                data-action="slide-card-bg-veil"
                data-page-id="${pageId}"
                data-entry-id="${entryId}"
              />
            </div>
            <div class="form-field">
              <label>画面上下取景焦点：<strong>${cfg.posY ?? 50}%</strong></label>
              <input
                type="range"
                min="0"
                max="100"
                value="${cfg.posY ?? 50}"
                data-action="slide-card-bg-posy"
                data-page-id="${pageId}"
                data-entry-id="${entryId}"
              />
            </div>
          </div>

          <div style="display:flex; justify-content:space-between; border-top:1px solid rgba(84,71,61,0.16); padding-top:10px;">
            <button
              type="button"
              class="desk-btn"
              style="color:#b93829;"
              data-action="clear-card-bg"
              data-page-id="${pageId}"
              data-entry-id="${entryId}"
            >🗑️ 恢复此栏默认点阵/纸纹</button>
            <button type="button" class="desk-btn primary" data-action="close-modal">✓ 完成预览</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderCraftEditModal(state, { pageId, stickerId }) {
  const page = state.pages.find((p) => p.id === pageId);
  const s = page?.stickers?.find((x) => x.id === stickerId);
  if (!s) return '';

  if (s.kind === 'craft-pocket') {
    const cards = s.cards || [];
    return `
      <div class="modal-backdrop" data-action="close-modal-backdrop">
        <div class="modal-panel" style="max-width:540px;">
          <div class="modal-head">
            <h3>✉️ 编辑硫酸纸剧照插袋</h3>
            <button class="mini-icon-btn" data-action="close-modal">✕</button>
          </div>
          <div class="form-grid">
            <div style="display:grid; grid-template-columns:1.3fr 1fr; gap:10px;">
              <div class="form-field">
                <label>插袋标题</label>
                <input class="form-input" id="ce-pocket-title" value="${escapeHtml(s.title || '')}" />
              </div>
              <div class="form-field">
                <label>插袋纸质色调</label>
                <select class="form-select" id="ce-pocket-tint">
                  <option value="vellum-white" ${s.pocketTint === 'vellum-white' ? 'selected' : ''}>雾白半透硫酸纸</option>
                  <option value="vellum-rose" ${s.pocketTint === 'vellum-rose' ? 'selected' : ''}>樱粉半透硫酸纸</option>
                  <option value="kraft-env" ${s.pocketTint === 'kraft-env' ? 'selected' : ''}>复古牛皮纸信封袋</option>
                </select>
              </div>
            </div>

            <div class="form-field">
              <label>袋内收纳的剧照透卡 (${cards.length} 张 · 支持塞入多张切换)</label>
              <label class="paste-dropzone">
                <div>📥 点击上传新剧照塞入袋中（或直接按 Ctrl/Cmd + V 粘贴截图）</div>
                <input type="file" accept="image/*" multiple hidden id="craft-upload-input" data-page-id="${pageId}" data-sticker-id="${stickerId}" />
              </label>
              <div class="moment-photos-row" style="margin-top:8px;">
                ${cards
                  .map(
                    (c, idx) => `
                  <div class="photo-frame" style="width:148px; cursor:default;">
                    <img src="${escapeHtml(c.url)}" alt="小卡" />
                    <input class="form-input" style="margin-top:4px; padding:2px 5px; font-size:11px;" data-craft-cap="${idx}" value="${escapeHtml(c.caption || '')}" placeholder="小卡注脚..." />
                    ${
                      cards.length > 1
                        ? `<button type="button" class="mini-icon-btn" style="margin-top:3px; color:#c92a2a;" data-action="del-craft-subimg" data-page-id="${pageId}" data-sticker-id="${stickerId}" data-idx="${idx}">抽出移除</button>`
                        : ''
                    }
                  </div>
                `
                  )
                  .join('')}
              </div>
            </div>

            <div style="display:flex; justify-content:flex-end; gap:8px;">
              <button type="button" class="desk-btn primary" data-action="save-craft-edit" data-page-id="${pageId}" data-sticker-id="${stickerId}">✓ 保存插袋</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  if (s.kind === 'craft-flip') {
    return `
      <div class="modal-backdrop" data-action="close-modal-backdrop">
        <div class="modal-panel" style="max-width:500px;">
          <div class="modal-head">
            <h3>📖 编辑 3D 折页翻翻卡</h3>
            <button class="mini-icon-btn" data-action="close-modal">✕</button>
          </div>
          <div class="form-grid">
            <div class="form-field">
              <label>封面标题</label>
              <input class="form-input" id="ce-flip-title" value="${escapeHtml(s.coverTitle || '')}" />
            </div>
            <div class="form-field">
              <label>封面副标题提示</label>
              <input class="form-input" id="ce-flip-sub" value="${escapeHtml(s.coverSubtitle || '点击掀开 ↗')}" />
            </div>
            <div class="form-field">
              <label>更换封面剧照/插画（或按 Ctrl/Cmd + V 粘贴）</label>
              <label class="paste-dropzone">
                <div>📥 点击上传封面图片</div>
                <input type="file" accept="image/*" hidden id="craft-upload-input" data-page-id="${pageId}" data-sticker-id="${stickerId}" />
              </label>
            </div>
            <div style="display:flex; justify-content:flex-end;">
              <button type="button" class="desk-btn primary" data-action="save-craft-edit" data-page-id="${pageId}" data-sticker-id="${stickerId}">✓ 保存翻翻卡</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  if (s.kind === 'craft-waterfall') {
    const frames = s.frames || [];
    return `
      <div class="modal-backdrop" data-action="close-modal-backdrop">
        <div class="modal-panel" style="max-width:560px;">
          <div class="modal-head">
            <h3>🎞️ 编辑阶梯瀑布拉拉卡</h3>
            <button class="mini-icon-btn" data-action="close-modal">✕</button>
          </div>
          <div class="form-grid">
            <div class="form-field">
              <label>瀑布卡顶栏标题</label>
              <input class="form-input" id="ce-wf-title" value="${escapeHtml(s.title || '')}" />
            </div>
            <div class="form-field">
              <label>瀑布分镜层 (${frames.length} 层 · 点击上传追加新分镜)</label>
              <label class="paste-dropzone">
                <div>📥 点击上传分镜截图（或按 Ctrl/Cmd + V 粘贴）</div>
                <input type="file" accept="image/*" multiple hidden id="craft-upload-input" data-page-id="${pageId}" data-sticker-id="${stickerId}" />
              </label>
              <div class="moment-photos-row" style="margin-top:8px;">
                ${frames
                  .map(
                    (f, idx) => `
                  <div class="photo-frame" style="width:148px; cursor:default;">
                    <img src="${escapeHtml(f.url)}" alt="分镜" />
                    <input class="form-input" style="margin-top:4px; padding:2px 5px; font-size:11px;" data-craft-cap="${idx}" value="${escapeHtml(f.caption || '')}" placeholder="分镜台词..." />
                    ${
                      frames.length > 1
                        ? `<button type="button" class="mini-icon-btn" style="margin-top:3px; color:#c92a2a;" data-action="del-craft-subimg" data-page-id="${pageId}" data-sticker-id="${stickerId}" data-idx="${idx}">删除此层</button>`
                        : ''
                    }
                  </div>
                `
                  )
                  .join('')}
              </div>
            </div>
            <div style="display:flex; justify-content:flex-end;">
              <button type="button" class="desk-btn primary" data-action="save-craft-edit" data-page-id="${pageId}" data-sticker-id="${stickerId}">✓ 保存瀑布卡</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  return `
    <div class="modal-backdrop" data-action="close-modal-backdrop">
      <div class="modal-panel" style="max-width:500px;">
        <div class="modal-head">
          <h3>🎟️ 编辑观影纪念票根</h3>
          <button class="mini-icon-btn" data-action="close-modal">✕</button>
        </div>
        <div class="form-grid">
          <div style="display:grid; grid-template-columns:1.3fr 1fr; gap:10px;">
            <div class="form-field">
              <label>剧名 / 片名</label>
              <input class="form-input" id="ce-tk-title" value="${escapeHtml(s.movieTitle || '')}" />
            </div>
            <div class="form-field">
              <label>票根配色</label>
              <select class="form-select" id="ce-tk-color">
                <option value="burgundy" ${s.ticketColor === 'burgundy' ? 'selected' : ''}>勃艮第暗红</option>
                <option value="navy" ${s.ticketColor === 'navy' ? 'selected' : ''}>午夜放映蓝</option>
                <option value="ochre" ${s.ticketColor === 'ochre' ? 'selected' : ''}>复古牛皮金</option>
                <option value="matcha" ${s.ticketColor === 'matcha' ? 'selected' : ''}>森林松针绿</option>
              </select>
            </div>
          </div>
          <div style="display:grid; grid-template-columns:1.3fr 1fr; gap:10px;">
            <div class="form-field">
              <label>日期与场次信息</label>
              <input class="form-input" id="ce-tk-meta" value="${escapeHtml(s.metaLine || '')}" />
            </div>
            <div class="form-field">
              <label>副券印章字样</label>
              <input class="form-input" id="ce-tk-stamp" value="${escapeHtml(s.stampText || 'ADMIT ONE')}" />
            </div>
          </div>
          <div class="form-field">
            <label>台词金句摘录</label>
            <input class="form-input" id="ce-tk-quote" value="${escapeHtml(s.quote || '')}" />
          </div>
          <div class="form-field">
            <label>更换票面缩略剧照（或按 Ctrl/Cmd + V 粘贴）</label>
            <label class="paste-dropzone">
              <div>📥 点击上传票面配图</div>
              <input type="file" accept="image/*" hidden id="craft-upload-input" data-page-id="${pageId}" data-sticker-id="${stickerId}" />
            </label>
          </div>
          <div style="display:flex; justify-content:flex-end;">
            <button type="button" class="desk-btn primary" data-action="save-craft-edit" data-page-id="${pageId}" data-sticker-id="${stickerId}">✓ 保存票根</button>
          </div>
        </div>
      </div>
    </div>
  `;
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
            <textarea class="form-textarea" rows="3" name="note" placeholder="写下重要剧情或感悟，提交后会自动变成半透明便利贴贴在书页上...">${escapeHtml(payload.note || '')}</textarea>
          </div>

          <div class="form-field">
            <label>附带剧照插图（直接按 Ctrl/Cmd + V 粘贴截图，可选择生成硫酸纸插袋或拍立得！）</label>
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
                  </div>
                  <div class="form-field" style="margin-top:4px;">
                    <label>照片装帧方式</label>
                    <select class="form-select" name="photoMountMode">
                      <option value="pocket">✉️ 收纳进「硫酸纸剧照插袋」（省空间·可抽拉）</option>
                      <option value="polaroid">🖼️ 贴成「拍立得照片贴」</option>
                    </select>
                  </div>`
                : ''
            }
          </div>

          <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:4px;">
            <button type="button" class="desk-btn" data-action="close-modal">取消</button>
            <button type="submit" class="desk-btn primary">✓ 盖上圆点贴并同步书页 & 月历</button>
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

function renderNewPageModal(state, payload = {}) {
  const mode = payload?.mode || 'page'; // 'page' | 'divider'
  const sections = getBinderSections(state);
  const currSec = getSectionForPageIndex(state, store.ui.leftIndex);
  const preselectedSecId = payload?.sectionId || currSec?.id || sections[0]?.id || '__end__';

  const dividerPages = state.pages.filter((p) => p.pageType === 'divider');

  return `
    <div class="modal-backdrop" data-action="close-modal-backdrop">
      <div class="modal-panel" style="max-width:620px;">
        <div class="modal-head">
          <h3>➕ 活页分区加页 & 区域分隔卡管理</h3>
          <button class="mini-icon-btn" data-action="close-modal">✕</button>
        </div>

        <div style="display:flex; gap:8px; margin-bottom:12px;">
          <button type="button" class="desk-btn ${mode === 'page' ? 'active' : ''}" data-action="switch-newpage-tab" data-mode="page">📄 按区域添加新书页</button>
          <button type="button" class="desk-btn ${mode === 'divider' ? 'active' : ''}" data-action="switch-newpage-tab" data-mode="divider">🗂️ 新增区域分隔卡 & 书签挂载</button>
        </div>

        ${
          mode === 'page'
            ? `
          <form id="new-page-form" class="form-grid">
            <div class="form-field">
              <label>📍 选择插入位置（自动加在对应区域的最后一页之后、下一张分隔卡之前！）</label>
              <select class="form-select" name="insertTarget">
                ${sections
                  .map(
                    (sec) => `
                  <option value="sec::${sec.id}" ${sec.id === preselectedSecId ? 'selected' : ''}>
                    📌 追加到「${escapeHtml(sec.name)}」区域的最后一页后（当前该区含 ${sec.contentPages.length} 页内页）
                  </option>
                `
                  )
                  .join('')}
                <option value="after-current">↪ 紧跟在当前打开书页之后</option>
                <option value="book-end">⏭ 整本手账最末尾</option>
              </select>
            </div>

            <div style="display:grid; grid-template-columns:1.2fr 1fr 0.7fr; gap:10px;">
              <div class="form-field">
                <label>内页模板类型</label>
                <select class="form-select" name="kind">
                  ${state.templates
                    .map((t) => `<option value="tpl::${t.id}" ${secMatchesTpl(currSec, t) ? 'selected' : ''}>${escapeHtml(t.icon || '📒')} ${escapeHtml(t.name)}</option>`)
                    .join('')}
                  <option value="type::scrapbook">🎨 自由拼贴与机关画报页</option>
                  <option value="type::calendar">📅 观影追番月历联动页</option>
                </select>
              </div>
              <div class="form-field">
                <label>内页标题</label>
                <input class="form-input" name="title" placeholder="如：十月新番 / 悬疑美剧" required />
              </div>
              <div class="form-field">
                <label>添加几页</label>
                <input type="number" min="1" max="30" class="form-input" name="count" value="1" required />
              </div>
            </div>

            <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
              <div class="form-field">
                <label>纸张肌理</label>
                <select class="form-select" name="paperStyle">
                  ${PAPER_STYLES.map((p) => `<option value="${p.id}">${p.label}</option>`).join('')}
                </select>
              </div>
              <div class="form-field">
                <label>侧边书签文字（选填，留空则沿用区域分隔卡书签）</label>
                <input class="form-input" name="tabLabel" placeholder="如：十月番 / 悬疑剧（可留空）" maxlength="6" />
              </div>
            </div>

            <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:6px;">
              <button type="button" class="desk-btn" data-action="close-modal">取消</button>
              <button type="submit" class="desk-btn primary">✓ 扣入所选区域末尾</button>
            </div>
          </form>
        `
            : `
          <form id="new-divider-form" class="form-grid">
            <div style="font-size:12px; color:#5e4d3e; background:#f7f1e5; padding:8px 10px; border-radius:8px; line-height:1.48;">
              💡 <strong>实体活页分隔卡规范</strong>：每张分隔卡始终位于对应区域的<strong>第 1 页之前</strong>，并将右侧牛皮纸彩签书签直接贴在分隔卡上，翻找时一目了然。
            </div>

            <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
              <div class="form-field">
                <label>新区域名称（如：电影 / 日剧 / 漫画）</label>
                <input class="form-input" name="sectionName" placeholder="例如：电影院线" required />
              </div>
              <div class="form-field">
                <label>右侧书签文字（贴在此分隔卡上）</label>
                <input class="form-input" name="tabLabel" placeholder="例如：电影（最多4字最佳）" maxlength="6" required />
              </div>
            </div>

            <div style="display:grid; grid-template-columns:1.1fr 1fr; gap:10px;">
              <div class="form-field">
                <label>分隔卡插入在哪个区域之后</label>
                <select class="form-select" name="afterSection">
                  ${sections
                    .map(
                      (sec) => `<option value="sec::${sec.id}" ${sec.id === preselectedSecId ? 'selected' : ''}>在「${escapeHtml(sec.name)}」区域之后开启新分区</option>`
                    )
                    .join('')}
                  <option value="front">放在整本手账最前面（扉页前）</option>
                </select>
              </div>
              <div class="form-field">
                <label>分隔卡厚卡纸材质</label>
                <select class="form-select" name="dividerTheme">
                  ${DIVIDER_THEMES.map((d) => `<option value="${d.id}">${d.label}</option>`).join('')}
                </select>
              </div>
            </div>

            <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
              <div class="form-field">
                <label>贴在此分隔卡上的书签造型</label>
                <select class="form-select" name="tabShape">
                  ${BOOKMARK_SHAPES.map((sh) => `<option value="${sh.id}">${sh.emoji} ${sh.label}</option>`).join('')}
                </select>
              </div>
              <div class="form-field">
                <label>附带该区域第 1 页模板</label>
                <select class="form-select" name="firstPageTpl">
                  ${state.templates.map((t) => `<option value="tpl::${t.id}">自动附带 1 页：${escapeHtml(t.name)}</option>`).join('')}
                  <option value="scrapbook">自动附带 1 页：自由拼贴画报页</option>
                  <option value="none">仅插入分隔卡（暂不附带内页）</option>
                </select>
              </div>
            </div>

            <div class="form-field">
              <label>区域题记寄语（可选）</label>
              <input class="form-input" name="sectionQuote" placeholder="如：银幕亮起时的两小时平行人生。" />
            </div>

            <div style="display:flex; justify-content:flex-end; gap:8px;">
              <button type="button" class="desk-btn" data-action="close-modal">取消</button>
              <button type="submit" class="desk-btn primary">✓ 插入区域分隔卡并挂好书签</button>
            </div>
          </form>

          ${
            dividerPages.length
              ? `
            <div style="border-top:1px dashed rgba(84,71,61,0.24); margin-top:12px; padding-top:10px;">
              <div style="font-size:12px; font-weight:700; color:#4b3b2f; margin-bottom:6px;">🏷️ 当前各区域分隔卡上的书签一览（可随时调换造型或改名）</div>
              <div style="display:flex; flex-direction:column; gap:6px;">
                ${dividerPages
                  .map((dp) => {
                    const sh = BOOKMARK_SHAPES.find((b) => b.id === resolveBookmarkShapeId(dp)) || BOOKMARK_SHAPES[0];
                    const pIdx = state.pages.indexOf(dp);
                    return `
                      <div style="display:flex; justify-content:space-between; align-items:center; background:#f6f0e4; padding:5px 9px; border-radius:7px; font-size:12px;">
                        <span><strong>${escapeHtml(dp.sectionName || dp.title)}</strong> 分隔卡（第 ${pIdx + 1} 页 · 位于本区首页前）</span>
                        <div style="display:flex; align-items:center; gap:6px;">
                          <span style="color:#6b4f35;">${sh.emoji} 书签：「${escapeHtml(dp.tabLabel || '无')}」</span>
                          <button type="button" class="mini-icon-btn" data-action="page-settings" data-page-id="${dp.id}">调整书签 ⚙</button>
                        </div>
                      </div>
                    `;
                  })
                  .join('')}
              </div>
            </div>
          `
              : ''
          }
        `
        }
      </div>
    </div>
  `;
}

function secMatchesTpl(sec, tpl) {
  if (!sec || !tpl) return false;
  if (sec.name.includes('漫') && tpl.id === 'tpl-anime') return true;
  if (sec.name.includes('剧') && tpl.id === 'tpl-drama') return true;
  return false;
}

function renderPageSettingsModal(state, { pageId }) {
  const idx = state.pages.findIndex((p) => p.id === pageId);
  const page = state.pages[idx];
  if (!page) return '';
  const isDivider = page.pageType === 'divider';
  const dividerPages = state.pages.filter((p) => p.pageType === 'divider' && p.id !== page.id);

  return `
    <div class="modal-backdrop" data-action="close-modal-backdrop">
      <div class="modal-panel" style="max-width:480px;">
        <div class="modal-head">
          <h3>🏷️ 第 ${idx + 1} 页 · ${isDivider ? '区域分隔卡与书签设置' : '活页与书签挂载设置'}</h3>
          <button class="mini-icon-btn" data-action="close-modal">✕</button>
        </div>
        <div class="form-grid">
          <div class="form-field">
            <label>${isDivider ? '贴在此分隔卡上的书签文字（留空隐藏）' : '本页侧边书签文字（建议把区域书签统一贴在分隔卡上）'}</label>
            <input class="form-input" id="ps-tab-label" value="${escapeHtml(page.tabLabel || '')}" maxlength="8" placeholder="${isDivider ? '如：美剧 / 动漫' : '留空则由所属区域分隔卡统一挂书签'}" />
          </div>

          ${
            !isDivider && page.tabLabel && dividerPages.length
              ? `
            <div class="form-field" style="background:#f7f1e4; padding:7px 9px; border-radius:8px;">
              <label style="margin-bottom:5px;">📌 一键把这枚「${escapeHtml(page.tabLabel)}」书签移贴到哪张分隔卡上？</label>
              <div style="display:flex; gap:6px; flex-wrap:wrap;">
                ${dividerPages
                  .map(
                    (dp) => `
                  <button
                    type="button"
                    class="mini-icon-btn"
                    data-action="move-bookmark-to-divider"
                    data-from-page-id="${page.id}"
                    data-to-divider-id="${dp.id}"
                  >移贴到「${escapeHtml(dp.sectionName || dp.title)}」分隔卡 ↗</button>
                `
                  )
                  .join('')}
              </div>
            </div>
          `
              : ''
          }

          ${
            isDivider
              ? `
            <div class="form-field">
              <label>分隔卡厚卡纸材质</label>
              <select class="form-select" id="ps-divider-theme">
                ${DIVIDER_THEMES.map(
                  (d) => `<option value="${d.id}" ${(page.dividerTheme || 'kraft-archival') === d.id ? 'selected' : ''}>${d.label}</option>`
                ).join('')}
              </select>
            </div>
          `
              : ''
          }

          <div class="form-field">
            <label>选择侧边书签造型</label>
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
            <button class="desk-btn" style="color:#c92a2a;" data-action="delete-page" data-page-id="${page.id}" ${state.pages.length <= 1 ? 'disabled' : ''}>🗑️ 取下此${isDivider ? '分隔卡' : '页'}</button>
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
              <label>6 孔金属活页环颜色 & 全书统一宽窄版型</label>
              <div style="display:flex; gap:8px; flex-wrap:wrap;">
                <button class="desk-btn ${state.settings.ringColor === 'silver' ? 'active' : ''}" data-action="set-ring-color" data-ring="silver">🪙 经典亮银</button>
                <button class="desk-btn ${state.settings.ringColor === 'brass' ? 'active' : ''}" data-action="set-ring-color" data-ring="brass">✨ 复古黄铜</button>
                <button class="desk-btn ${state.settings.ringColor === 'matte-black' ? 'active' : ''}" data-action="set-ring-color" data-ring="matte-black">🖤 哑光黑</button>
                <button class="desk-btn ${(state.settings.pageWidth || 'wide') === 'wide' ? 'active' : ''}" data-action="set-book-width" data-width="wide">📖 全书宽页版</button>
                <button class="desk-btn ${state.settings.pageWidth === 'narrow' ? 'active' : ''}" data-action="set-book-width" data-width="narrow">📒 全书修长窄页版</button>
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
