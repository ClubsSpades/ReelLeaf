import {
  HOLE_COLORS,
  DIVIDER_THEMES,
  uid,
  todayISO,
  escapeHtml,
  stripHtmlTags,
  sanitizeRichHandHtml,
  normalizeExternalUrl,
  parseFieldLinkInfo,
  getBinderSections,
  getSectionForPageIndex,
  api,
  store,
} from './core.js';
import {
  RING_Y_POSITIONS,
  PET_NOTE_THEMES,
  BOOKMARK_SHAPES,
  CRAFT_PRESETS,
  resolveBookmarkShapeId,
  renderBookmarkCharmSvg,
  renderAddPagePaperclipSvg,
  renderLoosePageHtml,
  renderCollageLayerHtml,
  renderStationeryTrayHtml,
  renderModalHtml,
  getVisiblePages,
} from './views.js';

const appEl = document.getElementById('app');
const shiftAnchorByEntry = {};

// Unified 60fps Physics-Driven 3D Ring-Arc Turn Engine
let turnAnimState = null;
let rafId = null;
let suppressNextClickUntil = 0;

const ICONS = {
  book: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
  petNote: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M15.5 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8.5L15.5 3Z"/><path d="M15 3v6h6"/><path d="M8 13h8"/><path d="M8 17h5"/></svg>`,
  craftBox: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>`,
  sticker: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 3l1.9 5.8h6.1l-4.9 3.6 1.9 5.8-5-3.6-5 3.6 1.9-5.8-4.9-3.6h6.1L12 3z"/></svg>`,
  pageOrder: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><line x1="9" y1="6" x2="20" y2="6"/><line x1="9" y1="12" x2="20" y2="12"/><line x1="9" y1="18" x2="20" y2="18"/><circle cx="4.5" cy="6" r="1.5"/><circle cx="4.5" cy="12" r="1.5"/><circle cx="4.5" cy="18" r="1.5"/></svg>`,
  calendar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
  addPage: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="12" y1="18" x2="12" y2="12"/><line x1="9" y1="15" x2="15" y2="15"/></svg>`,
  editPage: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`,
  camera: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>`,
  guide: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
  studio: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
  spread: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>`,
};

const TOUR_STEPS = [
  {
    title: '① 滚轮与书口顺滑翻页 · 零蓝框误选',
    desc: '现在支持鼠标滚轮上下滚动翻页、按住书角或外侧书口拖拽翻页、以及双指横滑翻页；滑动翻页时绝不会出现廉价网页蓝色全选框。',
    needEdit: false,
  },
  {
    title: '② 编辑框选文字：手账荧光笔与墨水浮签',
    desc: '在剧情笔记、随手批注或便利贴里用鼠标框选任意文字，会自动浮现胡桃木墨水笔刷工具条，可涂斑马暖杏/樱粉/豆绿荧光笔、画红笔波浪线或一键摘录成便利贴！',
    needEdit: false,
  },
  {
    title: '③ 区域分隔卡 & 按区域末尾精准加页',
    desc: '美剧、动漫、月历画报等各区域第一页前均设有厚卡纸「分隔卡」，右侧彩签书签统一贴在分隔卡上；点左侧「加页/分区」可选择直接加在「美剧」或「动漫」区域的最后一页之后！',
    needEdit: false,
  },
  {
    title: '④ 上下分栏独立剧照底纹 & 悬停赏原图',
    desc: '每部作品右上角点「🖼️」可单独更换该栏专属背景（如上半《芙莉莲》与下半《迷宫饭》完全独立互不影响），内置硫酸纸柔雾护眼层保证字迹清晰，悬停「👁️ 赏图」可随时看无遮挡原图！',
    needEdit: false,
  },
  {
    title: '⑤ 左侧「机关盒」：4 款可交互纸艺小机关',
    desc: '点击左侧「机关盒」可往书页贴入：①可抽拉透卡的「硫酸纸剧照插袋」、②沿胶带折痕 3D 掀开的「翻翻卡」、③逐层翻看的「瀑布拉拉卡」、④带锯齿副券的「观影票根腰封夹」！',
    needEdit: false,
  },
];

function renderTourCardHtml(ui) {
  if (ui.tourStep === null || ui.tourStep === undefined) return '';
  const idx = ui.tourStep;
  const step = TOUR_STEPS[idx];
  if (!step) return '';
  return `
    <aside class="tour-floating-card">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <span class="tour-step-badge">新特性导览 ${idx + 1} / ${TOUR_STEPS.length}</span>
        <button class="mini-icon-btn" data-action="tour-close">结束导览 ✕</button>
      </div>
      <div style="font-size:14px; font-weight:700; color:#2b1e16; margin:4px 0;">${escapeHtml(step.title)}</div>
      <p style="font-size:12px; line-height:1.55; color:#524032; margin:0 0 10px;">${escapeHtml(step.desc)}</p>
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <button class="desk-btn" style="padding:4px 10px; font-size:11.5px;" data-action="tour-step" data-delta="-1" ${idx <= 0 ? 'disabled' : ''}>上一步</button>
        <button class="desk-btn primary" style="padding:4px 12px; font-size:11.5px;" data-action="${idx + 1 < TOUR_STEPS.length ? 'tour-step' : 'tour-close'}" data-delta="1">
          ${idx + 1 < TOUR_STEPS.length ? '下一步 →' : '开始体验 ✓'}
        </button>
      </div>
    </aside>
  `;
}

// Align spread index smartly: clicking a Divider Card bookmark ALWAYS places the Divider Card on the LEFT
// and the 1st page of that section on the RIGHT!
function alignSpreadIndexForTarget(targetIdx) {
  const pages = store.state?.pages || [];
  if (!pages.length) return 0;
  const clamped = Math.max(0, Math.min(pages.length - 1, targetIdx));
  if (store.ui.singleMode) return clamped;

  if (pages[clamped]?.pageType === 'divider') {
    return clamped;
  }
  if (clamped > 0 && pages[clamped - 1]?.pageType === 'divider') {
    return clamped - 1;
  }
  const sec = getSectionForPageIndex(store.state, clamped);
  if (sec && sec.dividerIndex >= 0) {
    // Divider is at sec.dividerIndex, 1st page is sec.dividerIndex + 1 (right side of divider spread).
    // Subsequent pages pair as (div+2, div+3), (div+4, div+5)...
    const rel = clamped - (sec.dividerIndex + 2);
    if (rel >= 0) {
      return rel % 2 === 1 ? clamped - 1 : clamped;
    }
  }
  return clamped % 2 === 1 ? clamped - 1 : clamped;
}

// Compute smart next/prev step so section dividers always land cleanly on the left side when encountered!
function computeAdjacentSpreadIndex(currIdx, dir) {
  const pages = store.state?.pages || [];
  const maxIdx = Math.max(0, pages.length - 1);
  if (store.ui.singleMode) {
    return Math.max(0, Math.min(maxIdx, currIdx + (dir === 'next' ? 1 : -1)));
  }
  if (dir === 'next') {
    if (currIdx + 1 < pages.length && pages[currIdx + 1]?.pageType === 'divider') {
      // If right page currently happens to be a divider, step 1 so divider becomes left + its 1st page becomes right!
      return Math.min(maxIdx, currIdx + 1);
    }
    return Math.min(maxIdx, currIdx + 2);
  } else {
    if (currIdx <= 0) return 0;
    const cand = Math.max(0, currIdx - 2);
    if (pages[currIdx - 1]?.pageType === 'divider' && cand < currIdx - 1) {
      return currIdx - 1;
    }
    return cand;
  }
}

// Surgical single-sticker DOM patch: updates ONLY one sticker/craft node so NO other element ever flickers!
function patchSingleStickerDOM(pageId, stickerId) {
  const page = store.state?.pages.find((p) => p.id === pageId);
  const layer = appEl.querySelector(`.collage-layer[data-collage-page="${pageId}"]`);
  if (!page || !layer) {
    renderApp();
    return;
  }
  const temp = document.createElement('div');
  temp.innerHTML = renderCollageLayerHtml(page, store.ui).trim();
  const newLayer = temp.firstElementChild;
  if (!newLayer) return;

  const existingNode = layer.querySelector(`.sticker-node[data-sticker-id="${stickerId}"]`);
  const updatedNode = newLayer.querySelector(`.sticker-node[data-sticker-id="${stickerId}"]`);

  if (existingNode && updatedNode) {
    existingNode.replaceWith(updatedNode);
  } else if (existingNode && !updatedNode) {
    existingNode.remove();
  } else if (!existingNode && updatedNode) {
    layer.appendChild(updatedNode);
  }
  store.ui.justToggledStickerId = null;
}

function clearStickerSelectionInDOM() {
  store.ui.selectedStickerId = null;
  appEl.querySelectorAll('.sticker-node.selected').forEach((el) => {
    el.classList.remove('selected');
    el.querySelector('.sticker-toolbar')?.remove();
  });
}

async function bootstrap() {
  try {
    const auth = await api.authStatus();
    store.auth = auth;
    if (auth.passwordEnabled && !auth.authenticated) {
      renderLockScreen();
      return;
    }
    const data = await api.getState();
    store.state = data;
    store.subscribe(renderApp);
    initStationerySelectionPopover();
    renderApp();
  } catch (err) {
    if (err.message === 'LOCKED') {
      renderLockScreen();
      return;
    }
    appEl.innerHTML = `<div style="padding:40px; text-align:center;">加载失败：${escapeHtml(err.message)}</div>`;
  }
}

function renderLockScreen(errMsg = '') {
  appEl.innerHTML = `
    <div class="modal-backdrop" style="background:#2b1b13;">
      <div class="modal-panel" style="max-width:380px; text-align:center; padding:28px;">
        <div class="dock-logo" style="margin:0 auto 12px; width:50px; height:50px;">${ICONS.book}</div>
        <h2 style="margin:0 0 6px; font-family:var(--font-serif);">私人活页手账本</h2>
        <p style="margin:0 0 16px; font-size:12.5px; color:#6e5e50;">请输入你的私人访问口令打开活页扣</p>
        ${errMsg ? `<div style="color:#c92a2a; font-size:12.5px; margin-bottom:10px;">${escapeHtml(errMsg)}</div>` : ''}
        <form id="unlock-form" style="display:flex; flex-direction:column; gap:10px;">
          <input type="password" class="form-input" id="unlock-pass" placeholder="访问密码..." autofocus required />
          <button type="submit" class="desk-btn primary" style="justify-content:center; padding:10px;">🔓 解锁打开</button>
        </form>
      </div>
    </div>
  `;
  document.getElementById('unlock-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await api.login(document.getElementById('unlock-pass').value);
      bootstrap();
    } catch (err) {
      renderLockScreen(err.message);
    }
  });
}

function applyTurnProgressToDOM(p) {
  if (!turnAnimState) return;
  turnAnimState.progress = p;
  const leaf = document.querySelector('.real-turning-leaf');
  const shadow = document.querySelector('.under-page-shadow');
  if (!leaf) return;

  const isNext = turnAnimState.dir === 'next';
  const deg = isNext ? -p * 180 : p * 180;
  const curlWave = Math.sin(Math.pow(p, 0.82) * Math.PI);
  const skew = (isNext ? 1 : -1) * curlWave * 2.6;

  leaf.style.transform = `rotateY(${deg.toFixed(2)}deg) skewY(${skew.toFixed(2)}deg)`;

  const frontShading = leaf.querySelector('.face-front .leaf-curl-shading');
  const backShading = leaf.querySelector('.face-back .leaf-curl-shading');
  if (frontShading) {
    frontShading.style.setProperty('--sheen-pos', `${Math.round(85 - p * 75)}%`);
    frontShading.style.opacity = String((0.18 + curlWave * 0.65).toFixed(2));
  }
  if (backShading) {
    backShading.style.setProperty('--sheen-pos', `${Math.round(15 + p * 70)}%`);
    backShading.style.opacity = String((0.18 + curlWave * 0.65).toFixed(2));
  }
  if (shadow) {
    shadow.style.opacity = String(Math.max(0, (1 - p) * 0.92).toFixed(2));
  }
}

function animateTurnToCompletion(commitToTarget = true) {
  if (!turnAnimState) return;
  if (rafId) cancelAnimationFrame(rafId);

  const startP = turnAnimState.progress;
  const endP = commitToTarget ? 1 : 0;
  const distance = Math.abs(endP - startP);
  const duration = Math.max(170, Math.round(distance * 580));
  const t0 = performance.now();

  const tick = (now) => {
    if (!turnAnimState) return;
    const raw = Math.min(1, (now - t0) / duration);
    const eased =
      startP === 0 && commitToTarget
        ? raw < 0.35
          ? 2.1 * raw * raw
          : 1 - Math.pow(1 - raw, 2.7) * 0.845
        : 1 - Math.pow(1 - raw, 2.6);
    const p = startP + (endP - startP) * Math.min(1, eased);
    applyTurnProgressToDOM(p);

    if (raw < 1) {
      rafId = requestAnimationFrame(tick);
    } else {
      const finalIdx = commitToTarget ? turnAnimState.toIdx : turnAnimState.fromIdx;
      turnAnimState = null;
      rafId = null;
      store.setUI({ leftIndex: finalIdx });
    }
  };
  rafId = requestAnimationFrame(tick);
}

function turnToIndexWithFlip(targetIdx, explicitDir = null) {
  const pages = store.state?.pages || [];
  const clamped = Math.max(0, Math.min(Math.max(0, pages.length - 1), targetIdx));
  const curr = store.ui.leftIndex;
  if (clamped === curr) return;

  hideSelectionPopover();
  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }

  const dir = explicitDir || (clamped > curr ? 'next' : 'prev');
  turnAnimState = { dir, fromIdx: curr, toIdx: clamped, progress: 0, interactive: false };
  store.ui.selectedStickerId = null;
  renderApp();
  applyTurnProgressToDOM(0.01);
  animateTurnToCompletion(true);
}

// Append page(s) to the end of a specific section (right after that section's last page, BEFORE the next divider!)
function insertPagesIntoSection(sectionId = null, count = 1) {
  const num = Math.max(1, Math.min(30, count));
  const sections = getBinderSections(store.state);
  const currSec =
    (sectionId ? sections.find((s) => s.id === sectionId) : null) ||
    getSectionForPageIndex(store.state, store.ui.leftIndex) ||
    sections[sections.length - 1];

  const refPage =
    currSec?.contentPages?.[currSec.contentPages.length - 1] ||
    store.state.pages.find((p) => p.pageType === 'tracker');

  let tplId = refPage?.entries?.[0]?.templateId;
  if (!tplId) {
    tplId = currSec?.name?.includes('漫') ? 'tpl-anime' : 'tpl-drama';
  }
  const tpl = store.state.templates.find((t) => t.id === tplId) || store.state.templates[0];
  const insertAt = currSec ? currSec.insertAfterIndex : store.state.pages.length;

  store.mutate((s) => {
    const newPages = [];
    for (let i = 0; i < num; i++) {
      const secPageNum = (currSec?.contentPages?.length || 0) + i + 1;
      const pageType = refPage?.pageType === 'scrapbook' ? 'scrapbook' : 'tracker';
      newPages.push({
        id: uid('page'),
        title: `${currSec?.name || '活页'} · 续页 ${secPageNum}`,
        pageType,
        pageSize: 'full',
        paperStyle: refPage?.paperStyle || (currSec?.name?.includes('漫') ? 'cream-dot' : 'cream-plain'),
        holeReinforcements: {},
        entries:
          pageType === 'tracker'
            ? [
                {
                  id: uid('entry'),
                  templateId: tpl.id,
                  title: '',
                  startDate: todayISO().slice(0, 7).replace('-', '.'),
                  endDate: '',
                  rating: 0,
                  totalEpisodes: tpl.defaultTotalEpisodes || 12,
                  gridColumns: tpl.gridColumns || 10,
                  dotColor: tpl.defaultDotColor || '#4c6ef5',
                  status: 'watching',
                  fieldValues: {},
                  extraFields: [],
                  marginNote: '',
                  episodes: {},
                  moments: [],
                },
              ]
            : [],
        stickers: [],
      });
    }
    s.pages.splice(insertAt, 0, ...newPages);
  });

  turnToIndexWithFlip(alignSpreadIndexForTarget(insertAt), 'next');
}

function buildEmptyRightBackingHtml() {
  const currSec = getSectionForPageIndex(store.state, store.ui.leftIndex);
  const secLabel = currSec?.name ? `「${escapeHtml(currSec.name)}」区` : '手账本';
  return `
    <div class="page-slot right-slot">
      <div class="backing-sheet"></div>
      <article class="loose-page paper-cream-dot" style="align-items:center; justify-content:center; text-align:center; color:#7c6c5e;">
        <div style="max-width:220px;">
          <div style="font-size:13px; font-weight:600; margin-bottom:8px;">活页本末页留白</div>
          <div style="display:flex; flex-direction:column; gap:7px;">
            <button class="desk-btn primary" style="justify-content:center;" data-action="quick-add-one-page">＋ 在${secLabel}末尾加新页</button>
            <button class="desk-btn" style="justify-content:center;" data-action="open-new-page" data-mode="divider">🗂️ 新增区域分隔卡</button>
          </div>
        </div>
      </article>
    </div>
  `;
}

function renderApp() {
  const { state, ui } = store;
  if (!state) return;

  const pages = state.pages || [];
  if (ui.leftIndex >= pages.length) ui.leftIndex = Math.max(0, pages.length - 1);

  const ringClass = `ring-${state.settings.ringColor || 'silver'}`;
  const coverClass = `cover-${state.settings.coverTheme || 'espresso-leather'}`;
  const handClass = `hand-${state.settings.handFont || 'wenkai'}`;
  const isNarrowBook = state.settings.pageWidth === 'narrow';
  const bookWidthClass = isNarrowBook ? 'book-narrow' : 'book-wide';

  const ringColors = {
    silver: { s1: '#6c6963', s2: '#ffffff', s3: '#b8b4ae', s4: '#4e4b47' },
    brass: { s1: '#70511d', s2: '#fff3c4', s3: '#c89b44', s4: '#4c3510' },
    'matte-black': { s1: '#18191c', s2: '#6b6f76', s3: '#32353a', s4: '#101113' },
  };
  const rc = ringColors[state.settings.ringColor || 'silver'] || ringColors.silver;

  const spineHtml = `
    <div class="binder-spine ${ringClass}">
      <div class="binder-baseplate"></div>
      ${RING_Y_POSITIONS.map(
        (y, idx) => `
        <div class="metal-ring-hoop" style="top:${y}%">
          <svg viewBox="0 0 44 16" fill="none">
            <defs>
              <linearGradient id="rg-${idx}" x1="0" y1="0" x2="44" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="${rc.s4}" />
                <stop offset="18%" stop-color="${rc.s3}" />
                <stop offset="48%" stop-color="${rc.s2}" />
                <stop offset="82%" stop-color="${rc.s3}" />
                <stop offset="100%" stop-color="${rc.s4}" />
              </linearGradient>
            </defs>
            <path d="M 2.5 11.5 Q 22 2.2 41.5 11.5" stroke="url(#rg-${idx})" stroke-width="5.2" stroke-linecap="round" />
            <path d="M 5 10.2 Q 22 1.8 39 10.2" stroke="rgba(255,255,255,0.55)" stroke-width="1.3" stroke-linecap="round" />
          </svg>
        </div>
      `
      ).join('')}
    </div>
  `;

  let spreadInnerHtml = '';
  let turningOverlayHtml = '';

  if (ui.singleMode) {
    const baseIdx = turnAnimState ? turnAnimState.toIdx : ui.leftIndex;
    spreadInnerHtml = `
      ${spineHtml}
      ${pages[baseIdx] ? renderLoosePageHtml(pages[baseIdx], baseIdx, 'right') : ''}
    `;
    if (turnAnimState) {
      const frontPage = pages[turnAnimState.fromIdx];
      if (frontPage) {
        turningOverlayHtml = `
          <div class="real-turning-leaf turn-${turnAnimState.dir}">
            <div class="leaf-face face-front">
              ${renderLoosePageHtml(frontPage, turnAnimState.fromIdx, 'right', { sheetOnly: true, isClone: true })}
              <div class="leaf-curl-shading"></div>
            </div>
          </div>
        `;
      }
    }
  } else if (!turnAnimState) {
    const leftP = pages[ui.leftIndex];
    const rightP = pages[ui.leftIndex + 1];
    spreadInnerHtml = `
      ${leftP ? renderLoosePageHtml(leftP, ui.leftIndex, 'left') : `<div class="page-slot left-slot"><div class="backing-sheet"></div></div>`}
      ${spineHtml}
      ${rightP ? renderLoosePageHtml(rightP, ui.leftIndex + 1, 'right') : buildEmptyRightBackingHtml()}
    `;
  } else if (turnAnimState.dir === 'next') {
    const staticLeftP = pages[turnAnimState.fromIdx];
    const revealedRightP = pages[turnAnimState.toIdx + 1];
    const turningFrontP = pages[turnAnimState.fromIdx + 1] || pages[turnAnimState.fromIdx];
    const turningBackP = pages[turnAnimState.toIdx];

    spreadInnerHtml = `
      ${staticLeftP ? renderLoosePageHtml(staticLeftP, turnAnimState.fromIdx, 'left', { isClone: true }) : `<div class="page-slot left-slot"><div class="backing-sheet"></div></div>`}
      ${spineHtml}
      ${revealedRightP ? renderLoosePageHtml(revealedRightP, turnAnimState.toIdx + 1, 'right', { isClone: true }) : buildEmptyRightBackingHtml()}
    `;
    turningOverlayHtml = `
      <div class="under-page-shadow shadow-right"></div>
      <div class="real-turning-leaf turn-next">
        <div class="leaf-face face-front">
          ${renderLoosePageHtml(turningFrontP, turnAnimState.fromIdx + 1, 'right', { sheetOnly: true, isClone: true })}
          <div class="leaf-curl-shading"></div>
        </div>
        <div class="leaf-face face-back">
          ${turningBackP ? renderLoosePageHtml(turningBackP, turnAnimState.toIdx, 'left', { sheetOnly: true, isClone: true }) : ''}
          <div class="leaf-curl-shading"></div>
        </div>
      </div>
    `;
  } else {
    const revealedLeftP = pages[turnAnimState.toIdx];
    const staticRightP = pages[turnAnimState.fromIdx + 1];
    const turningFrontP = pages[turnAnimState.fromIdx];
    const turningBackP = pages[turnAnimState.toIdx + 1] || pages[turnAnimState.toIdx];

    spreadInnerHtml = `
      ${revealedLeftP ? renderLoosePageHtml(revealedLeftP, turnAnimState.toIdx, 'left', { isClone: true }) : `<div class="page-slot left-slot"><div class="backing-sheet"></div></div>`}
      ${spineHtml}
      ${staticRightP ? renderLoosePageHtml(staticRightP, turnAnimState.fromIdx + 1, 'right', { isClone: true }) : buildEmptyRightBackingHtml()}
    `;
    turningOverlayHtml = `
      <div class="under-page-shadow shadow-left"></div>
      <div class="real-turning-leaf turn-prev">
        <div class="leaf-face face-front">
          ${renderLoosePageHtml(turningFrontP, turnAnimState.fromIdx, 'left', { sheetOnly: true, isClone: true })}
          <div class="leaf-curl-shading"></div>
        </div>
        <div class="leaf-face face-back">
          ${renderLoosePageHtml(turningBackP, turnAnimState.toIdx + 1, 'right', { sheetOnly: true, isClone: true })}
          <div class="leaf-curl-shading"></div>
        </div>
      </div>
    `;
  }

  const displayIdx = turnAnimState ? turnAnimState.toIdx : ui.leftIndex;
  const activeSec = getSectionForPageIndex(state, displayIdx);

  const tabsHtml = pages
    .map((p, idx) => {
      if (!p.tabLabel) return '';
      const isDivider = p.pageType === 'divider';
      const isActive = isDivider
        ? activeSec?.id === p.id
        : ui.singleMode
        ? idx === displayIdx
        : idx === displayIdx || idx === displayIdx + 1;
      const shapeId = resolveBookmarkShapeId(p);
      const hoverHint = isDivider
        ? `分隔卡：${p.tabLabel}区 · ${p.title}`
        : `${p.tabLabel} · ${p.title}`;
      return `
        <div
          class="bookmark-charm-tab ${isActive ? 'active' : ''} ${isDivider ? 'is-divider-tab' : ''}"
          data-action="jump-index"
          data-index="${idx}"
          title="翻到：${escapeHtml(hoverHint)}"
        >
          ${renderBookmarkCharmSvg(shapeId, p.tabLabel, String(idx), isDivider)}
          <span class="charm-hover-tag">${escapeHtml(hoverHint)}</span>
        </div>
      `;
    })
    .join('');

  const canNext = ui.singleMode ? displayIdx + 1 < pages.length : displayIdx + 1 < pages.length;
  const nextTarget = computeAdjacentSpreadIndex(displayIdx, 'next');

  appEl.innerHTML = `
    <div class="app-workspace ${handClass}">
      <nav class="stationery-dock" aria-label="文具侧栏">
        <div class="dock-top">
          <div class="dock-logo" data-action="open-studio" data-tab="appearance" title="手账书衣与金属环外观">
            ${ICONS.book}
          </div>
          <div class="dock-divider"></div>

          <button class="dock-item ${ui.activeDrawer === 'pet' ? 'active' : ''}" data-action="toggle-drawer" data-drawer="pet" title="贴半透明便利贴">
            ${ICONS.petNote}
            <span>透明贴</span>
          </button>

          <button class="dock-item ${ui.activeDrawer === 'crafts' ? 'active' : ''}" data-action="toggle-drawer" data-drawer="crafts" title="手账互动小机关盒（硫酸纸插袋 / 3D翻翻卡 / 瀑布卡 / 票根夹）">
            ${ICONS.craftBox}
            <span>机关盒</span>
          </button>

          <button class="dock-item ${ui.activeDrawer === 'stickers' ? 'active' : ''}" data-action="toggle-drawer" data-drawer="stickers" title="贴纸与胶带盒">
            ${ICONS.sticker}
            <span>贴纸盒</span>
          </button>

          <button class="dock-item ${ui.activeDrawer === 'pages' ? 'active' : ''}" data-action="toggle-drawer" data-drawer="pages" title="展开全书目录与隔档板，拖动编排每一页顺序或单独删页">
            ${ICONS.pageOrder}
            <span>页序</span>
          </button>

          <button class="dock-item" data-action="open-new-page" data-mode="page" title="按区域末尾加新页 / 插入区域分隔卡">
            ${ICONS.addPage}
            <span>加页/分区</span>
          </button>

          <button class="dock-item" data-action="open-quick-moment" title="区间打卡并贴剧照/便利贴">
            ${ICONS.camera}
            <span>贴剧照</span>
          </button>

          <button class="dock-item" data-action="quick-Jump-cal" title="翻到观影追番月历页">
            ${ICONS.calendar}
            <span>月历页</span>
          </button>

          <div class="dock-divider"></div>

          <button class="dock-item ${ui.editMode ? 'edit-active' : ''}" data-action="toggle-edit-mode" title="开启/关闭内页编辑态（单栏背景、改集数、增删字段）">
            ${ICONS.editPage}
            <span>${ui.editMode ? '完成' : '编辑页'}</span>
          </button>

          <button class="dock-item" data-action="open-studio" data-tab="templates" title="模板工坊、书衣外观与密码备份">
            ${ICONS.studio}
            <span>工坊</span>
          </button>
        </div>

        <div class="dock-bottom">
          <button class="dock-item ${ui.tourStep !== null ? 'active' : ''}" data-action="tour-start" title="查看新特性 5 步快速导览">
            ${ICONS.guide}
            <span>导览</span>
          </button>
          <button class="dock-item ${!ui.singleMode ? 'active' : ''}" data-action="toggle-single-mode" title="切换摊开双页 / 单页模式">
            ${ICONS.spread}
            <span>${ui.singleMode ? '单页' : '摊开'}</span>
          </button>
          <div class="dock-save-dot" title="${escapeHtml(ui.saveStatus)}">已存</div>
        </div>
      </nav>

      ${renderStationeryTrayHtml()}

      <main class="binder-stage">
        <div class="binder-wrapper ${bookWidthClass} ${ui.singleMode ? 'is-single-wrap' : ''}">
          <div class="binder-cover ${coverClass}">
            <div class="binder-stitching">
              <div class="binder-spread ${ui.singleMode ? 'single-mode' : ''}">
                ${spreadInnerHtml}
                ${turningOverlayHtml}

                <nav class="index-tabs-rail" aria-label="纸边融合侧边索引签">
                  ${tabsHtml}
                  <div class="bookmark-charm-tab add-tab-clip" data-action="open-new-page" data-mode="page" title="按区域加新页或插入新分隔卡">
                    ${renderAddPagePaperclipSvg()}
                    <span class="charm-hover-tag">＋ 按区域加页 / 分隔卡</span>
                  </div>
                </nav>
              </div>
            </div>

            <div class="spread-nav-footer">
              <button class="nav-turn-btn" data-action="turn-adj" data-dir="prev" ${displayIdx <= 0 ? 'disabled' : ''}>
                ◀ 上一页
              </button>
              <div class="footer-center-group">
                <span>
                  ${activeSec?.dividerPage ? `${escapeHtml(activeSec.name)}区 · ` : ''}P.${displayIdx + 1}${!ui.singleMode && displayIdx + 1 < pages.length ? `–${displayIdx + 2}` : ''} / ${pages.length}
                </span>
                <button class="quick-add-page-btn" data-action="toggle-book-width" title="统一切换整本手账为宽页或修长窄页版型">
                  📐 ${isNarrowBook ? '当前：窄页本（切宽页）' : '当前：宽页本（切窄页）'}
                </button>
                <button class="quick-add-page-btn" data-action="quick-add-one-page" title="直接在当前所在区域最后一页之后补充新页">＋ 本区续页</button>
                <button class="quick-add-page-btn" data-action="open-new-page" data-mode="divider" title="插入新的区域分隔卡并挂载书签">🗂️ 加分隔卡</button>
              </div>
              <button class="nav-turn-btn" data-action="turn-adj" data-dir="next" ${!canNext || nextTarget === displayIdx ? 'disabled' : ''}>
                下一页 ▶
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>

    ${renderTourCardHtml(ui)}
    ${renderModalHtml()}
  `;

  store.ui.justToggledStickerId = null;
}

/* =========================================================
   FLOATING STATIONERY INK & HIGHLIGHTER SELECTION POPOVER
   (编辑文字框选时浮现胡桃木黄铜墨水笔刷工具条，告别廉价网页默认蓝！)
   ========================================================= */
let inkPopoverEl = null;
let activeInputSelTarget = null;

function initStationerySelectionPopover() {
  if (inkPopoverEl) return;
  inkPopoverEl = document.createElement('div');
  inkPopoverEl.id = 'ink-selection-popover';
  inkPopoverEl.className = 'ink-selection-popover hidden';
  document.body.appendChild(inkPopoverEl);

  inkPopoverEl.addEventListener('mousedown', (e) => {
    // Keep focus & text selection intact while clicking pen buttons!
    e.preventDefault();
    e.stopPropagation();
    const btn = e.target.closest('[data-ink-cmd]');
    if (!btn) return;
    applyInkSelectionCommand(btn.dataset.inkCmd);
  });

  document.addEventListener('selectionchange', scheduleSelectionPopoverCheck);
  document.addEventListener('mouseup', () => setTimeout(scheduleSelectionPopoverCheck, 15));
  document.addEventListener('keyup', scheduleSelectionPopoverCheck);
}

let selCheckTimer = null;
function scheduleSelectionPopoverCheck() {
  if (selCheckTimer) clearTimeout(selCheckTimer);
  selCheckTimer = setTimeout(updateSelectionPopoverPosition, 20);
}

function hideSelectionPopover() {
  activeInputSelTarget = null;
  if (inkPopoverEl) inkPopoverEl.classList.add('hidden');
}

function updateSelectionPopoverPosition() {
  if (!inkPopoverEl || store.ui.modal || turnAnimState) {
    hideSelectionPopover();
    return;
  }

  const activeEl = document.activeElement;

  // Case 1: Selection inside <input type="text"> or <textarea> on a journal page
  if (
    (activeEl instanceof HTMLInputElement || activeEl instanceof HTMLTextAreaElement) &&
    activeEl.closest('.loose-page') &&
    typeof activeEl.selectionStart === 'number' &&
    activeEl.selectionEnd > activeEl.selectionStart
  ) {
    const selectedStr = activeEl.value.slice(activeEl.selectionStart, activeEl.selectionEnd).trim();
    if (!selectedStr) {
      hideSelectionPopover();
      return;
    }
    activeInputSelTarget = activeEl;
    const r = activeEl.getBoundingClientRect();
    inkPopoverEl.innerHTML = `
      <span class="ink-pop-nib">✒️ 墨水选区</span>
      <button type="button" data-ink-cmd="quote-cn" title="加上直角引号">「引」</button>
      <button type="button" data-ink-cmd="book-quote" title="加上书名号">《名》</button>
      <button type="button" data-ink-cmd="clip-to-pet" title="将所选文字摘录为一张便利贴">📌 摘成便签</button>
      <button type="button" data-ink-cmd="copy-sel" title="复制所选文字">复制</button>
    `;
    positionPopoverAboveRect(r.left + Math.min(80, r.width * 0.35), r.top);
    return;
  }

  // Case 2: Selection inside rich handwritten [contenteditable="true"] note area
  const sel = window.getSelection();
  if (!sel || sel.isCollapsed || !sel.rangeCount) {
    hideSelectionPopover();
    return;
  }
  const range = sel.getRangeAt(0);
  const text = sel.toString().trim();
  if (!text) {
    hideSelectionPopover();
    return;
  }
  const anchorEl =
    range.commonAncestorContainer.nodeType === Node.ELEMENT_NODE
      ? range.commonAncestorContainer
      : range.commonAncestorContainer.parentElement;
  const richHost = anchorEl?.closest?.('.rich-hand-editable');
  if (!richHost) {
    hideSelectionPopover();
    return;
  }

  activeInputSelTarget = null;
  const rect = range.getBoundingClientRect();
  if (!rect.width && !rect.height) {
    hideSelectionPopover();
    return;
  }

  inkPopoverEl.innerHTML = `
    <span class="ink-pop-nib" title="斑马温和荧光笔与钢笔标注">🖋️</span>
    <button type="button" class="hl-dot amber" data-ink-cmd="hl-amber" title="涂暖杏黄荧光笔">杏黄</button>
    <button type="button" class="hl-dot rose" data-ink-cmd="hl-rose" title="涂樱花粉荧光笔">樱粉</button>
    <button type="button" class="hl-dot mint" data-ink-cmd="hl-mint" title="涂豆绿荧光笔">豆绿</button>
    <button type="button" class="hl-dot sky" data-ink-cmd="hl-sky" title="涂晴空蓝荧光笔">晴蓝</button>
    <span class="ink-pop-sep"></span>
    <button type="button" data-ink-cmd="ink-wavy" title="画朱砂红波浪重点线">〰 波浪</button>
    <button type="button" data-ink-cmd="quote-cn" title="加台词引号">「 」</button>
    <button type="button" data-ink-cmd="clip-to-pet" title="摘录成一张半透明便利贴">📌 摘便签</button>
    <button type="button" data-ink-cmd="clear-mark" title="擦除所选文字的荧光笔标记">擦除</button>
  `;
  positionPopoverAboveRect(rect.left + rect.width / 2, rect.top);
}

function positionPopoverAboveRect(centerX, topY) {
  inkPopoverEl.classList.remove('hidden');
  const pw = inkPopoverEl.offsetWidth || 290;
  const ph = inkPopoverEl.offsetHeight || 34;
  const left = Math.max(12, Math.min(window.innerWidth - pw - 12, centerX - pw / 2));
  const top = topY - ph - 10 < 8 ? topY + 26 : topY - ph - 10;
  inkPopoverEl.style.left = `${Math.round(left)}px`;
  inkPopoverEl.style.top = `${Math.round(top)}px`;
}

function applyInkSelectionCommand(cmd) {
  // Handle <input> / <textarea> commands
  if (activeInputSelTarget) {
    const el = activeInputSelTarget;
    const s = el.selectionStart;
    const e = el.selectionEnd;
    const picked = el.value.slice(s, e);
    if (!picked) return;

    if (cmd === 'copy-sel') {
      navigator.clipboard?.writeText(picked);
      hideSelectionPopover();
      return;
    }
    if (cmd === 'clip-to-pet') {
      const pageEl = el.closest('.loose-page');
      if (pageEl?.dataset.pageId) spawnClippedPetNote(pageEl.dataset.pageId, picked);
      hideSelectionPopover();
      return;
    }
    const wrapped = cmd === 'book-quote' ? `《${picked}》` : `「${picked}」`;
    el.setRangeText(wrapped, s, e, 'select');
    el.dispatchEvent(new Event('input', { bubbles: true }));
    hideSelectionPopover();
    return;
  }

  // Handle [contenteditable="true"] rich hand-note commands
  const sel = window.getSelection();
  if (!sel || sel.isCollapsed || !sel.rangeCount) return;
  const range = sel.getRangeAt(0);
  const anchorEl =
    range.commonAncestorContainer.nodeType === Node.ELEMENT_NODE
      ? range.commonAncestorContainer
      : range.commonAncestorContainer.parentElement;
  const richHost = anchorEl?.closest?.('.rich-hand-editable');
  if (!richHost) return;

  const plainSelected = sel.toString();
  if (!plainSelected.trim()) return;

  if (cmd === 'clip-to-pet') {
    const pageEl = richHost.closest('.loose-page');
    if (pageEl?.dataset.pageId) spawnClippedPetNote(pageEl.dataset.pageId, plainSelected.trim());
    sel.collapseToEnd();
    hideSelectionPopover();
    return;
  }

  if (cmd === 'clear-mark') {
    const textNode = document.createTextNode(plainSelected);
    range.deleteContents();
    range.insertNode(textNode);
    // If parent itself is a <mark> or <span class="ink-..."> that now matches, unwrap it cleanly
    const p = textNode.parentElement;
    if (p && p !== richHost && (p.tagName === 'MARK' || p.tagName === 'SPAN')) {
      p.replaceWith(...p.childNodes);
    }
    syncRichEditableToStore(richHost);
    sel.removeAllRanges();
    hideSelectionPopover();
    return;
  }

  if (cmd === 'quote-cn') {
    const textNode = document.createTextNode(`「${plainSelected}」`);
    range.deleteContents();
    range.insertNode(textNode);
    syncRichEditableToStore(richHost);
    sel.removeAllRanges();
    hideSelectionPopover();
    return;
  }

  // Highlighter or Wavy Red Ink
  const wrapper = document.createElement(cmd.startsWith('hl-') ? 'mark' : 'span');
  wrapper.className = cmd;
  wrapper.textContent = plainSelected;
  range.deleteContents();
  range.insertNode(wrapper);
  syncRichEditableToStore(richHost);
  sel.removeAllRanges();
  hideSelectionPopover();
}

function spawnClippedPetNote(pageId, text) {
  const p = store.state?.pages.find((x) => x.id === pageId);
  if (!p) return;
  if (!p.stickers) p.stickers = [];
  const st = {
    id: uid('pet'),
    kind: 'pet-note',
    iconType: 'quill',
    collapsed: false,
    content: `摘录：「<mark class="hl-amber">${escapeHtml(text)}</mark>」`,
    color: PET_NOTE_THEMES.quill.bg,
    x: 48,
    y: 78,
    scale: 0.96,
    rotation: -1.2,
    zIndex: (p.stickers.length || 0) + 10,
  };
  p.stickers.push(st);
  store.ui.justToggledStickerId = st.id;
  store.scheduleSave();
  patchSingleStickerDOM(pageId, st.id);
}

function syncRichEditableToStore(el) {
  const bind = el.dataset.richBind;
  if (!bind) return;
  const page = store.state?.pages.find((p) => p.id === el.dataset.pageId);
  if (!page) return;
  const cleaned = sanitizeRichHandHtml(el.innerHTML);

  if (bind === 'sticker-text') {
    const st = page.stickers?.find((s) => s.id === el.dataset.stickerId);
    if (st) {
      st.content = cleaned;
      store.scheduleSave();
    }
    return;
  }

  if (bind === 'craft-inside') {
    const st = page.stickers?.find((s) => s.id === el.dataset.stickerId);
    if (st) {
      st.insideText = cleaned;
      store.scheduleSave();
    }
    return;
  }

  const entry = page.entries?.find((en) => en.id === el.dataset.entryId);
  if (!entry) return;

  if (bind === 'entry-prop') {
    entry[el.dataset.prop] = cleaned;
    store.scheduleSave();
  } else if (bind === 'entry-field') {
    if (!entry.fieldValues) entry.fieldValues = {};
    entry.fieldValues[el.dataset.fieldId] = cleaned;
    store.scheduleSave();
  }
}

/* =========================================================
   EVENT DELEGATION (Zero-Flicker Surgical DOM Updates!)
   ========================================================= */

appEl.addEventListener('input', (e) => {
  const t = e.target;
  if (!(t instanceof HTMLElement)) return;

  if (t.classList.contains('rich-hand-editable')) {
    syncRichEditableToStore(t);
    return;
  }

  // Live range sliders inside Card Background Modal
  if (t.dataset.action === 'slide-card-bg-veil' || t.dataset.action === 'slide-card-bg-posy') {
    const page = store.state?.pages.find((p) => p.id === t.dataset.pageId);
    const entry = page?.entries?.find((en) => en.id === t.dataset.entryId);
    if (!entry) return;
    if (!entry.cardBg) entry.cardBg = { url: '', mode: 'vellum', veil: 0.78, posY: 50 };
    if (t.dataset.action === 'slide-card-bg-veil') {
      entry.cardBg.veil = Number((Number(t.value) / 100).toFixed(2));
    } else {
      entry.cardBg.posY = Number(t.value);
    }
    const labelStrong = t.parentElement?.querySelector('label strong');
    if (labelStrong) labelStrong.textContent = `${t.value}%`;
    const layer = appEl.querySelector(`.tracker-card[data-entry-id="${entry.id}"] .entry-bg-layer`);
    if (layer) {
      layer.style.setProperty('--bg-veil', String(entry.cardBg.veil));
      layer.style.setProperty('--bg-posy', `${entry.cardBg.posY}%`);
    }
    store.scheduleSave();
    return;
  }

  // Craft sub-image captions inside Craft Edit Modal
  if (t.dataset.craftCap !== undefined && store.ui.modal?.type === 'craft-edit') {
    const { pageId, stickerId } = store.ui.modal.payload;
    const p = store.state?.pages.find((x) => x.id === pageId);
    const st = p?.stickers?.find((x) => x.id === stickerId);
    const idx = Number(t.dataset.craftCap);
    const list = st?.kind === 'craft-pocket' ? st.cards : st?.frames;
    if (list?.[idx]) {
      list[idx].caption = t.value;
      store.scheduleSave();
    }
    return;
  }

  const bind = t.dataset.bind;
  if (!bind) {
    if (t.dataset.stagedCap !== undefined && store.ui.modal?.type === 'moment') {
      const idx = Number(t.dataset.stagedCap);
      const img = store.ui.modal.payload.images?.[idx];
      if (img) img.caption = t.value;
    }
    return;
  }

  const pageId = t.dataset.pageId;
  const page = store.state?.pages.find((p) => p.id === pageId);
  if (!page) return;

  if (bind === 'page-title') {
    page.title = t.value;
    store.scheduleSave();
    return;
  }

  if (bind === 'section-name') {
    page.sectionName = t.value;
    if (page.tabLabel !== undefined) page.tabLabel = t.value.slice(0, 6);
    store.scheduleSave();
    return;
  }

  if (bind === 'section-quote') {
    page.sectionQuote = t.value;
    store.scheduleSave();
    return;
  }

  const entryId = t.dataset.entryId;
  const entry = page.entries?.find((en) => en.id === entryId);
  if (!entry) return;

  if (bind === 'entry-prop') {
    entry[t.dataset.prop] = t.value;
    store.scheduleSave();
  } else if (bind === 'entry-field') {
    if (!entry.fieldValues) entry.fieldValues = {};
    entry.fieldValues[t.dataset.fieldId] = t.value;
    store.scheduleSave();
  }
});

appEl.addEventListener('focusout', (e) => {
  const t = e.target;
  if (!(t instanceof HTMLInputElement) || !t.dataset.linkCapable) return;
  const page = store.state?.pages.find((p) => p.id === t.dataset.pageId);
  const entry = page?.entries?.find((en) => en.id === t.dataset.entryId);
  const fid = t.dataset.fieldId;
  const info = parseFieldLinkInfo(entry?.fieldValues?.[fid] || t.value, entry?.fieldLinks?.[fid] || '');
  if (info.hasLink || store.ui.editingLinkFieldKey) {
    setTimeout(() => {
      store.setUI({ editingLinkFieldKey: null });
    }, 120);
  }
});

appEl.addEventListener('keydown', (e) => {
  const t = e.target;
  if (e.key === 'Enter' && t instanceof HTMLInputElement && t.dataset.linkCapable) {
    e.preventDefault();
    t.blur();
  }
});

appEl.addEventListener('click', async (e) => {
  if (Date.now() < suppressNextClickUntil) {
    e.preventDefault();
    e.stopPropagation();
    return;
  }

  const btn = e.target.closest('[data-action]');
  if (!btn) {
    if (!e.target.closest('.sticker-node') && !e.target.closest('.stationery-tray') && !e.target.closest('.stationery-dock')) {
      if (store.ui.selectedStickerId) clearStickerSelectionInDOM();
      if (store.ui.activeDrawer) store.setUI({ activeDrawer: null });
    }
    return;
  }

  const action = btn.dataset.action;

  if (action === 'close-modal-backdrop' && e.target !== btn) return;
  if (action === 'close-modal' || action === 'close-modal-backdrop') {
    store.setUI({ modal: null });
    return;
  }

  if (action === 'toggle-drawer') {
    const which = btn.dataset.drawer;
    store.setUI({
      activeDrawer: store.ui.activeDrawer === which ? null : which,
      pendingDeletePageId: null,
    });
    return;
  }

  if (action === 'close-drawer') {
    store.setUI({ activeDrawer: null, pendingDeletePageId: null });
    return;
  }

  if (action === 'drawer-ask-del-page') {
    e.stopPropagation();
    const pid = btn.dataset.pageId;
    store.setUI({ pendingDeletePageId: pid });
    setTimeout(() => {
      if (store.ui.pendingDeletePageId === pid) {
        store.setUI({ pendingDeletePageId: null });
      }
    }, 3500);
    return;
  }

  if (action === 'drawer-confirm-del-page') {
    e.stopPropagation();
    const pid = btn.dataset.pageId;
    store.mutate((s, ui) => {
      if (s.pages.length <= 1) return;
      s.pages = s.pages.filter((p) => p.id !== pid);
      ui.pendingDeletePageId = null;
      ui.leftIndex = Math.max(0, Math.min(ui.leftIndex, s.pages.length - 1));
    });
    return;
  }

  if (action === 'toggle-edit-mode') {
    store.setUI({ editMode: !store.ui.editMode, activeDrawer: null });
    return;
  }

  /* ---------- Per-Entry Independent Card Background ---------- */
  if (action === 'open-card-bg') {
    store.setUI({
      activeDrawer: null,
      modal: { type: 'card-bg', payload: { pageId: btn.dataset.pageId, entryId: btn.dataset.entryId } },
    });
    return;
  }

  if (action === 'pick-preset-card-bg') {
    store.mutate((s) => {
      const p = s.pages.find((x) => x.id === btn.dataset.pageId);
      const en = p?.entries?.find((x) => x.id === btn.dataset.entryId);
      if (!en) return;
      en.cardBg = {
        url: btn.dataset.url,
        mode: en.cardBg?.mode || 'vellum',
        veil: en.cardBg?.veil ?? 0.78,
        posY: en.cardBg?.posY ?? 50,
      };
    });
    return;
  }

  if (action === 'set-card-bg-mode') {
    store.mutate((s) => {
      const p = s.pages.find((x) => x.id === btn.dataset.pageId);
      const en = p?.entries?.find((x) => x.id === btn.dataset.entryId);
      if (!en) return;
      if (!en.cardBg) en.cardBg = { url: '', mode: 'vellum', veil: 0.78, posY: 50 };
      en.cardBg.mode = btn.dataset.mode;
    });
    return;
  }

  if (action === 'clear-card-bg') {
    store.mutate((s, ui) => {
      const p = s.pages.find((x) => x.id === btn.dataset.pageId);
      const en = p?.entries?.find((x) => x.id === btn.dataset.entryId);
      if (en) delete en.cardBg;
      ui.modal = null;
    });
    return;
  }

  /* ---------- 4 Interactive Paper Crafting Mechanisms ---------- */
  if (action === 'place-craft') {
    const preset = CRAFT_PRESETS.find((c) => c.id === btn.dataset.craftId);
    const visible = getVisiblePages();
    const targetPage =
      visible.find((p) => p.id === store.ui.selectedStickerPageId) ||
      visible.find((p) => p.pageType !== 'divider') ||
      visible[0];
    if (!preset || !targetPage) return;

    const newCraft = {
      id: uid('craft'),
      ...preset.defaultData(),
      x: 52 + Math.round((Math.random() - 0.5) * 18),
      y: 58 + Math.round((Math.random() - 0.5) * 16),
      scale: 0.96,
      rotation: Number(((Math.random() - 0.5) * 3).toFixed(1)),
      zIndex: (targetPage.stickers?.length || 0) + 10,
    };

    store.mutate((s, ui) => {
      const p = s.pages.find((x) => x.id === targetPage.id);
      if (!p.stickers) p.stickers = [];
      p.stickers.push(newCraft);
      ui.activeDrawer = null;
    });
    return;
  }

  if (action === 'craft-pocket-toggle') {
    e.stopPropagation();
    const { pageId, stickerId } = btn.dataset;
    const p = store.state.pages.find((x) => x.id === pageId);
    const st = p?.stickers?.find((x) => x.id === stickerId);
    if (!st) return;
    st.pulledOut = !st.pulledOut;
    store.scheduleSave();
    patchSingleStickerDOM(pageId, stickerId);
    return;
  }

  if (action === 'craft-pocket-cycle') {
    e.stopPropagation();
    const { pageId, stickerId } = btn.dataset;
    const p = store.state.pages.find((x) => x.id === pageId);
    const st = p?.stickers?.find((x) => x.id === stickerId);
    if (!st || !st.cards?.length) return;
    st.activeCardIdx = ((st.activeCardIdx || 0) + 1) % st.cards.length;
    st.pulledOut = true;
    store.scheduleSave();
    patchSingleStickerDOM(pageId, stickerId);
    return;
  }

  if (action === 'craft-flip-toggle') {
    e.stopPropagation();
    const { pageId, stickerId } = btn.dataset;
    const p = store.state.pages.find((x) => x.id === pageId);
    const st = p?.stickers?.find((x) => x.id === stickerId);
    if (!st) return;
    st.flipped = !st.flipped;
    store.scheduleSave();
    patchSingleStickerDOM(pageId, stickerId);
    return;
  }

  if (action === 'craft-waterfall-pull') {
    e.stopPropagation();
    const { pageId, stickerId } = btn.dataset;
    const p = store.state.pages.find((x) => x.id === pageId);
    const st = p?.stickers?.find((x) => x.id === stickerId);
    if (!st || !st.frames?.length) return;
    st.stepIndex = ((st.stepIndex || 0) + 1) % st.frames.length;
    store.scheduleSave();
    patchSingleStickerDOM(pageId, stickerId);
    return;
  }

  if (action === 'craft-waterfall-step') {
    e.stopPropagation();
    const { pageId, stickerId, step } = btn.dataset;
    const p = store.state.pages.find((x) => x.id === pageId);
    const st = p?.stickers?.find((x) => x.id === stickerId);
    if (!st) return;
    st.stepIndex = Number(step || 0);
    store.scheduleSave();
    patchSingleStickerDOM(pageId, stickerId);
    return;
  }

  if (action === 'open-craft-edit') {
    e.stopPropagation();
    store.setUI({
      modal: { type: 'craft-edit', payload: { pageId: btn.dataset.pageId, stickerId: btn.dataset.stickerId } },
    });
    return;
  }

  if (action === 'del-craft-subimg') {
    const { pageId, stickerId, idx } = btn.dataset;
    store.mutate((s) => {
      const p = s.pages.find((x) => x.id === pageId);
      const st = p?.stickers?.find((x) => x.id === stickerId);
      if (!st) return;
      const list = st.kind === 'craft-pocket' ? st.cards : st.frames;
      if (list && list.length > 1) {
        list.splice(Number(idx), 1);
        st.activeCardIdx = 0;
        st.stepIndex = 0;
      }
    });
    return;
  }

  if (action === 'save-craft-edit') {
    const { pageId, stickerId } = btn.dataset;
    store.mutate((s, ui) => {
      const p = s.pages.find((x) => x.id === pageId);
      const st = p?.stickers?.find((x) => x.id === stickerId);
      if (st) {
        if (st.kind === 'craft-pocket') {
          st.title = document.getElementById('ce-pocket-title')?.value?.trim() || '硫酸纸剧照插袋';
          st.pocketTint = document.getElementById('ce-pocket-tint')?.value || 'vellum-white';
        } else if (st.kind === 'craft-flip') {
          st.coverTitle = document.getElementById('ce-flip-title')?.value?.trim() || '翻翻卡';
          st.coverSubtitle = document.getElementById('ce-flip-sub')?.value?.trim() || '点击掀开 ↗';
        } else if (st.kind === 'craft-waterfall') {
          st.title = document.getElementById('ce-wf-title')?.value?.trim() || '瀑布拉拉卡';
        } else if (st.kind === 'craft-ticket') {
          st.movieTitle = document.getElementById('ce-tk-title')?.value?.trim() || '纪念票根';
          st.ticketColor = document.getElementById('ce-tk-color')?.value || 'burgundy';
          st.metaLine = document.getElementById('ce-tk-meta')?.value?.trim() || '';
          st.stampText = document.getElementById('ce-tk-stamp')?.value?.trim() || 'ADMIT ONE';
          st.quote = document.getElementById('ce-tk-quote')?.value?.trim() || '';
        }
      }
      ui.modal = null;
    });
    return;
  }

  /* ---------- Moments, Tour & Sticky Notes ---------- */
  if (action === 'open-quick-moment') {
    const visible = getVisiblePages();
    const firstTrackerPage = visible.find((p) => p.pageType === 'tracker' && p.entries?.length);
    const firstEntry = firstTrackerPage?.entries?.[0];
    store.setUI({
      activeDrawer: null,
      modal: {
        type: 'moment',
        payload: {
          pageId: firstTrackerPage?.id,
          entryId: firstEntry?.id,
          date: todayISO(),
          images: [],
        },
      },
    });
    return;
  }

  if (action === 'tour-start') {
    store.setUI({
      tourStep: store.ui.tourStep === null ? 0 : null,
      editMode: false,
      activeDrawer: null,
    });
    return;
  }

  if (action === 'tour-step') {
    const next = Math.max(0, Math.min(TOUR_STEPS.length - 1, (store.ui.tourStep || 0) + Number(btn.dataset.delta || 1)));
    store.setUI({
      tourStep: next,
      editMode: Boolean(TOUR_STEPS[next]?.needEdit),
    });
    return;
  }

  if (action === 'tour-close') {
    store.setUI({ tourStep: null, editMode: false });
    return;
  }

  if (action === 'collapse-pet') {
    e.stopPropagation();
    const pageId = btn.dataset.pageId;
    const stickerId = btn.dataset.stickerId;
    const node = btn.closest('.sticker-node');
    const noteEl = node?.querySelector('.sticker-pet-note');

    const finishCollapse = () => {
      const p = store.state.pages.find((x) => x.id === pageId);
      const st = p?.stickers?.find((x) => x.id === stickerId);
      if (st) st.collapsed = true;
      store.ui.selectedStickerId = null;
      store.ui.justToggledStickerId = stickerId;
      store.scheduleSave();
      patchSingleStickerDOM(pageId, stickerId);
    };

    if (noteEl) {
      noteEl.classList.add('collapsing-anim');
      setTimeout(finishCollapse, 150);
    } else {
      finishCollapse();
    }
    return;
  }

  if (action === 'cycle-pet-theme') {
    e.stopPropagation();
    const pageId = btn.dataset.pageId;
    const stickerId = btn.dataset.stickerId;
    const keys = Object.keys(PET_NOTE_THEMES);
    const p = store.state.pages.find((x) => x.id === pageId);
    const st = p?.stickers?.find((x) => x.id === stickerId);
    if (!st) return;
    const nextKey = keys[(keys.indexOf(st.iconType || 'quill') + 1) % keys.length];
    st.iconType = nextKey;
    st.color = PET_NOTE_THEMES[nextKey].bg;
    store.scheduleSave();
    patchSingleStickerDOM(pageId, stickerId);
    return;
  }

  if (action === 'st-del-direct') {
    e.stopPropagation();
    const pageId = btn.dataset.pageId;
    const stickerId = btn.dataset.stickerId;
    const p = store.state.pages.find((x) => x.id === pageId);
    if (p) p.stickers = (p.stickers || []).filter((x) => x.id !== stickerId);
    store.ui.selectedStickerId = null;
    store.scheduleSave();
    patchSingleStickerDOM(pageId, stickerId);
    return;
  }

  /* ---------- Page Turning & Section Navigation ---------- */
  if (action === 'corner-turn-next') {
    const next = computeAdjacentSpreadIndex(store.ui.leftIndex, 'next');
    turnToIndexWithFlip(next, 'next');
    return;
  }

  if (action === 'corner-turn-prev') {
    const prev = computeAdjacentSpreadIndex(store.ui.leftIndex, 'prev');
    turnToIndexWithFlip(prev, 'prev');
    return;
  }

  if (action === 'turn-adj') {
    const dir = btn.dataset.dir === 'prev' ? 'prev' : 'next';
    const target = computeAdjacentSpreadIndex(store.ui.leftIndex, dir);
    turnToIndexWithFlip(target, dir);
    return;
  }

  if (action === 'quick-add-one-page') {
    insertPagesIntoSection(null, 1);
    return;
  }

  if (action === 'quick-add-in-section') {
    insertPagesIntoSection(btn.dataset.sectionId, 1);
    return;
  }

  if (action === 'switch-newpage-tab') {
    store.setUI({ modal: { type: 'new-page', payload: { ...store.ui.modal?.payload, mode: btn.dataset.mode } } });
    return;
  }

  if (action === 'jump-index') {
    const idx = Number(btn.dataset.index || 0);
    turnToIndexWithFlip(alignSpreadIndexForTarget(idx));
    return;
  }

  if (action === 'jump-to-page') {
    const idx = store.state.pages.findIndex((p) => p.id === btn.dataset.pageId);
    if (idx >= 0) {
      turnToIndexWithFlip(alignSpreadIndexForTarget(idx));
    }
    return;
  }

  if (action === 'quick-Jump-cal') {
    let idx = store.state.pages.findIndex((p) => p.pageType === 'calendar');
    if (idx < 0) {
      store.mutate((s) => {
        s.pages.push({
          id: uid('page'),
          title: '观影追番月历',
          pageType: 'calendar',
          pageSize: 'full',
          paperStyle: 'cream-grid',
          entries: [],
          stickers: [],
        });
      });
      idx = store.state.pages.length - 1;
    }
    turnToIndexWithFlip(alignSpreadIndexForTarget(idx));
    return;
  }

  if (action === 'toggle-single-mode') {
    store.setUI({ singleMode: !store.ui.singleMode });
    return;
  }

  if (action === 'pick-sticker-target') {
    store.setUI({ selectedStickerPageId: btn.dataset.pageId });
    return;
  }

  if (action === 'place-sticker') {
    const itemId = btn.dataset.itemId;
    const item = store.state.stickerPacks.flatMap((p) => p.items).find((i) => i.id === itemId);
    const visible = getVisiblePages();
    const targetPage =
      visible.find((p) => p.id === store.ui.selectedStickerPageId) ||
      visible.find((p) => p.pageType !== 'divider') ||
      visible[0];
    if (!item || !targetPage) return;

    const newSticker = {
      id: uid('stk'),
      kind: item.kind,
      iconType: item.iconType,
      collapsed: false,
      content: item.content,
      color: item.color,
      x: 38 + Math.round(Math.random() * 26),
      y: item.kind === 'pet-note' ? 76 : 36 + Math.round(Math.random() * 32),
      scale: 1,
      rotation: item.kind === 'pet-note' ? Number(((Math.random() - 0.5) * 3).toFixed(1)) : Math.round((Math.random() - 0.5) * 12),
      zIndex: (targetPage.stickers?.length || 0) + 6,
    };
    store.mutate((s, ui) => {
      const p = s.pages.find((x) => x.id === targetPage.id);
      if (!p.stickers) p.stickers = [];
      p.stickers.push(newSticker);
      ui.selectedStickerId = newSticker.id;
      ui.selectedStickerPageId = p.id;
      ui.justToggledStickerId = newSticker.id;
      ui.activeDrawer = null;
    });
    return;
  }

  if (action === 'st-rot' || action === 'st-scale' || action === 'st-del' || action === 'st-edit-text') {
    e.stopPropagation();
    const node = btn.closest('.sticker-node');
    const pageId = node?.dataset.pageId;
    const stId = node?.dataset.stickerId;
    const p = store.state.pages.find((x) => x.id === pageId);
    const st = p?.stickers?.find((x) => x.id === stId);
    if (!p || !st) return;

    if (action === 'st-rot') st.rotation = (st.rotation || 0) + Number(btn.dataset.dir);
    if (action === 'st-scale') st.scale = Math.max(0.45, Math.min(2.4, Number(((st.scale || 1) + Number(btn.dataset.dir)).toFixed(2))));
    if (action === 'st-del') {
      p.stickers = p.stickers.filter((x) => x.id !== stId);
      store.ui.selectedStickerId = null;
    }
    if (action === 'st-edit-text') {
      const curr = st.kind === 'image' ? st.caption || '' : st.content || '';
      const next = window.prompt('修改文字内容：', curr);
      if (next !== null) {
        if (st.kind === 'image') st.caption = next;
        else st.content = next;
      }
    }
    store.scheduleSave();
    patchSingleStickerDOM(pageId, stId);
    return;
  }

  if (action === 'toggle-book-width') {
    store.mutate((s) => {
      s.settings.pageWidth = s.settings.pageWidth === 'narrow' ? 'wide' : 'narrow';
    });
    return;
  }

  if (action === 'set-book-width') {
    store.mutate((s) => {
      s.settings.pageWidth = btn.dataset.width === 'narrow' ? 'narrow' : 'wide';
    });
    return;
  }

  /* ---------- Airing Schedule Modal & Dynamic Calendar Forecast ---------- */
  if (action === 'open-air-schedule') {
    store.setUI({
      activeDrawer: null,
      modal: {
        type: 'air-schedule',
        payload: { pageId: btn.dataset.pageId, entryId: btn.dataset.entryId },
      },
    });
    return;
  }

  if (action === 'cycle-sched-day' && store.ui.modal?.type === 'air-schedule') {
    syncAirScheduleFormInputs();
    const day = Number(btn.dataset.day);
    const draft = store.ui.modal.payload.draft;
    if (draft) {
      const curr = Number(draft.weekdayCounts?.[day] || 0);
      const next = (curr + 1) % 5; // 0 -> 1 -> 2 -> 3 -> 4 -> 0
      if (!draft.weekdayCounts) draft.weekdayCounts = {};
      if (next === 0) delete draft.weekdayCounts[day];
      else draft.weekdayCounts[day] = next;
      store.notify();
    }
    return;
  }

  if (action === 'sched-preset' && store.ui.modal?.type === 'air-schedule') {
    syncAirScheduleFormInputs();
    const draft = store.ui.modal.payload.draft;
    if (draft) {
      const p = btn.dataset.preset;
      if (p === 'fri-1') draft.weekdayCounts = { 5: 1 };
      else if (p === 'sat-1') draft.weekdayCounts = { 6: 1 };
      else if (p === 'wknd-1') draft.weekdayCounts = { 6: 1, 7: 1 };
      else if (p === 'mon5-sat2') draft.weekdayCounts = { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 2 };
      else if (p === 'daily-2') draft.weekdayCounts = { 1: 2, 2: 2, 3: 2, 4: 2, 5: 2, 6: 2, 7: 2 };
      else draft.weekdayCounts = {};
      store.notify();
    }
    return;
  }

  if (action === 'save-air-schedule' && store.ui.modal?.type === 'air-schedule') {
    syncAirScheduleFormInputs();
    const draft = store.ui.modal.payload.draft;
    const { pageId, entryId } = btn.dataset;
    store.mutate((s, ui) => {
      const p = s.pages.find((x) => x.id === pageId);
      const en = p?.entries?.find((x) => x.id === entryId);
      if (en && draft) {
        const hasAny = [1, 2, 3, 4, 5, 6, 7].some((d) => Number(draft.weekdayCounts?.[d] || 0) > 0);
        en.airSchedule = {
          enabled: hasAny,
          weekdayCounts: { ...draft.weekdayCounts },
          airedUpTo: Math.max(0, Number(draft.airedUpTo || 0)),
          airTime: String(draft.airTime || '').trim(),
          anchorDate: String(draft.anchorDate || '').trim(),
        };
        if (hasAny && String(en.endDate || '').trim() === '完结') {
          en.endDate = '在追';
          en.status = 'watching';
        }
      }
      ui.modal = null;
    });
    return;
  }

  if (action === 'disable-air-schedule') {
    const { pageId, entryId } = btn.dataset;
    store.mutate((s, ui) => {
      const p = s.pages.find((x) => x.id === pageId);
      const en = p?.entries?.find((x) => x.id === entryId);
      if (en) {
        delete en.airSchedule;
      }
      ui.modal = null;
    });
    return;
  }

  if (action === 'cycle-paper') {
    const order = ['cream-plain', 'cream-dot', 'cream-grid', 'cream-ruled', 'vintage-kraft'];
    store.mutate((s) => {
      const p = s.pages.find((x) => x.id === btn.dataset.pageId);
      if (p) p.paperStyle = order[(order.indexOf(p.paperStyle || 'cream-plain') + 1) % order.length];
    });
    return;
  }

  if (action === 'cycle-divider-theme') {
    const order = DIVIDER_THEMES.map((d) => d.id);
    store.mutate((s) => {
      const p = s.pages.find((x) => x.id === btn.dataset.pageId);
      if (p) p.dividerTheme = order[(order.indexOf(p.dividerTheme || 'kraft-archival') + 1) % order.length];
    });
    return;
  }

  if (action === 'move-bookmark-to-divider') {
    store.mutate((s, ui) => {
      const fromP = s.pages.find((x) => x.id === btn.dataset.fromPageId);
      const toDiv = s.pages.find((x) => x.id === btn.dataset.toDividerId);
      if (fromP && toDiv) {
        toDiv.tabLabel = fromP.tabLabel;
        if (fromP.tabShape) toDiv.tabShape = fromP.tabShape;
        if (fromP.tabColor) toDiv.tabColor = fromP.tabColor;
        delete fromP.tabLabel;
        ui.modal = { type: 'page-settings', payload: { pageId: toDiv.id } };
      }
    });
    return;
  }

  if (action === 'cycle-hole') {
    const holeIdx = Number(btn.dataset.hole);
    store.mutate((s) => {
      const p = s.pages.find((x) => x.id === btn.dataset.pageId);
      if (!p) return;
      if (!p.holeReinforcements) p.holeReinforcements = {};
      const curr = p.holeReinforcements[holeIdx] || '';
      const next = HOLE_COLORS[(HOLE_COLORS.indexOf(curr) + 1) % HOLE_COLORS.length];
      if (next) p.holeReinforcements[holeIdx] = next;
      else delete p.holeReinforcements[holeIdx];
    });
    return;
  }

  if (action === 'toggle-ep') {
    const pageId = btn.dataset.pageId;
    const entryId = btn.dataset.entryId;
    const ep = Number(btn.dataset.ep);

    store.mutate((s) => {
      const p = s.pages.find((x) => x.id === pageId);
      const entry = p?.entries.find((x) => x.id === entryId);
      if (!entry) return;
      if (!entry.episodes) entry.episodes = {};

      if (e.shiftKey && shiftAnchorByEntry[entryId]) {
        const a = Math.min(shiftAnchorByEntry[entryId], ep);
        const b = Math.max(shiftAnchorByEntry[entryId], ep);
        for (let i = a; i <= b; i++) {
          entry.episodes[i] = { episode: i, watchedAt: todayISO(), color: entry.dotColor || '#4c6ef5' };
        }
      } else if (entry.episodes[ep]) {
        delete entry.episodes[ep];
      } else {
        entry.episodes[ep] = { episode: ep, watchedAt: todayISO(), color: entry.dotColor || '#4c6ef5' };
      }
      // Keep airedUpTo automatically synced with watched episodes if user checks off newly aired episodes!
      if (entry.airSchedule?.enabled) {
        const nums = Object.keys(entry.episodes).map(Number);
        const maxW = nums.length ? Math.max(...nums) : 0;
        if (maxW > (entry.airSchedule.airedUpTo || 0)) {
          entry.airSchedule.airedUpTo = maxW;
        }
      }
      shiftAnchorByEntry[entryId] = ep;
    });
    return;
  }

  if (action === 'set-rating') {
    const star = Number(btn.dataset.star);
    store.mutate((s) => {
      const p = s.pages.find((x) => x.id === btn.dataset.pageId);
      const entry = p?.entries.find((x) => x.id === btn.dataset.entryId);
      if (entry) entry.rating = entry.rating === star ? 0 : star;
    });
    return;
  }

  if (action === 'set-dot-color') {
    store.mutate((s) => {
      const p = s.pages.find((x) => x.id === btn.dataset.pageId);
      const entry = p?.entries.find((x) => x.id === btn.dataset.entryId);
      if (entry) entry.dotColor = btn.dataset.color;
    });
    return;
  }

  if (action === 'quick-change-total') {
    const page = store.state.pages.find((x) => x.id === btn.dataset.pageId);
    const entry = page?.entries.find((x) => x.id === btn.dataset.entryId);
    if (!entry) return;
    const raw = window.prompt(`设置《${entry.title || '本作品'}》的总集数：`, String(entry.totalEpisodes));
    if (!raw) return;
    const num = Math.max(1, Math.min(999, parseInt(raw, 10) || entry.totalEpisodes));
    store.mutate((s) => {
      const p = s.pages.find((x) => x.id === btn.dataset.pageId);
      const en = p?.entries.find((x) => x.id === btn.dataset.entryId);
      if (en) en.totalEpisodes = num;
    });
    return;
  }

  if (action === 'add-entry') {
    const tpl = store.state.templates.find((t) => t.id === btn.dataset.tplId) || store.state.templates[0];
    store.mutate((s) => {
      const p = s.pages.find((x) => x.id === btn.dataset.pageId);
      if (!p) return;
      p.entries.push({
        id: uid('entry'),
        templateId: tpl.id,
        title: '',
        startDate: todayISO().slice(0, 7).replace('-', '.'),
        endDate: '',
        rating: 0,
        totalEpisodes: tpl.defaultTotalEpisodes || 12,
        gridColumns: tpl.gridColumns || 10,
        dotColor: tpl.defaultDotColor || '#4c6ef5',
        status: 'watching',
        fieldValues: {},
        extraFields: [],
        marginNote: '',
        episodes: {},
        moments: [],
      });
    });
    return;
  }

  if (action === 'open-moment-modal') {
    store.setUI({
      modal: {
        type: 'moment',
        payload: { pageId: btn.dataset.pageId, entryId: btn.dataset.entryId, date: todayISO(), images: [] },
      },
    });
    return;
  }

  if (action === 'log-on-date') {
    store.setUI({ modal: { type: 'moment', payload: { date: btn.dataset.date, images: [] } } });
    return;
  }

  if (action === 'remove-staged-img') {
    const idx = Number(btn.dataset.idx);
    syncMomentFormDraft();
    store.ui.modal.payload.images.splice(idx, 1);
    store.notify();
    return;
  }

  if (action === 'open-entry-config') {
    store.setUI({ modal: { type: 'entry-config', payload: { pageId: btn.dataset.pageId, entryId: btn.dataset.entryId } } });
    return;
  }

  if (action === 'add-extra-field') {
    const label = document.getElementById('new-extra-label')?.value?.trim();
    const pos = document.getElementById('new-extra-pos')?.value || 'header';
    if (!label) return;
    store.mutate((s) => {
      const p = s.pages.find((x) => x.id === btn.dataset.pageId);
      const en = p?.entries.find((x) => x.id === btn.dataset.entryId);
      if (!en) return;
      if (!en.extraFields) en.extraFields = [];
      en.extraFields.push({ id: uid('cf'), label, type: pos === 'margin' ? 'textarea' : 'text', position: pos });
    });
    return;
  }

  if (action === 'del-extra-field') {
    store.mutate((s) => {
      const p = s.pages.find((x) => x.id === btn.dataset.pageId);
      const en = p?.entries.find((x) => x.id === btn.dataset.entryId);
      if (en) en.extraFields = (en.extraFields || []).filter((f) => f.id !== btn.dataset.fieldId);
    });
    return;
  }

  if (action === 'save-entry-config') {
    const total = Math.max(1, Math.min(999, Number(document.getElementById('cfg-total-ep')?.value || 12)));
    const cols = Math.max(4, Math.min(15, Number(document.getElementById('cfg-grid-cols')?.value || 10)));
    const badge = document.getElementById('cfg-badge')?.value?.trim();
    store.mutate((s, ui) => {
      const p = s.pages.find((x) => x.id === btn.dataset.pageId);
      const en = p?.entries.find((x) => x.id === btn.dataset.entryId);
      if (en) {
        en.totalEpisodes = total;
        en.gridColumns = cols;
        en.badgeOverride = badge;
      }
      ui.modal = null;
    });
    return;
  }

  if (action === 'delete-entry') {
    if (!window.confirm('确定从本页移除这部作品栏吗？')) return;
    store.mutate((s, ui) => {
      const p = s.pages.find((x) => x.id === btn.dataset.pageId);
      if (p) p.entries = p.entries.filter((x) => x.id !== btn.dataset.entryId);
      ui.modal = null;
    });
    return;
  }

  if (action === 'select-cal-date') {
    store.setUI({ selectedCalendarDate: btn.dataset.date });
    return;
  }

  if (action === 'cal-shift') {
    const delta = Number(btn.dataset.delta);
    const [y, m] = store.ui.calendarMonth.split('-').map(Number);
    const d = new Date(y, m - 1 + delta, 1);
    store.setUI({ calendarMonth: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}` });
    return;
  }

  if (action === 'cal-today') {
    const t = todayISO();
    store.setUI({ calendarMonth: t.slice(0, 7), selectedCalendarDate: t });
    return;
  }

  if (action === 'open-new-page') {
    store.setUI({
      modal: { type: 'new-page', payload: { mode: btn.dataset.mode || 'page' } },
      activeDrawer: null,
    });
    return;
  }

  if (action === 'page-settings') {
    store.setUI({ modal: { type: 'page-settings', payload: { pageId: btn.dataset.pageId } } });
    return;
  }

  if (action === 'pick-page-tab-shape') {
    store.mutate((s) => {
      const p = s.pages.find((x) => x.id === btn.dataset.pageId);
      if (p) {
        p.tabShape = btn.dataset.shape;
        p.tabColor = btn.dataset.color;
      }
    });
    return;
  }

  if (action === 'save-page-settings') {
    const lbl = document.getElementById('ps-tab-label')?.value?.trim() || '';
    const divTheme = document.getElementById('ps-divider-theme')?.value;
    store.mutate((s, ui) => {
      const p = s.pages.find((x) => x.id === btn.dataset.pageId);
      if (p) {
        p.tabLabel = lbl || undefined;
        if (divTheme) p.dividerTheme = divTheme;
      }
      ui.modal = null;
    });
    return;
  }

  if (action === 'move-page') {
    const dir = Number(btn.dataset.dir);
    store.mutate((s, ui) => {
      const idx = s.pages.findIndex((p) => p.id === btn.dataset.pageId);
      const target = idx + dir;
      if (idx < 0 || target < 0 || target >= s.pages.length) return;
      const [moved] = s.pages.splice(idx, 1);
      s.pages.splice(target, 0, moved);
      ui.leftIndex = alignSpreadIndexForTarget(target);
    });
    return;
  }

  if (action === 'delete-page') {
    if (!window.confirm('确定从活页环取下此页吗？')) return;
    store.mutate((s, ui) => {
      if (s.pages.length <= 1) return;
      s.pages = s.pages.filter((p) => p.id !== btn.dataset.pageId);
      ui.modal = null;
      ui.leftIndex = Math.max(0, Math.min(ui.leftIndex, s.pages.length - 1));
    });
    return;
  }

  if (action === 'open-studio') {
    store.setUI({ modal: { type: 'studio', payload: { tab: btn.dataset.tab || 'appearance' } }, activeDrawer: null });
    return;
  }

  if (action === 'studio-tab') {
    store.setUI({ modal: { type: 'studio', payload: { ...store.ui.modal.payload, tab: btn.dataset.tab } } });
    return;
  }

  if (action === 'set-cover-theme') {
    store.mutate((s) => { s.settings.coverTheme = btn.dataset.theme; });
    return;
  }

  if (action === 'set-ring-color') {
    store.mutate((s) => { s.settings.ringColor = btn.dataset.ring; });
    return;
  }

  if (action === 'set-hand-font') {
    store.mutate((s) => { s.settings.handFont = btn.dataset.font; });
    return;
  }

  if (action === 'edit-platform-link') {
    const page = store.state.pages.find((p) => p.id === btn.dataset.pageId);
    const entry = page?.entries.find((en) => en.id === btn.dataset.entryId);
    const fid = btn.dataset.fieldId;
    if (entry?.fieldLinks?.[fid] && entry.fieldValues?.[fid] && !entry.fieldValues[fid].includes('http')) {
      entry.fieldValues[fid] = `${entry.fieldValues[fid]} ${entry.fieldLinks[fid]}`;
      delete entry.fieldLinks[fid];
    }
    const fieldKey = `${btn.dataset.entryId}::${fid}`;
    store.setUI({ editingLinkFieldKey: fieldKey });
    setTimeout(() => {
      const inp = appEl.querySelector(
        `input[data-entry-id="${btn.dataset.entryId}"][data-field-id="${fid}"]`
      );
      if (inp) {
        inp.focus();
        inp.select();
      }
    }, 20);
    return;
  }

  if (action === 'bind-platform-url') {
    const page = store.state.pages.find((p) => p.id === btn.dataset.pageId);
    const entry = page?.entries.find((en) => en.id === btn.dataset.entryId);
    if (!entry) return;
    const fid = btn.dataset.fieldId;
    const currUrl = entry.fieldLinks?.[fid] || '';
    const nextRaw = window.prompt(
      '填写播放页或详情页网址（如 https://www.bilibili.com/...，留空可清除跳转链接）：',
      currUrl || 'https://'
    );
    if (nextRaw === null) return;
    store.mutate((s, ui) => {
      const p = s.pages.find((x) => x.id === btn.dataset.pageId);
      const en = p?.entries.find((x) => x.id === btn.dataset.entryId);
      if (!en) return;
      if (!en.fieldLinks) en.fieldLinks = {};
      const norm = normalizeExternalUrl(nextRaw);
      if (norm) {
        en.fieldLinks[fid] = norm;
        if (!en.fieldValues?.[fid]) {
          if (!en.fieldValues) en.fieldValues = {};
          en.fieldValues[fid] = norm.replace(/^https?:\/\/(www\.)?/i, '').split('/')[0];
        }
      } else {
        delete en.fieldLinks[fid];
      }
      ui.editingLinkFieldKey = null;
    });
    return;
  }

  if (action === 'save-studio-appearance') {
    const title = document.getElementById('st-binder-title')?.value?.trim();
    store.mutate((s, ui) => {
      if (title) s.settings.binderTitle = title;
      ui.modal = null;
    });
    return;
  }

  if (action === 'select-studio-tpl') {
    store.setUI({ modal: { type: 'studio', payload: { tab: 'templates', tplId: btn.dataset.tplId } } });
    return;
  }

  if (action === 'create-new-tpl') {
    const newTpl = {
      id: uid('tpl'),
      name: '自定义追踪页',
      badgeText: 'CUSTOM TRACKER',
      icon: '🌟',
      defaultTotalEpisodes: 12,
      defaultDotColor: '#7950f2',
      gridColumns: 10,
      fields: [
        { id: 'platform', label: 'PLATFORM', type: 'text', position: 'header' },
        { id: 'notes', label: '主要内容', type: 'textarea', position: 'margin' },
      ],
    };
    store.mutate((s, ui) => {
      s.templates.push(newTpl);
      ui.modal = { type: 'studio', payload: { tab: 'templates', tplId: newTpl.id } };
    });
    return;
  }

  if (action === 'add-tpl-field') {
    const label = document.getElementById('tpl-new-field-label')?.value?.trim();
    const pos = document.getElementById('tpl-new-field-pos')?.value || 'header';
    if (!label) return;
    store.mutate((s) => {
      const tpl = s.templates.find((t) => t.id === btn.dataset.tplId);
      if (tpl) tpl.fields.push({ id: uid('f'), label, type: pos === 'margin' ? 'textarea' : 'text', position: pos });
    });
    return;
  }

  if (action === 'del-tpl-field') {
    store.mutate((s) => {
      const tpl = s.templates.find((t) => t.id === btn.dataset.tplId);
      if (tpl) tpl.fields = tpl.fields.filter((f) => f.id !== btn.dataset.fieldId);
    });
    return;
  }

  if (action === 'save-tpl-meta') {
    const icon = document.getElementById('tpl-icon')?.value?.trim() || '📒';
    const name = document.getElementById('tpl-name')?.value?.trim() || '自定义模板';
    const badge = document.getElementById('tpl-badge')?.value?.trim() || 'TRACKER';
    const defEp = Math.max(1, Number(document.getElementById('tpl-def-ep')?.value || 12));
    store.mutate((s) => {
      const tpl = s.templates.find((t) => t.id === btn.dataset.tplId);
      if (tpl) {
        tpl.icon = icon;
        tpl.name = name;
        tpl.badgeText = badge;
        tpl.defaultTotalEpisodes = defEp;
      }
    });
    alert('模板已更新！');
    return;
  }

  if (action === 'export-tpl-json') {
    const tpl = store.state.templates.find((t) => t.id === btn.dataset.tplId);
    if (tpl) downloadJson(tpl, `${tpl.id}.template.json`);
    return;
  }

  if (action === 'export-full-backup') {
    downloadJson(store.state, `reelleaf-backup-${todayISO()}.json`);
    return;
  }

  if (action === 'reset-demo-seed') {
    if (!window.confirm('重置为初始仿真手账示例吗？')) return;
    const fresh = await api.resetDemo();
    store.state = fresh;
    store.setUI({ modal: null, leftIndex: 0 });
    return;
  }

  if (action === 'save-password') {
    const pass = document.getElementById('privacy-pass-input')?.value || '';
    const res = await api.setPassword(pass);
    store.auth.passwordEnabled = res.passwordEnabled;
    alert(res.passwordEnabled ? '私人密码锁已开启！' : '密码锁已关闭。');
    store.notify();
    return;
  }

  if (action === 'lock-now') {
    await api.logout();
    renderLockScreen();
    return;
  }
});

