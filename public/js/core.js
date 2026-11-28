// Core presets, API wrapper, reactive store, binder section engine & rich ink helpers

export const DOT_COLORS = [
  { label: '北欧蓝 (SKAM)', value: '#4c6ef5' },
  { label: '焦糖棕 (火线)', value: '#b07d4f' },
  { label: '樱花粉 (追番)', value: '#e6679b' },
  { label: '抹茶绿', value: '#66a80f' },
  { label: '琥珀橘', value: '#e8590c' },
  { label: '丁香紫', value: '#7950f2' },
  { label: '复古红', value: '#c92a2a' },
];

export const TAB_COLORS = [
  '#f472b6',
  '#fb923c',
  '#60a5fa',
  '#34d399',
  '#a78bfa',
  '#facc15',
  '#f87171',
];

export const HOLE_COLORS = [
  '',
  '#2f855a',
  '#9b2c2c',
  '#3d2b1f',
  '#e6679b',
  '#4c6ef5',
];

export const COVER_THEMES = [
  { id: 'espresso-leather', label: '深咖缝线皮套（实物同款）' },
  { id: 'olive-leather', label: '森林抹茶牛皮' },
  { id: 'caramel-vintage', label: '复古焦糖棕皮' },
  { id: 'sakura-linen', label: '烟粉亚麻布艺' },
  { id: 'midnight-navy', label: '午夜藏蓝书衣' },
];

export const PAPER_STYLES = [
  { id: 'cream-plain', label: '米白道林纸' },
  { id: 'cream-dot', label: '手账点阵纸' },
  { id: 'cream-grid', label: '5mm 方格纸' },
  { id: 'cream-ruled', label: '复古横线纸' },
  { id: 'vintage-kraft', label: '暖调牛皮纸' },
];

export const DIVIDER_THEMES = [
  { id: 'kraft-archival', label: '复古棕牛皮档案分隔卡' },
  { id: 'vellum-sakura', label: '雾透干花樱硫酸纸分隔卡' },
  { id: 'forest-linen', label: '森林鼠尾草棉浆分隔卡' },
  { id: 'cinema-navy', label: '午夜放映室胶片分隔卡' },
  { id: 'terracotta-warm', label: '暖陶赤茶艺术分隔卡' },
];

export const HAND_FONTS = [
  { id: 'wenkai', label: '霞鹜文楷（自然硬笔手写）' },
  { id: 'mashan', label: '马善政（软笔手写书风）' },
  { id: 'longcang', label: '龙藏体（随性手札风）' },
  { id: 'zhimang', label: '志莽行书（连笔行书风）' },
];

// Built-in artistic SVG scenes for quick demo & testing of per-entry backgrounds and craft mechanisms
export const SCENE_FRIEREN_METEOR =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
  <defs>
    <linearGradient id="fsky" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#1b1f4a"/>
      <stop offset="50%" stop-color="#3f3d85"/>
      <stop offset="100%" stop-color="#eab1cf"/>
    </linearGradient>
    <radialGradient id="fmoon" cx="78%" cy="26%" r="36%">
      <stop offset="0%" stop-color="#fff8dc" stop-opacity="0.95"/>
      <stop offset="45%" stop-color="#c4b5fd" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="#3f3d85" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="640" height="360" fill="url(#fsky)"/>
  <rect width="640" height="360" fill="url(#fmoon)"/>
  <circle cx="498" cy="88" r="34" fill="#fef9c3" opacity="0.9"/>
  <circle cx="120" cy="64" r="2.2" fill="#fff"/><circle cx="210" cy="42" r="2.6" fill="#fff"/>
  <circle cx="330" cy="78" r="2" fill="#fff"/><circle cx="420" cy="48" r="2.8" fill="#fff"/>
  <circle cx="575" cy="66" r="2.2" fill="#fff"/><circle cx="540" cy="145" r="1.9" fill="#fff"/>
  <path d="M160 28 L245 106" stroke="#fde68a" stroke-width="2.6" stroke-linecap="round" opacity="0.92"/>
  <path d="M355 22 L442 102" stroke="#fbcfe8" stroke-width="2.4" stroke-linecap="round" opacity="0.88"/>
  <path d="M465 112 L538 176" stroke="#bae6fd" stroke-width="2" stroke-linecap="round" opacity="0.82"/>
  <path d="M0 268 Q180 212 365 258 T640 232 L640 360 L0 360 Z" fill="#1e293b"/>
  <path d="M0 296 Q220 250 430 286 T640 268 L640 360 L0 360 Z" fill="#0f172a"/>
  <g opacity="0.92">
    <circle cx="458" cy="278" r="4" fill="#93c5fd"/><circle cx="476" cy="285" r="3.5" fill="#bfdbfe"/>
    <circle cx="502" cy="274" r="4.5" fill="#60a5fa"/><circle cx="526" cy="282" r="3.8" fill="#93c5fd"/>
    <circle cx="552" cy="272" r="4.2" fill="#dbeafe"/><circle cx="584" cy="280" r="3.6" fill="#93c5fd"/>
  </g>
