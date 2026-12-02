# VPNGate Clean Mihomo · 纯净度感知的 VPNGate 实时优选订阅

<p align="center">
  <b>简体中文</b> · <a href="README_EN.md">English</a> · <a href="README_FA.md">فارسی</a>
</p>


一个**单文件 Cloudflare Worker**：实时抓取 [VPN Gate](https://www.vpngate.net)（筑波大学学术实验项目）的公共 OpenVPN 节点，
**自动检测每个出口 IP 的“纯净度 / 欺诈风险”**，在网页上浏览筛选，并直接输出一份可订阅的
[Mihomo（Clash.Meta 内核）](https://wiki.metacubex.one/config/proxies/openvpn/) 配置——支持“只给干净住宅 IP”的纯净订阅。

另外提供一套**可选的 VPS 转换层**（`vps-relay/`）：在你自己的服务器上用 OpenVPN + 策略路由把流量固定从
“自动优选出的低风险日本住宅 IP”转出，并带看门狗自动故障切换，客户端入口永不改变。

> 本项目衍生自 [RememberOurPromise/OpenVPNGate4Mihomo](https://github.com/RememberOurPromise/OpenVPNGate4Mihomo)（Unlicense / 公共领域），
> 在其“浏览 + 单节点转换”的基础上新增了 **IP 风险画像、纯净订阅、整份可订阅配置、VPS 自动优选出口** 等能力，详见 [致谢](#-致谢)。
>
> **本仓库是 [ZJH233-tech/vpngate-clean-mihomo](https://github.com/ZJH233-tech/vpngate-clean-mihomo) 的订阅导入增强版**：
> 上游已具备 `/sub` 订阅端点，但首页只能“复制配置段”，没有订阅入口。本仓库在其基础上新增
> **首页订阅与导入面板、两个快捷预设、一键导入 / 二维码、国旗命名**，让你像
> [eooce/Cloudflare-proxy](https://github.com/eooce/Cloudflare-proxy) 那样直接用订阅链接导入，不必再复制文字。

---

## 🖼️ 效果演示

**① 节点浏览器：按“纯净度”排序，干净的住宅 / 运营商 IP（绿色 100）排在最前，已知代理 / 机房标红：**

![节点浏览器：按纯净度排序](assets/01-clean-dashboard.png)

**② 一键把任意节点转换为 Mihomo（Clash.Meta）配置段，可复制或下载：**

![OpenVPN 一键转 Mihomo 配置段](assets/02-mihomo-convert.png)

**③ `/sub?clean=1` 直接输出完整可订阅配置——每个节点标注纯净度，内置 url-test 自动测速组（下图证书块已折叠）：**

![纯净订阅输出的完整 Mihomo 配置](assets/03-clean-subscription.png)

**④ 二次元风格登录页：默认凭据可直接登录，部署后改 `worker.js` 顶部两个常量即可换成自己的账号密码：**

![二次元登录页](assets/08-login-anime.png)

**⑤ 登录后的节点浏览器：右上角新增「订阅链接」与「退出登录」：**

![登录后的节点浏览器](assets/01-enhanced-dashboard.png)

**⑥ 「订阅与导入」面板 · 速度优先：链接自动附带登录后的订阅 key：**

![订阅与导入面板：速度优先](assets/04-sub-panel-speed.png)

**⑦ 「订阅与导入」面板 · 纯净优先：全球干净 IP 一起入选，按纯净度排序：**

![订阅与导入面板：纯净优先](assets/09-sub-panel-clean-all.png)

**⑧ 二维码扫码导入（Worker 内嵌生成，不依赖外部 API）：**

![二维码导入](assets/06-sub-panel-qr.png)

**⑨ 复制配置文字 / 下载 YAML：直接得到完整 Mihomo 配置：**

![复制与下载配置](assets/07-sub-panel-copied.png)

**⑩ 「查看配置文字」：面板内直接显示完整 YAML，可展开 / 收起：**

![查看配置文字](assets/11-sub-config-view.png)

---

## ✨ 特性

### 相比原项目新增
- 🎨 **二次元主题界面**：整幅二次元夜景插画背景（城市灯火 + 樱花 + 星空）+ 飘落樱花、玻璃质感顶栏与工具栏、
  渐变按钮与流光、节点行渐变描边、顶栏 Q 版看板娘 + 右下角看板娘；登录页为同风格二次元插画。
- 🔐 **登录保护（粘贴即用）**：二次元风格登录页，凭据写在 `worker.js` 顶部的 `AUTH_USER / AUTH_PASS`
  （默认 `admin / vpngate2026`，也可用环境变量覆盖），无需 KV / D1 / 任何额外配置；凭据一经部署即固定，没有重置入口。
  登录后订阅链接自动附带 `key`，客户端没有 Cookie 也能拉取订阅。
- ⚡ **优选域名加速（可选，仅订阅下载）**：给 Worker 绑定走优选域名的子域名后，网页一键切换订阅链接的域名，
  二维码 / 一键导入 / 复制配置同步生效；**不加速节点流量**，配置见下文「优选域名加速」。
- 🔗 **首页订阅与导入面板**：不再需要复制配置文字。打开首页点「订阅与导入」，即可选择预设、生成订阅链接、
  复制链接、一键导入（`clash://install-config`）、扫码导入，或直接**查看 / 复制 / 下载**完整 Mihomo YAML。
- 🚀 **三个快捷预设**：🚀 速度优先 `/sub`（默认排序，逐节点注释纯净度）、⭐ 纯净优先
  `/sub?clean=1&sort=clean`（**全球所有干净 IP**，按纯净度排序，国家可在下方下拉框自选）
  与 🌏 全球节点，点一下即得链接。
- 🏳️ **国旗命名**：订阅节点统一按「国旗 + 序号 + 国家码 + 纯净度」命名，如 `🇯🇵 01-JP-纯净100`、
  `🇺🇸 04-US-纯净73`，客户端列表里一眼看出国家与干净程度。
- 🧼 **IP 纯净度 / 欺诈风险引擎**：对每个节点 IP 综合 `代理标记 / 机房托管 / 移动网络 / ASN&ISP 关键词 / 业务类型` 多信号打分，
  输出 `0–100` 的风险分 `risk` 与纯净分 `clean = 100 - risk`，分 `干净 / 中等 / 高风险` 三档。
- 🎯 **纯净订阅模式**：`clean=1` 只保留“非已知代理、非机房、clean≥50”的住宅 / 运营商 IP；`maxrisk` 可设风险上限。
- 🔁 **整份可直接订阅的配置**：`/sub` 直接输出含 `proxies + proxy-groups(url-test 自动测速) + rules` 的完整 Mihomo 配置，
  客户端填一个 URL 即可，无需手动拼。原项目只在浏览器里转换单个节点。
- 🛡️ **输出加固**：对来自第三方的自由文本（ISP、主机名、自定义分组名等）统一做控制字符清洗，防止 YAML 断行注入。
- 🖥️ **可选 VPS 转换层**：固定客户端入口 + 后台自动优选干净出口 + 看门狗故障切换 + IPv6 黑洞防泄漏；
  支持 10 国多地区槽位（国家粘性绑定、按实测出口国验收），订阅统一生成、刷新不跳旗。
- 🧰 **运维配套**：完整 10 步部署教程、端到端拨测引擎、Telegram 掌上控制台（均在 `docs/`、`extras/`）。
- ⚡ 质量画像 6 小时内存缓存、节点列表边缘缓存；质量源故障自动降级，**绝不阻断出节点**。无需 KV / D1 / 环境变量。

### 继承自原项目
- 节点浏览器：国家旗帜、主机/IP、评分、Ping 色点、速度条、在线人数、运行时长、流量、运营者、说明、TCP/UDP 徽章；
  搜索 / 国家筛选 / 排序 / 固定表头 / 窄屏卡片化。
- 单节点 OpenVPN ↔ Mihomo 配置段互转，异常取值（tap、罕见 cipher、tls-auth 等）给出兼容性提示；支持批量导出。

---

## 🧩 工作原理

```
                         ┌──────────────────────────── Cloudflare Worker ───────────────────────────┐
 VPNGate 官方 CSV ──────▶│ 解析节点 → 提取出口IP → IP质量画像(ip-api 批量,缓存6h) → 打分 clean/risk  │
 (www.vpngate.net/api)   │                                                                          │
                         │   GET /            节点浏览器(表格带“纯净度”列)                           │
                         │   GET /api/servers 全部节点 JSON(带 quality 字段)                        │
                         │   GET /sub         按参数筛选/排序 → 完整 Mihomo 订阅(逐节点标注风险)     │
                         └──────────────────────────────────────────────────────────────────────────┘
                                                              │ 纯净订阅 URL
                                                              ▼
                                              Mihomo / ClashMeta 客户端自动测速选优

 （可选）VPS 转换层 vps-relay/：
   客户端 ─固定入口(VLESS/Reality 等)─▶ 你的 VPS ─fwmark 策略路由─▶ OpenVPN(tun0/vpnm1-10) ─▶ 干净住宅 IP ─▶ 互联网
                                                    ▲
     bestip/multi_refresh 定时刷新候选池(国家粘性绑定,官方集群兜底) + watchdog 按实测出口国/欺诈分巡检切换
     sync_subscriptions 统一生成订阅: emoji 钉国旗 + 实测国命名 + 固定顺序(客户端刷新不跳旗)
```

### 纯净度评分规则（`assessQuality`）
| 信号 | 风险加权 |
|---|---|
| 已知公开代理 `proxy=true` | +45 |
| 机房 / 托管 `hosting=true` | +25 |
| 业务类型为 `business` | +6 |
| ISP/ORG/AS 命中托管/VPN 关键词 | +15 |
| 移动网络 `mobile=true` | −20（更接近真实住宅） |
| 普通住宅 ISP（非代理非机房） | 风险封顶 10 |

- `clean = 100 - risk`；`clean≥80` 干净 / `50–79` 中等 / `<50` 高风险。
- 数据来自 [ip-api.com](http://ip-api.com) 免费批量接口（仅 http、15 次/分、单次≤100 IP，Worker 已做批量合并与缓存）。
- VPNGate **官方日本集群（219.100.37.x，SoftEther 研究机构 ASN）几乎全部 `proxy=true`**，速度极快但属于知名公共代理、
  风控网站容易判高风险；而少量民间挂出的住宅 / 运营商 IP 通常更“干净”但速度在线率有波动——本项目用“干净优先 + 官方兜底”平衡二者。

---

## 🚀 快速开始（只用 Worker，5 分钟）

### 方式 A：控制台粘贴（零依赖）
1. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com/) → Workers & Pages → 创建 Worker。
2. 把 [`worker/worker.js`](worker/worker.js) 全部内容粘贴进在线编辑器，部署。
3. 访问分配的 `*.workers.dev` 地址即可看到节点浏览器。

### 方式 B：Wrangler CLI
```bash
cd worker
cp wrangler.toml.example wrangler.toml   # 可改 name / 自定义域名
npm i -g wrangler && wrangler login
wrangler deploy
```

### 拿到订阅链接（Mihomo / ClashMeta 内核）

**方式一：首页一键获取（推荐，无需手拼 URL）**

打开 Worker 首页 → 右上角「订阅与导入」→ 选预设 → 复制链接 / 一键导入 / 扫码：

| 预设 | 订阅链接 | 说明 |
|---|---|---|
| 🚀 速度优先 | `/sub` | 默认排序，逐节点在注释里标注纯净度/风险 |
| ⭐ 纯净优先 | `/sub?clean=1&sort=clean` | 全球干净 IP，按纯净度排序（推荐） |
| 🌏 全球节点 | `/sub?cc=` | 不限国家 |
| 🎛️ 自定义 | 面板参数生成器 | 国家 / 数量 / 协议 / 排序自由组合 |

面板内还可以：
- **复制链接**：复制当前订阅 URL；
- **一键导入**：通过 `clash://install-config?url=<订阅地址>` 直接拉起 Mihomo Party / Clash Verge Rev 等客户端；
- **二维码**：手机扫码导入（二维码在 Worker 内生成，不依赖外部 API）；
- **复制配置文字**：直接得到完整 Mihomo YAML，粘到客户端配置文件里；
- **下载 YAML**：保存为 `vpngate-mihomo.yaml`。

**方式二：手动拼接订阅地址**

```text
# 速度优先（默认，逐节点在注释里标注纯净度/风险）
https://你的域名/sub

# 纯净优先：全球干净住宅 IP，按纯净度排序（推荐）⭐
https://你的域名/sub?clean=1&cc=JP&sort=clean
```
把该 URL 作为订阅地址加进 Mihomo 内核客户端（Mihomo Party / Clash Verge Rev / FlClash / NekoBox 等）即可。

> ⚠️ **内核要求**：OpenVPN 出站目前只在 **Mihomo Alpha（Prerelease-Alpha）** 内核中支持，
> 稳定版 v1.19.x 会报 `unsupport proxy type: openvpn`。请使用
> [Mihomo Alpha](https://github.com/MetaCubeX/mihomo/releases/tag/Prerelease-Alpha) 或基于 Alpha 的客户端。

#### 导入后全部节点超时？

按顺序排查：

1. **内核版本**：客户端必须使用 Mihomo Alpha；稳定版会报 `unsupport proxy type: openvpn`。
2. **订阅是否真的更新**：`*.workers.dev` 在中国大陆会被 SNI 阻断，客户端可能一直用旧配置。
   请给 Worker 绑定自定义域名，或在客户端里手动更新订阅后确认生成时间已变化。
3. **节点本身可达性**：VPNGate 是公共节点，国内网络对 TCP 443/1194 的封锁很常见。
   把订阅里的 `proto=tcp` 改成 `proto=udp` 或 `proto=any` 再试，或直接测试单个节点的
   `IP:端口` 是否能连通。
4. **客户端日志**：若出现 `unsupported openvpn cipher` / `parse tls-auth key` 之类的错误，
   说明该节点字段不兼容；本版已自动过滤这类节点，更新订阅后应消失。
5. **已过滤的节点**：`auth SHA-1` 会保留（Mihomo 支持）；CA / 证书缺 END、加密私钥、
   非法 `key-direction` 会被过滤；`tls-auth` 缺方向时按客户端方向 `1` 输出。


---

## 🔐 登录保护（粘贴即用，无需任何配置）

部署后打开站点会先看到登录页。**默认用户名 `admin`，默认密码 `vpngate2026`**，
默认凭据是公开的，**部署后请立即修改**。

### 方法一：直接改 worker.js（推荐）

打开 `worker.js`，找到顶部第 56–57 行（`AUTH_USER` / `AUTH_PASS`）：

```js
// worker.js 第 56–57 行
const AUTH_USER = 'admin';        // ← 改成你的用户名
const AUTH_PASS = 'vpngate2026';  // ← 改成你的密码
```

保存后重新部署即可生效。

### 方法二：用环境变量（不改代码）

Cloudflare → Workers & Pages → 你的 Worker → **Settings → Variables and Secrets**，添加：

| 变量名 | 示例值 | 说明 |
|---|---|---|
| `AUTH_USER` | `myname` | 登录用户名 |
| `AUTH_PASS` | `mypassword` | 登录密码 |

环境变量优先级高于代码里的值；删除环境变量后会回退到代码里的默认值。

### 改完密码会发生什么

- 旧登录会话立即失效，需要重新登录。
- 订阅链接里的 `key` 由用户名和密码派生，**改密码后旧订阅链接全部失效**，需要重新打开订阅面板复制新链接，
  并更新 Mihomo 等客户端里的订阅地址。
- **没有重置入口**：忘记密码只能改上面的常量（或环境变量）后重新部署。

### 关闭登录

把 `AUTH_USER` 和 `AUTH_PASS` 都留空（或只留空密码），重新部署后即关闭登录保护，
任何人都可以访问节点页和订阅。仅在完全公开的场景下才建议这样做。

---

## ⚡ 优选域名加速（可选）

Cloudflare 默认线路在部分地区可能较慢，可以给 Worker 绑一个走「优选域名」的子域名，并在网页上一键切换。

> ⚠️ **注意：这个开关只加速「订阅链接的下载」，对节点本身没有加速作用。**
> 订阅里的 OpenVPN 节点直连 VPNGate 服务器，自建节点为 VLESS-Reality 直连 VPS，二者都不经过 Cloudflare，
> 因此无法用优选域名加速。想让节点流量走优选域名，需要另外部署 Cloudflare 中转（VLESS/Trojan over WebSocket）节点。

开关只改变**订阅链接使用的域名**（二维码、一键导入、复制配置同步生效），不影响你打开管理页的域名，也不改变任何节点的连接方式。

![优选域名加速开关](assets/10-sub-panel-accel.png)

**配置步骤（一次性，约 2 分钟）**

1. **添加路由**：Cloudflare Dashboard → Workers & Pages → 你的 Worker → **Settings → Domains & Routes** → **Add → Route**，
   路由填写 `xxx.xxx.xxx/*`（例如 `vpn.example.com/*`），点击 **Add**。
2. **添加 CNAME**：回到该域名的 **DNS → Records**，添加一条记录：
   - Type：`CNAME`
   - Name：`xxx.xxx.xxx`（与上一步路由里的名字一致，例如 `vpn`）
   - Target：你的优选域名，例如 `cf.877774.xyz`
   - Proxy status：**DNS only（灰云）**
   > 优选域名（如 `cf.877774.xyz`）**只填在 DNS 的 CNAME 目标里，不需要写进 worker.js**；
   > JS 里只写你自己的子域名（`ACCEL_HOST`）。

3. **填写加速域名**：打开 `worker.js`，找到顶部 `AUTH_USER` / `AUTH_PASS` 下面的这一行（约第 64 行），把 `ACCEL_HOST` 改成你的子域名：

   ```js
   const ACCEL_HOST = 'vpn.example.com'; // 也可用环境变量 ACCEL_HOST 覆盖
   ```

   保存后重新部署。
4. **打开开关**：访问网页 → **订阅链接** → 打开 **优选域名加速**，生成的订阅链接会变成
   `https://vpn.example.com/sub?...`。

**说明**

- 优选域名只决定「连到哪个 Cloudflare IP」，Host / SNI 仍是你的子域名，证书不受影响。
- 优选域名失效时，只需把 CNAME 目标换成新的优选域名，代码不用改。
- 若「路由」方式在你的账号下未生效，可改用 **Add Custom Domain** 绑定同一个子域名，再按第 2 步修改 DNS 记录。
- 想让管理页本身也走优选，把访问管理页的域名同样 CNAME 到优选域名即可。

## 🔌 订阅参数（`/sub`，别名 `/mihomo` `/clash` `/subscribe`）

| 参数 | 取值 | 默认 | 说明 |
|---|---|---|---|
| `n` | 1–200 | 8 | 返回节点数量（想导出全部可填 200） |
| `cc` | 两位国家码 | 全球 | 如 `JP`/`KR`/`US` |
| `proto` | `tcp`/`udp`/`any` | `tcp` | OpenVPN 传输协议，tcp 更稳 |
| `sort` | `score`/`speed`/`ping`/`clean` | `score` | 排序方式，`clean`=最干净在前 |
| `min` | Mbps | 3 | 最低速度门槛 |
| `clean` | `1` | 关 | 纯净模式：仅非代理/非机房且 clean≥50 |
| `maxrisk` | 0–100 | 不限 | 风险分上限，如 `maxrisk=30` |
| `name` | 字符串 | VPNGate | 选择组名称 |
| `refresh` | `1` | – | 绕过缓存强制重新拉取上游 |
| `key` | 字符串 | – | 登录保护启用时的订阅密钥；面板生成的链接会自动附带，客户端无需 Cookie |

示例：只要日本、10 个、风险≤30、按纯净度排序：
```text
https://你的域名/sub?cc=JP&n=10&maxrisk=30&sort=clean
```

### API
- `GET /api/servers`：全部节点 JSON，每个节点附带 `quality: {clean,risk,grade,proxy,hosting,mobile,isp,...}`，支持 `?refresh=1`。

---

## 🖥️（可选）VPS 转换层：固定入口 + 自动优选干净出口

适合“想让客户端配置永远不变、由服务器后台自动挑选并切换低风险出口”的场景。完整步骤见
[**完整部署教程 docs/deploy-vps.md**](docs/deploy-vps.md) 与 [`vps-relay/README.md`](vps-relay/README.md)。它会：

- 定时从你的 Worker 拉带纯净度的节点列表，**纯净优先**生成候选池，末尾保留官方集群兜底（永不彻底断连）；
- 用 OpenVPN 建 tun 隧道 + `fwmark` 策略路由，只让指定入站流量走隧道，其余服务不受影响；
- 看门狗每 75 秒 / 2 分钟健康探测，**连续 2 次失败**才平滑切换（600s 冷却防抖），避免榜单抖动造成周期性断流；
- **多地区槽位**：日本主槽之外再开 10 条独立隧道（独立 fwmark/路由表/tun 设备），槽位→国家**粘性绑定**，
  不随上游榜单每轮洗牌；看门狗按**实测出口国**（VPNGate 存在“入口≠出口”的链式中继）+ 欺诈分验收，不合格自动轮换；
- **订阅稳定不跳旗**：`sync_subscriptions.py` 统一生成 s-ui 订阅——主节点用 emoji 钉死国旗
  （各 GeoIP 库对同一台机器归属判定不一，避免主节点国旗乱跳），槽位按实测出口国命名，合并订阅顺序固定；
- IPv6 黑洞、松散 rp_filter、主线路泄漏检测（隧道出口若等于主网卡 IP 即判不健康）；
- 可选 **TG 掌上控制台**（`extras/tgbot/`，手机上体检/重启/换节点）与**端到端拨测引擎**（`extras/dialtest.py`）。

---

## 📁 目录结构
```
.
├── worker/
│   ├── worker.js                 # 单文件 Worker（节点浏览器 + 订阅导入面板 + API + 订阅 + 质量引擎）
│   └── wrangler.toml.example
├── vps-relay/                    # 可选：VPS 自动优选 + 固定入口转换层
│   ├── bestip_refresh.py/.sh     # 日本槽纯净优选器（Worker 优先，官方 CSV 兜底）
│   ├── build_running.sh          # 由候选拼出 running.ovpn（缺失时自举）
│   ├── ovpn-up.sh / ovpn-down.sh # 策略路由 up/down（v4+v6）
│   ├── watchdog.sh / pick_strict.sh  # 日本槽健康检查 + 严格挑选切换
│   ├── multi_refresh.py          # 多地区槽位候选刷新（槽位→国家粘性绑定）
│   ├── multi_build.sh / multi_watchdog.sh  # 多槽位组装 / 实测出口国巡检轮换
│   ├── gen_sbexit.py / gen_keys.sh         # 出口实例配置 / Reality 密钥与证书
│   ├── sync_subscriptions.py     # s-ui 订阅唯一权威：钉国旗 + 实测国命名 + 固定顺序
│   ├── merge_subs.py / crontab.example     # cron 兜底封装
│   ├── vpngate.env.example       # 运行配置模板（国家/纯净模式/Worker 地址）
│   ├── nftables.conf             # 防火墙模板
│   ├── systemd/  sysctl/         # service/timer 单元 / rp_filter 示例
├── examples/                     # 服务端配置模板（占位符）
├── extras/
│   ├── dialtest.py               # 端到端真实拨测引擎（参数走环境变量）
│   └── tgbot/                    # Telegram 掌上控制台（白名单硬锁）
├── docs/deploy-vps.md            # 10 步完整 VPS 部署教程 + 踩坑记录
├── assets/                       # README 截图
├── LICENSE
└── README.md / README_EN.md / README_FA.md
```

---

## 🙏 致谢

- **[ZJH233-tech/vpngate-clean-mihomo](https://github.com/ZJH233-tech/vpngate-clean-mihomo)** —— 本仓库的上游。
  其 IP 纯净度 / 风险引擎、纯净订阅、整份可订阅配置、VPS 转换层等核心能力构成了本项目的基础；
  本仓库在其之上增加了首页订阅与导入面板、两个快捷预设与国旗命名。
- **[RememberOurPromise/OpenVPNGate4Mihomo](https://github.com/RememberOurPromise/OpenVPNGate4Mihomo)** —— 上游项目的起点。
  其 Worker 抓取解析、OpenVPN→Mihomo 字段映射思路与节点浏览器前端在本项目中被沿用与扩展（原项目采用 The Unlicense / 公共领域）。
- **[VPN Gate Academic Experiment](https://www.vpngate.net)**，日本筑波大学（University of Tsukuba）的公益公共 VPN 学术项目，由全球志愿者提供节点。
- **[Mihomo（Clash.Meta）](https://github.com/MetaCubeX/mihomo)** 及其 [OpenVPN 配置文档](https://wiki.metacubex.one/config/proxies/openvpn/)。
- IP 画像数据来自 [ip-api.com](https://ip-api.com)。

## 👥 Authors
- 上游核心能力由 [**@ZJH233-tech**](https://github.com/ZJH233-tech) 与 **Doubao AI** 共同设计、开发与调试完成。
- 订阅导入面板、快捷预设、国旗命名与本次文档增强由 [**@yiran168**](https://github.com/yiran168) 完成。

## ⚠️ 免责声明
- VPN Gate 是大学学术实验项目，公共节点由第三方志愿者提供，**可用性、速度、纯净度随时波动**，请自行承担使用风险。
- “纯净度/风险分”仅依据公开可查的 IP 类型信号做启发式评估，**不构成对节点安全性、合法性或匿名性的保证**；
  即使评分干净，也**不要**通过公共中继登录支付、银行等敏感账号。
- 请遵守你所在国家 / 地区及出口节点所在地的法律法规，本项目仅供学习与网络研究使用。
- 本项目与 VPN Gate、Cloudflare、ip-api、Mihomo 均无官方关联。

## 📄 License
[MIT](./LICENSE)。衍生自 Unlicense（公共领域）的原项目，衍生部分以 MIT 发布。
