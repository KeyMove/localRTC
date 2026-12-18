# [WebRTC 局域网 P2P 通讯工具](https://keymove.github.io/localRTC/)

一款专为局域网环境设计的现代化、零依赖的 WebRTC 端对端通讯工具。

## 📖 项目简介

本项目基于原生 HTML5、CSS3 和 JavaScript 构建，无需安装任何客户端，打开浏览器即可使用。通过 WebRTC 技术，实现局域网内的设备进行安全的 P2P（点对点）数据传输和音视频通话。

由于采用 P2P 架构，数据不经过第三方服务器，传输速度极快，隐私安全性高，非常适合家庭内网、公司局域网或无互联网环境下的设备互联需求。

## ✨ 核心功能

### 1. 💬 即时通讯 (IM)
- **富文本编辑**：支持文字、Emoji 表情混合输入。
- **图片传输**：支持粘贴剪贴板图片、拖拽发送，内置图片预览器（支持缩放、拖拽移动）。
- **消息分片**：自动处理超大文本消息的分片发送与重组。

### 2. 📁 高速文件传输
- **大文件支持**：基于 DataChannel 的大文件分片传输技术，轻松发送 GB 级文件。
- **二进制协议**：采用高效的二进制协议封装（非 JSON Base64），减少 50%+ 的数据冗余，显著提升传输效率。
- **流控机制**：智能缓冲区管理，防止内存溢出，保障传输流畅。
- **实时进度**：可视化传输进度条，实时显示速度与百分比。

### 3. 📹 音视频通话
- **多源支持**：前置/后置摄像头切换、屏幕共享。
- **高清画质**：支持自动分辨率适配，最高可达 4K/8K 画质。
- **灵活窗口**：视频窗口支持拖拽、缩放、全屏模式。
- **码率控制**：可手动调节视频码率，适应不同网络环境。

### 4. 📷 远程摄像头（AI 远程眼睛）
- **一键推流**：左侧「远程摄像头」卡片填信令地址、选摄像头、选分辨率（默认 HD）、设码率（默认 2M）后点击发起。
- **状态在按钮上**：连接中（灰）→ 连接成功（绿）→ 视频已开启 / 启动失败（红），模态框保持打开。
- **真实 USB 摄像头**：优先选择 USB/UVC 设备，自动排除 OBS 等虚拟摄像头。
- **关闭只断视频**：点「关闭并断开视频」停止推流，RTC 数据连接保持不断。

### 5. 🔌 灵活的连接方式
- **服务器模式**：支持自建轻量级信令服务器，适合局域网多设备使用。
- **手动模式**：无需服务器！支持手动复制粘贴 SDP/ICE 信息进行连接，适配物理隔离网络。

## 🛠️ 技术架构

- **前端框架**：原生 JavaScript (Vanilla JS)，无第三方依赖库。
- **通信协议**：WebRTC (RTCPeerConnection, DataChannel, getUserMedia)。
- **信令机制**：
  - 自动模式：HTTP 轮询 `/signal` / LocalStorage 模拟（兼容旧式 `?info=` 协议）
  - 手动模式：人工复制粘贴 (离线可用)
- **文件传输**：自定义二进制分片协议 + ArrayBuffer。

## 🚀 快速开始

### 方式一：直接打开（同一台电脑测试）
1. 双击打开 `index.html` 文件。
2. 打开浏览器控制台 (F12) 或直接在页面操作。
3. 打开两个标签页，分别选择角色为“发起者”和“接收者”，点击连接即可通讯。

### 方式二：局域网部署（推荐）

#### 1. 部署信令服务器 (可选)
如果需要在局域网内自动发现和连接，需要一个简单的信令服务器。项目内置了对简单 HTTP 接口的支持。

你可以使用 Node.js 快速搭建一个简易信令服务：

```bash
node server.js
```

## 🤖 Node.js 信令服务器 + AI 远程眼睛

`server.js` 是一个零依赖的 HTTP 服务器，完整兼容项目原有的 `?info=<base64>` 信令协议，同时提供一个**虚拟接收用户**：它会自动加入房间、接收手机发来的 WebRTC 视频流，并把实时画面转成 JPEG 交给 AI agent 使用。

### 1. 启动

```bash
# 只启动信令服务（手机与手机之间通话照常工作）
node server.js

# 可选：让服务器自动开一个 Playwright 虚拟接收页面
npm run setup:eye
npm start
```

> 也可以不装 Playwright：在真实 Chrome 里打开 `http://127.0.0.1:8080/eye.html?room=room-1&interval=500`，效果相同，还能配合摄像头读取 Skill 使用。

可用环境变量：

| 变量 | 默认值 | 说明 |
| --- | --- | --- |
| `PORT` | `8080` | 监听端口 |
| `HOST` | `0.0.0.0` | 监听地址 |
| `ROOM` | `room-1` | 虚拟用户自动加入的房间号 |
| `AGENT_TOKEN` | 空 | 可选，保护 AI 读取/控制接口 |
| `EYE_AUTO_START` | `1` | 设为 `0` 则不启动虚拟用户 |

### 2. 一键远程摄像头（推荐）