</svg>`);

export const SCENE_FRIEREN_LOTUS =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 320">
  <defs>
    <linearGradient id="lg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#312e81"/>
      <stop offset="55%" stop-color="#6d5cae"/>
      <stop offset="100%" stop-color="#fbcfe8"/>
    </linearGradient>
  </defs>
  <rect width="480" height="320" fill="url(#lg)"/>
  <circle cx="240" cy="152" r="76" fill="#fdf2f8" opacity="0.2"/>
  <circle cx="240" cy="152" r="46" fill="none" stroke="#fde68a" stroke-width="4.5"/>
  <g transform="translate(240,108)">
    <path d="M0 0 C-10 -16,-22 -14,-16 2 C-12 10,-4 12,0 14 C4 12,12 10,16 2 C22 -14,10 -16,0 0 Z" fill="#93c5fd" stroke="#e0f2fe" stroke-width="1.5"/>
    <circle cx="0" cy="3" r="4" fill="#fef08a"/>
  </g>
  <text x="240" y="266" text-anchor="middle" fill="#fff1f2" font-family="sans-serif" font-size="16" font-weight="600">镜莲华戒指 · 久远的爱情</text>
  <text x="240" y="290" text-anchor="middle" fill="#e2e8f0" font-family="sans-serif" font-size="12">Ep.14 · 辛美尔单膝献礼分镜</text>
</svg>`);

export const SCENE_DUNGEON_HEARTH =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
  <defs>
    <linearGradient id="dg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#3b2316"/>
      <stop offset="52%" stop-color="#6b3e26"/>
      <stop offset="100%" stop-color="#d97724"/>
    </linearGradient>
    <radialGradient id="fire" cx="76%" cy="62%" r="42%">
      <stop offset="0%" stop-color="#fef08a" stop-opacity="0.95"/>
      <stop offset="45%" stop-color="#fb923c" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="#3b2316" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="640" height="360" fill="url(#dg)"/>
  <rect width="640" height="360" fill="url(#fire)"/>
  <g stroke="rgba(255,235,205,0.14)" stroke-width="2" fill="none">
    <rect x="420" y="34" width="88" height="44" rx="4"/><rect x="516" y="34" width="92" height="44" rx="4"/>
    <rect x="380" y="86" width="94" height="44" rx="4"/><rect x="482" y="86" width="96" height="44" rx="4"/>
  </g>
  <ellipse cx="488" cy="252" rx="74" ry="26" fill="#1f1612"/>
  <path d="M414 250 C418 308, 558 308, 562 250 Z" fill="#29201b" stroke="#785a46" stroke-width="3"/>
  <ellipse cx="488" cy="250" rx="66" ry="18" fill="#ea580c"/>
  <circle cx="466" cy="248" r="9" fill="#fde047"/><circle cx="506" cy="253" r="8" fill="#84cc16"/>
  <circle cx="488" cy="242" r="7" fill="#fca5a5"/>
  <path d="M462 212 Q454 190 466 172" stroke="#fef3c7" stroke-width="3" stroke-linecap="round" fill="none" opacity="0.72"/>
  <path d="M492 206 Q484 182 496 162" stroke="#fef3c7" stroke-width="3" stroke-linecap="round" fill="none" opacity="0.78"/>
  <path d="M520 214 Q512 192 524 176" stroke="#fef3c7" stroke-width="3" stroke-linecap="round" fill="none" opacity="0.68"/>