appEl.addEventListener('submit', (e) => {
  if (e.target.id === 'moment-form') {
    e.preventDefault();
    const fd = new FormData(e.target);
    const [pageId, entryId] = String(fd.get('entryCombined')).split('::');
    const date = String(fd.get('date') || todayISO());
    const a = Math.max(1, Number(fd.get('fromEp') || 1));
    const b = Math.max(a, Number(fd.get('toEp') || a));
    const note = String(fd.get('note') || '').trim();
    const mountMode = String(fd.get('photoMountMode') || 'pocket');
    const images = store.ui.modal?.payload?.images || [];

    store.mutate((s, ui) => {
      const p = s.pages.find((x) => x.id === pageId);
      const en = p?.entries.find((x) => x.id === entryId);
      if (!en || !p) return;
      if (b > en.totalEpisodes) en.totalEpisodes = b;
      if (!en.episodes) en.episodes = {};
      for (let ep = a; ep <= b; ep++) {
        en.episodes[ep] = { episode: ep, watchedAt: date, color: en.dotColor || '#4c6ef5' };
      }
      if (!en.moments) en.moments = [];
      en.moments.push({ id: uid('mom'), date, fromEp: a, toEp: b, note, images, dotColor: en.dotColor || '#4c6ef5' });

      if (!p.stickers) p.stickers = [];
      if (note) {
        const epTag = a === b ? `Ep.${a}` : `Ep.${a}-${b}`;
        const newId = uid('pet');
        p.stickers.push({
          id: newId,
          kind: 'pet-note',
          iconType: en.templateId === 'tpl-anime' ? 'heart' : 'film',
          collapsed: false,
          content: `${escapeHtml(en.title)} (${epTag} · ${date.slice(5)})<br>${escapeHtml(note)}`,
          x: 42 + Math.round((Math.random() - 0.5) * 14),
          y: 78,
          scale: 0.96,
          rotation: Number(((Math.random() - 0.5) * 3).toFixed(1)),
          zIndex: p.stickers.length + 7,
        });
        ui.justToggledStickerId = newId;
      }

      if (images.length) {
        if (mountMode === 'pocket') {
          p.stickers.push({
            id: uid('craft'),
            kind: 'craft-pocket',
            title: `${en.title || '剧照'} · 透卡袋`,
            pocketTint: en.templateId === 'tpl-anime' ? 'vellum-rose' : 'vellum-white',
            pulledOut: false,
            activeCardIdx: 0,
            cards: images.map((im) => ({ url: im.url, caption: im.caption || `${en.title} Ep.${a}` })),
            x: 80,
            y: 74,
            scale: 0.92,
            rotation: -2,
            zIndex: p.stickers.length + 9,
          });
        } else {
          images.forEach((img, idx) => {
            p.stickers.push({
              id: uid('stk'),
              kind: 'image',
              content: img.url,
              caption: img.caption || `${en.title} Ep.${a}`,
              x: Math.min(84, 72 + idx * 6),
              y: 76,
              scale: 0.9,
              rotation: idx % 2 === 0 ? -3 : 3,
              zIndex: p.stickers.length + 8,
            });
          });
        }
      }

      ui.modal = null;
      ui.selectedCalendarDate = date;
      ui.calendarMonth = date.slice(0, 7);
    });
  }

  // Add New Page(s) after the LAST page of the chosen section!
  if (e.target.id === 'new-page-form') {
    e.preventDefault();
    const fd = new FormData(e.target);
    const insertTarget = String(fd.get('insertTarget') || 'book-end');
    const kindRaw = String(fd.get('kind'));
    const baseTitle = String(fd.get('title') || '新活页').trim();
    const tabLabel = String(fd.get('tabLabel') || '').trim();
    const count = Math.max(1, Math.min(30, Number(fd.get('count') || 1)));
    const paperStyle = String(fd.get('paperStyle') || 'cream-plain');

    let pageType = 'tracker';
    let chosenTpl = store.state.templates[0];
    if (kindRaw.startsWith('tpl::')) {
      chosenTpl = store.state.templates.find((t) => t.id === kindRaw.slice(5)) || store.state.templates[0];
    } else if (kindRaw === 'type::scrapbook') {
      pageType = 'scrapbook';
    } else if (kindRaw === 'type::calendar') {
      pageType = 'calendar';
    }

    let insertAt = store.state.pages.length;
    if (insertTarget.startsWith('sec::')) {
      const secId = insertTarget.slice(5);
      const sec = getBinderSections(store.state).find((s) => s.id === secId);
      if (sec) insertAt = sec.insertAfterIndex;
    } else if (insertTarget === 'after-current') {
      insertAt = Math.min(store.state.pages.length, store.ui.leftIndex + (store.ui.singleMode ? 1 : 2));
    }

    store.mutate((s, ui) => {
      const created = [];
      for (let i = 0; i < count; i++) {
        const entries = [];
        if (pageType === 'tracker') {
          entries.push({
            id: uid('entry'),
            templateId: chosenTpl.id,
            title: '',
            startDate: todayISO().slice(0, 7).replace('-', '.'),
            endDate: '',
            rating: 0,
            totalEpisodes: chosenTpl.defaultTotalEpisodes || 12,
            gridColumns: chosenTpl.gridColumns || 10,
            dotColor: chosenTpl.defaultDotColor || '#4c6ef5',
            status: 'watching',
            fieldValues: {},
            extraFields: [],
            marginNote: '',
            episodes: {},
            moments: [],
          });
        }
        created.push({
          id: uid('page'),
          title: count > 1 ? `${baseTitle} (${i + 1})` : baseTitle,
          tabLabel: i === 0 && tabLabel ? tabLabel : undefined,
          tabShape: 'maple',
          pageType,
          paperStyle,
          holeReinforcements: {},
          entries,
          stickers: [],
        });
      }
      s.pages.splice(insertAt, 0, ...created);
      ui.modal = null;
    });

    turnToIndexWithFlip(alignSpreadIndexForTarget(insertAt), 'next');
  }

  // Insert a New Section Divider Card (placed right BEFORE the 1st page of its new section, with bookmark mounted!)
  if (e.target.id === 'new-divider-form') {
    e.preventDefault();
    const fd = new FormData(e.target);
    const sectionName = String(fd.get('sectionName') || '新分区').trim();
    const tabLabel = String(fd.get('tabLabel') || sectionName.slice(0, 4)).trim();
    const afterSection = String(fd.get('afterSection') || 'front');
    const dividerTheme = String(fd.get('dividerTheme') || 'kraft-archival');
    const tabShape = String(fd.get('tabShape') || 'maple');
    const firstPageTpl = String(fd.get('firstPageTpl') || 'none');
    const sectionQuote = String(fd.get('sectionQuote') || '').trim();
    const shapeObj = BOOKMARK_SHAPES.find((x) => x.id === tabShape);

    let insertAt = 0;
    if (afterSection.startsWith('sec::')) {
      const secId = afterSection.slice(5);
      const sec = getBinderSections(store.state).find((s) => s.id === secId);
      insertAt = sec ? sec.insertAfterIndex : store.state.pages.length;
    }

    const dividerPage = {
      id: uid('div'),
      title: `${sectionName}区域`,
      sectionName,
      sectionQuote,
      dividerTheme,
      tabLabel,
      tabShape,
      tabColor: shapeObj?.color || '#fb923c',
      pageType: 'divider',
      pageSize: 'full',
      paperStyle: 'vintage-kraft',
      holeReinforcements: { 0: '#b38748', 5: '#b38748' },
      entries: [],
      stickers: [],
    };

    const toInsert = [dividerPage];

    if (firstPageTpl !== 'none') {
      const isScrap = firstPageTpl === 'scrapbook';
      const tpl = !isScrap
        ? store.state.templates.find((t) => t.id === firstPageTpl.slice(5)) || store.state.templates[0]
        : null;
      toInsert.push({
        id: uid('page'),
        title: `${sectionName} · 第 1 页`,
        pageType: isScrap ? 'scrapbook' : 'tracker',
        pageSize: 'full',
        paperStyle: sectionName.includes('漫') ? 'cream-dot' : 'cream-plain',
        holeReinforcements: {},
        entries: tpl
          ? [
              {
                id: uid('entry'),
                templateId: tpl.id,
                title: '',
                startDate: todayISO().slice(0, 7).replace('-', '.'),
                endDate: '',
                rating: 0,
                totalEpisodes: tpl.defaultTotalEpisodes || 12,
                gridColumns: tpl.gridColumns || 10,
                dotColor: tpl.defaultDotColor || '#4c6ef5',
                status: 'watching',
                fieldValues: {},
                extraFields: [],
                marginNote: '',
                episodes: {},
                moments: [],
              },
            ]
          : [],
        stickers: [],
      });
    }

    store.mutate((s, ui) => {
      s.pages.splice(insertAt, 0, ...toInsert);
      ui.modal = null;
    });

    // Jump straight to the new Divider Card so Left = Divider Card, Right = First Page of the new section!
    turnToIndexWithFlip(insertAt, 'next');
  }
});

