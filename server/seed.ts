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
  encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 300">
  <defs>
    <linearGradient id="g1" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#1e3a5f"/>
      <stop offset="55%" stop-color="#3b6ea5"/>
      <stop offset="100%" stop-color="#9bbec8"/>
    </linearGradient>
  </defs>
  <rect width="480" height="300" fill="url(#g1)"/>
  <circle cx="380" cy="72" r="28" fill="#fef3c7" opacity="0.85"/>
  <rect x="0" y="212" width="480" height="88" fill="#10253f"/>
  <text x="24" y="256" fill="#f8fafc" font-family="sans-serif" font-size="16" font-weight="600">21:21 · Oslo Night</text>
  <text x="24" y="280" fill="#cbd5e1" font-family="sans-serif" font-size="13">"Minutt for minutt." — Ep.09 教堂长椅</text>
</svg>`);

const SVG_SCENE_FRIEREN =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 300">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1f1b4d"/>
      <stop offset="55%" stop-color="#4c3f91"/>
      <stop offset="100%" stop-color="#f3a6c8"/>
    </linearGradient>
  </defs>
  <rect width="480" height="300" fill="url(#sky)"/>
  <circle cx="90" cy="60" r="2" fill="#fff"/><circle cx="150" cy="40" r="2.5" fill="#fff"/>
  <circle cx="240" cy="75" r="1.8" fill="#fff"/><circle cx="340" cy="50" r="2.6" fill="#fff"/>
  <path d="M80 30 L130 95" stroke="#fde68a" stroke-width="2" stroke-linecap="round" opacity="0.9"/>
  <path d="M290 25 L350 95" stroke="#fbcfe8" stroke-width="2" stroke-linecap="round" opacity="0.85"/>
  <path d="M0 220 Q130 175 260 215 T480 205 L480 300 L0 300 Z" fill="#233142"/>
  <circle cx="215" cy="195" r="7" fill="#e2e8f0"/><circle cx="238" cy="198" r="6.5" fill="#93c5fd"/>
  <text x="24" y="262" fill="#fdf2f8" font-family="sans-serif" font-size="16" font-weight="600">半世纪流星雨 · 苍月草</text>
  <text x="24" y="283" fill="#e2e8f0" font-family="sans-serif" font-size="12">勇者辛美尔逝世 29 年后 · 踏上了解人类的旅途</text>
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
    version: 2,
    updatedAt: new Date().toISOString(),
    settings: {
      binderTitle: '我的活页追番·观影手账',
      subtitle: '6-RING LOOSE-LEAF JOURNAL',
      coverTheme: 'espresso-leather',
      ringColor: 'silver',
      defaultPaper: 'cream-plain',
    },
    templates: [tplDrama, tplAnime, tplMovie],
    stickerPacks: [defaultPack],
    pages: [
      {
        id: 'page-flap-wire',
        title: '美剧窄折页',
        tabLabel: '美剧折页',
        tabColor: '#34d399',
        pageType: 'tracker',
        pageSize: 'narrow',
        paperStyle: 'cream-plain',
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
              platform: 'HBO Max',
              cast: '多米尼克·威斯特, 兰斯·莱迪克',
              key_plot: '巴尔的摩缉毒监听组与西区帮派的群像博弈。',
            },
            fieldLinks: {
              platform: 'https://www.max.com',
            },
            extraFields: [],
            marginNote: '进监听线之后彻底封神！',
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
            fieldValues: {
              platform: 'Netflix',
              cast: '安雅·泰勒-乔伊',
              key_plot: '天花板上的棋盘幻象太惊艳了。',
            },
            fieldLinks: {
              platform: 'https://www.netflix.com',
            },
            extraFields: [],
            marginNote: '节奏爽利，服装超美',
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
            collapsed: false,
            content: '《火线》Ep.11-13 剧评：\n收尾后劲太大了，每个人都身不由己。\n（点右上角「收起」可变成对应颜色小图标，随时点图标展开！）',
            color: 'rgba(250, 233, 198, 0.78)',
            x: 52,
            y: 81,
            scale: 0.96,
            rotation: -1.5,
            zIndex: 6,
          },
          {
            id: 'stk-flap-pet-2',
            kind: 'pet-note',
            iconType: 'leaf',
            collapsed: true,
            content: '《后翼弃兵》Ep.05 笔记：\n贝丝在酒店复盘棋局的蒙太奇剪辑太爽了！',
            color: 'rgba(214, 245, 222, 0.76)',
            x: 88,
            y: 57,
            scale: 1,
            rotation: 0,
            zIndex: 7,
          },
          {
            id: 'stk-flap-1',
            kind: 'stamp',
            content: '年度神作',
            x: 80,
            y: 37,
            scale: 0.88,
            rotation: -9,
            color: '#b05239',
            zIndex: 5,
          },
        ],
      },
      {
        id: 'page-drama-skam',
        title: '电视剧 · SKAM',
        tabLabel: '电视剧',
        tabColor: '#f472b6',
        pageType: 'tracker',
        pageSize: 'full',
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
              platform: 'Bilibili',
              cast: 'Lisa Teige, Tarjei Sandvik Moe',
              key_plot: 'Eva 的友情重建与独立成长线，北欧青春剧自然感满分。',
            },
            fieldLinks: {
              platform: 'https://www.bilibili.com',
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
            fieldValues: {
              platform: 'Bilibili',
              cast: 'Tarjei Sandvik Moe, Henrik Holm',
              key_plot: '21:21 时间卡点叙事与 Ep.09 圣诞夜教堂的 O Helga Natt。',
            },
            fieldLinks: {
              platform: 'https://www.bilibili.com',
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
            id: 'stk-skam-pet',
            kind: 'pet-note',
            iconType: 'film',
            collapsed: false,
            content: '11.25 刷完 7-10 集！\n“平行宇宙”理论太浪漫了，O Helga Natt 一响直接封神 💙',
            color: 'rgba(212, 236, 255, 0.76)',
            x: 34,
            y: 82,
            scale: 0.95,
            rotation: 1.5,
            zIndex: 5,
          },
          {
            id: 'stk-skam-pet-pin',
            kind: 'pet-note',
            iconType: 'heart',
            collapsed: true,
            content: '小情侣甜度超标名场面：\nEp.04 厨房做吐司 & Ep.09 圣诞夜奔跑拥抱 ♡',
            color: 'rgba(255, 222, 236, 0.76)',
            x: 91,
            y: 56,
            scale: 1,
            rotation: 0,
            zIndex: 7,
          },
          {
            id: 'stk-skam-img',
            kind: 'image',
            content: SVG_SCENE_SKAM,
            caption: 'Ep.09 · 21:21 截图留念',
            x: 79,
            y: 81,
            scale: 0.84,
            rotation: -3,
            zIndex: 6,
          },
        ],
      },
      {
        id: 'page-anime-1',
        title: '追番手账页',
        tabLabel: '追番本',
        tabColor: '#fb923c',
        pageType: 'tracker',
        pageSize: 'full',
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
            fieldValues: {
              platform: 'Bilibili',
              studio: 'MADHOUSE · 斋藤圭一郎',
              summary: '打倒魔王后的公路旅行，在漫长岁月里重新读懂勇者一行的羁绊。',
            },
            extraFields: [],
            marginNote: 'ED前奏一响就鼻酸…',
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
                    url: SVG_SCENE_FRIEREN,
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
            fieldValues: {
              platform: 'Netflix',
              studio: 'TRIGGER · 九井谅子',
              summary: '地下城生态学与魔物料理完美融合的奇幻神作。',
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
            id: 'stk-anime-pet',
            kind: 'pet-note',
            iconType: 'heart',
            collapsed: false,
            content: '11.26 追到第16集 🌸\n镜莲华的花语是「久远的爱情」，辛美尔跪下戴戒指那幕分镜绝了！',
            color: 'rgba(255, 222, 236, 0.76)',
            x: 52,
            y: 83,
            scale: 0.96,
            rotation: -1,
            zIndex: 6,
          },
        ],
      },
      {
        id: 'page-calendar',
        title: '观影追番月历',
        tabLabel: '月历联动',
        tabColor: '#60a5fa',
        pageType: 'calendar',
        pageSize: 'full',
        paperStyle: 'cream-grid',
        holeReinforcements: {},
        entries: [],
        stickers: [],
      },
      {
        id: 'page-scrapbook',
        title: '名场面拼贴画报',
        tabLabel: '拼贴画报',
        tabColor: '#a78bfa',
        pageType: 'scrapbook',
        pageSize: 'full',
        paperStyle: 'cream-dot',
        holeReinforcements: {},
        entries: [],
        stickers: [
          {
            id: 'stk-sc-washi-1',
            kind: 'washi',
            content: 'stripe-caramel',
            color: '#c08552',
            x: 31,
            y: 22,
            scale: 1.02,
            rotation: -6,
            zIndex: 4,
          },
          {
            id: 'stk-sc-img-1',
            kind: 'image',
            content: SVG_SCENE_FRIEREN,
            caption: '“去了解人类的旅途” · 芙莉莲',
            x: 31,
            y: 40,
            scale: 1.06,
            rotation: -3,
            zIndex: 3,
          },
          {
            id: 'stk-sc-img-2',
            kind: 'image',
            content: SVG_SCENE_SKAM,
            caption: 'SKAM S3 · 21:21 北欧冬夜',
            x: 69,
            y: 46,
            scale: 1.02,
            rotation: 4,
            zIndex: 5,
          },
          {
            id: 'stk-sc-pet-1',
            kind: 'pet-note',
            content: '这一页是纯拼贴画报页 ✨\n按 Ctrl/Cmd + V 可直接把视频截图贴成拍立得，所有贴纸和透明便利贴都会牢牢固定在纸面对应位置！',
            color: 'rgba(255, 254, 249, 0.74)',
            x: 46,
            y: 77,
            scale: 1,
            rotation: 1.5,
            zIndex: 6,
          },
          {
            id: 'stk-sc-stamp-1',
            kind: 'stamp',
            content: '高甜预警',
            color: '#d6336c',
            x: 74,
            y: 22,
            scale: 1.05,
            rotation: 12,
            zIndex: 7,
          },
        ],
      },
      {
        id: 'page-blank-next',
        title: '待填追剧/追番页',
        pageType: 'tracker',
        pageSize: 'full',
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
              platform: 'Bilibili',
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
    ],
  };
}