</svg>`);

export const SCENE_OSLO_NIGHT =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
  <defs>
    <linearGradient id="oslo" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#172a45"/>
      <stop offset="55%" stop-color="#2f5d8c"/>
      <stop offset="100%" stop-color="#9cc0cf"/>
    </linearGradient>
  </defs>
  <rect width="640" height="360" fill="url(#oslo)"/>
  <circle cx="512" cy="84" r="30" fill="#fef3c7" opacity="0.88"/>
  <circle cx="445" cy="148" r="5" fill="#fde68a" opacity="0.75"/>
  <circle cx="556" cy="162" r="6" fill="#fde68a" opacity="0.65"/>
  <rect x="0" y="256" width="640" height="104" fill="#0f2138"/>
  <text x="410" y="302" fill="#f8fafc" font-family="sans-serif" font-size="18" font-weight="700">21:21 · Oslo</text>
  <text x="410" y="328" fill="#cbd5e1" font-family="sans-serif" font-size="13">Minutt for minutt</text>
</svg>`);

export const PRESET_SCENES = [
  { id: 'frieren-meteor', label: '🌸 芙莉莲 · 半世纪流星雨与苍月草', url: SCENE_FRIEREN_METEOR },
  { id: 'dungeon-hearth', label: '🍲 迷宫饭 · 地下城篝火魔物料理锅', url: SCENE_DUNGEON_HEARTH },
  { id: 'frieren-lotus', label: '💍 芙莉莲 · 镜莲华戒指特写', url: SCENE_FRIEREN_LOTUS },
  { id: 'oslo-night', label: '❄️ SKAM · 奥斯陆 21:21 冬夜街灯', url: SCENE_OSLO_NIGHT },
];