appEl.addEventListener('change', async (e) => {
  const input = e.target;
  if (!(input instanceof HTMLInputElement)) return;

  if (input.id === 'card-bg-file-input' && input.files?.[0]) {
    const url = await api.uploadImageFile(input.files[0]);
    const { pageId, entryId } = input.dataset;
    store.mutate((s) => {
      const p = s.pages.find((x) => x.id === pageId);
      const en = p?.entries?.find((x) => x.id === entryId);
      if (!en) return;
      en.cardBg = {
        url,
        mode: en.cardBg?.mode || 'vellum',
        veil: en.cardBg?.veil ?? 0.78,
        posY: en.cardBg?.posY ?? 50,
      };
    });
    return;
  }

  if (input.id === 'craft-upload-input' && input.files?.length) {
    const { pageId, stickerId } = input.dataset;
    const urls = [];
    for (const file of input.files) {
      urls.push({ url: await api.uploadImageFile(file), name: file.name.replace(/\.[^.]+$/, '').slice(0, 14) });
    }
    store.mutate((s) => {
      const p = s.pages.find((x) => x.id === pageId);
      const st = p?.stickers?.find((x) => x.id === stickerId);
      if (!st) return;
      if (st.kind === 'craft-pocket') {
        if (!st.cards) st.cards = [];
        urls.forEach((u) => st.cards.push({ url: u.url, caption: u.name }));
        st.activeCardIdx = st.cards.length - 1;
      } else if (st.kind === 'craft-waterfall') {
        if (!st.frames) st.frames = [];
        urls.forEach((u) => st.frames.push({ url: u.url, caption: u.name }));
        st.stepIndex = st.frames.length - 1;
      } else if (st.kind === 'craft-flip') {
        st.coverImage = urls[0].url;
      } else if (st.kind === 'craft-ticket') {
        st.imageUrl = urls[0].url;
      }
    });
    return;
  }

  if (input.id === 'moment-entry-select') {
    const [pageId, entryId] = input.value.split('::');
    syncMomentFormDraft();
    store.ui.modal.payload.pageId = pageId;
    store.ui.modal.payload.entryId = entryId;
    delete store.ui.modal.payload.fromEp;
    delete store.ui.modal.payload.toEp;
    store.notify();
    return;
  }

  if (input.id === 'moment-file-input' && input.files?.length) {
    syncMomentFormDraft();
    for (const file of input.files) {
      const url = await api.uploadImageFile(file);
      store.ui.modal.payload.images.push({ id: uid('img'), url, caption: '', frameStyle: 'polaroid' });
    }
    store.notify();
    return;
  }

  if (input.dataset.action === 'upload-custom-sticker' && input.files?.[0]) {
    const file = input.files[0];
    const url = await api.uploadImageFile(file);
    const visible = getVisiblePages();
    const targetPage = visible.find((p) => p.id === store.ui.selectedStickerPageId) || visible[0];

    store.mutate((s, ui) => {
      let customPack = s.stickerPacks.find((p) => p.id === 'pack-user');
      if (!customPack) {
        customPack = { id: 'pack-user', name: '我的贴纸', items: [] };
        s.stickerPacks.push(customPack);
      }
      customPack.items.push({ id: uid('ustk'), kind: 'image', label: file.name.slice(0, 8), content: url });

      if (targetPage) {
        const p = s.pages.find((x) => x.id === targetPage.id);
        const st = { id: uid('stk'), kind: 'image', content: url, caption: '', x: 52, y: 50, scale: 1, rotation: -2, zIndex: (p.stickers?.length || 0) + 6 };
        p.stickers.push(st);
        ui.selectedStickerId = st.id;
        ui.selectedStickerPageId = p.id;
        ui.activeDrawer = null;
      }
    });
    return;
  }

  if (input.dataset.action === 'import-tpl-json' && input.files?.[0]) {
    const text = await input.files[0].text();
    try {
      const tpl = JSON.parse(text);
      tpl.id = uid('tpl');
      store.mutate((s, ui) => {
        s.templates.push(tpl);
        ui.modal = { type: 'studio', payload: { tab: 'templates', tplId: tpl.id } };
      });
    } catch (err) {
      alert('导入失败：' + err.message);
    }
    return;
  }

  if (input.dataset.action === 'import-full-backup' && input.files?.[0]) {
    const text = await input.files[0].text();
    try {
      const parsed = JSON.parse(text);
      store.state = parsed;
      await api.saveState(parsed);
      store.setUI({ modal: null, leftIndex: 0 });
    } catch (err) {
      alert('恢复失败：' + err.message);
    }
  }
});

