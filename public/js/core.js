// Core presets, API wrapper, reactive store & calendar watch aggregator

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

export const HAND_FONTS = [
  { id: 'wenkai', label: '霞鹜文楷（自然硬笔手写）' },
  { id: 'mashan', label: '马善政（软笔手写书风）' },
  { id: 'longcang', label: '龙藏体（随性手札风）' },
  { id: 'zhimang', label: '志莽行书（连笔行书风）' },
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
    // Pattern 1: "平台名 https://xxx" or "平台名 | www.xxx.com"
    const splitMatch = text.match(/^(.+?)\s+(?:\|\s*)?((?:https?:\/\/|www\.)\S+|[a-zA-Z0-9-]+\.[a-zA-Z]{2,}(?:\/\S*)?)$/i);
    if (splitMatch) {
      const href = normalizeExternalUrl(splitMatch[2]);
      if (href) {
        return { hasLink: true, href, label: splitMatch[1].trim() };
      }
    }

    // Pattern 2: Entire field is a URL ("https://www.bilibili.com/..." or "bilibili.com/...")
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

export function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Deterministic slight jitter so translucent dot stickers feel hand-placed!
export function dotJitter(epNum) {
  const jx = (((epNum * 17) % 7) - 3) * 0.45;
  const jy = (((epNum * 29) % 7) - 3) * 0.45;
  return `--jx:${jx.toFixed(1)}px; --jy:${jy.toFixed(1)}px;`;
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

// Aggregate watch records across ALL tracker pages for the Monthly Calendar!
export function collectCalendarWatchMap(state) {
  const byDate = {};
  if (!state?.pages) return byDate;

  for (const page of state.pages) {
    if (page.pageType !== 'tracker') continue;
    for (const entry of page.entries || []) {
      const coveredByMoment = new Set();

      // 1. Explicit WatchMoment logs (with range, plot note & screenshots)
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
        });
      }

      // 2. Individual EpisodeMark dots grouped by date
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
        });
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
    leftIndex: 0, // index of left page in spread (or current page in single mode)
    singleMode: window.innerWidth < 560, // 默认摊开左右双页！仅窄屏手机才默认单页
    editMode: false, // 默认关闭编辑与用法说明，保持纯粹纸面书写与打卡体验！
    editingLinkFieldKey: null, // 当前正在编辑文本/URL的链接字段 key (entryId::fieldId)
    tourStep: null, // null | 0..4 自触发式新手步进导览（绝不自动弹窗打扰）
    activeDrawer: null, // null | 'pet' | 'stickers'
    collageEditMode: false,
    stickerDrawerOpen: false,
    selectedStickerId: null,
    selectedStickerPageId: null,
    justToggledStickerId: null, // 仅对当前点击展开/收起的那一张便利贴播放过渡动画，杜绝其他便利贴闪烁！
    calendarMonth: todayISO().slice(0, 7), // YYYY-MM
    selectedCalendarDate: todayISO(),
    modal: null, // { type: 'moment' | 'entry-config' | 'studio' | 'new-page' | 'lightbox', payload?: any }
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
