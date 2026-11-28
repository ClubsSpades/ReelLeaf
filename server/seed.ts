import fs from 'node:fs';
import path from 'node:path';

function makeRangeDots(from: number, to: number, date: string, color: string) {
  const out: Record<number, { episode: number; watchedAt: string; color: string }> = {};
  for (let i = from; i <= to; i++) {
    out[i] = { episode: i, watchedAt: date, color };
  }
  return out;
}

const SVG_SCENE_SKAM =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
  <defs>
    <linearGradient id="g1" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#172a45"/>
      <stop offset="55%" stop-color="#2f5d8c"/>
      <stop offset="100%" stop-color="#9cc0cf"/>
    </linearGradient>
  </defs>
  <rect width="640" height="360" fill="url(#g1)"/>
  <circle cx="512" cy="84" r="30" fill="#fef3c7" opacity="0.88"/>
  <rect x="0" y="252" width="640" height="108" fill="#0f2138"/>
  <text x="36" y="298" fill="#f8fafc" font-family="sans-serif" font-size="18" font-weight="600">21:21 · Oslo Night</text>
  <text x="36" y="326" fill="#cbd5e1" font-family="sans-serif" font-size="13">"Minutt for minutt." — Ep.09 教堂长椅</text>
</svg>`);

const SVG_SCENE_AUTUMN =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
  <defs>
    <linearGradient id="aut" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#5c3a21"/>
      <stop offset="52%" stop-color="#b4692c"/>
      <stop offset="100%" stop-color="#f3c677"/>
    </linearGradient>
  </defs>
  <rect width="640" height="360" fill="url(#aut)"/>
  <circle cx="510" cy="96" r="42" fill="#fef3c7" opacity="0.82"/>
  <path d="M0 262 L640 262 L640 360 L0 360 Z" fill="#3a2314"/>
  <line x1="320" y1="276" x2="620" y2="276" stroke="#d99b52" stroke-width="3" stroke-dasharray="16 10" opacity="0.7"/>
  <text x="380" y="322" fill="#fde68a" font-family="sans-serif" font-size="16" font-weight="600">桦林金秋 · 蒸汽机车</text>
</svg>`);

const SVG_SCENE_FRIEREN =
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

const SVG_SCENE_LOTUS =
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
  <circle cx="240" cy="148" r="76" fill="#fdf2f8" opacity="0.2"/>
  <circle cx="240" cy="148" r="46" fill="none" stroke="#fde68a" stroke-width="4.5"/>
  <g transform="translate(240,104)">
    <path d="M0 0 C-10 -16,-22 -14,-16 2 C-12 10,-4 12,0 14 C4 12,12 10,16 2 C22 -14,10 -16,0 0 Z" fill="#93c5fd" stroke="#e0f2fe" stroke-width="1.5"/>
    <circle cx="0" cy="3" r="4" fill="#fef08a"/>
  </g>
  <text x="240" y="262" text-anchor="middle" fill="#fff1f2" font-family="sans-serif" font-size="16" font-weight="600">镜莲华戒指 · 久远的爱情</text>
  <text x="240" y="286" text-anchor="middle" fill="#e2e8f0" font-family="sans-serif" font-size="12">Ep.14 · 辛美尔单膝献礼分镜</text>