window.addEventListener('paste', async (e) => {
  const items = e.clipboardData?.items;
  if (!items) return;
  const imgFiles = [];
  for (const it of items) {
    if (it.type.startsWith('image/')) {
      const f = it.getAsFile();
      if (f) imgFiles.push(f);
    }
  }
  if (!imgFiles.length) return;

  e.preventDefault();

  // Paste directly into Single-Entry Card Background Modal!
  if (store.ui.modal?.type === 'card-bg') {
    const { pageId, entryId } = store.ui.modal.payload;
    const url = await api.uploadImageFile(imgFiles[0]);
    store.mutate((s) => {
      const p = s.pages.find((x) => x.id === pageId);
      const en = p?.entries?.find((x) => x.id === entryId);
      if (!en) return;
      en.cardBg = {
        url,
        mode: en.cardBg?.mode || 'vellum',
        veil: en.cardBg?.veil ?? 0.78,
        posY: en.cardBg?.posY ?? 50,
      };
    });
    return;
  }

  // Paste directly into Craft Mechanism Editor Modal!
  if (store.ui.modal?.type === 'craft-edit') {
    const { pageId, stickerId } = store.ui.modal.payload;
    const urls = [];
    for (const f of imgFiles) {
      urls.push(await api.uploadImageFile(f));
    }
    store.mutate((s) => {
      const p = s.pages.find((x) => x.id === pageId);
      const st = p?.stickers?.find((x) => x.id === stickerId);
      if (!st) return;
      if (st.kind === 'craft-pocket') {
        urls.forEach((u) => st.cards.push({ url: u, caption: '剪贴板剧照卡' }));
        st.activeCardIdx = st.cards.length - 1;
      } else if (st.kind === 'craft-waterfall') {
        urls.forEach((u) => st.frames.push({ url: u, caption: '剪贴板分镜' }));
        st.stepIndex = st.frames.length - 1;
      } else if (st.kind === 'craft-flip') {
        st.coverImage = urls[0];
      } else if (st.kind === 'craft-ticket') {
        st.imageUrl = urls[0];
      }
    });
    return;
  }

  if (store.ui.modal?.type === 'moment') {
    syncMomentFormDraft();
    for (const f of imgFiles) {
      const url = await api.uploadImageFile(f);
      store.ui.modal.payload.images.push({ id: uid('img'), url, caption: '剪贴板截图', frameStyle: 'polaroid' });
    }
    store.notify();
    return;
  }

  const visible = getVisiblePages();
  const targetPage =
    visible.find((p) => p.id === store.ui.selectedStickerPageId) ||
    visible.find((p) => p.pageType !== 'divider') ||
    visible[0];
  if (!targetPage) return;

  for (const f of imgFiles) {
    const url = await api.uploadImageFile(f);
    const p = store.state.pages.find((x) => x.id === targetPage.id);
    if (!p) continue;
    const st = {
      id: uid('stk'),
      kind: 'image',
      content: url,
      caption: `${todayISO()} 截图`,
      x: 50,
      y: 52,
      scale: 0.95,
      rotation: Math.round((Math.random() - 0.5) * 6),
      zIndex: (p.stickers?.length || 0) + 6,
    };
    p.stickers.push(st);
    store.ui.selectedStickerId = st.id;
    store.ui.selectedStickerPageId = p.id;
    store.scheduleSave();
    patchSingleStickerDOM(p.id, st.id);
  }
});

