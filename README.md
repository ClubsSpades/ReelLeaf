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

### 1. 拟物 6 孔活页装帧与自然翻页
- **双页摊开与单页切换**：桌面/平板默认以左右两页摊开呈现（左下角 `摊开 / 单页` 可随时切换），单屏锁定高度，无外层冗长纵向滚动。
- **3D 沿环滑动翻页**：
  - **书角微卷**：鼠标移至左/右页下角会自然微卷翘起，点击即可翻页；
  - **手势滑动**：支持**鼠标按住纸面左右拖拽实时翻页**、**Mac 触控板双指左右横滑翻页**、**键盘 `←` / `→` 方向键翻页**；
  - **侧边牛皮纸彩签书签**：右侧配有车缝线棕色牛皮纸 + 彩色植物尾签（红橙枫叶、粉樱花、翠绿四叶草、晴空星月、紫藤蝴蝶、暖金银杏、绯红山茶），点击即可跨页跳章。
- **活页细节定制**：
  - 点击活页圆孔可循环切换**彩色护孔贴**；
  - 开启 `编辑页` 后，每页可独立切换 **`全页` / `窄页`（半幅书签折页叠放效果）**、切换 **5 种纸张底纹**（米白道林纸、点阵纸、方格纸、横线纸、复古牛皮纸）以及调整页序或取下活页；
  - 点击左上角书本图标可切换 **5 款皮革/亚麻书衣外壳**、**3 款金属活页环材质**（亮银 / 黄铜 / 哑光黑）与 **4 款手写字体**（霞鹜文楷 / 马善政软笔 / 龙藏手札 / 志莽行书）。

### 2. 追番 & 电视剧高可塑打卡
- **动态总集数与圆点贴**：
  - 开启 `编辑页` 点击 `设定总集数` 可将任意番剧/电视剧设为 `1 ~ 999` 集（如季番 12 集、韩剧 16 集、长剧 40/76 集），并可切换圆点贴颜色；
  - 日常看一集点一下对应数字格，即贴上一枚**正片叠底半透明彩色圆点贴**（按住 `Shift` 点击两个集数可一次性连选区间打卡！）。
- **`PLATFORM` 播放平台外链直跳**：
  - 在 `PLATFORM` 栏填好网址并按 **`回车`**（或点空白处），会自动转化为带虚线下划线的蓝墨水链接，**单击直接在新标签页打开对应追番/看剧网页**。支持 3 种输入格式：
    1. **平台名 + 空格 + 网址（推荐）**：如 `B站 https://www.bilibili.com/bangumi/play/ep12345` → 纸面干净显示为 `B站 ↗`；
    2. **直接粘贴网址**：如 `bilibili.com/bangumi/...` 或 `https://www.netflix.com/...`（漏写 `https://` 也会自动补全协议）；
    3. **右侧锁链绑定**：移至该栏右侧点 `🔗` 单独填入跳转网址；已有链接移上去点右侧 `✎` 即可修改。
- **自定义字段扩展**：
  - 开启 `编辑页` 点 `增删字段`，可随时为单部作品补充任意字段（如：主演、导演、声优、制作公司、更新日、OST、豆瓣评分、二刷记录）。

### 3. 仿真半透明便利贴、截图拍立得与拼贴画布
- **写不下时贴「半透明便利贴」**：
  - 点左侧栏 `透明贴` 可选择 5 款低饱和和纸胶带贴合便签（`随笔贴`、`剧情贴`、`高甜贴`、`伏笔贴`、`感悟贴`），贴在书页任意位置直接手写输入，不撑长页面；
  - 点便利贴右上角 **`收起`**（或右下折角），便利贴会顺滑折成一枚紧贴纸面的**彩色封边迷你索引小签**，绝不遮挡底下文字与集数；悬停可预览摘要，**单击小签**即在原处展开。
- **剧照截图与自由拼贴**：
  - **剪贴板一键贴图**：追番看剧截好图后，切回手账直接按 **`Ctrl + V` / `Cmd + V`**，截图会自动上传保存至服务端并生成一张可拖动的**拍立得照片贴**固定在当前书页上！
  - 也可通过左侧栏 `贴剧照` 记录「某日看了第 X ~ Y 集 + 剧情感悟 + 多张剧照」，或打开 `贴纸盒` 粘贴观影 Emoji、复古印章（如`年度神作`、`高甜预警`）、手撕和纸胶带及上传自定义透明 PNG 贴纸（单击贴纸可旋转、缩放或撕下）。

### 4. 月历活页自动双向联动
- 点击左侧栏 `月历页` 翻到月历活页：你在任意作品上点击圆点贴打卡或用 `贴剧照` 记录区间进度时，都会自动按日期同步到月历对应格子里。
- 点击月历某一天可查看当天的追番/追剧明细、点击 `翻去 →` 直接翻回那部剧所在的书页，也可点 `+ 补录此日` 在指定历史日期补打进度。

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