1. 浏览器打开 `http://<服务器IP>:8080/`，点左侧 **📷 远程摄像头**。
2. 信令服务器填 `http://<服务器IP>:8080`，摄像头选 **USB摄像头**（或手机前置/后置、屏幕共享），分辨率默认 **HD 1280×720**（也可选“自动”或固定档），码率默认 **2M**。
3. 点 **发起远程摄像头**。按钮依次显示：
   - `正在连接信令服务器…`（灰）
   - `连接成功 · 正在打开摄像头…`（绿）
   - `连接成功 · 视频已开启`（绿）或 `摄像头启动失败 · <错误>`（红）
4. 卡片不会自动关闭；点 **关闭并断开视频** 只停止推流，RTC 数据连接保持 `connected`。

> 选「USB摄像头」时会枚举设备，优先真实 USB/UVC 摄像头并排除 OBS 等虚拟摄像头。已实测 `USB2.0 UVC PC Camera (05e3:0510)` 可正常推流（该模组原生 160×120）。

### 3. 手动设置手机端

1. 手机浏览器打开 `http://<电脑局域网IP>:8080/`（必须是 http，不能用本地 file 打开）。
2. 进入设置，角色选择 **发起者（initiator）**，房间号填 `room-1`（或与服务器 `ROOM` 一致）。
3. 信令服务器地址填 `http://<电脑局域网IP>:8080`。
4. 点击连接，等待状态变为“已连接”。
5. 点击视频通话按钮，打开摄像头。虚拟用户会自动接收画面。

> 手机和电脑需在同一局域网。WebRTC 视频流是 P2P 直连，服务器只负责信令和转发给 AI 的抓帧。

### 4. AI agent 读取画面

```bash
# 服务器与虚拟用户状态
curl http://<服务器IP>:8080/api/status

# 最新一帧（JPEG 图片，可直接喂给多模态大模型）
curl http://<服务器IP>:8080/api/eye/frame.jpg -o frame.jpg

# 最新一帧的 base64 / data URL
curl http://<服务器IP>:8080/api/eye/frame.json
```

若设置了 `AGENT_TOKEN`，请求需附加 `?token=<AGENT_TOKEN>` 或请求头 `X-Agent-Token: <AGENT_TOKEN>`。

### 5. AI agent 远程控制手机（可选）

借助项目已有的 RPC 能力，agent 可以操控手机摄像头（对焦、变焦、闪光灯、拍照等）：

```bash
# 1) 发送命令，拿到 id
curl -X POST http://<服务器IP>:8080/api/eye/command \
  -H 'Content-Type: application/json' \
  -d '{"code":"return window.MediaPermissionKeeper.getCapabilities();"}'

# 2) 用返回的 id 查询结果
curl http://<服务器IP>:8080/api/eye/result?id=1
```

可用的 RPC 上下文包括 `keeper`（媒体权限管理器）、`video`、`canvas` 等；例如 `await keeper.setTorch(true)` 打开手电筒、`await keeper.setZoom(2)` 变焦、`await keeper.takePhoto()` 高清拍照。

### 6. 接口一览

| 接口 | 方法 | 用途 |
| --- | --- | --- |
| `/` | GET | 页面；非导航请求兼容旧式信令（`?info=`） |
| `/signal` | GET | 专用信令端点；读取窗口，或用 `?info="<base64>"` 写入 |
| `/health` | GET | 存活检查 |
| `/api/status` | GET | 信令窗口、虚拟用户连接状态、帧信息 |
| `/api/eye/frame.jpg` | GET | 最新画面 JPEG |
| `/api/eye/frame.json` | GET | 最新画面 base64 / data URL |
| `/api/eye/command` | POST | 向手机发送 RPC 命令 |
| `/api/eye/result?id=` | GET | 查询 RPC 执行结果 |

## 🧰 摄像头读取 Skill

打包文件：`real-camera-capture.zip`（安装目录 `~/.workbuddy-ai/skills/real-camera-capture/`）。Skill 按场景自动选择三种抓帧方式：

| 场景 | 脚本 |
| --- | --- |
| 服务器已在接收 WebRTC 视频 | `scripts/capture_from_server.py` |
| 真实浏览器标签页已有 `<video>` 远端流 | `scripts/capture_from_page.py` |
| 直接读取本机物理摄像头 | `scripts/capture_once.py` |

以下命令在 skill 目录（解压 zip 后）执行：

```bash
# 方式一：直接从 AI 远程眼睛服务器取最新帧（无需浏览器）
python scripts/capture_from_server.py --server http://127.0.0.1:8080 --out frame.jpg

# 方式二：从已存在的 eye.html 标签页抓帧
python scripts/capture_from_page.py --out frame.jpg \
  --tab-url "http://127.0.0.1:8080/eye.html?room=room-1&interval=500"

# 方式三：直接读取本机 USB 摄像头
python scripts/capture_once.py --out frame.jpg
```

脚本输出 JSON（路径、字节数、分辨率、设备名），并会校验 JPEG 数据。若服务端设置了 `AGENT_TOKEN`，方式一需加 `--token`。

Skill 内置 `assets/localrtc/`（`server.js` + `eye.html` + `index.html`），其他 AI 解压后即可从该目录启动整套服务，无需依赖本项目；同时内置 `references/localrtc.md`，记录信令协议、卡片按钮状态、API 表与常见故障排查。曾用真实 `USB2.0 UVC PC Camera` 完整验证：卡片推流 → `eye.html` 接收 → 服务器输出 160×120 实时 JPEG。