/* =========================================================
   REFINED DRAG ENGINE:
   1. Sticky Notes & Craft Mechanisms capture pointer ONLY after 5px movement
      (so inner buttons click natively while headers/tapes/frames drag effortlessly!)
   2. Page Drag works from curled corners, fore-edges & blank paper with ZERO blue selection!
   ========================================================= */
let dragCtx = null;

appEl.addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return;
  if (e.target.closest('[data-no-drag]')) return;
  const node = e.target.closest('.sticker-node');
  if (!node) return;

  const pageId = node.dataset.pageId;
  const stickerId = node.dataset.stickerId;
  const layer = node.closest('.collage-layer');
  if (!layer) return;

  const rect = layer.getBoundingClientRect();
  const page = store.state.pages.find((p) => p.id === pageId);
  const sticker = page?.stickers?.find((s) => s.id === stickerId);
  if (!sticker) return;

  dragCtx = {
    node,
    sticker,
    pageId,
    stickerId,
    pointerId: e.pointerId,
    rect,
    startX: e.clientX,
    startY: e.clientY,
    offsetX: e.clientX - (rect.left + (sticker.x / 100) * rect.width),
    offsetY: e.clientY - (rect.top + (sticker.y / 100) * rect.height),
    moved: false,
  };
});

window.addEventListener('pointermove', (e) => {
  if (!dragCtx) return;
  const dist = Math.hypot(e.clientX - dragCtx.startX, e.clientY - dragCtx.startY);
  if (!dragCtx.moved) {
    if (dist < 5) return;
    dragCtx.moved = true;
    hideSelectionPopover();
    window.getSelection()?.removeAllRanges();
    document.body.classList.add('is-dragging-sticker');
    try {
      dragCtx.node.setPointerCapture(dragCtx.pointerId);
    } catch (_) {}
  }

  const { rect, node, sticker, offsetX, offsetY } = dragCtx;
  const isExpandedPet = sticker.kind === 'pet-note' && !sticker.collapsed;
  const minX = isExpandedPet ? 24 : 7;
  const maxX = isExpandedPet ? 76 : 93;
  const minY = isExpandedPet ? 14 : 7;
  const maxY = isExpandedPet ? 86 : 93;

  const xPct = Math.max(minX, Math.min(maxX, ((e.clientX - offsetX - rect.left) / rect.width) * 100));
  const yPct = Math.max(minY, Math.min(maxY, ((e.clientY - offsetY - rect.top) / rect.height) * 100));
  sticker.x = Number(xPct.toFixed(2));
  sticker.y = Number(yPct.toFixed(2));
  node.style.left = `${sticker.x}%`;
  node.style.top = `${sticker.y}%`;
});