</svg>`);

const SVG_SCENE_DUNGEON =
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

export function createInitialSeed(publicDir: string) {
  const tplDrama = JSON.parse(
    fs.readFileSync(path.join(publicDir, 'plugins/templates/drama-tracker.json'), 'utf8')
  );
  const tplAnime = JSON.parse(
    fs.readFileSync(path.join(publicDir, 'plugins/templates/anime-tracker.json'), 'utf8')
  );
  const tplMovie = JSON.parse(
    fs.readFileSync(path.join(publicDir, 'plugins/templates/movie-ticket.json'), 'utf8')
  );
  const defaultPack = JSON.parse(
    fs.readFileSync(path.join(publicDir, 'plugins/stickers/default-pack.json'), 'utf8')
  );

  return {
    version: 5,
    updatedAt: new Date().toISOString(),
    settings: {
      binderTitle: '我的活页追番·观影手账',
      subtitle: '6-RING LOOSE-LEAF JOURNAL',
      coverTheme: 'espresso-leather',
      ringColor: 'silver',
      defaultPaper: 'cream-plain',
      handFont: 'wenkai',
      pageWidth: 'wide',
    },
    templates: [tplDrama, tplAnime, tplMovie],
    stickerPacks: [defaultPack],
    pages: [
      /* ================= SECTION 01: 国产剧区域分隔卡 (书签 1：国产剧) ================= */
      {
        id: 'div-cn-drama',
        title: '国产剧与华语剧集',
        sectionName: '国产剧',
        sectionQuote: '“人间烟火与时代回响，记录那些后劲绵长的华语好剧。”',
        dividerTheme: 'terracotta-warm',
        tabLabel: '国产剧',
        tabShape: 'ginkgo',
        tabColor: '#facc15',
        pageType: 'divider',
        paperStyle: 'vintage-kraft',
        holeReinforcements: {
          0: '#9b2c2c',
          5: '#9b2c2c',
        },
        entries: [],
        stickers: [],
      },
      {
        id: 'page-cn-drama-1',
        title: '口碑国剧手账页',
        pageType: 'tracker',
        paperStyle: 'cream-plain',
        holeReinforcements: {
          0: '#b07d4f',
          5: '#b07d4f',
        },
        entries: [
          {
            id: 'entry-long-season',
            templateId: 'tpl-drama',
            title: '漫长的季节',
            startDate: '2026.10',
            endDate: '完结',
            rating: 5,
            totalEpisodes: 12,
            gridColumns: 10,
            dotColor: '#d97706',
            status: 'completed',
            cardBg: {
              url: SVG_SCENE_AUTUMN,
              mode: 'side',
              veil: 0.80,
              posY: 52,
            },
            fieldValues: {
              platform: '腾讯视频 https://v.qq.com',
              cast: '范伟, 秦昊, 陈明昊',
              key_plot: '跨越十八年的桦林秋色，结尾漫天大雪那句<mark class="hl-amber">「往前看，别回头」</mark>直接封神。',
            },
            extraFields: [],
            marginNote: '<span class="ink-wavy">近十年国产悬疑生活剧天花板！</span>',
            episodes: {
              ...makeRangeDots(1, 6, '2026-11-10', '#d97706'),
              ...makeRangeDots(7, 12, '2026-11-15', '#d97706'),
            },
            moments: [],
          },
          {
            id: 'entry-tang-strange',
            templateId: 'tpl-drama',
            title: '唐朝诡事录之西行',
            startDate: '2026.11',
            endDate: '在追',
            rating: 5,
            totalEpisodes: 40,
            gridColumns: 10,
            dotColor: '#c92a2a',
            status: 'watching',
            /* 国产剧排播示例：每日双更 19:00 */
            airSchedule: {
              enabled: true,
              weekdayCounts: { 1: 2, 2: 2, 3: 2, 4: 2, 5: 1, 6: 1, 7: 1 },
              airedUpTo: 24,
              airTime: '19:00',
            },
            fieldValues: {
              platform: '爱奇艺 https://www.iqiyi.com',
              cast: '杨旭文, 杨志刚',
              key_plot: '单元志怪探案稳扎稳打，<mark class="hl-rose">仵作之死单元</mark>写尽风骨与情义。',
            },
            extraFields: [],
            marginNote: '探案小分队群像越看越上头',
            episodes: {
              ...makeRangeDots(1, 16, '2026-11-22', '#c92a2a'),
              ...makeRangeDots(17, 24, '2026-11-27', '#c92a2a'),
            },
            moments: [],
          },
        ],
        stickers: [
          {
            id: 'stk-cn-stamp',
            kind: 'stamp',
            content: '年度神作',
            x: 86,
            y: 18,
            scale: 0.85,
            rotation: -7,
            color: '#9b2c2c',
            zIndex: 5,
          },
        ],
      },

      /* ================= SECTION 02: 海外剧区域分隔卡 (书签 2：海外剧) ================= */
      {
        id: 'div-overseas-drama',
        title: '海外剧集追剧区',
        sectionName: '海外剧',
        sectionQuote: '“跨越语言与海岸线的叙事实验，美英日韩北欧佳作归档。”',
        dividerTheme: 'kraft-archival',
        tabLabel: '海外剧',
        tabShape: 'clover',
        tabColor: '#34d399',
        pageType: 'divider',
        paperStyle: 'vintage-kraft',
        holeReinforcements: {
          0: '#2f855a',
          5: '#2f855a',
        },
        entries: [],
        stickers: [],
      },
      {
        id: 'page-flap-wire',
        title: '欧美经典剧页',
        pageType: 'tracker',
        paperStyle: 'cream-grid',
        holeReinforcements: {
          0: '#2f855a',
          1: '#9b2c2c',
          2: '#3d2b1f',
        },
        entries: [
          {
            id: 'entry-wire-s1',
            templateId: 'tpl-drama',
            title: '火线 第一季',
            startDate: '2026.10',
            endDate: '完结',
            rating: 5,
            totalEpisodes: 13,
            gridColumns: 10,
            dotColor: '#b07d4f',
            status: 'completed',
            fieldValues: {
              platform: 'HBO Max https://www.max.com',
              cast: '多米尼克·威斯特, 兰斯·莱迪克',
              key_plot: '巴尔的摩缉毒监听组与西区帮派的<mark class="hl-amber">史诗级群像博弈</mark>。',
            },
            extraFields: [],
            marginNote: '<span class="ink-wavy">进监听线之后彻底封神！</span>',
            episodes: {
              ...makeRangeDots(1, 6, '2026-11-18', '#b07d4f'),
              ...makeRangeDots(7, 13, '2026-11-24', '#b07d4f'),
            },
            moments: [],
          },
          {
            id: 'entry-queen',
            templateId: 'tpl-drama',
            title: '后翼弃兵',
            startDate: '2026.11',
            endDate: '在追',
            rating: 5,
            totalEpisodes: 7,
            gridColumns: 10,
            dotColor: '#c98a5b',
            status: 'watching',
            airSchedule: {
              enabled: true,
              weekdayCounts: { 6: 1, 7: 1 },
              airedUpTo: 5,
              airTime: '21:00',
            },
            fieldValues: {
              platform: 'Netflix https://www.netflix.com',
              cast: '安雅·泰勒-乔伊',
              key_plot: '天花板上的<mark class="hl-mint">棋盘幻象分镜</mark>太惊艳了。',
            },
            extraFields: [],
            marginNote: '节奏爽利，复古穿搭超美',
            episodes: {
              ...makeRangeDots(1, 5, '2026-11-20', '#c98a5b'),
            },
            moments: [],
          },
        ],
        stickers: [
          {
            id: 'stk-flap-pet-1',
            kind: 'pet-note',
            iconType: 'key',
            collapsed: true,
            content: '《火线》Ep.11-13 剧评：<br>收尾后劲太大了，<mark class="hl-amber">每个人都身不由己</mark>。',
            color: 'rgba(250, 233, 198, 0.78)',
            x: 88,
            y: 46,
            scale: 1,
            rotation: 0,
            zIndex: 6,
          },
        ],
      },
      {
        id: 'page-drama-skam',
        title: '北欧剧 · SKAM',
        pageType: 'tracker',
        paperStyle: 'cream-plain',
        holeReinforcements: {},
        entries: [
          {
            id: 'entry-skam-1',
            templateId: 'tpl-drama',
            title: 'SKAM挪威 一',
            startDate: '2026.11',
            endDate: '2026.11',
            rating: 4,
            totalEpisodes: 11,
            gridColumns: 10,
            dotColor: '#4c6ef5',
            status: 'completed',
            fieldValues: {
              platform: 'Bilibili https://www.bilibili.com',
              cast: 'Lisa Teige, Tarjei Sandvik Moe',
              key_plot: 'Eva 的友情重建与独立成长线，北欧青春剧自然感满分。',
            },
            extraFields: [],
            marginNote: '补完第一季！BGM绝佳',
            episodes: {
              ...makeRangeDots(1, 11, '2026-11-12', '#4c6ef5'),
            },
            moments: [],
          },
          {
            id: 'entry-skam-3',
            templateId: 'tpl-drama',
            title: 'SKAM挪威 三',
            startDate: '2026.11',
            endDate: '完结',
            rating: 5,
            totalEpisodes: 10,
            gridColumns: 10,
            dotColor: '#4c6ef5',
            status: 'completed',
            cardBg: {
              url: SVG_SCENE_SKAM,
              mode: 'side',
              veil: 0.80,
              posY: 50,
            },
            fieldValues: {
              platform: 'Bilibili https://www.bilibili.com',
              cast: 'Tarjei Sandvik Moe, Henrik Holm',
              key_plot: '21:21 时间卡点叙事与 Ep.09 圣诞夜教堂的 <mark class="hl-sky">O Helga Natt</mark>。',
            },
            extraFields: [],
            marginNote: '先看的第三季小情侣甜啊...',
            episodes: {
              ...makeRangeDots(1, 6, '2026-11-23', '#4c6ef5'),
              ...makeRangeDots(7, 10, '2026-11-25', '#4c6ef5'),
            },
            moments: [
              {
                id: 'mom-skam3-1',
                date: '2026-11-25',
                fromEp: 7,
                toEp: 10,
                note: 'Ep.09 教堂长椅光影绝美',
                images: [
                  {
                    id: 'img-skam-1',
                    url: SVG_SCENE_SKAM,
                    caption: 'Ep.09 · 21:21 教堂长椅',
                    frameStyle: 'polaroid',
                  },
                ],
                dotColor: '#4c6ef5',
              },
            ],
          },
        ],
        stickers: [
          {
            id: 'stk-skam-pet-pin',
            kind: 'pet-note',
            iconType: 'heart',
            collapsed: true,
            content: '小情侣甜度超标名场面：\nEp.04 厨房做吐司 & Ep.09 圣诞夜奔跑拥抱 ♡',
            color: 'rgba(255, 222, 236, 0.76)',
            x: 84,
            y: 44,
            scale: 1,
            rotation: 0,
            zIndex: 7,
          },
        ],
      },
      {
        id: 'page-drama-skam2',
        title: '北欧剧 · 续页',
        pageType: 'tracker',
        paperStyle: 'cream-plain',
        holeReinforcements: {},
        entries: [
          {
            id: 'entry-skam-2',
            templateId: 'tpl-drama',
            title: 'SKAM挪威 二',
            startDate: '2026.11',
            endDate: '2026.11',
            rating: 4,
            totalEpisodes: 12,
            gridColumns: 10,
            dotColor: '#4c6ef5',
            status: 'completed',
            fieldValues: {
              platform: 'Bilibili https://www.bilibili.com',
              cast: 'Josefine Frida Pettersen, Thomas Hayes',
              key_plot: 'Noora 清醒独立又有原则，红唇造型超经典。',
            },
            extraFields: [],
            marginNote: 'Noora 真的太酷了！',
            episodes: {
              ...makeRangeDots(1, 12, '2026-11-16', '#4c6ef5'),
            },
            moments: [],
          },
        ],
        stickers: [],
      },

      /* ================= SECTION 03: 动漫区域分隔卡 (书签 3：动漫) ================= */
      {
        id: 'div-anime',
        title: '动漫番剧追番区',
        sectionName: '动漫',
        sectionQuote: '“把喜欢的二维世界夹进硫酸纸与点阵活页之间。”',
        dividerTheme: 'vellum-sakura',
        tabLabel: '动漫',
        tabShape: 'sakura',
        tabColor: '#f472b6',
        pageType: 'divider',
        paperStyle: 'cream-dot',
        holeReinforcements: {
          0: '#e6679b',
          5: '#e6679b',
        },
        entries: [],
        stickers: [],
      },
      {
        id: 'page-anime-1',
        title: '追番手账页',
        pageType: 'tracker',
        paperStyle: 'cream-dot',
        holeReinforcements: {
          0: '#f472b6',
          5: '#fb923c',
        },
        entries: [
          {
            id: 'entry-frieren',
            templateId: 'tpl-anime',
            title: '葬送的芙莉莲',
            startDate: '2026.10',
            endDate: '在追',
            rating: 5,
            totalEpisodes: 28,
            gridColumns: 10,
            dotColor: '#e6679b',
            status: 'watching',
            airSchedule: {
              enabled: true,
              weekdayCounts: { 5: 1 },
              airedUpTo: 16,
              airTime: '23:00',
            },
            cardBg: {
              url: SVG_SCENE_FRIEREN,
              mode: 'side',
              veil: 0.78,
              posY: 48,
            },
            fieldValues: {
              platform: 'Bilibili https://www.bilibili.com',
              studio: 'MADHOUSE · 斋藤圭一郎',
              summary: '打倒魔王后的公路旅行，在漫长岁月里重新读懂<mark class="hl-rose">勇者一行的羁绊</mark>。',
            },
            extraFields: [],
            marginNote: '<span class="ink-wavy">ED前奏一响就鼻酸…</span>',
            episodes: {
              ...makeRangeDots(1, 13, '2026-11-21', '#e6679b'),
              ...makeRangeDots(14, 16, '2026-11-26', '#e6679b'),
            },
            moments: [
              {
                id: 'mom-frieren-1',
                date: '2026-11-26',
                fromEp: 14,
                toEp: 16,
                note: '镜莲华戒指的回忆杀太温柔了',
                images: [
                  {
                    id: 'img-frieren-1',
                    url: SVG_SCENE_LOTUS,
                    caption: 'Ep.14 · 镜莲华与流星',
                    frameStyle: 'polaroid',
                  },
                ],
                dotColor: '#e6679b',
              },
            ],
          },
          {
            id: 'entry-dungeon',
            templateId: 'tpl-anime',
            title: '迷宫饭',
            startDate: '2026.11',
            endDate: '在追',
            rating: 5,
            totalEpisodes: 24,
            gridColumns: 10,
            dotColor: '#66a80f',
            status: 'watching',
            airSchedule: {
              enabled: true,
              weekdayCounts: { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 2, 7: 0 },
              airedUpTo: 12,
              airTime: '20:00',
            },
            cardBg: {
              url: SVG_SCENE_DUNGEON,
              mode: 'side',
              veil: 0.78,
              posY: 56,
            },
            fieldValues: {
              platform: 'Netflix https://www.netflix.com',
              studio: 'TRIGGER · 九井谅子',
              summary: '地下城生态学与<mark class="hl-amber">魔物料理完美融合</mark>的奇幻神作。',
            },
            extraFields: [],
            marginNote: '千万别深夜空腹看！',
            episodes: {
              ...makeRangeDots(1, 8, '2026-11-19', '#66a80f'),
              ...makeRangeDots(9, 12, '2026-11-25', '#66a80f'),
            },
            moments: [],
          },
        ],
        stickers: [
          {
            id: 'craft-frieren-pocket',
            kind: 'craft-pocket',
            title: '芙莉莲·剧照透卡袋',
            pocketTint: 'vellum-rose',
            pulledOut: false,
            activeCardIdx: 0,
            cards: [
              { url: SVG_SCENE_LOTUS, caption: 'Ep.14 镜莲华戒指 · 久远的爱情' },
              { url: SVG_SCENE_FRIEREN, caption: 'Ep.01 半世纪流星雨与苍月草' },
            ],
            x: 78,
            y: 42,
            scale: 0.88,
            rotation: -2,
            zIndex: 8,
          },
          {
            id: 'craft-dungeon-flip',
            kind: 'craft-flip',
            coverTitle: '🍲 迷宫饭·隐藏食谱',
            coverSubtitle: '点击掀开翻翻卡 ↗',
            coverImage: SVG_SCENE_DUNGEON,
            insideText: '森西秘制：<mark class="hl-amber">大蝎子与走路菇水煮锅</mark>！玛露希尔从抗拒到真香的表情包承包全集笑点～',
            cardTheme: 'cream',
            flipped: false,
            x: 77,
            y: 84,
            scale: 0.88,
            rotation: 1.5,
            zIndex: 9,
          },
        ],
      },

      /* ================= SECTION 04: 月历与画报分隔卡 (书签 4：月历，书签 5：画报) ================= */
      {
        id: 'div-archive',
        title: '观影月历与机关画报',
        sectionName: '月历画报',
        sectionQuote: '“过去记录看过的每一集足迹，未来预告在追剧集的每一次更新。”',
        dividerTheme: 'cinema-navy',
        tabLabel: '月历',
        tabShape: 'moon',
        tabColor: '#60a5fa',
        pageType: 'divider',
        paperStyle: 'cream-grid',
        holeReinforcements: {
          0: '#4c6ef5',
          5: '#4c6ef5',
        },
        entries: [],
        stickers: [],
      },
      {
        id: 'page-calendar',
        title: '追剧排期与打卡月历',
        pageType: 'calendar',
        paperStyle: 'cream-grid',
        holeReinforcements: {},
        entries: [],
        stickers: [],
      },
      {
        id: 'page-scrapbook',
        title: '机关与名场面画报',
        tabLabel: '画报',
        tabShape: 'butterfly',
        tabColor: '#a78bfa',
        pageType: 'scrapbook',
        paperStyle: 'cream-dot',
        holeReinforcements: {},
        entries: [],
        stickers: [
          {
            id: 'craft-sc-waterfall',
            kind: 'craft-waterfall',
            title: '十一月名场面瀑布卡',
            stepIndex: 0,
            frames: [
              { url: SVG_SCENE_FRIEREN, caption: '① 芙莉莲 · 半世纪流星之约' },
              { url: SVG_SCENE_LOTUS, caption: '② 辛美尔 · 镜莲华银戒' },
              { url: SVG_SCENE_SKAM, caption: '③ SKAM · 21:21 圣诞夜重逢' },
            ],
            x: 30,
            y: 38,
            scale: 0.96,
            rotation: -2,
            zIndex: 6,
          },
          {
            id: 'craft-sc-ticket',
            kind: 'craft-ticket',
            movieTitle: '葬送的芙莉莲 · 镜莲华篇',
            metaLine: 'EP.14 · 2026.11.26 · 深夜书房放映',
            quote: '“镜莲华的花语，是久远的爱情。”',
            stampText: 'KEEP FOREVER',
            ticketColor: 'burgundy',
            imageUrl: SVG_SCENE_LOTUS,
            x: 72,
            y: 32,
            scale: 0.94,
            rotation: 3,
            zIndex: 7,
          },
          {
            id: 'stk-sc-pet-1',
            kind: 'pet-note',
            iconType: 'quill',
            collapsed: false,
            content: '✨ <strong>机关画报页玩法</strong>：<br>点左侧栏「机关盒」可随时往任意书页添加<mark class="hl-mint">硫酸纸插袋、3D翻翻卡、瀑布拉拉卡与纪念票根</mark>！',
            color: 'rgba(255, 254, 249, 0.86)',
            x: 52,
            y: 78,
            scale: 0.98,
            rotation: 1,
            zIndex: 8,
          },
        ],
      },
    ],
  };
}