// Normalize user-entered URLs so deployed sites ALWAYS jump to external https:// targets instead of relative paths!
export function normalizeExternalUrl(raw = '') {
  const s = String(raw || '').trim();
  if (!s) return '';
  if (/^https?:\/\//i.test(s)) return s;
  if (/^[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)+(\/.*)?$/.test(s)) {
    return `https://${s}`;
  }
  return '';
}

// Parse "Bilibili https://..." or pure "https://..." or explicit bound link (inline URL in text ALWAYS wins!)
export function parseFieldLinkInfo(rawVal = '', boundUrl = '') {
  const text = String(rawVal || '').trim();
  const explicit = normalizeExternalUrl(boundUrl);

  if (text) {
    const splitMatch = text.match(/^(.+?)\s+(?:\|\s*)?((?:https?:\/\/|www\.)\S+|[a-zA-Z0-9-]+\.[a-zA-Z]{2,}(?:\/\S*)?)$/i);
    if (splitMatch) {
      const href = normalizeExternalUrl(splitMatch[2]);
      if (href) {
        return { hasLink: true, href, label: splitMatch[1].trim() };
      }
    }

    const directHref = normalizeExternalUrl(text);
    if (directHref) {
      const cleanHost = directHref
        .replace(/^https?:\/\/(www\.)?/i, '')
        .replace(/\/$/, '');
      const shortDisplay = cleanHost.length > 22 ? cleanHost.slice(0, 21) + '…' : cleanHost;
      return { hasLink: true, href: directHref, label: shortDisplay };
    }
  }

  if (explicit) {
    return {
      hasLink: true,
      href: explicit,
      label: text || explicit.replace(/^https?:\/\/(www\.)?/i, '').split('/')[0],
    };
  }

  return { hasLink: false, href: '', label: text };
}

export function uid(prefix = 'id') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function todayISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addDaysISO(isoDate, days) {
  const [y, m, d] = String(isoDate).split('-').map(Number);
  const dt = new Date(y, m - 1, d + days);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
}

// Returns 1 (Monday) .. 7 (Sunday)
export function getIsoWeekday(isoDate) {
  const [y, m, d] = String(isoDate).split('-').map(Number);
  const jsDay = new Date(y, m - 1, d).getDay();
  return jsDay === 0 ? 7 : jsDay;
}

const WD_NAMES = ['', '一', '二', '三', '四', '五', '六', '日'];

export function formatAirScheduleSummary(airSchedule) {
  if (!airSchedule?.enabled || !airSchedule.weekdayCounts) return '';
  const counts = airSchedule.weekdayCounts;
  const activeDays = [1, 2, 3, 4, 5, 6, 7].filter((d) => Number(counts[d] || 0) > 0);
  if (!activeDays.length) return '';

  // Group consecutive weekdays that share the same episode count
  const groups = [];
  for (const d of activeDays) {
    const c = Number(counts[d]);
    const last = groups[groups.length - 1];
    if (last && last.end === d - 1 && last.count === c) {
      last.end = d;
    } else {
      groups.push({ start: d, end: d, count: c });
    }
  }

  if (groups.length === 1 && groups[0].start === 1 && groups[0].end === 7) {
    const c = groups[0].count;
    return `每日${c === 1 ? '单更' : c === 2 ? '双更' : `${c}更`}`;
  }

  const parts = groups.map((g) => {
    const dayStr =
      g.start === g.end
        ? `周${WD_NAMES[g.start]}`
        : g.end - g.start === 1
        ? `周${WD_NAMES[g.start]}${WD_NAMES[g.end]}`
        : `周${WD_NAMES[g.start]}至${WD_NAMES[g.end]}`;
    const cntStr = g.count === 1 ? '单更' : g.count === 2 ? '双更' : `${g.count}更`;
    return `${dayStr}${cntStr}`;
  });

  return parts.join(' · ');
}

export function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function stripHtmlTags(raw = '') {
  return String(raw || '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/div>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&');
}

const ALLOWED_MARK_CLASSES = new Set([
  'hl-amber',
  'hl-rose',
  'hl-mint',
  'hl-sky',
  'ink-wavy',
  'ink-bold',
]);

export function sanitizeRichHandHtml(raw = '') {
  const s = String(raw || '');
  if (!s) return '';
  if (typeof document === 'undefined') {
    return escapeHtml(s).replace(/\n/g, '<br>');
  }
  const tpl = document.createElement('template');
  tpl.innerHTML = s;

  const walk = (node) => {
    let out = '';
    for (const child of node.childNodes) {
      if (child.nodeType === Node.TEXT_NODE) {
        out += escapeHtml(child.textContent || '');
      } else if (child.nodeType === Node.ELEMENT_NODE) {
        const tag = child.tagName.toLowerCase();
        if (tag === 'br') {
          out += '<br>';
        } else if (tag === 'div' || tag === 'p') {
          const inner = walk(child);
          out += (out && !out.endsWith('<br>') ? '<br>' : '') + inner;
        } else if (tag === 'mark' || tag === 'span') {
          const cls = Array.from(child.classList).find((c) => ALLOWED_MARK_CLASSES.has(c));
          const inner = walk(child);
          if (cls && inner) {
            const outTag = cls.startsWith('hl-') ? 'mark' : 'span';
            out += `<${outTag} class="${cls}">${inner}</${outTag}>`;
          } else {
            out += inner;
          }
        } else {
          out += walk(child);
        }
      }
    }
    return out;
  };

  return walk(tpl.content).replace(/(<br>)+$/g, '');
}

export function renderRichHandHtml(raw = '') {
  const s = String(raw || '');
  if (!s) return '';
  if (/<(mark|span|br|div|p)\b/i.test(s)) {
    return sanitizeRichHandHtml(s);
  }
  return escapeHtml(s).replace(/\n/g, '<br>');
}

// Deterministic slight jitter so translucent dot stickers feel hand-placed!
export function dotJitter(epNum) {
  const jx = (((epNum * 17) % 7) - 3) * 0.45;
  const jy = (((epNum * 29) % 7) - 3) * 0.45;
  return `--jx:${jx.toFixed(1)}px; --jy:${jy.toFixed(1)}px;`;
}

// Compute physical sections defined by Divider Cards (`pageType === 'divider'`).
// Each Divider Card stands right BEFORE the 1st page of its section, and `insertAfterIndex`
// points to the exact position right after the LAST page of that section!
export function getBinderSections(state) {
  const pages = state?.pages || [];
  const dividerIndices = [];
  pages.forEach((p, idx) => {
    if (p.pageType === 'divider') dividerIndices.push(idx);
  });

  const sections = [];

  if (dividerIndices.length === 0) {
    sections.push({
      id: '__all__',
      name: '默认全部书页区',
      dividerPage: null,
      dividerIndex: -1,
      firstContentIndex: 0,
      lastPageIndex: Math.max(0, pages.length - 1),
      insertAfterIndex: pages.length,
      contentPages: pages,
      sectionNum: 1,
    });
    return sections;
  }

  if (dividerIndices[0] > 0) {
    const firstDiv = dividerIndices[0];
    sections.push({
      id: '__front__',
      name: '扉页卷首区',
      dividerPage: null,
      dividerIndex: -1,
      firstContentIndex: 0,
      lastPageIndex: firstDiv - 1,
      insertAfterIndex: firstDiv,
      contentPages: pages.slice(0, firstDiv),
      sectionNum: 0,
    });
  }

  dividerIndices.forEach((divIdx, i) => {
    const divPage = pages[divIdx];
    const nextDivIdx = i + 1 < dividerIndices.length ? dividerIndices[i + 1] : pages.length;
    const name = (divPage.sectionName || divPage.tabLabel || divPage.title || `分区 ${i + 1}`).trim();
    sections.push({
      id: divPage.id,
      name,
      dividerPage: divPage,
      dividerIndex: divIdx,
      firstContentIndex: divIdx + 1,
      lastPageIndex: nextDivIdx - 1,
      insertAfterIndex: nextDivIdx,
      contentPages: pages.slice(divIdx + 1, nextDivIdx),
      sectionNum: i + 1,
    });
  });

  return sections;
}

export function getSectionForPageIndex(state, pageIdx) {
  const sections = getBinderSections(state);
  for (const sec of sections) {
    const start = sec.dividerIndex >= 0 ? sec.dividerIndex : sec.firstContentIndex;
    if (pageIdx >= start && pageIdx < sec.insertAfterIndex) {
      return sec;
    }
  }
  return sections[sections.length - 1] || null;
}

export const api = {
  async authStatus() {
    const r = await fetch('/api/auth/status');
    return r.json();
  },
  async login(password) {
    const r = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    const data = await r.json();
    if (!r.ok) throw new Error(data.error || '解锁失败');
    return data;
  },
  async logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
  },
  async setPassword(password) {
    const r = await fetch('/api/auth/password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    const data = await r.json();
    if (!r.ok) throw new Error(data.error || '设置密码失败');
    return data;
  },
  async getState() {
    const r = await fetch('/api/state');
    if (r.status === 401) throw new Error('LOCKED');
    if (!r.ok) throw new Error('读取手账失败');
    return r.json();
  },
  async saveState(state) {
    const r = await fetch('/api/state', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(state),
    });
    if (!r.ok) throw new Error('保存手账失败');
    return r.json();
  },
  async resetDemo() {
    const r = await fetch('/api/reset', { method: 'POST' });
    return r.json();
  },
  async uploadImageFile(file) {
    const dataUrl = await compressOrReadImage(file);
    const r = await fetch('/api/upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dataUrl }),
    });
    const data = await r.json();
    if (!r.ok) throw new Error(data.error || '上传图片失败');
    return data.url;
  },
};

function compressOrReadImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('读取图片失败'));
    reader.onload = () => {
      const rawUrl = String(reader.result);
      if (file.type === 'image/svg+xml' || file.type === 'image/gif') {
        resolve(rawUrl);
        return;
      }
      const img = new Image();
      img.onerror = () => resolve(rawUrl);
      img.onload = () => {
        const maxSide = 1440;
        let { width, height } = img;
        if (width <= maxSide && height <= maxSide && file.size < 900 * 1024) {
          resolve(rawUrl);
          return;
        }
        if (width > height && width > maxSide) {
          height = Math.round((height * maxSide) / width);
          width = maxSide;
        } else if (height > maxSide) {
          width = Math.round((width * maxSide) / height);
          height = maxSide;
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/webp', 0.88));
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}

// Aggregate BOTH:
// 1. Past & Today (`<= todayISO`): Actual watch records logged in the binder (`recordKind: 'watched'`)
// 2. Future (`> todayISO`): Dynamic episode airing schedule from active tracker pages (`recordKind: 'upcoming'`)
// Deleting or revising any page/entry automatically updates the calendar in real time!
export function collectCalendarWatchMap(state) {
  const byDate = {};
  if (!state?.pages) return byDate;
  const today = todayISO();

  for (const page of state.pages) {
    if (page.pageType !== 'tracker') continue;
    for (const entry of page.entries || []) {
      const coveredByMoment = new Set();

      // 1. Explicit WatchMoment logs (recorded history)
      for (const m of entry.moments || []) {
        if (!m.date) continue;
        for (let ep = m.fromEp; ep <= m.toEp; ep++) {
          coveredByMoment.add(`${m.date}:${ep}`);
        }
        if (!byDate[m.date]) byDate[m.date] = [];
        const label =
          m.fromEp === m.toEp
            ? `Ep.${String(m.fromEp).padStart(2, '0')}`
            : `Ep.${String(m.fromEp).padStart(2, '0')}-${String(m.toEp).padStart(2, '0')}`;
        byDate[m.date].push({
          id: m.id,
          date: m.date,
          pageId: page.id,
          entryId: entry.id,
          entryTitle: entry.title || '未命名剧集',
          dotColor: m.dotColor || entry.dotColor || '#4c6ef5',
          episodesLabel: label,
          note: m.note || '',
          images: m.images || [],
          source: 'moment',
          recordKind: 'watched',
        });
      }

      // 2. Individual EpisodeMark dots grouped by date (recorded history)
      const dateBuckets = {};
      for (const [epKey, mark] of Object.entries(entry.episodes || {})) {
        const epNum = Number(epKey);
        const dt = mark?.watchedAt;
        if (!dt || coveredByMoment.has(`${dt}:${epNum}`)) continue;
        if (!dateBuckets[dt]) dateBuckets[dt] = [];
        dateBuckets[dt].push(epNum);
      }

      for (const [dt, eps] of Object.entries(dateBuckets)) {
        eps.sort((a, b) => a - b);
        const minEp = eps[0];
        const maxEp = eps[eps.length - 1];
        const isContiguous = eps.length === maxEp - minEp + 1;
        const label =
          eps.length === 1
            ? `Ep.${String(minEp).padStart(2, '0')}`
            : isContiguous
            ? `Ep.${String(minEp).padStart(2, '0')}-${String(maxEp).padStart(2, '0')}`
            : `共 ${eps.length} 集`;
        if (!byDate[dt]) byDate[dt] = [];
        byDate[dt].push({
          id: `dot-${entry.id}-${dt}`,
          date: dt,
          pageId: page.id,
          entryId: entry.id,
          entryTitle: entry.title || '未命名剧集',
          dotColor: entry.dotColor || '#4c6ef5',
          episodesLabel: label,
          note: '',
          images: [],
          source: 'dot',
          recordKind: 'watched',
        });
      }

      // 3. Future Airing Schedule Forecast (`dt > today`)
      const sched = entry.airSchedule;
      const isFinished =
        entry.status === 'completed' || String(entry.endDate || '').trim() === '完结';

      if (sched?.enabled && !isFinished && sched.weekdayCounts) {
        const hasAnyRule = [1, 2, 3, 4, 5, 6, 7].some((d) => Number(sched.weekdayCounts[d] || 0) > 0);
        const totalEp = Math.max(1, Number(entry.totalEpisodes || 12));
        const watchedNums = Object.keys(entry.episodes || {}).map(Number);
        const maxWatched = watchedNums.length ? Math.max(...watchedNums) : 0;
        const airedSoFar =
          typeof sched.airedUpTo === 'number' && !Number.isNaN(sched.airedUpTo)
            ? sched.airedUpTo
            : maxWatched;

        let nextEp = Math.max(1, airedSoFar + 1);
        if (hasAnyRule && nextEp <= totalEp) {
          const summary = formatAirScheduleSummary(sched);
          const startAnchor = sched.anchorDate && sched.anchorDate > today ? sched.anchorDate : addDaysISO(today, 1);

          for (let offset = 1; offset <= 240 && nextEp <= totalEp; offset++) {
            const dt = addDaysISO(today, offset);
            if (dt < startAnchor) continue;
            const wd = getIsoWeekday(dt);
            const countToday = Number(sched.weekdayCounts[wd] || 0);
            if (countToday <= 0) continue;

            const fromEp = nextEp;
            const toEp = Math.min(totalEp, fromEp + countToday - 1);
            const actualCnt = toEp - fromEp + 1;
            const isFinale = toEp >= totalEp;
            const epTag =
              actualCnt === 1
                ? `更Ep.${String(fromEp).padStart(2, '0')}`
                : `${actualCnt === 2 ? '双更' : `${actualCnt}更`}Ep.${String(fromEp).padStart(2, '0')}-${String(toEp).padStart(2, '0')}`;

            if (!byDate[dt]) byDate[dt] = [];
            byDate[dt].push({
              id: `air-${entry.id}-${dt}`,
              date: dt,
              pageId: page.id,
              entryId: entry.id,
              entryTitle: entry.title || '未命名剧集',
              dotColor: entry.dotColor || '#4c6ef5',
              episodesLabel: isFinale ? `${epTag}·收官` : epTag,
              airTime: sched.airTime || '',
              scheduleSummary: summary,
              note: `${sched.airTime ? `${sched.airTime} ` : ''}${summary}${isFinale ? '（本季完结集）' : ''}`,
              images: [],
              source: 'schedule',
              recordKind: 'upcoming',
            });

            nextEp = toEp + 1;
          }
        }
      }
    }
  }
  return byDate;
}

// Reactive store with debounced auto-save
export const store = {
  state: null,
  auth: { passwordEnabled: false, authenticated: true, envLocked: false },
  ui: {
    leftIndex: 0,
    singleMode: window.innerWidth < 560,
    editMode: false,
    editingLinkFieldKey: null,
    tourStep: null,
    activeDrawer: null, // null | 'pet' | 'crafts' | 'stickers'
    collageEditMode: false,
    stickerDrawerOpen: false,
    selectedStickerId: null,
    selectedStickerPageId: null,
    justToggledStickerId: null,
    calendarMonth: todayISO().slice(0, 7),
    selectedCalendarDate: todayISO(),
    modal: null, // { type: 'moment' | 'entry-config' | 'card-bg' | 'craft-edit' | 'studio' | 'new-page' | 'page-settings', payload?: any }
    saveStatus: '已同步本地库',
  },
  listeners: new Set(),
  saveTimer: null,

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  },

  notify() {
    for (const fn of this.listeners) fn();
  },

  mutate(mutator, skipSave = false) {
    mutator(this.state, this.ui);
    if (!skipSave && this.state) {
      this.scheduleSave();
    }
    this.notify();
  },

  setUI(patch) {
    Object.assign(this.ui, patch);
    this.notify();
  },

  scheduleSave() {
    this.ui.saveStatus = '保存中…';
    const dotEl = document.querySelector('.dock-save-dot');
    if (dotEl) dotEl.textContent = '保存中';

    if (this.saveTimer) clearTimeout(this.saveTimer);
    this.saveTimer = setTimeout(async () => {
      try {
        await api.saveState(this.state);
        this.ui.saveStatus = '已自动保存 ✓';
        const d = document.querySelector('.dock-save-dot');
        if (d) {
          d.textContent = '已存';
          d.title = this.ui.saveStatus;
        }
      } catch (e) {
        this.ui.saveStatus = '保存失败';
        const d = document.querySelector('.dock-save-dot');
        if (d) d.textContent = '重试';
      }
    }, 380);
  },
};