function finishStickerDrag() {
  if (!dragCtx) return;
  const { pageId, stickerId, sticker, moved } = dragCtx;
  dragCtx = null;
  document.body.classList.remove('is-dragging-sticker');

  if (moved) {
    suppressNextClickUntil = Date.now() + 180;
    store.scheduleSave();
    return;
  }

  if (sticker.kind === 'pet-note' && sticker.collapsed) {
    sticker.collapsed = false;
    store.ui.selectedStickerId = null;
    store.ui.selectedStickerPageId = pageId;
    store.ui.justToggledStickerId = stickerId;
    store.scheduleSave();
    patchSingleStickerDOM(pageId, stickerId);
    return;
  }

  const isCraft = String(sticker.kind || '').startsWith('craft-');
  if (sticker.kind !== 'pet-note' && !isCraft) {
    clearStickerSelectionInDOM();
    store.ui.selectedStickerId = stickerId;
    store.ui.selectedStickerPageId = pageId;
    patchSingleStickerDOM(pageId, stickerId);
  }
}

window.addEventListener('pointerup', finishStickerDrag);
window.addEventListener('pointercancel', finishStickerDrag);

/* ---------- Page Order Drawer: 60fps Drag-and-Drop Reorder & Click-to-Jump ---------- */
let orderDragCtx = null;

