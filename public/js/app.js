import {
  HOLE_COLORS,
  uid,
  todayISO,
  escapeHtml,
  normalizeExternalUrl,
  parseFieldLinkInfo,
  api,
  store,
} from './core.js';
import {
  RING_Y_POSITIONS,
  PET_NOTE_THEMES,
  BOOKMARK_SHAPES,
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
let turnAnimState = null; // { dir: 'next'|'prev', fromIdx: number, toIdx: number, progress: 0..1, interactive: boolean }
let rafId = null;

const ICONS = {
  book: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
  petNote: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M15.5 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8.5L15.5 3Z"/><path d="M15 3v6h6"/><path d="M8 13h8"/><path d="M8 17h5"/></svg>`,
  sticker: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 3l1.9 5.8h6.1l-4.9 3.6 1.9 5.8-5-3.6-5 3.6 1.9-5.8-4.9-3.6h6.1L12 3z"/></svg>`,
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
    title: '① 纯粹日常书写与打卡',
    desc: '平时无需开启任何编辑开关，就像真本子一样：直接点击横线填空写字、点星星评分、点集数格子盖半透明圆点贴（按住 Shift 点格子可一次连选多集），所有内容自动保存。',
    needEdit: false,
  },
  {
    title: '② 写不下时贴「半透明便利贴」',
    desc: '遇到长剧评或感悟，点左侧栏「透明贴」即可贴在书页任意位置；点便利贴上的「收起」或右下折角，会变成一枚不挡字的小书签贴，单击随时重新展开。按 Ctrl/Cmd+V 还能直接把视频截图贴成拍立得！',
    needEdit: false,
  },
  {
    title: '③ 开启「编辑页」设定新剧总集数与版式',
    desc: '当你想往本子里新加一部番剧/电视剧、修改它的总集数（如设为16集/40集）、增删专属字段、换纸纹或加新页时，点亮左侧「编辑页」开关即可看到所有设定项与用法提示；设完关掉即恢复纯净纸面！',
    needEdit: true,
  },
  {
    title: '④ 硫酸纸书签贴与自然卷页',
    desc: '右侧夹着枫叶、樱花、四叶草、星月等淡彩硫酸纸书签贴，点击可快速跳章；鼠标移到书角或按住书页左右滑动（支持触控板双指横滑）即可沿 6 孔金属环自然翻页。',
    needEdit: false,
  },
  {
    title: '⑤ 月历自动联动 & 模板工坊',
    desc: '你在格子里打的每一次卡都会按日期自动同步到「月历页」；在「工坊」中还可更换皮套材质、自定义开源模板 JSON 或开启私人访问密码锁。',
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
        <span class="tour-step-badge">新手导览 ${idx + 1} / ${TOUR_STEPS.length}</span>
        <button class="mini-icon-btn" data-action="tour-close">结束导览 ✕</button>
      </div>
      <div style="font-size:14px; font-weight:700; color:#2b1e16; margin:4px 0;">${escapeHtml(step.title)}</div>
      <p style="font-size:12px; line-height:1.55; color:#524032; margin:0 0 10px;">${escapeHtml(step.desc)}</p>
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <button class="desk-btn" style="padding:4px 10px; font-size:11.5px;" data-action="tour-step" data-delta="-1" ${idx <= 0 ? 'disabled' : ''}>上一步</button>
        <button class="desk-btn primary" style="padding:4px 12px; font-size:11.5px;" data-action="${idx + 1 < TOUR_STEPS.length ? 'tour-step' : 'tour-close'}" data-delta="1">
          ${idx + 1 < TOUR_STEPS.length ? '下一步 →' : '开始使用手账 ✓'}
        </button>
      </div>
    </aside>
  `;
}

// Surgical single-sticker DOM patch: updates ONLY one sticker node so NO other sticky note ever flickers!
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
  const duration = Math.max(180, Math.round(distance * 640));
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

function quickAppendPages(count = 2) {
  const num = Math.max(1, Math.min(50, count));
  const visible = getVisiblePages();
  const refPage = visible[visible.length - 1] || store.state.pages[store.state.pages.length - 1];
  const tplId = refPage?.entries?.[0]?.templateId || 'tpl-anime';
  const tpl = store.state.templates.find((t) => t.id === tplId) || store.state.templates[0];

  let firstNewIdx = 0;
  store.mutate((s) => {
    firstNewIdx = s.pages.length;
    for (let i = 0; i < num; i++) {
      const pageNum = s.pages.length + 1;
      const pageType = refPage?.pageType === 'scrapbook' ? 'scrapbook' : 'tracker';
      s.pages.push({
        id: uid('page'),
        title: `活页 P.${String(pageNum).padStart(2, '0')}`,
        pageType,
        pageSize: 'full',
        paperStyle: refPage?.paperStyle || 'cream-plain',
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
  });

  const aligned = store.ui.singleMode ? firstNewIdx : firstNewIdx % 2 === 1 ? firstNewIdx - 1 : firstNewIdx;
  turnToIndexWithFlip(aligned, 'next');
}

function buildEmptyRightBackingHtml() {
  return `
    <div class="page-slot right-slot">
      <div class="backing-sheet"></div>
      <article class="loose-page paper-cream-dot" style="align-items:center; justify-content:center; text-align:center; color:#7c6c5e;">
        <div style="max-width:210px;">
          <div style="font-size:13px; font-weight:600; margin-bottom:6px;">活页本末页留白</div>
          <button class="desk-btn primary" data-action="quick-add-one-page">＋ 续加新活页纸</button>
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

  const step = ui.singleMode ? 1 : 2;
  const ringClass = `ring-${state.settings.ringColor || 'silver'}`;
  const coverClass = `cover-${state.settings.coverTheme || 'espresso-leather'}`;
  const handClass = `hand-${state.settings.handFont || 'wenkai'}`;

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
  const tabsHtml = pages
    .map((p, idx) => {
      if (!p.tabLabel) return '';
      const isActive = ui.singleMode
        ? idx === displayIdx
        : idx === displayIdx || idx === displayIdx + 1;
      const shapeId = resolveBookmarkShapeId(p);
      return `
        <div
          class="bookmark-charm-tab ${isActive ? 'active' : ''}"
          data-action="jump-index"
          data-index="${idx}"
          title="翻到：${escapeHtml(p.title)}"
        >
          ${renderBookmarkCharmSvg(shapeId, p.tabLabel, String(idx))}
          <span class="charm-hover-tag">${escapeHtml(p.tabLabel)} · ${escapeHtml(p.title)}</span>
        </div>
      `;
    })
    .join('');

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

          <button class="dock-item ${ui.activeDrawer === 'stickers' ? 'active' : ''}" data-action="toggle-drawer" data-drawer="stickers" title="贴纸与胶带盒">
            ${ICONS.sticker}
            <span>贴纸盒</span>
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

          <button class="dock-item ${ui.editMode ? 'edit-active' : ''}" data-action="toggle-edit-mode" title="开启/关闭内页编辑与用法说明（新加番剧、改总集数、加字段、续纸）">
            ${ICONS.editPage}
            <span>${ui.editMode ? '完成' : '编辑页'}</span>
          </button>

          <button class="dock-item" data-action="open-studio" data-tab="templates" title="模板工坊、书衣外观与密码备份">
            ${ICONS.studio}
            <span>工坊</span>
          </button>
        </div>

        <div class="dock-bottom">
          <button class="dock-item ${ui.tourStep !== null ? 'active' : ''}" data-action="tour-start" title="点击查看 5 步快速上手导览（不会自动弹窗打扰）">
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
        <div class="binder-wrapper">
          <div class="binder-cover ${coverClass}">
            <div class="binder-stitching">
              <div class="binder-spread ${ui.singleMode ? 'single-mode' : ''}">
                ${spreadInnerHtml}
                ${turningOverlayHtml}
              </div>
            </div>

            <div class="spread-nav-footer">
              <button class="nav-turn-btn" data-action="turn-page" data-delta="${-step}" ${displayIdx <= 0 ? 'disabled' : ''}>
                ◀ 上一页
              </button>
              <div class="footer-center-group">
                <span>
                  ${displayIdx + 1}${!ui.singleMode && displayIdx + 1 < pages.length ? `–${displayIdx + 2}` : ''} / ${pages.length}
                </span>
                ${
                  ui.editMode
                    ? `
                  <button class="quick-add-page-btn" data-action="quick-add-one-page">＋ 续新页</button>
                  <button class="quick-add-page-btn" data-action="quick-batch-pages">📚 批量加页</button>
                  <button class="quick-add-page-btn" data-action="open-new-page">📋 选模板加页</button>
                `
                    : ''
                }
              </div>
              <button class="nav-turn-btn" data-action="turn-page" data-delta="${step}" ${displayIdx + step >= pages.length ? 'disabled' : ''}>
                下一页 ▶
              </button>
            </div>
          </div>

          <nav class="index-tabs-rail" aria-label="右侧异形物件书签贴">
            ${tabsHtml}
            ${
              ui.editMode
                ? `<div class="bookmark-charm-tab" data-action="quick-add-one-page" title="一键续加新活页纸">
                    ${renderAddPagePaperclipSvg()}
                    <span class="charm-hover-tag">＋ 续加新活页纸</span>
                  </div>`
                : ''
            }
          </nav>
        </div>
      </main>
    </div>

    ${renderTourCardHtml(ui)}
    ${renderModalHtml()}
  `;

  store.ui.justToggledStickerId = null;
}

/* =========================================================
   EVENT DELEGATION (Zero-Flicker Surgical DOM Updates!)
   ========================================================= */

appEl.addEventListener('input', (e) => {
  const t = e.target;
  if (!(t instanceof HTMLElement)) return;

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

  if (bind === 'sticker-text') {
    const st = page.stickers?.find((s) => s.id === t.dataset.stickerId);
    if (st) {
      st.content = t.value;
      store.scheduleSave();
    }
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

// Auto-convert pasted URLs in PLATFORM / URL inputs into clickable jump links as soon as user finishes typing!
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
    store.setUI({ activeDrawer: store.ui.activeDrawer === which ? null : which });
    return;
  }

  if (action === 'close-drawer') {
    store.setUI({ activeDrawer: null });
    return;
  }

  if (action === 'toggle-edit-mode') {
    store.setUI({ editMode: !store.ui.editMode, activeDrawer: null });
    return;
  }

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

  // Quick stick a translucent sticky note (only inserts 1 DOM node — zero flicker on existing notes!)
  if (action === 'quick-stick-pet') {
    const pageId = btn.dataset.pageId;
    const themeKeys = Object.keys(PET_NOTE_THEMES);
    const p = store.state.pages.find((x) => x.id === pageId);
    if (!p) return;
    if (!p.stickers) p.stickers = [];
    const iconType = themeKeys[p.stickers.length % themeKeys.length];
    const th = PET_NOTE_THEMES[iconType];
    const st = {
      id: uid('pet'),
      kind: 'pet-note',
      iconType,
      collapsed: false,
      content: '',
      color: th.bg,
      x: 45 + Math.round((Math.random() - 0.5) * 18),
      y: 75 + Math.round((Math.random() - 0.5) * 10),
      scale: 1,
      rotation: Number(((Math.random() - 0.5) * 3).toFixed(1)),
      zIndex: (p.stickers.length || 0) + 8,
    };
    p.stickers.push(st);
    store.ui.justToggledStickerId = st.id;
    store.scheduleSave();
    patchSingleStickerDOM(pageId, st.id);
    return;
  }

  // Collapse sticky note: updates ONLY this one sticky note DOM node!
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

  // Cycle sticky note icon/paper color: updates ONLY this one sticky note DOM node!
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

  // Delete sticky note: removes ONLY this one sticky note DOM node!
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

  if (action === 'corner-turn-next') {
    const step = store.ui.singleMode ? 1 : 2;
    if (store.ui.leftIndex + step < store.state.pages.length) {
      turnToIndexWithFlip(store.ui.leftIndex + step, 'next');
    }
    return;
  }

  if (action === 'corner-turn-prev') {
    const step = store.ui.singleMode ? 1 : 2;
    if (store.ui.leftIndex > 0) {
      turnToIndexWithFlip(Math.max(0, store.ui.leftIndex - step), 'prev');
    }
    return;
  }

  if (action === 'turn-page') {
    const delta = Number(btn.dataset.delta || 1);
    const maxIdx = Math.max(0, store.state.pages.length - 1);
    const nextIdx = Math.max(0, Math.min(maxIdx, store.ui.leftIndex + delta));
    turnToIndexWithFlip(nextIdx, delta > 0 ? 'next' : 'prev');
    return;
  }

  if (action === 'quick-add-one-page') {
    quickAppendPages(store.ui.singleMode ? 1 : 2);
    return;
  }

  if (action === 'quick-batch-pages') {
    const raw = window.prompt('想往活页本里补充几张新活页纸？（1 ~ 30）', '4');
    if (!raw) return;
    const count = parseInt(raw, 10);
    if (count > 0) quickAppendPages(count);
    return;
  }

  if (action === 'jump-index') {
    const idx = Number(btn.dataset.index || 0);
    const aligned = store.ui.singleMode ? idx : idx % 2 === 1 ? idx - 1 : idx;
    turnToIndexWithFlip(Math.max(0, aligned));
    return;
  }

  if (action === 'jump-to-page') {
    const idx = store.state.pages.findIndex((p) => p.id === btn.dataset.pageId);
    if (idx >= 0) {
      const aligned = store.ui.singleMode ? idx : idx % 2 === 1 ? idx - 1 : idx;
      turnToIndexWithFlip(Math.max(0, aligned));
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
          tabLabel: '月历联动',
          tabColor: '#60a5fa',
          pageType: 'calendar',
          pageSize: 'full',
          paperStyle: 'cream-grid',
          entries: [],
          stickers: [],
        });
      });
      idx = store.state.pages.length - 1;
    }
    const aligned = store.ui.singleMode ? idx : idx % 2 === 1 ? idx - 1 : idx;
    turnToIndexWithFlip(Math.max(0, aligned));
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
    const targetPage = visible.find((p) => p.id === store.ui.selectedStickerPageId) || visible[0];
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

  if (action === 'toggle-narrow') {
    store.mutate((s) => {
      const p = s.pages.find((x) => x.id === btn.dataset.pageId);
      if (p) p.pageSize = p.pageSize === 'narrow' ? 'full' : 'narrow';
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
    store.setUI({ modal: { type: 'new-page' }, activeDrawer: null });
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
    store.mutate((s, ui) => {
      const p = s.pages.find((x) => x.id === btn.dataset.pageId);
      if (p) p.tabLabel = lbl;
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
      ui.leftIndex = ui.singleMode ? target : target % 2 === 1 ? target - 1 : target;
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

  // Edit or bind clickable URL on PLATFORM / URL fields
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
          content: `${en.title} (${epTag} · ${date.slice(5)})\n${note}`,
          x: 42 + Math.round((Math.random() - 0.5) * 14),
          y: 78,
          scale: 0.96,
          rotation: Number(((Math.random() - 0.5) * 3).toFixed(1)),
          zIndex: p.stickers.length + 7,
        });
        ui.justToggledStickerId = newId;
      }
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

      ui.modal = null;
      ui.selectedCalendarDate = date;
      ui.calendarMonth = date.slice(0, 7);
    });
  }

  if (e.target.id === 'new-page-form') {
    e.preventDefault();
    const fd = new FormData(e.target);
    const kindRaw = String(fd.get('kind'));
    const baseTitle = String(fd.get('title') || '新活页').trim();
    const tabLabel = String(fd.get('tabLabel') || '').trim();
    const count = Math.max(1, Math.min(30, Number(fd.get('count') || 2)));
    const pageSize = String(fd.get('pageSize') || 'full');
    const paperStyle = String(fd.get('paperStyle') || 'cream-plain');
    const tabShape = String(fd.get('tabShape') || 'maple');
    const foundShape = BOOKMARK_SHAPES.find((x) => x.id === tabShape);
    const tabColor = foundShape?.color || '#fb923c';

    let pageType = 'tracker';
    let chosenTpl = store.state.templates[0];
    if (kindRaw.startsWith('tpl::')) {
      chosenTpl = store.state.templates.find((t) => t.id === kindRaw.slice(5)) || store.state.templates[0];
    } else if (kindRaw === 'type::scrapbook') {
      pageType = 'scrapbook';
    } else if (kindRaw === 'type::calendar') {
      pageType = 'calendar';
    }

    let firstAddedIdx = 0;
    store.mutate((s, ui) => {
      firstAddedIdx = s.pages.length;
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
        s.pages.push({
          id: uid('page'),
          title: count > 1 ? `${baseTitle} (${i + 1})` : baseTitle,
          tabLabel: i === 0 && tabLabel ? tabLabel : undefined,
          tabShape,
          tabColor,
          pageType,
          pageSize,
          paperStyle,
          holeReinforcements: {},
          entries,
          stickers: [],
        });
      }
      ui.modal = null;
    });

    const aligned = store.ui.singleMode ? firstAddedIdx : firstAddedIdx % 2 === 1 ? firstAddedIdx - 1 : firstAddedIdx;
    turnToIndexWithFlip(aligned, 'next');
  }
});

appEl.addEventListener('change', async (e) => {
  const input = e.target;
  if (!(input instanceof HTMLInputElement)) return;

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
  const targetPage = visible.find((p) => p.id === store.ui.selectedStickerPageId) || visible[0];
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

// Zero-Flicker Sticker & Mini-Flag Dragging
let dragCtx = null;

appEl.addEventListener('pointerdown', (e) => {
  if (e.target.closest('[data-no-drag]')) return;
  const node = e.target.closest('.sticker-node');
  if (!node) return;

  e.preventDefault();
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
    rect,
    startX: e.clientX,
    startY: e.clientY,
    moved: false,
  };
  node.setPointerCapture(e.pointerId);
});

appEl.addEventListener('pointermove', (e) => {
  if (!dragCtx) return;
  const dist = Math.hypot(e.clientX - dragCtx.startX, e.clientY - dragCtx.startY);
  if (!dragCtx.moved && dist < 5) return;

  dragCtx.moved = true;
  const { rect, node, sticker } = dragCtx;
  const isExpandedPet = sticker.kind === 'pet-note' && !sticker.collapsed;
  const minX = isExpandedPet ? 26 : 5;
  const maxX = isExpandedPet ? 74 : 95;
  const minY = isExpandedPet ? 14 : 5;
  const maxY = isExpandedPet ? 85 : 95;

  const xPct = Math.max(minX, Math.min(maxX, ((e.clientX - rect.left) / rect.width) * 100));
  const yPct = Math.max(minY, Math.min(maxY, ((e.clientY - rect.top) / rect.height) * 100));
  sticker.x = Number(xPct.toFixed(2));
  sticker.y = Number(yPct.toFixed(2));
  node.style.left = `${sticker.x}%`;
  node.style.top = `${sticker.y}%`;
});

appEl.addEventListener('pointerup', () => {
  if (!dragCtx) return;
  const { pageId, stickerId, sticker, moved } = dragCtx;
  dragCtx = null;

  // Clicking a collapsed washi flag expands ONLY this single sticky note (zero repaint on any other element!)
  if (!moved && sticker.kind === 'pet-note' && sticker.collapsed) {
    sticker.collapsed = false;
    store.ui.selectedStickerId = null;
    store.ui.selectedStickerPageId = pageId;
    store.ui.justToggledStickerId = stickerId;
    store.scheduleSave();
    patchSingleStickerDOM(pageId, stickerId);
    return;
  }

  if (moved) {
    store.scheduleSave();
    return;
  }

  // Selecting non-pet stickers for rotate/scale toolbar without touching other sticky notes
  if (sticker.kind !== 'pet-note') {
    clearStickerSelectionInDOM();
    store.ui.selectedStickerId = stickerId;
    store.ui.selectedStickerPageId = pageId;
    patchSingleStickerDOM(pageId, stickerId);
  }
});

// Live 1:1 Interactive Ring-Arc Page Drag + Trackpad Swipe + Keyboard Turn
let swipeState = null;
let wheelFlipLockUntil = 0;

appEl.addEventListener('pointerdown', (e) => {
  if (dragCtx || store.ui.modal || turnAnimState) return;
  const pageEl = e.target.closest('.loose-page');
  if (!pageEl) return;
  if (e.target.closest('a, input, textarea, select, button, label, .sticker-node, .ep-cell, .page-corner-curl')) {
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
  if (!swipeState) return;
  swipeState.dx = e.clientX - swipeState.startX;
  swipeState.dy = e.clientY - swipeState.startY;

  if (!swipeState.engaged) {
    if (Math.abs(swipeState.dx) > 10 && Math.abs(swipeState.dx) > Math.abs(swipeState.dy) * 1.2) {
      const step = store.ui.singleMode ? 1 : 2;
      const pages = store.state?.pages || [];
      const curr = store.ui.leftIndex;

      if (swipeState.dx < 0 && curr + step < pages.length) {
        swipeState.engaged = true;
        turnAnimState = { dir: 'next', fromIdx: curr, toIdx: curr + step, progress: 0.02, interactive: true };
        renderApp();
      } else if (swipeState.dx > 0 && curr > 0) {
        swipeState.engaged = true;
        turnAnimState = { dir: 'prev', fromIdx: curr, toIdx: Math.max(0, curr - step), progress: 0.02, interactive: true };
        renderApp();
      } else {
        swipeState = null;
        return;
      }
    }
  }

  if (swipeState?.engaged && turnAnimState) {
    const rawP = Math.abs(swipeState.dx) / (swipeState.spreadWidth * 0.52);
    const clampedP = Math.max(0.01, Math.min(0.98, rawP));
    applyTurnProgressToDOM(clampedP);
  }
});

window.addEventListener('pointerup', () => {
  if (!swipeState) return;
  const wasEngaged = swipeState.engaged;
  swipeState = null;

  if (wasEngaged && turnAnimState) {
    turnAnimState.interactive = false;
    animateTurnToCompletion(turnAnimState.progress > 0.2);
  }
});

appEl.addEventListener(
  'wheel',
  (e) => {
    if (store.ui.modal || turnAnimState) return;
    if (!e.target.closest('.binder-stage')) return;

    if (Math.abs(e.deltaX) > 30 && Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.4) {
      e.preventDefault();
      const now = Date.now();
      if (now < wheelFlipLockUntil) return;
      wheelFlipLockUntil = now + 780;

      const step = store.ui.singleMode ? 1 : 2;
      const pages = store.state?.pages || [];
      if (e.deltaX > 0 && store.ui.leftIndex + step < pages.length) {
        turnToIndexWithFlip(store.ui.leftIndex + step, 'next');
      } else if (e.deltaX < 0 && store.ui.leftIndex > 0) {
        turnToIndexWithFlip(Math.max(0, store.ui.leftIndex - step), 'prev');
      }
    }
  },
  { passive: false }
);

window.addEventListener('keydown', (e) => {
  if (store.ui.modal || turnAnimState) return;
  const tag = document.activeElement?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

  const step = store.ui.singleMode ? 1 : 2;
  const pages = store.state?.pages || [];
  if (e.key === 'ArrowRight' && store.ui.leftIndex + step < pages.length) {
    turnToIndexWithFlip(store.ui.leftIndex + step, 'next');
  } else if (e.key === 'ArrowLeft' && store.ui.leftIndex > 0) {
    turnToIndexWithFlip(Math.max(0, store.ui.leftIndex - step), 'prev');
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

function downloadJson(obj, filename) {
  const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

bootstrap();
