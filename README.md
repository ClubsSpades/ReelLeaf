# ReelLeaf · 拟真 6 孔活页追番与观影手账本

**ReelLeaf** 是一个**零第三方依赖、高可塑性、支持私有化部署与开源自定义扩展**的拟真 6 孔活页电子手账本。专为追番、看剧、电影记录与剧照拼贴打造，兼顾实体活页本的纸张仪式感与数字日历自动联动的便捷性。

---

## 目录

- [内页与功能预览图](#内页与功能预览图)
- [一、核心设计亮点](#一核心设计亮点)
- [二、完整功能与操作指南](#二完整功能与操作指南)
- [三、本地运行指南（零环境污染）](#三本地运行指南零环境污染)
- [四、内网服务器与远端 VPS 私有化部署指南](#四内网服务器与远端-vps-私有化部署指南)
- [五、手机 / 平板安装为桌面 App（PWA）](#五手机--平板安装为桌面-apppwa)
- [六、数据备份与迁移](#六数据备份与迁移)
- [七、开源自定义扩展规范（模板与贴纸包）](#七开源自定义扩展规范模板与贴纸包)

---

## 内页与功能预览图

### 1. 电视剧追踪双页摊开 & 窄折页叠放（日常纯净书写态）
> 左页为窄幅折页（《火线》《后翼弃兵》），右页为全宽内页（《SKAM》），配有 6 孔金属活页环、正片叠底半透明圆点贴、可一键跳转外链的 `PLATFORM` 栏、展开/收起两种状态的半透明便利贴，以及右侧复古棕牛皮纸配彩签书签。

![电视剧双页摊开与半透明便利贴](./docs/screenshots/01-drama-spread.png)

### 2. 追番手账内页 + 月历双向联动内页（左右同屏对照）
> 左页点阵纸记录新番进度与感悟，右页方格月历自动按日期汇总每天看了哪部番剧的第几集，点击任意日期可回看明细并一键翻回对应书页。

![追番内页与月历双向联动页](./docs/screenshots/02-anime-calendar.png)

### 3. 名场面自由拼贴画报页 + 悬浮透明贴与贴纸盒
> 支持 `Ctrl/Cmd + V` 直接粘贴视频截图为拍立得照片贴，搭配和纸胶带、复古印章、半透明便利贴自由拼贴，所有元素固定锁死在纸面原位。

![自由拼贴画报页与悬浮贴纸盒](./docs/screenshots/03-scrapbook-stickers.png)

### 4. 「编辑页」定制与用法说明模式
> 点亮左侧栏 `编辑页` 后，浮现设定总集数、增删专属字段、切换圆点贴颜色、更换纸张底纹、续加新活页及温和的操作提示；点 `完成` 即收回全部控件，恢复纯净纸面。

![内页编辑与用法说明模式](./docs/screenshots/04-edit-mode.png)

### 5. 自定义模板与开源 JSON 扩展工坊
> 可视化新建/修改任意内页模板（自定义角标、默认集数、增删字段），支持一键导出/导入 `.json` 模板分享给开源社区，以及更换皮套、手写字体与开启私人密码锁。

![自定义模板与开源JSON工坊](./docs/screenshots/05-template-studio.png)

---

## 一、核心设计亮点

1. **零第三方依赖 · 零环境污染**
   - 直接基于 Node.js（`>= 22.6`，推荐 `v24`）原生 TypeScript 执行能力与内置 `node:sqlite` 数据库构建。
   - **无需执行 `npm install` 下载任何外部包**，无 `node_modules` 体积占用，拉取代码即可直接运行。
2. **纯粹书写态与编辑态分离**
   - **日常使用模式（默认）**：纸面隐藏所有设置按钮与教学提示文字，只保留纯粹的横线填空、星星评分、集数圆点贴打卡、便利贴展开/收起与自然翻页，还原真实纸质手账的安静感。
   - **编辑内页模式（点亮左侧 `编辑页`）**：需要新增作品表格、设定总集数、增删自定义字段、更换纸张底纹或续加新页时一键开启，同时展示温和的用法提示；设定完成后关闭即恢复纯净纸面。
3. **完全私有化与多端实时同步**
   - 所有手账数据（`reelleaf.sqlite`）与上传的剧照图片（`data/uploads/`）统一保存在服务端本地目录，不占用手机或平板浏览器存储空间。
   - 内置**私人访问密码锁**（支持界面内开启或通过服务端环境变量 `REELLEAF_PASSWORD` 托管），陌生人无法查看分毫；自己的电脑、平板、手机打开同一地址即可实时互通。

---

## 二、完整功能与操作指南

### 1. 拟物 6 孔活页装帧、区域分隔卡与页序编排
- **双页摊开、单页与统一宽/窄本切换**：桌面/平板默认左右两页摊开呈现（左下角 `摊开 / 单页` 可随时切换），底部支持整本统一切换 **`宽页本 / 窄页本`**，单页严控零上下滚动条。
- **多维顺滑翻页**：
  - 支持**鼠标滚轮辅助翻页**、**侧切口/书角按住 1:1 卷页拖拽翻页**（内置防误选蓝框保护）、**触控板横滑**与**键盘 `←` / `→` 方向键翻页**。
- **区域分隔卡与纸叠侧缘融合书签**：
  - 内置区域隔档板（如 `国产剧`、`海外剧`、`动漫`、`月历画报`），每张分隔卡位于对应区域首页前并自动汇总该区目录，支持一键在**指定区域最后一页后追加新页**；
  - 右侧等高模切索引书签自然嵌合在纸叠侧缘与皮套内衬之间，点击即可跨区跳章。
- **左侧「页序」全书拖拽编排与单页删除**：
  - 点击左侧工具栏 `页序`，即可展开包含隔档板、月历页与全部内页的完整目录，支持**按住上下拖动自由重排页码顺序**（页码、分隔卡目录与侧边书签顺序实时同步），并支持防误触二次确认**单独删除任意书页**。
- **活页细节定制**：
  - 点击活页圆孔可循环切换**彩色护孔贴**；支持切换 **5 种纸张底纹**、**5 款书衣外壳**、**3 款金属活页环材质**与 **4 款手写字体**。

### 2. 圆角卡片打卡、独立底图与手账荧光笔袋
- **统一精致圆角卡片与单卡独立底图**：
  - 全书采用统一圆角卡片风格，同一页上下两部作品可**各自独立更换剧照背景图**（支持右侧羽化、硫酸纸柔光、顶部横幅三种融合模式，悬停 `👁️` 可暂时掀开蒙版欣赏完整原图），上下互不干扰且护眼易读。
- **动态总集数、圆点贴与 `PLATFORM` 外链直跳**：
  - 支持 `1 ~ 999` 集动态排格与正片叠底彩色圆点贴打卡（`Shift` 点击可连选区间）；`PLATFORM` 栏输入 `平台名 + 网址` 自动生成蓝墨水直跳链接。
- **手账荧光笔与波浪线墨水笔袋**：
  - 在感悟或剧情框内选中文字时，自动浮现胡桃木黄铜墨水笔袋，支持**杏黄 / 樱粉 / 豆绿 / 晴蓝**四色正片叠底荧光笔、手绘红墨波浪线标注，以及一键将选中金句摘成便利贴。

### 3. 手账立体机关盒、透明便利贴与拼贴画布
- **左侧「机关盒」立体纸艺组件**：
  - 内置 4 款可交互手账机关，可贴在任意书页自由拖动：
    1. **硫酸纸剧照插袋**：半透明描图纸信封，悬停/点击抽拉取出剧照拍立得；
    2. **双面折页翻翻卡**：封面写无剧透印象，点击 3D 翻页展开内页隐藏长评与剧照；
    3. **阶梯瀑布拉拉卡**：多层错位彩卡叠放，逐层翻阅多集名场面；
    4. **观影票根腰封夹**：带齿孔仿真电影/番剧纪念票根，支持填写场次、厅号与票价。
- **半透明便利贴与剪贴板贴图**：
  - `透明贴` 支持展开书写与折叠成迷你索引小签；截好剧照后按 **`Ctrl + V` / `Cmd + V`** 即可粘贴为拍立得照片贴，配合 `贴纸盒` 印章与和纸胶带自由拼贴。

### 4. 月历「过去打卡实录 + 未来追更排期」自动联动
- **过去日期（实心墨水条）**：自动汇总你在各页标记过的历史观影/追番集数，点击可回看明细并一键翻至对应书页。
- **未来日期（虚线排期条）**：为在追剧集设置更新周期（如「周五单更」「周一至周五单更 · 周六双更」等）后，月历未来日期会自动推算并展示即将更新的剧集与集数；当对应书页或剧集被修改、完结或删除时，月历上的未来排期自动实时同步更新。

### 5. 主动触发式新手导览
- 左侧栏底部设有 `? 导览` 按钮：平时绝不自动弹窗打扰；点击即可开启 5 步卡片式导览快速熟悉全部用法。

---

## 三、本地运行指南（零环境污染）

### 1. 环境要求
- **Node.js `>= 22.6.0`**（推荐 **Node.js 24 LTS**，本机已装 `v24` 可直接运行，无需安装任何 npm 依赖或外部数据库）。

### 2. 启动命令
```bash
git clone https://github.com/ClubsSpades/ReelLeaf.git
cd ReelLeaf
npm start
# 或直接执行：
# node --no-warnings server/index.ts
```
启动后在浏览器访问：**http://127.0.0.1:3456**

### 3. 可选环境变量
| 环境变量 | 默认值 | 说明 |
| :--- | :--- | :--- |
| `PORT` | `3456` | 服务监听端口 |
| `HOST` | `127.0.0.1` | 监听地址（本地单机自用保持 `127.0.0.1`；内网服务器 IP 直连或 VPS 部署设为 `0.0.0.0`） |
| `REELLEAF_PASSWORD` | 空（可在网页工坊内设密码） | 若设置此环境变量，将强制启用该密码作为私人手账解锁口令 |

---

## 四、内网服务器与远端 VPS 私有化部署指南

无论是放在家里的**个人内网 Linux 服务器 / NAS 虚拟机（通过内网 `IP:3456` 直连，无需购买域名）**，还是部署在**公网云 VPS** 上，部署后所有手账数据库（`data/reelleaf.sqlite`）与高清剧照（`data/uploads/`）都 100% 保存在你自己的服务器硬盘中，同一网络下的电脑、手机、iPad 打开浏览器即可多端实时同步。

### 方式 A：SSH 免密直传 + Node 24 `systemd` 原生部署（零容器开销，内存仅约 45MB，推荐个人内网服务器）

得益于项目**零第三方 npm 依赖**的架构，无需在服务器上执行 `npm install` 或拉取庞大的容器镜像，只要有 Node.js（`>= 22.6`，推荐 `v24`）即可秒级跑通：

1. **检查或安装服务器 Node.js 24 环境**：
   登录服务器确认 Node 版本与可执行文件路径：
   ```bash
   node -v && which node
   # 记下输出的绝对路径，例如 /usr/bin/node 或 /usr/local/nodejs/bin/node
   ```
   *(若 Debian / Ubuntu 服务器尚未安装 Node 24，可执行以下命令一键安装：)*
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_24.x | sudo -E bash -
   sudo apt-get install -y nodejs
   ```

2. **将代码同步至服务器 `/opt/reelleaf`（二选一）**：
   - **做法 1（推荐：本机已配好 SSH 免密登录时，一行命令纯净直传）**：
     无需服务器配置 GitHub 访问环境，也不会把本地的 `.git` 历史或测试 `data/` 目录传上去。直接在**本机项目根目录**执行：
     ```bash
     git archive --format=tar HEAD | ssh root@<你的服务器IP> "mkdir -p /opt/reelleaf && tar -xf - -C /opt/reelleaf"
     ```
   - **做法 2（直接在服务器上 Git 克隆）**：
     ```bash
     git clone https://github.com/ClubsSpades/ReelLeaf.git /opt/reelleaf
     ```

3. **配置 `systemd` 后台常驻与开机自启服务**：
   在服务器上创建 `/etc/systemd/system/reelleaf.service`（若第 1 步 `which node` 输出路径不是 `/usr/bin/node`，请对应修改 `ExecStart`）：
   ```ini
   [Unit]
   Description=ReelLeaf Private Loose-Leaf Journal
   After=network.target

   [Service]
   Type=simple
   WorkingDirectory=/opt/reelleaf
   Environment=NODE_ENV=production
   Environment=HOST=0.0.0.0
   Environment=PORT=3456
   # 可选：取消下一行注释以强制锁定访问密码；也可留空，随时在网页「工坊 -> 隐私密码锁」中设置
   # Environment=REELLEAF_PASSWORD=换成你的高强度私人密码
   ExecStart=/usr/bin/node --no-warnings server/index.ts
   Restart=always
   RestartSec=3

   [Install]
   WantedBy=multi-user.target
   ```
   > **提示**：内网 `IP:3456` 直连访问时需保持 `HOST=0.0.0.0`（若服务器开启了 `ufw` / 安全组防火墙，请对内网网段放行 `3456/tcp` 端口）；若配合本机 Nginx / Caddy 反向代理使用，可将 `HOST` 设为 `127.0.0.1`。

4. **启动服务并多端直接访问**：
   ```bash
   sudo systemctl daemon-reload
   sudo systemctl enable --now reelleaf
   sudo systemctl status reelleaf
   ```
   看到状态为 `active (running)` 后，处于同一内网（或 Tailscale / WireGuard 异地组网）下的**电脑、手机、平板**直接在浏览器打开：
   - **`http://<你的服务器IP>:3456`**（例如 `http://10.x.x.x:3456` 或 `http://192.168.x.x:3456`）

5. **日常运维与平滑更新命令**：
   ```bash
   # 查看实时运行日志
   sudo journalctl -u reelleaf -f

   # 重启 / 停止服务
   sudo systemctl restart reelleaf
   sudo systemctl stop reelleaf

   # 后续本机修改代码后一键同步升级（自动保留服务器 /opt/reelleaf/data 中的全部手账数据与图片）：
   git archive --format=tar HEAD | ssh root@<你的服务器IP> "tar -xf - -C /opt/reelleaf && systemctl restart reelleaf"
   ```

---

### 方式 B：Docker Compose 一键隔离部署

项目根目录已内置 `Dockerfile` 与 `docker-compose.yml`，适合习惯使用 Docker 管理服务的用户。

1. **在服务器上准备代码目录**：
   ```bash
   git clone https://github.com/ClubsSpades/ReelLeaf.git /opt/reelleaf
   cd /opt/reelleaf
   ```

2. **按需配置端口与密码**：
   编辑 `docker-compose.yml`（内网直连保持 `"3456:3456"` 即可通过 `http://<你的服务器IP>:3456` 访问；若仅走本机反代可改为 `"127.0.0.1:3456:3456"`）：
   ```yaml
   services:
     reelleaf:
       build: .
       container_name: reelleaf
       restart: unless-stopped
       ports:
         - "3456:3456"
       environment:
         - PORT=3456
         - HOST=0.0.0.0
         # - REELLEAF_PASSWORD=换成你的高强度私人密码
       volumes:
         - ./data:/app/data
   ```

3. **构建并后台常驻启动**：
   ```bash
   docker compose up -d --build
   ```
   此时数据库与所有上传的剧照都会持久化保存在宿主机的 `/opt/reelleaf/data` 文件夹中，重启或重建容器均不会丢失数据。

---

### 可选进阶：配置 HTTPS 域名反向代理（公网 VPS 推荐搭配 Caddy 或 Nginx）

若部署在公网 VPS 并拥有个人域名，配置 HTTPS 反向代理后即可隐藏端口号安全访问：

- **使用 Caddy（自动申请并续期免费 SSL 证书，仅需 3 行配置）**：
  在 `/etc/caddy/Caddyfile` 中添加：
  ```caddyfile
  note.yourdomain.com {
      reverse_proxy 127.0.0.1:3456
  }
  ```
  执行 `sudo systemctl reload caddy` 即可通过 `https://note.yourdomain.com` 私密访问。

- **使用 Nginx**：
  ```nginx
  server {
      listen 80;
      server_name note.yourdomain.com;
      client_max_body_size 25M; # 允许上传高清剧照截图

      location / {
          proxy_pass http://127.0.0.1:3456;
          proxy_http_version 1.1;
          proxy_set_header Host $host;
          proxy_set_header X-Real-IP $remote_addr;
          proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
          proxy_set_header X-Forwarded-Proto $scheme;
      }
  }
  ```
  *(再配合 `certbot --nginx -d note.yourdomain.com` 开启 HTTPS 即可。)*

---

## 五、手机 / 平板安装为桌面 App（PWA）

本项目已内置 `manifest.json` 全屏 Web App 支持，无需下载安装臃肿客户端、不占本地相册空间：
- **iPhone / iPad (Safari)**：打开你的手账网址并输入密码解锁 → 点击底部「分享」图标 → 选择 **「添加到主屏幕」**，从桌面打开即为无地址栏全屏手账本。
- **Android / 桌面端 Chrome & Edge**：点击浏览器地址栏右侧「安装应用」图标即可独立窗口运行。

---

## 六、数据备份与迁移

1. **界面内一键备份（轻量 JSON）**：
   - 点击左侧栏 `工坊` → `🔒 隐私密码锁 & 备份` → 点击 **「💾 导出全量 JSON 备份」**，随时可在一台新服务器上通过「📂 恢复备份」导入。
2. **服务器完整物理备份（含全部上传原图）**：
   - 所有结构化数据与图片均集中在项目根目录下的 **`data/`** 目录中：
     - `data/reelleaf.sqlite`：全部活页、集数打卡、模板与密码哈希配置；
     - `data/uploads/`：全部粘贴与上传的剧照截图、自定义贴纸原图。
   - 迁移服务器时，只需打包拷贝整个 `data/` 文件夹即可 100% 原样无损恢复。

---

## 七、开源自定义扩展规范（模板与贴纸包）

ReelLeaf 采用 JSON Schema 数据驱动设计，方便未来开源后其他用户自行创作并分享新的活页内页（如：读书笔记页、漫画追踪页、音乐黑胶页、习惯打卡页）与贴纸包。

### 目录结构
```text
reelleaf/
├── docs/
│   └── screenshots/                  # 各功能内页高清预览截图
├── server/
│   ├── index.ts                      # HTTP 服务、Cookie 鉴权与图片上传接口
│   ├── db.ts                         # 原生 node:sqlite 存储封装
│   └── seed.ts                       # 初始内置示例手账数据
└── public/
    ├── index.html                    # 页面入口与字体加载
    ├── styles.css                    # 拟物活页环、纸张底纹、牛皮纸书签与便利贴样式
    ├── js/
    │   ├── core.js                   # 状态同步、外链解析与日历聚合引擎
    │   ├── views.js                  # 活页渲染、便利贴、牛皮纸书签与工坊弹窗
    │   └── app.js                    # 60fps 沿环翻页物理引擎与局部零闪烁交互控制
    └── plugins/                      # 开源社区自定义扩展目录
        ├── registry.json             # 插件索引清单
        ├── templates/                # 内页模板 JSON（追番、电视剧、电影等）
        └── stickers/                 # 贴纸与便利贴包 JSON
```

### 1. 自定义内页模板格式（`public/plugins/templates/*.json`）
普通用户可直接在网页 `工坊 -> 自定义模板 & 开源JSON` 中可视化创建模板并点击 **「📤 导出模板 JSON」**，也可手动编写如下 JSON 文件并通过「📥 导入JSON」载入：

```json
{
  "id": "tpl-manga",
  "name": "漫画阅读追踪页",
  "badgeText": "MANGA TRACKER",
  "icon": "📖",
  "defaultTotalEpisodes": 20,
  "defaultDotColor": "#66a80f",
  "gridColumns": 10,
  "author": "YourName",
  "fields": [
    {
      "id": "platform",
      "label": "PLATFORM",
      "type": "text",
      "placeholder": "平台或阅读链接...",
      "position": "header"
    },
    {
      "id": "author",
      "label": "作者 / 连载杂志",
      "type": "text",
      "placeholder": "如：九井谅子 · Harta",
      "position": "header"
    },
    {
      "id": "summary",
      "label": "核心剧情与名场面",
      "type": "textarea",
      "placeholder": "记录喜欢的分镜或台词...",
      "position": "margin"
    }
  ]
}
```
- `position: "header"`：渲染在卡片上方的单行墨水信息栏（其中 `id: "platform"` 或 `type: "url"` 自动支持外链点击跳转）；
- `position: "margin"`：渲染在集数格子左侧的多行长文本记录框。

### 2. 自定义贴纸包格式（`public/plugins/stickers/*.json`）
支持 5 种贴纸元素类型：
- `"pet-note"`：可收起成小书签签标的半透明便利贴（`iconType` 支持 `quill` / `film` / `heart` / `key` / `leaf`）
- `"washi"`：手撕和纸胶带
- `"stamp"`：正片叠底复古印章
- `"emoji"`：通用符号贴纸
- `"image"`：自定义图片/插画贴纸（`content` 填入图片路径或 URL）

---

## License

MIT License — 欢迎自由自部署、修改与二次创作专属活页内页设计。