appEl.addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return;
  if (e.target.closest('[data-no-row-drag]')) return;
  const row = e.target.closest('.page-order-row');
  if (!row) return;
  const listEl = row.closest('.page-order-list');
  if (!listEl) return;

  const fromIdx = Number(row.dataset.orderIdx);
  orderDragCtx = {
    row,
    listEl,
    fromIdx,
    insertBeforeIdx: fromIdx,
    pointerId: e.pointerId,
    startY: e.clientY,
    moved: false,
    dropLine: null,
  };
});

window.addEventListener('pointermove', (e) => {
  if (!orderDragCtx) return;
  const dy = Math.abs(e.clientY - orderDragCtx.startY);
  if (!orderDragCtx.moved) {
    if (dy < 5) return;
    orderDragCtx.moved = true;
    store.ui.pendingDeletePageId = null;
    orderDragCtx.row.classList.add('is-dragging-row');
    document.body.classList.add('is-dragging-sticker');
    const line = document.createElement('div');
    line.className = 'po-drop-line';
    orderDragCtx.listEl.appendChild(line);
    orderDragCtx.dropLine = line;
    try {
      orderDragCtx.row.setPointerCapture(orderDragCtx.pointerId);
    } catch (_) {}
  }

  const { listEl, dropLine } = orderDragCtx;
  const listRect = listEl.getBoundingClientRect();
  if (e.clientY < listRect.top + 28) listEl.scrollTop -= 8;
  else if (e.clientY > listRect.bottom - 28) listEl.scrollTop += 8;

  const rows = Array.from(listEl.querySelectorAll('.page-order-row'));
  let insertIdx = rows.length;
  let lineTop = 0;

  for (let i = 0; i < rows.length; i++) {
    const r = rows[i].getBoundingClientRect();
    const mid = r.top + r.height / 2;
    if (e.clientY < mid) {
      insertIdx = i;
      lineTop = rows[i].offsetTop - 3;
      break;
    }
  }
  if (insertIdx === rows.length && rows.length > 0) {
    const last = rows[rows.length - 1];
    lineTop = last.offsetTop + last.offsetHeight + 2;
  }

  orderDragCtx.insertBeforeIdx = insertIdx;
  if (dropLine) {
    dropLine.style.top = `${Math.max(0, lineTop)}px`;
  }
});

function finishPageOrderDrag() {
  if (!orderDragCtx) return;
  const { row, fromIdx, insertBeforeIdx, moved, dropLine } = orderDragCtx;
  orderDragCtx = null;
  row.classList.remove('is-dragging-row');
  dropLine?.remove();
  document.body.classList.remove('is-dragging-sticker');

  if (!moved) {
    turnToIndexWithFlip(alignSpreadIndexForTarget(fromIdx));
    return;
  }

  suppressNextClickUntil = Date.now() + 180;
  let toIdx = insertBeforeIdx > fromIdx ? insertBeforeIdx - 1 : insertBeforeIdx;
  const maxIdx = Math.max(0, (store.state?.pages?.length || 1) - 1);
  toIdx = Math.max(0, Math.min(maxIdx, toIdx));

  if (toIdx === fromIdx) return;

  const viewedPageId = store.state?.pages?.[store.ui.leftIndex]?.id;
  store.mutate((s, ui) => {
    const [movedPage] = s.pages.splice(fromIdx, 1);
    if (!movedPage) return;
    s.pages.splice(toIdx, 0, movedPage);
    const newViewedIdx = s.pages.findIndex((p) => p.id === viewedPageId);
    if (newViewedIdx >= 0) {
      ui.leftIndex = alignSpreadIndexForTarget(newViewedIdx);
    }
  });
}

window.addEventListener('pointerup', finishPageOrderDrag);
window.addEventListener('pointercancel', finishPageOrderDrag);

/* ---------- Live 1:1 Ring-Arc Page Swipe (Zero Blue Selection!) ---------- */
let swipeState = null;

appEl.addEventListener('pointerdown', (e) => {
  if (e.button !== 0 || dragCtx || store.ui.modal || turnAnimState) return;
  const pageEl = e.target.closest('.loose-page');
  if (!pageEl) return;

  const isTurnHandle = Boolean(e.target.closest('[data-turn-handle]'));
  if (
    !isTurnHandle &&
    e.target.closest(
      'a, input, textarea, select, button, label, [contenteditable="true"], .sticker-node, .ep-cell, .cal-cell, .divider-index-row'
    )
  ) {
    return;
  }

  const spreadEl = pageEl.closest('.binder-spread');
  const spreadWidth = spreadEl?.getBoundingClientRect().width || 600;
  swipeState = {
    startX: e.clientX,
    startY: e.clientY,
    dx: 0,
    dy: 0,
    spreadWidth,
    engaged: false,
  };
});

window.addEventListener('pointermove', (e) => {
  if (!swipeState || dragCtx) return;
  swipeState.dx = e.clientX - swipeState.startX;
  swipeState.dy = e.clientY - swipeState.startY;

  if (!swipeState.engaged) {
    if (Math.abs(swipeState.dx) > 8 && Math.abs(swipeState.dx) > Math.abs(swipeState.dy) * 1.15) {
      const pages = store.state?.pages || [];
      const curr = store.ui.leftIndex;

      if (swipeState.dx < 0) {
        const nextIdx = computeAdjacentSpreadIndex(curr, 'next');
        if (nextIdx > curr && nextIdx < pages.length) {
          swipeState.engaged = true;
          hideSelectionPopover();
          window.getSelection()?.removeAllRanges();
          document.body.classList.add('is-swiping-page');
          turnAnimState = { dir: 'next', fromIdx: curr, toIdx: nextIdx, progress: 0.02, interactive: true };
          renderApp();
        } else {
          swipeState = null;
          return;
        }
      } else if (swipeState.dx > 0) {
        const prevIdx = computeAdjacentSpreadIndex(curr, 'prev');
        if (prevIdx < curr) {
          swipeState.engaged = true;
          hideSelectionPopover();
          window.getSelection()?.removeAllRanges();
          document.body.classList.add('is-swiping-page');
          turnAnimState = { dir: 'prev', fromIdx: curr, toIdx: prevIdx, progress: 0.02, interactive: true };
          renderApp();
        } else {
          swipeState = null;
          return;
        }
      }
    }
  }

  if (swipeState?.engaged && turnAnimState) {
    window.getSelection()?.removeAllRanges();
    const rawP = Math.abs(swipeState.dx) / (swipeState.spreadWidth * 0.5);
    const clampedP = Math.max(0.01, Math.min(0.98, rawP));
    applyTurnProgressToDOM(clampedP);
  }
});

function finishPageSwipe() {
  if (!swipeState) return;
  const wasEngaged = swipeState.engaged;
  swipeState = null;
  document.body.classList.remove('is-swiping-page');

  if (wasEngaged && turnAnimState) {
    suppressNextClickUntil = Date.now() + 220;
    turnAnimState.interactive = false;
    animateTurnToCompletion(turnAnimState.progress > 0.18);
  }
}

window.addEventListener('pointerup', finishPageSwipe);
window.addEventListener('pointercancel', finishPageSwipe);

/* ---------- Mouse Wheel Assisted Page Turning (Vertical Wheel + Horizontal Swipe) ---------- */
let wheelFlipLockUntil = 0;
let wheelAccum = 0;
let lastWheelTime = 0;

function canInnerElementScroll(target, deltaY) {
  if (!(target instanceof HTMLElement)) return false;
  const scrollable = target.closest(
    '.stationery-tray, .cal-day-detail, .page-printed-surface.edit-mode-surface, .pet-note-editor, .flip-inside-editor, .margin-plot-textarea, .divider-catalog-list'
  );
  if (!scrollable) return false;
  if (scrollable.classList.contains('stationery-tray')) return true;
  if (scrollable.scrollHeight <= scrollable.clientHeight + 4) return false;
  if (deltaY > 0 && scrollable.scrollTop + scrollable.clientHeight < scrollable.scrollHeight - 2) return true;
  if (deltaY < 0 && scrollable.scrollTop > 2) return true;
  return false;
}

appEl.addEventListener(
  'wheel',
  (e) => {
    if (store.ui.modal || turnAnimState) return;
    if (!e.target.closest('.binder-stage')) return;
    if (canInnerElementScroll(e.target, e.deltaY)) return;

    e.preventDefault();
    const now = Date.now();
    if (now < wheelFlipLockUntil) return;

    if (now - lastWheelTime > 220) {
      wheelAccum = 0;
    }
    lastWheelTime = now;

    const dominant = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    wheelAccum += dominant;

    if (Math.abs(wheelAccum) < 36) return;

    const dir = wheelAccum > 0 ? 'next' : 'prev';
    wheelAccum = 0;
    const curr = store.ui.leftIndex;
    const target = computeAdjacentSpreadIndex(curr, dir);

    if (target !== curr) {
      wheelFlipLockUntil = now + 520;
      turnToIndexWithFlip(target, dir);
    }
  },
  { passive: false }
);

window.addEventListener('keydown', (e) => {
  if (store.ui.modal || turnAnimState) return;
  const active = document.activeElement;
  if (
    active &&
    (active.tagName === 'INPUT' ||
      active.tagName === 'TEXTAREA' ||
      active.tagName === 'SELECT' ||
      active.isContentEditable)
  ) {
    return;
  }

  if (e.key === 'ArrowRight') {
    const next = computeAdjacentSpreadIndex(store.ui.leftIndex, 'next');
    turnToIndexWithFlip(next, 'next');
  } else if (e.key === 'ArrowLeft') {
    const prev = computeAdjacentSpreadIndex(store.ui.leftIndex, 'prev');
    turnToIndexWithFlip(prev, 'prev');
  }
});

function syncMomentFormDraft() {
  const form = document.getElementById('moment-form');
  if (!form || !store.ui.modal?.payload) return;
  const fd = new FormData(form);
  store.ui.modal.payload.date = String(fd.get('date') || todayISO());
  store.ui.modal.payload.fromEp = Number(fd.get('fromEp') || 1);
  store.ui.modal.payload.toEp = Number(fd.get('toEp') || 1);
  store.ui.modal.payload.note = String(fd.get('note') || '');
}

function syncAirScheduleFormInputs() {
  const draft = store.ui.modal?.payload?.draft;
  if (!draft) return;
  const airedEl = document.getElementById('sched-aired-upto');
  const timeEl = document.getElementById('sched-air-time');
  const anchorEl = document.getElementById('sched-anchor-date');
  if (airedEl) draft.airedUpTo = Math.max(0, Number(airedEl.value || 0));
  if (timeEl) draft.airTime = timeEl.value.trim();
  if (anchorEl) draft.anchorDate = anchorEl.value.trim();
}

function downloadJson(obj, filename) {
  const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

bootstrap();
