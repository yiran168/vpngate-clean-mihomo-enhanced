// VPNGate Clean Mihomo — 单文件 Cloudflare Worker（单文件即可直接粘贴部署，无需构建步骤）
// 衍生自 RememberOurPromise/OpenVPNGate4Mihomo (The Unlicense / public domain)
// Authors: @ZJH233-tech & Doubao AI — 新增 IP 纯净度/风险引擎、纯净订阅、VPS 优选配套

const HTML_PAGE = "<!DOCTYPE html>\n<html lang=\"zh-CN\">\n<head>\n<meta charset=\"UTF-8\" />\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\" />\n<title>VPNGate 节点浏览器 · OpenVPN → Mihomo</title>\n<link rel=\"icon\" href=\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%230B0F17'/%3E%3Ccircle cx='16' cy='16' r='7' fill='none' stroke='%232DD4BF' stroke-width='2.5'/%3E%3Ccircle cx='16' cy='16' r='2.5' fill='%232DD4BF'/%3E%3C/svg%3E\" />\n<link rel=\"preconnect\" href=\"https://fonts.googleapis.com\" />\n<link rel=\"preconnect\" href=\"https://fonts.gstatic.com\" crossorigin />\n<link href=\"https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap\" rel=\"stylesheet\" />\n<style>\n  :root{\n    --bg:#0B0F17;\n    --surface:#131A26;\n    --surface-2:#1B2434;\n    --surface-hover:#212C40;\n    --border:#263145;\n    --border-soft:#1B2434;\n    --text:#EAF0F7;\n    --text-muted:#8996AC;\n    --text-faint:#5C6A82;\n    --accent:#2DD4BF;\n    --accent-strong:#14B8A6;\n    --accent-soft:rgba(45,212,191,0.14);\n    --danger:#F87171;\n    --danger-soft:rgba(248,113,113,0.12);\n    --warning:#FBBF24;\n    --proto-tcp:#60A5FA;\n    --tier-fast:#4ADE80;\n    --tier-mid:#FBBF24;\n    --tier-warm:#FB923C;\n    --tier-slow:#F87171;\n    --radius:12px;\n    --radius-sm:7px;\n    --font-display:'Space Grotesk','PingFang SC','Microsoft YaHei',sans-serif;\n    --font-body:-apple-system,BlinkMacSystemFont,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif;\n    --font-mono:'JetBrains Mono','SFMono-Regular',Consolas,monospace;\n  }\n  *{box-sizing:border-box;}\n  html{background:var(--bg);}\n  html,body{margin:0;padding:0;}\n  body{\n    background:var(--bg);\n    color:var(--text);\n    font-family:var(--font-body);\n    font-size:14px;\n    line-height:1.5;\n    overflow-x:hidden;\n    min-height:100vh;\n    display:flex;\n    flex-direction:column;\n  }\n  a{color:var(--accent);}\n  ::selection{background:var(--accent-soft);}\n\n  /* ---------- topbar ---------- */\n  .topbar{\n    position:sticky;top:0;z-index:30;\n    display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;\n    padding:16px 24px;\n    background:rgba(11,15,23,0.94);\n    backdrop-filter:blur(10px);\n    border-bottom:1px solid var(--border);\n  }\n  .brand{display:flex;align-items:center;gap:12px;}\n  .brand-mark{width:11px;height:11px;border-radius:50%;background:var(--accent);box-shadow:0 0 0 5px var(--accent-soft);flex-shrink:0;}\n  .brand h1{\n    font-family:var(--font-display);font-size:19px;font-weight:600;letter-spacing:-0.01em;margin:0;\n  }\n  .brand p{margin:2px 0 0;font-size:12px;color:var(--text-muted);}\n  .status-cluster{display:flex;align-items:center;gap:14px;font-family:var(--font-mono);font-size:12px;color:var(--text-muted);}\n  .status-cluster .dot-ok{color:var(--tier-fast);}\n  .status-cluster .dot-bad{color:var(--danger);}\n\n  /* ---------- toolbar ---------- */\n  .toolbar{\n    position:fixed;top:65px;left:0;right:0;z-index:29;width:100%;\n    display:flex;flex-wrap:wrap;gap:10px;align-items:center;\n    padding:12px 24px;background:var(--surface);border-bottom:1px solid var(--border);\n  }\n  .toolbar input[type=search],.toolbar select{\n    background:var(--surface-2);border:1px solid var(--border);color:var(--text);\n    padding:8px 12px;border-radius:var(--radius-sm);font-size:13px;font-family:var(--font-body);\n    min-height:34px;\n  }\n  .toolbar input[type=search]{flex:1 1 220px;min-width:160px;}\n  .toolbar select{flex:0 0 auto;}\n  .toolbar input::placeholder{color:var(--text-faint);}\n  .spacer{flex:1;}\n  .count-badge{\n    font-family:var(--font-mono);font-size:12px;color:var(--text-muted);\n    padding:6px 10px;border:1px solid var(--border);border-radius:999px;white-space:nowrap;\n  }\n\n  /* ---------- buttons ---------- */\n  button{font-family:var(--font-body);cursor:pointer;}\n  .btn{\n    background:var(--surface-2);border:1px solid var(--border);color:var(--text);\n    padding:8px 14px;border-radius:var(--radius-sm);font-size:13px;font-weight:500;\n    transition:background .15s,border-color .15s,color .15s;white-space:nowrap;\n  }\n  .btn:hover{background:var(--surface-hover);border-color:var(--accent);}\n  .btn:disabled{opacity:.4;cursor:not-allowed;}\n  .btn:disabled:hover{background:var(--surface-2);border-color:var(--border);}\n  .btn-primary{background:var(--accent);border-color:var(--accent);color:#06201C;font-weight:600;}\n  .btn-primary:hover{background:var(--accent-strong);border-color:var(--accent-strong);}\n  .btn-ghost{background:transparent;}\n  .btn-sm{padding:5px 10px;font-size:12px;}\n  button:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible{\n    outline:2px solid var(--accent);outline-offset:2px;\n  }\n  .icon-btn{\n    background:transparent;border:none;color:var(--text-muted);font-size:20px;line-height:1;\n    padding:4px 8px;border-radius:6px;\n  }\n  .icon-btn:hover{color:var(--text);background:var(--surface-2);}\n\n  /* ---------- main / list ---------- */\n  main{padding:117px 0 12px;max-width:1280px;margin:0 auto;width:100%;flex:1 0 auto;}\n  .banner{\n    margin:16px 24px;padding:12px 16px;border-radius:var(--radius-sm);\n    background:var(--danger-soft);border:1px solid rgba(248,113,113,.35);color:#FFD9D9;font-size:13px;\n  }\n  .empty{margin:60px 24px;text-align:center;color:var(--text-muted);font-size:14px;}\n  .loading-row{margin:24px;color:var(--text-muted);font-family:var(--font-mono);font-size:13px;}\n\n  .table-scroll{\n    overflow-x:auto;\n    width:100vw;\n    margin-left:calc(50% - 50vw);\n    margin-right:calc(50% - 50vw);\n    -webkit-overflow-scrolling:touch;\n  }\n  .table-scroll::-webkit-scrollbar{height:8px;}\n  .table-scroll::-webkit-scrollbar-thumb{background:var(--border);border-radius:4px;}\n  .table-scroll::-webkit-scrollbar-track{background:transparent;}\n\n  .table-head-fixed{\n    position:fixed;left:0;right:0;top:117px;z-index:28;\n    overflow:hidden;background:var(--surface);border-bottom:1px solid var(--border);\n  }\n\n  .row{\n    display:grid;\n    grid-template-columns:\n      minmax(28px,0fr) minmax(58px,0fr) minmax(150px,1.4fr) minmax(100px,0fr) minmax(78px,0fr)\n      minmax(70px,0fr) minmax(120px,0.6fr) minmax(65px,0fr) minmax(110px,0fr)\n      minmax(100px,0fr) minmax(85px,0fr) minmax(240px,2fr) minmax(200px,1.8fr)\n      minmax(70px,0fr) minmax(160px,0fr);\n    align-items:center;gap:0;\n    padding:11px 24px;border-bottom:1px solid var(--border-soft);\n  }\n  .row-head{\n    font-family:var(--font-mono);font-size:10.5px;text-transform:uppercase;letter-spacing:.06em;\n    color:var(--text-faint);background:var(--surface);border-bottom:none;\n  }\n  .row-head .cell{cursor:default;}\n  .row-body:hover{background:var(--surface-2);}\n  .cell{padding:3px 8px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;}\n  .cell-country{display:flex;align-items:center;gap:6px;font-family:var(--font-mono);font-size:12.5px;}\n  .cell-host{display:flex;flex-direction:column;gap:2px;min-width:0;}\n  .cell-host .ip{font-family:var(--font-mono);font-size:13px;font-weight:500;overflow:hidden;text-overflow:ellipsis;}\n  .cell-host .hostname{font-size:11px;color:var(--text-faint);overflow:hidden;text-overflow:ellipsis;}\n  .cell-ping{font-family:var(--font-mono);font-size:13px;display:flex;align-items:center;}\n  .cell-score{font-family:var(--font-mono);font-size:12.5px;color:var(--text-muted);}\n  .cell-clean{display:flex;align-items:center;}\n  .q-badge{font-family:var(--font-mono);font-size:11px;font-weight:700;padding:2px 7px;border-radius:5px;border:1px solid currentColor;white-space:nowrap;}\n  .q-badge.q-good{color:var(--tier-fast);background:rgba(74,222,128,.12);}\n  .q-badge.q-mid{color:var(--tier-mid);background:rgba(251,191,36,.12);}\n  .q-badge.q-bad{color:var(--tier-slow);background:rgba(248,113,113,.12);}\n  .q-badge.q-na{color:var(--text-faint);background:transparent;}\n  .cell-sessions,.cell-uptime,.cell-users,.cell-traffic{font-family:var(--font-mono);font-size:12px;color:var(--text-muted);}\n  .cell-operator{font-size:12px;color:var(--text-muted);}\n  .cell-message{font-size:12px;color:var(--text-muted);}\n  .cell-protocol{display:flex;align-items:center;}\n  .cell-actions{display:flex;justify-content:flex-end;align-items:center;gap:6px;}\n\n  .proto-badge{\n    font-family:var(--font-mono);font-size:10px;font-weight:700;\n    padding:3px 6px;border-radius:5px;letter-spacing:.03em;flex-shrink:0;\n    border:1px solid var(--border);color:var(--text-muted);background:var(--surface-2);\n  }\n  .proto-badge.proto-udp{color:var(--warning);border-color:rgba(251,191,36,.4);background:rgba(251,191,36,.12);}\n  .proto-badge.proto-tcp{color:var(--proto-tcp);border-color:rgba(96,165,250,.4);background:rgba(96,165,250,.12);}\n\n  .tier-badge{\n    font-family:var(--font-mono);font-size:11.5px;font-weight:600;\n    padding:2px 7px;border-radius:5px;display:inline-block;border:1px solid currentColor;\n  }\n  .tier-badge.fast{color:var(--tier-fast);background:rgba(74,222,128,.12);}\n  .tier-badge.mid{color:var(--tier-mid);background:rgba(251,191,36,.12);}\n  .tier-badge.warm{color:var(--tier-warm);background:rgba(251,146,60,.12);}\n  .tier-badge.slow{color:var(--tier-slow);background:rgba(248,113,113,.12);}\n\n  .ping-dot{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:7px;flex-shrink:0;}\n  .ping-dot.fast{background:var(--tier-fast);box-shadow:0 0 7px rgba(74,222,128,.7);}\n  .ping-dot.mid{background:var(--tier-mid);box-shadow:0 0 7px rgba(251,191,36,.6);}\n  .ping-dot.warm{background:var(--tier-warm);box-shadow:0 0 7px rgba(251,146,60,.6);}\n  .ping-dot.slow{background:var(--tier-slow);box-shadow:0 0 7px rgba(248,113,113,.6);}\n\n  .speed-wrap{display:flex;flex-direction:column;gap:4px;width:100%;}\n  .speed-label{font-family:var(--font-mono);font-size:12.5px;}\n  .speed-track{display:block;width:100%;height:5px;background:var(--surface-2);border-radius:3px;overflow:hidden;}\n  .speed-fill{display:block;height:100%;background:linear-gradient(90deg,var(--accent-strong),var(--accent));border-radius:3px;}\n\n  input[type=checkbox]{\n    width:16px;height:16px;accent-color:var(--accent);cursor:pointer;\n  }\n\n  /* ---------- responsive card mode ---------- */\n  @media (max-width:900px){\n    .table-scroll{width:auto;margin-left:0;margin-right:0;}\n    .table-head-fixed{display:none;}\n    .row-body{\n      display:block;margin:12px 16px;padding:14px 16px;\n      border:1px solid var(--border);border-radius:var(--radius);\n    }\n    .row-body .cell{\n      display:flex;justify-content:space-between;align-items:center;gap:12px;\n      white-space:normal;padding:7px 0;border-bottom:1px dashed var(--border-soft);\n    }\n    .row-body .cell:last-child{border-bottom:none;}\n    .row-body .cell::before{\n      content:attr(data-label);font-family:var(--font-mono);font-size:10.5px;color:var(--text-faint);\n      text-transform:uppercase;letter-spacing:.05em;flex-shrink:0;\n    }\n    .cell-checkbox::before,.cell-actions::before{content:'';}\n    .cell-actions{justify-content:flex-end;gap:8px;}\n    .cell-host{align-items:flex-end;text-align:right;}\n    .cell-sessions,.cell-uptime,.cell-users,.cell-traffic{text-align:right;}\n    .speed-wrap{align-items:flex-end;}\n  }\n  @media (max-width:480px){\n    .modal-overlay{padding:10px;}\n    .modal-header,.modal-tabs,.modal-body{padding-left:14px;padding-right:14px;}\n  }\n\n  /* ---------- modal ---------- */\n  .modal-overlay{\n    position:fixed;inset:0;background:rgba(5,8,14,.74);backdrop-filter:blur(3px);\n    display:flex;align-items:center;justify-content:center;z-index:100;padding:20px;\n  }\n  .modal-overlay[hidden]{display:none;}\n  .modal{\n    background:var(--surface);border:1px solid var(--border);border-radius:var(--radius);\n    width:min(780px,100%);max-height:88vh;display:flex;flex-direction:column;overflow:hidden;\n    box-shadow:0 24px 70px rgba(0,0,0,.55);\n  }\n  .modal-header{\n    display:flex;justify-content:space-between;align-items:flex-start;gap:12px;\n    padding:16px 20px;border-bottom:1px solid var(--border);\n  }\n  .modal-header h2{font-family:var(--font-display);font-size:16px;margin:0;font-weight:600;}\n  .modal-header .sub{font-size:12px;color:var(--text-muted);margin-top:3px;font-family:var(--font-mono);}\n  .modal-tabs{display:flex;gap:4px;padding:12px 20px 0;}\n  .tab{background:none;border:none;color:var(--text-muted);padding:8px 14px;border-radius:7px 7px 0 0;font-size:13px;font-weight:500;}\n  .tab.active{color:var(--text);background:var(--bg);}\n  .modal-body{padding:16px 20px 20px;overflow-y:auto;flex:1;}\n  .tab-panel{display:none;}\n  .tab-panel.active{display:block;}\n  .panel-actions{display:flex;gap:8px;margin-bottom:10px;flex-wrap:wrap;}\n  textarea{\n    width:100%;min-height:380px;background:var(--bg);color:var(--text);\n    border:1px solid var(--border);border-radius:var(--radius-sm);padding:12px;\n    font-family:var(--font-mono);font-size:12.5px;line-height:1.6;resize:vertical;\n  }\n  .warnings{\n    background:rgba(251,191,36,.08);border:1px solid rgba(251,191,36,.3);color:#FDE4A6;\n    padding:10px 12px;border-radius:var(--radius-sm);font-size:12.5px;margin-bottom:10px;\n  }\n  .warnings[hidden]{display:none;}\n  .warnings ul{margin:4px 0 0;padding-left:18px;}\n\n  /* ---------- subscription modal ---------- */\n  .sub-note{\n    background:var(--accent-soft);border:1px solid rgba(45,212,191,.3);color:#BDF3EC;\n    padding:10px 12px;border-radius:var(--radius-sm);font-size:12.5px;margin-bottom:12px;line-height:1.6;\n  }\n  .sub-presets{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin-bottom:12px;}\n  .sub-preset{\n    background:var(--surface-2);border:1px solid var(--border);color:var(--text);\n    padding:10px 12px;border-radius:var(--radius-sm);text-align:left;\n    transition:background .15s,border-color .15s;\n  }\n  .sub-preset:hover{background:var(--surface-hover);border-color:var(--accent);}\n  .sub-preset.active{border-color:var(--accent);background:var(--accent-soft);}\n  .sub-preset strong{display:block;font-size:13px;font-weight:600;}\n  .sub-preset small{display:block;margin-top:2px;font-size:11px;color:var(--text-muted);}\n  .sub-builder{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:10px;}\n  .sub-builder label{\n    display:flex;align-items:center;gap:6px;font-size:12px;color:var(--text-muted);\n    background:var(--surface-2);border:1px solid var(--border);border-radius:var(--radius-sm);\n    padding:5px 9px;\n  }\n  .sub-builder input[type=number]{\n    width:58px;background:var(--bg);border:1px solid var(--border);color:var(--text);\n    border-radius:5px;padding:4px 6px;font-family:var(--font-mono);font-size:12px;\n  }\n  .sub-builder select{background:var(--bg);border:1px solid var(--border);color:var(--text);border-radius:5px;padding:4px 6px;font-size:12px;}\n  .sub-builder input[type=checkbox]{width:14px;height:14px;accent-color:var(--accent);}\n  #subUrl{\n    width:100%;min-height:72px;background:var(--bg);color:var(--text);\n    border:1px solid var(--border);border-radius:var(--radius-sm);padding:10px;\n    font-family:var(--font-mono);font-size:12px;line-height:1.5;resize:vertical;\n    word-break:break-all;\n  }\n  .sub-qr-wrap{display:flex;justify-content:center;padding:8px 0 2px;}\n  .sub-qr-wrap img,.sub-qr-wrap svg{width:220px;height:220px;background:#fff;border-radius:8px;padding:8px;}\n\n  /* ---------- footer / toast ---------- */\n  .footer{\n    max-width:1280px;margin:0 auto;padding:16px 24px;color:var(--text-faint);font-size:12px;\n    border-top:1px solid var(--border-soft);width:100%;flex-shrink:0;\n  }\n  .toast-container{position:fixed;bottom:20px;right:20px;display:flex;flex-direction:column;gap:8px;z-index:200;max-width:320px;}\n  .toast{\n    background:var(--surface-2);border:1px solid var(--border);color:var(--text);\n    padding:10px 16px;border-radius:var(--radius-sm);font-size:13px;\n    opacity:0;transform:translateY(8px);transition:opacity .25s ease,transform .25s ease;\n    box-shadow:0 8px 26px rgba(0,0,0,.4);\n  }\n  .toast.show{opacity:1;transform:translateY(0);}\n  .toast-success{border-left:3px solid var(--accent);}\n  .toast-error{border-left:3px solid var(--danger);}\n\n  @media (prefers-reduced-motion:reduce){\n    *{animation:none!important;transition:none!important;}\n  }\n</style>\n</head>\n<body>\n\n<header class=\"topbar\">\n  <div class=\"brand\">\n    <span class=\"brand-mark\"></span>\n    <div>\n      <h1>VPNGate 节点浏览器</h1>\n      <p>OpenVPN 节点列表 · 一键转换为 Mihomo 配置段</p>\n    </div>\n  </div>\n  <div class=\"status-cluster\">\n    <span id=\"statusText\">正在连接 vpngate.net…</span>\n    <button id=\"refreshBtn\" class=\"btn btn-sm\">↻ 刷新</button>\n  </div>\n</header>\n\n<div class=\"toolbar\">\n  <input type=\"search\" id=\"searchInput\" placeholder=\"搜索 主机名 / IP / 国家 / 运营者…\" />\n  <select id=\"countrySelect\"><option value=\"\">全部国家</option></select>\n  <select id=\"sortSelect\">\n    <option value=\"score-desc\">综合评分 · 从高到低</option>\n    <option value=\"ping-asc\">延迟 Ping · 从低到高</option>\n    <option value=\"speed-desc\">速度 · 从高到低</option>\n    <option value=\"numSessions-desc\">在线人数 · 从多到少</option>\n    <option value=\"uptime-desc\">运行时长 · 从长到短</option>\n    <option value=\"clean-desc\">纯净度 · 从高到低</option>\n  </select>\n  <span class=\"spacer\"></span>\n  <span class=\"count-badge\" id=\"countBadge\">0 个节点</span>\n  <button id=\"subModalBtn\" class=\"btn btn-primary\">订阅链接</button>\n  <button id=\"bulkExportBtn\" class=\"btn\" disabled>批量导出 Mihomo (0)</button>\n</div>\n\n<div class=\"table-head-fixed\" id=\"tableHeadFixed\">\n  <div class=\"row row-head\" id=\"listHead\" hidden>\n    <span class=\"cell cell-checkbox\"><input type=\"checkbox\" id=\"selectAllCheckbox\" title=\"全选当前筛选结果\" /></span>\n    <span class=\"cell\">国家</span>\n    <span class=\"cell\">主机 / IP</span>\n    <span class=\"cell\">评分</span>\n    <span class=\"cell\">纯净度</span>\n    <span class=\"cell\">Ping</span>\n    <span class=\"cell\">速度</span>\n    <span class=\"cell\">在线会话</span>\n    <span class=\"cell\">运行时间</span>\n    <span class=\"cell\">累积用户数</span>\n    <span class=\"cell\">累积流量</span>\n    <span class=\"cell\">运营者</span>\n    <span class=\"cell\">说明</span>\n    <span class=\"cell\">协议</span>\n    <span class=\"cell cell-actions\">操作</span>\n  </div>\n</div>\n\n<main>\n  <div id=\"banner\" class=\"banner\" hidden></div>\n  <div id=\"loadingRow\" class=\"loading-row\">正在获取节点列表…</div>\n\n  <div class=\"table-scroll\" id=\"tableScroll\">\n    <div id=\"list\"></div>\n  </div>\n  <div id=\"emptyState\" class=\"empty\" hidden>没有匹配的节点,试试调整搜索或筛选条件。</div>\n</main>\n\n<footer class=\"footer\">\n  数据来源 <a href=\"https://www.vpngate.net\" target=\"_blank\" rel=\"noopener\">vpngate.net</a>(筑波大学 VPN Gate 学术实验项目,请遵守当地法律法规使用)\n  · Mihomo OpenVPN 字段参考 <a href=\"https://wiki.metacubex.one/config/proxies/openvpn/\" target=\"_blank\" rel=\"noopener\">wiki.metacubex.one</a>\n  · 本工具与上述项目均无官方关联,仅为第三方转换/浏览界面\n</footer>\n\n<!-- 单节点详情弹窗 -->\n<div class=\"modal-overlay\" id=\"modalOverlay\" hidden>\n  <div class=\"modal\">\n    <div class=\"modal-header\">\n      <div>\n        <h2 id=\"modalTitle\">节点详情</h2>\n        <div class=\"sub\" id=\"modalSub\"></div>\n      </div>\n      <button class=\"icon-btn\" id=\"modalClose\" aria-label=\"关闭\">×</button>\n    </div>\n    <div class=\"modal-tabs\">\n      <button class=\"tab active\" data-tab=\"ovpn\">OpenVPN 配置</button>\n      <button class=\"tab\" data-tab=\"mihomo\">Mihomo 配置段</button>\n    </div>\n    <div class=\"modal-body\">\n      <div class=\"tab-panel active\" id=\"tabOvpn\">\n        <div class=\"panel-actions\">\n          <button class=\"btn btn-primary btn-sm\" id=\"copyOvpnBtn\">复制到剪贴板</button>\n          <button class=\"btn btn-sm\" id=\"downloadOvpnBtn\">下载 .ovpn</button>\n        </div>\n        <textarea id=\"ovpnText\" readonly spellcheck=\"false\"></textarea>\n      </div>\n      <div class=\"tab-panel\" id=\"tabMihomo\">\n        <div class=\"warnings\" id=\"mihomoWarnings\" hidden></div>\n        <div class=\"panel-actions\">\n          <button class=\"btn btn-primary btn-sm\" id=\"copyMihomoBtn\">复制到剪贴板</button>\n          <button class=\"btn btn-sm\" id=\"downloadMihomoBtn\">下载 .yaml</button>\n        </div>\n        <textarea id=\"mihomoText\" spellcheck=\"false\"></textarea>\n      </div>\n    </div>\n  </div>\n</div>\n\n<!-- 批量导出弹窗 -->\n<div class=\"modal-overlay\" id=\"bulkModalOverlay\" hidden>\n  <div class=\"modal\">\n    <div class=\"modal-header\">\n      <div>\n        <h2>批量导出 Mihomo 配置</h2>\n        <div class=\"sub\" id=\"bulkSub\"></div>\n      </div>\n      <button class=\"icon-btn\" id=\"bulkModalClose\" aria-label=\"关闭\">×</button>\n    </div>\n    <div class=\"modal-body\">\n      <div class=\"warnings\" id=\"bulkWarnings\" hidden></div>\n      <div class=\"panel-actions\">\n        <button class=\"btn btn-primary btn-sm\" id=\"copyBulkBtn\">复制到剪贴板</button>\n        <button class=\"btn btn-sm\" id=\"downloadBulkBtn\">下载 .yaml</button>\n      </div>\n      <textarea id=\"bulkText\" spellcheck=\"false\"></textarea>\n    </div>\n  </div>\n</div>\n\n<!-- 订阅与导入弹窗 -->\n<div class=\"modal-overlay\" id=\"subModalOverlay\" hidden>\n  <div class=\"modal\">\n    <div class=\"modal-header\">\n      <div>\n        <h2>订阅与导入</h2>\n        <div class=\"sub\">复制订阅链接到 Mihomo 内核客户端，或点击「一键导入」</div>\n      </div>\n      <button class=\"icon-btn\" id=\"subModalClose\" aria-label=\"关闭\">×</button>\n    </div>\n    <div class=\"modal-body\">\n      <div class=\"sub-note\">\n        仅支持 <b>Mihomo / Clash Meta 内核</b>客户端（Mihomo Party、Clash Verge Rev、FlClash、NekoBox 等）。\n        ⚠️ OpenVPN 类型需要 <b>Mihomo Alpha 版</b>（官方 v1.19.x 正式版不含 OpenVPN 支持）；v2rayN / sing-box 不支持该类型。\n      </div>\n      <div class=\"sub-presets\">\n        <button class=\"sub-preset active\" data-preset=\"default\"><strong>🚀 速度优先</strong><small>综合评分前 8 个（默认 /sub）</small></button>\n        <button class=\"sub-preset\" data-preset=\"jp\"><strong>🧼 纯净优先 · 日本</strong><small>日本干净 IP，按纯净度排序</small></button>\n        <button class=\"sub-preset\" data-preset=\"clean\"><strong>🌍 纯净优先 · 全球</strong><small>全球干净 IP，按纯净度排序</small></button>\n        <button class=\"sub-preset\" data-preset=\"global\"><strong>🌏 全球节点</strong><small>20 个节点，不限协议</small></button>\n      </div>\n      <div class=\"sub-builder\">\n        <label>节点数 <input type=\"number\" id=\"subN\" min=\"1\" max=\"30\" value=\"8\" /></label>\n        <label>国家 <select id=\"subCc\"><option value=\"\">全球</option></select></label>\n        <label>协议 <select id=\"subProto\"><option value=\"tcp\">TCP</option><option value=\"udp\">UDP</option><option value=\"any\">任意</option></select></label>\n        <label>排序 <select id=\"subSort\"><option value=\"score\">综合评分</option><option value=\"speed\">速度</option><option value=\"ping\">延迟</option><option value=\"clean\">纯净度</option></select></label>\n        <label>最低速度 <input type=\"number\" id=\"subMin\" min=\"0\" max=\"100000\" value=\"3\" /> Mbps</label>\n        <label><input type=\"checkbox\" id=\"subClean\" /> 纯净模式</label>\n      </div>\n      <textarea id=\"subUrl\" readonly spellcheck=\"false\"></textarea>\n      <div class=\"panel-actions\">\n        <button class=\"btn btn-primary btn-sm\" id=\"copySubBtn\">复制订阅链接</button>\n        <button class=\"btn btn-sm\" id=\"copySubConfigBtn\">复制配置文字</button>\n        <button class=\"btn btn-sm\" id=\"downloadSubConfigBtn\">下载 .yaml</button>\n        <button class=\"btn btn-sm\" id=\"importSubBtn\">一键导入 Mihomo</button>\n        <button class=\"btn btn-sm\" id=\"qrSubBtn\">二维码</button>\n      </div>\n      <div class=\"sub-qr-wrap\" id=\"subQrWrap\" hidden></div>\n    </div>\n  </div>\n</div>\n\n<div class=\"toast-container\" id=\"toastContainer\"></div>\n\n<script>var qrcode=(function(){var P=function(x,w){var g=236,l=17,n=x,s=O[w],t=null,r=0,h=null,i=[],v={},_=function(a,f){r=n*4+17,t=(function(e){for(var u=new Array(e),o=0;o<e;o+=1){u[o]=new Array(e);for(var d=0;d<e;d+=1)u[o][d]=null}return u})(r),B(0,0),B(r-7,0),B(0,r-7),E(),T(),m(a,f),n>=7&&N(a),h==null&&(h=nr(n,s,i)),U(h,f)},B=function(a,f){for(var e=-1;e<=7;e+=1)if(!(a+e<=-1||r<=a+e))for(var u=-1;u<=7;u+=1)f+u<=-1||r<=f+u||(0<=e&&e<=6&&(u==0||u==6)||0<=u&&u<=6&&(e==0||e==6)||2<=e&&e<=4&&2<=u&&u<=4?t[a+e][f+u]=!0:t[a+e][f+u]=!1)},y=function(){for(var a=0,f=0,e=0;e<8;e+=1){_(!0,e);var u=k.getLostPoint(v);(e==0||a>u)&&(a=u,f=e)}return f},T=function(){for(var a=8;a<r-8;a+=1)t[a][6]==null&&(t[a][6]=a%2==0);for(var f=8;f<r-8;f+=1)t[6][f]==null&&(t[6][f]=f%2==0)},E=function(){for(var a=k.getPatternPosition(n),f=0;f<a.length;f+=1)for(var e=0;e<a.length;e+=1){var u=a[f],o=a[e];if(t[u][o]==null)for(var d=-2;d<=2;d+=1)for(var c=-2;c<=2;c+=1)d==-2||d==2||c==-2||c==2||d==0&&c==0?t[u+d][o+c]=!0:t[u+d][o+c]=!1}},N=function(a){for(var f=k.getBCHTypeNumber(n),e=0;e<18;e+=1){var u=!a&&(f>>e&1)==1;t[Math.floor(e/3)][e%3+r-8-3]=u}for(var e=0;e<18;e+=1){var u=!a&&(f>>e&1)==1;t[e%3+r-8-3][Math.floor(e/3)]=u}},m=function(a,f){for(var e=s<<3|f,u=k.getBCHTypeInfo(e),o=0;o<15;o+=1){var d=!a&&(u>>o&1)==1;o<6?t[o][8]=d:o<8?t[o+1][8]=d:t[r-15+o][8]=d}for(var o=0;o<15;o+=1){var d=!a&&(u>>o&1)==1;o<8?t[8][r-o-1]=d:o<9?t[8][15-o-1+1]=d:t[8][15-o-1]=d}t[r-8][8]=!a},U=function(a,f){for(var e=-1,u=r-1,o=7,d=0,c=k.getMaskFunction(f),p=r-1;p>0;p-=2)for(p==6&&(p-=1);;){for(var b=0;b<2;b+=1)if(t[u][p-b]==null){var C=!1;d<a.length&&(C=(a[d]>>>o&1)==1);var A=c(u,p-b);A&&(C=!C),t[u][p-b]=C,o-=1,o==-1&&(d+=1,o=7)}if(u+=e,u<0||r<=u){u-=e,e=-e;break}}},H=function(a,f){for(var e=0,u=0,o=0,d=new Array(f.length),c=new Array(f.length),p=0;p<f.length;p+=1){var b=f[p].dataCount,C=f[p].totalCount-b;u=Math.max(u,b),o=Math.max(o,C),d[p]=new Array(b);for(var A=0;A<d[p].length;A+=1)d[p][A]=255&a.getBuffer()[A+e];e+=b;var R=k.getErrorCorrectPolynomial(C),I=K(d[p],R.getLength()-1),S=I.mod(R);c[p]=new Array(R.getLength()-1);for(var A=0;A<c[p].length;A+=1){var X=A+S.getLength()-c[p].length;c[p][A]=X>=0?S.getAt(X):0}}for(var Z=0,A=0;A<f.length;A+=1)Z+=f[A].totalCount;for(var J=new Array(Z),Q=0,A=0;A<u;A+=1)for(var p=0;p<f.length;p+=1)A<d[p].length&&(J[Q]=d[p][A],Q+=1);for(var A=0;A<o;A+=1)for(var p=0;p<f.length;p+=1)A<c[p].length&&(J[Q]=c[p][A],Q+=1);return J},nr=function(a,f,e){for(var u=Y.getRSBlocks(a,f),o=G(),d=0;d<e.length;d+=1){var c=e[d];o.put(c.getMode(),4),o.put(c.getLength(),k.getLengthInBits(c.getMode(),a)),c.write(o)}for(var p=0,d=0;d<u.length;d+=1)p+=u[d].dataCount;if(o.getLengthInBits()>p*8)throw\"code length overflow. (\"+o.getLengthInBits()+\">\"+p*8+\")\";for(o.getLengthInBits()+4<=p*8&&o.put(0,4);o.getLengthInBits()%8!=0;)o.putBit(!1);for(;!(o.getLengthInBits()>=p*8||(o.put(g,8),o.getLengthInBits()>=p*8));)o.put(l,8);return H(o,u)};v.addData=function(a,f){f=f||\"Byte\";var e=null;switch(f){case\"Numeric\":e=$(a);break;case\"Alphanumeric\":e=W(a);break;case\"Byte\":e=V(a);break;case\"Kanji\":e=q(a);break;default:throw\"mode:\"+f}i.push(e),h=null},v.isDark=function(a,f){if(a<0||r<=a||f<0||r<=f)throw a+\",\"+f;return t[a][f]},v.getModuleCount=function(){return r},v.make=function(){if(n<1){for(var a=1;a<40;a++){for(var f=Y.getRSBlocks(a,s),e=G(),u=0;u<i.length;u++){var o=i[u];e.put(o.getMode(),4),e.put(o.getLength(),k.getLengthInBits(o.getMode(),a)),o.write(e)}for(var d=0,u=0;u<f.length;u++)d+=f[u].dataCount;if(e.getLengthInBits()<=d*8)break}n=a}_(!1,y())},v.createTableTag=function(a,f){a=a||2,f=typeof f>\"u\"?a*4:f;var e=\"\";e+='<table style=\"',e+=\" border-width: 0px; border-style: none;\",e+=\" border-collapse: collapse;\",e+=\" padding: 0px; margin: \"+f+\"px;\",e+='\">',e+=\"<tbody>\";for(var u=0;u<v.getModuleCount();u+=1){e+=\"<tr>\";for(var o=0;o<v.getModuleCount();o+=1)e+='<td style=\"',e+=\" border-width: 0px; border-style: none;\",e+=\" border-collapse: collapse;\",e+=\" padding: 0px; margin: 0px;\",e+=\" width: \"+a+\"px;\",e+=\" height: \"+a+\"px;\",e+=\" background-color: \",e+=v.isDark(u,o)?\"#000000\":\"#ffffff\",e+=\";\",e+='\"/>';e+=\"</tr>\"}return e+=\"</tbody>\",e+=\"</table>\",e},v.createSvgTag=function(a,f,e,u){var o={};typeof arguments[0]==\"object\"&&(o=arguments[0],a=o.cellSize,f=o.margin,e=o.alt,u=o.title),a=a||2,f=typeof f>\"u\"?a*4:f,e=typeof e==\"string\"?{text:e}:e||{},e.text=e.text||null,e.id=e.text?e.id||\"qrcode-description\":null,u=typeof u==\"string\"?{text:u}:u||{},u.text=u.text||null,u.id=u.text?u.id||\"qrcode-title\":null;var d=v.getModuleCount()*a+f*2,c,p,b,C,A=\"\",R;for(R=\"l\"+a+\",0 0,\"+a+\" -\"+a+\",0 0,-\"+a+\"z \",A+='<svg version=\"1.1\" xmlns=\"http://www.w3.org/2000/svg\"',A+=o.scalable?\"\":' width=\"'+d+'px\" height=\"'+d+'px\"',A+=' viewBox=\"0 0 '+d+\" \"+d+'\" ',A+=' preserveAspectRatio=\"xMinYMin meet\"',A+=u.text||e.text?' role=\"img\" aria-labelledby=\"'+F([u.id,e.id].join(\" \").trim())+'\"':\"\",A+=\">\",A+=u.text?'<title id=\"'+F(u.id)+'\">'+F(u.text)+\"</title>\":\"\",A+=e.text?'<description id=\"'+F(e.id)+'\">'+F(e.text)+\"</description>\":\"\",A+='<rect width=\"100%\" height=\"100%\" fill=\"white\" cx=\"0\" cy=\"0\"/>',A+='<path d=\"',b=0;b<v.getModuleCount();b+=1)for(C=b*a+f,c=0;c<v.getModuleCount();c+=1)v.isDark(b,c)&&(p=c*a+f,A+=\"M\"+p+\",\"+C+R);return A+='\" stroke=\"transparent\" fill=\"black\"/>',A+=\"</svg>\",A},v.createDataURL=function(a,f){a=a||2,f=typeof f>\"u\"?a*4:f;var e=v.getModuleCount()*a+f*2,u=f,o=e-f;return er(e,e,function(d,c){if(u<=d&&d<o&&u<=c&&c<o){var p=Math.floor((d-u)/a),b=Math.floor((c-u)/a);return v.isDark(b,p)?0:1}else return 1})},v.createImgTag=function(a,f,e){a=a||2,f=typeof f>\"u\"?a*4:f;var u=v.getModuleCount()*a+f*2,o=\"\";return o+=\"<img\",o+=' src=\"',o+=v.createDataURL(a,f),o+='\"',o+=' width=\"',o+=u,o+='\"',o+=' height=\"',o+=u,o+='\"',e&&(o+=' alt=\"',o+=F(e),o+='\"'),o+=\"/>\",o};var F=function(a){for(var f=\"\",e=0;e<a.length;e+=1){var u=a.charAt(e);switch(u){case\"<\":f+=\"&lt;\";break;case\">\":f+=\"&gt;\";break;case\"&\":f+=\"&amp;\";break;case'\"':f+=\"&quot;\";break;default:f+=u;break}}return f},ar=function(a){var f=1;a=typeof a>\"u\"?f*2:a;var e=v.getModuleCount()*f+a*2,u=a,o=e-a,d,c,p,b,C,A={\"\\u2588\\u2588\":\"\\u2588\",\"\\u2588 \":\"\\u2580\",\" \\u2588\":\"\\u2584\",\"  \":\" \"},R={\"\\u2588\\u2588\":\"\\u2580\",\"\\u2588 \":\"\\u2580\",\" \\u2588\":\" \",\"  \":\" \"},I=\"\";for(d=0;d<e;d+=2){for(p=Math.floor((d-u)/f),b=Math.floor((d+1-u)/f),c=0;c<e;c+=1)C=\"\\u2588\",u<=c&&c<o&&u<=d&&d<o&&v.isDark(p,Math.floor((c-u)/f))&&(C=\" \"),u<=c&&c<o&&u<=d+1&&d+1<o&&v.isDark(b,Math.floor((c-u)/f))?C+=\" \":C+=\"\\u2588\",I+=a<1&&d+1>=o?R[C]:A[C];I+=`\n`}return e%2&&a>0?I.substring(0,I.length-e-1)+Array(e+1).join(\"\\u2580\"):I.substring(0,I.length-1)};return v.createASCII=function(a,f){if(a=a||1,a<2)return ar(f);a-=1,f=typeof f>\"u\"?a*2:f;var e=v.getModuleCount()*a+f*2,u=f,o=e-f,d,c,p,b,C=Array(a+1).join(\"\\u2588\\u2588\"),A=Array(a+1).join(\"  \"),R=\"\",I=\"\";for(d=0;d<e;d+=1){for(p=Math.floor((d-u)/a),I=\"\",c=0;c<e;c+=1)b=1,u<=c&&c<o&&u<=d&&d<o&&v.isDark(p,Math.floor((c-u)/a))&&(b=0),I+=b?C:A;for(p=0;p<a;p+=1)R+=I+`\n`}return R.substring(0,R.length-1)},v.renderTo2dContext=function(a,f){f=f||2;for(var e=v.getModuleCount(),u=0;u<e;u++)for(var o=0;o<e;o++)a.fillStyle=v.isDark(u,o)?\"black\":\"white\",a.fillRect(o*f,u*f,f,f)},v};P.stringToBytesFuncs={default:function(x){for(var w=[],g=0;g<x.length;g+=1){var l=x.charCodeAt(g);w.push(l&255)}return w}},P.stringToBytes=P.stringToBytesFuncs.default,P.createStringToBytes=function(x,w){var g=(function(){for(var n=rr(x),s=function(){var T=n.read();if(T==-1)throw\"eof\";return T},t=0,r={};;){var h=n.read();if(h==-1)break;var i=s(),v=s(),_=s(),B=String.fromCharCode(h<<8|i),y=v<<8|_;r[B]=y,t+=1}if(t!=w)throw t+\" != \"+w;return r})(),l=63;return function(n){for(var s=[],t=0;t<n.length;t+=1){var r=n.charCodeAt(t);if(r<128)s.push(r);else{var h=g[n.charAt(t)];typeof h==\"number\"?(h&255)==h?s.push(h):(s.push(h>>>8),s.push(h&255)):s.push(l)}}return s}};var D={MODE_NUMBER:1,MODE_ALPHA_NUM:2,MODE_8BIT_BYTE:4,MODE_KANJI:8},O={L:1,M:0,Q:3,H:2},L={PATTERN000:0,PATTERN001:1,PATTERN010:2,PATTERN011:3,PATTERN100:4,PATTERN101:5,PATTERN110:6,PATTERN111:7},k=(function(){var x=[[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50],[6,30,54],[6,32,58],[6,34,62],[6,26,46,66],[6,26,48,70],[6,26,50,74],[6,30,54,78],[6,30,56,82],[6,30,58,86],[6,34,62,90],[6,28,50,72,94],[6,26,50,74,98],[6,30,54,78,102],[6,28,54,80,106],[6,32,58,84,110],[6,30,58,86,114],[6,34,62,90,118],[6,26,50,74,98,122],[6,30,54,78,102,126],[6,26,52,78,104,130],[6,30,56,82,108,134],[6,34,60,86,112,138],[6,30,58,86,114,142],[6,34,62,90,118,146],[6,30,54,78,102,126,150],[6,24,50,76,102,128,154],[6,28,54,80,106,132,158],[6,32,58,84,110,136,162],[6,26,54,82,110,138,166],[6,30,58,86,114,142,170]],w=1335,g=7973,l=21522,n={},s=function(t){for(var r=0;t!=0;)r+=1,t>>>=1;return r};return n.getBCHTypeInfo=function(t){for(var r=t<<10;s(r)-s(w)>=0;)r^=w<<s(r)-s(w);return(t<<10|r)^l},n.getBCHTypeNumber=function(t){for(var r=t<<12;s(r)-s(g)>=0;)r^=g<<s(r)-s(g);return t<<12|r},n.getPatternPosition=function(t){return x[t-1]},n.getMaskFunction=function(t){switch(t){case L.PATTERN000:return function(r,h){return(r+h)%2==0};case L.PATTERN001:return function(r,h){return r%2==0};case L.PATTERN010:return function(r,h){return h%3==0};case L.PATTERN011:return function(r,h){return(r+h)%3==0};case L.PATTERN100:return function(r,h){return(Math.floor(r/2)+Math.floor(h/3))%2==0};case L.PATTERN101:return function(r,h){return r*h%2+r*h%3==0};case L.PATTERN110:return function(r,h){return(r*h%2+r*h%3)%2==0};case L.PATTERN111:return function(r,h){return(r*h%3+(r+h)%2)%2==0};default:throw\"bad maskPattern:\"+t}},n.getErrorCorrectPolynomial=function(t){for(var r=K([1],0),h=0;h<t;h+=1)r=r.multiply(K([1,M.gexp(h)],0));return r},n.getLengthInBits=function(t,r){if(1<=r&&r<10)switch(t){case D.MODE_NUMBER:return 10;case D.MODE_ALPHA_NUM:return 9;case D.MODE_8BIT_BYTE:return 8;case D.MODE_KANJI:return 8;default:throw\"mode:\"+t}else if(r<27)switch(t){case D.MODE_NUMBER:return 12;case D.MODE_ALPHA_NUM:return 11;case D.MODE_8BIT_BYTE:return 16;case D.MODE_KANJI:return 10;default:throw\"mode:\"+t}else if(r<41)switch(t){case D.MODE_NUMBER:return 14;case D.MODE_ALPHA_NUM:return 13;case D.MODE_8BIT_BYTE:return 16;case D.MODE_KANJI:return 12;default:throw\"mode:\"+t}else throw\"type:\"+r},n.getLostPoint=function(t){for(var r=t.getModuleCount(),h=0,i=0;i<r;i+=1)for(var v=0;v<r;v+=1){for(var _=0,B=t.isDark(i,v),y=-1;y<=1;y+=1)if(!(i+y<0||r<=i+y))for(var T=-1;T<=1;T+=1)v+T<0||r<=v+T||y==0&&T==0||B==t.isDark(i+y,v+T)&&(_+=1);_>5&&(h+=3+_-5)}for(var i=0;i<r-1;i+=1)for(var v=0;v<r-1;v+=1){var E=0;t.isDark(i,v)&&(E+=1),t.isDark(i+1,v)&&(E+=1),t.isDark(i,v+1)&&(E+=1),t.isDark(i+1,v+1)&&(E+=1),(E==0||E==4)&&(h+=3)}for(var i=0;i<r;i+=1)for(var v=0;v<r-6;v+=1)t.isDark(i,v)&&!t.isDark(i,v+1)&&t.isDark(i,v+2)&&t.isDark(i,v+3)&&t.isDark(i,v+4)&&!t.isDark(i,v+5)&&t.isDark(i,v+6)&&(h+=40);for(var v=0;v<r;v+=1)for(var i=0;i<r-6;i+=1)t.isDark(i,v)&&!t.isDark(i+1,v)&&t.isDark(i+2,v)&&t.isDark(i+3,v)&&t.isDark(i+4,v)&&!t.isDark(i+5,v)&&t.isDark(i+6,v)&&(h+=40);for(var N=0,v=0;v<r;v+=1)for(var i=0;i<r;i+=1)t.isDark(i,v)&&(N+=1);var m=Math.abs(100*N/r/r-50)/5;return h+=m*10,h},n})(),M=(function(){for(var x=new Array(256),w=new Array(256),g=0;g<8;g+=1)x[g]=1<<g;for(var g=8;g<256;g+=1)x[g]=x[g-4]^x[g-5]^x[g-6]^x[g-8];for(var g=0;g<255;g+=1)w[x[g]]=g;var l={};return l.glog=function(n){if(n<1)throw\"glog(\"+n+\")\";return w[n]},l.gexp=function(n){for(;n<0;)n+=255;for(;n>=256;)n-=255;return x[n]},l})();function K(x,w){if(typeof x.length>\"u\")throw x.length+\"/\"+w;var g=(function(){for(var n=0;n<x.length&&x[n]==0;)n+=1;for(var s=new Array(x.length-n+w),t=0;t<x.length-n;t+=1)s[t]=x[t+n];return s})(),l={};return l.getAt=function(n){return g[n]},l.getLength=function(){return g.length},l.multiply=function(n){for(var s=new Array(l.getLength()+n.getLength()-1),t=0;t<l.getLength();t+=1)for(var r=0;r<n.getLength();r+=1)s[t+r]^=M.gexp(M.glog(l.getAt(t))+M.glog(n.getAt(r)));return K(s,0)},l.mod=function(n){if(l.getLength()-n.getLength()<0)return l;for(var s=M.glog(l.getAt(0))-M.glog(n.getAt(0)),t=new Array(l.getLength()),r=0;r<l.getLength();r+=1)t[r]=l.getAt(r);for(var r=0;r<n.getLength();r+=1)t[r]^=M.gexp(M.glog(n.getAt(r))+s);return K(t,0).mod(n)},l}var Y=(function(){var x=[[1,26,19],[1,26,16],[1,26,13],[1,26,9],[1,44,34],[1,44,28],[1,44,22],[1,44,16],[1,70,55],[1,70,44],[2,35,17],[2,35,13],[1,100,80],[2,50,32],[2,50,24],[4,25,9],[1,134,108],[2,67,43],[2,33,15,2,34,16],[2,33,11,2,34,12],[2,86,68],[4,43,27],[4,43,19],[4,43,15],[2,98,78],[4,49,31],[2,32,14,4,33,15],[4,39,13,1,40,14],[2,121,97],[2,60,38,2,61,39],[4,40,18,2,41,19],[4,40,14,2,41,15],[2,146,116],[3,58,36,2,59,37],[4,36,16,4,37,17],[4,36,12,4,37,13],[2,86,68,2,87,69],[4,69,43,1,70,44],[6,43,19,2,44,20],[6,43,15,2,44,16],[4,101,81],[1,80,50,4,81,51],[4,50,22,4,51,23],[3,36,12,8,37,13],[2,116,92,2,117,93],[6,58,36,2,59,37],[4,46,20,6,47,21],[7,42,14,4,43,15],[4,133,107],[8,59,37,1,60,38],[8,44,20,4,45,21],[12,33,11,4,34,12],[3,145,115,1,146,116],[4,64,40,5,65,41],[11,36,16,5,37,17],[11,36,12,5,37,13],[5,109,87,1,110,88],[5,65,41,5,66,42],[5,54,24,7,55,25],[11,36,12,7,37,13],[5,122,98,1,123,99],[7,73,45,3,74,46],[15,43,19,2,44,20],[3,45,15,13,46,16],[1,135,107,5,136,108],[10,74,46,1,75,47],[1,50,22,15,51,23],[2,42,14,17,43,15],[5,150,120,1,151,121],[9,69,43,4,70,44],[17,50,22,1,51,23],[2,42,14,19,43,15],[3,141,113,4,142,114],[3,70,44,11,71,45],[17,47,21,4,48,22],[9,39,13,16,40,14],[3,135,107,5,136,108],[3,67,41,13,68,42],[15,54,24,5,55,25],[15,43,15,10,44,16],[4,144,116,4,145,117],[17,68,42],[17,50,22,6,51,23],[19,46,16,6,47,17],[2,139,111,7,140,112],[17,74,46],[7,54,24,16,55,25],[34,37,13],[4,151,121,5,152,122],[4,75,47,14,76,48],[11,54,24,14,55,25],[16,45,15,14,46,16],[6,147,117,4,148,118],[6,73,45,14,74,46],[11,54,24,16,55,25],[30,46,16,2,47,17],[8,132,106,4,133,107],[8,75,47,13,76,48],[7,54,24,22,55,25],[22,45,15,13,46,16],[10,142,114,2,143,115],[19,74,46,4,75,47],[28,50,22,6,51,23],[33,46,16,4,47,17],[8,152,122,4,153,123],[22,73,45,3,74,46],[8,53,23,26,54,24],[12,45,15,28,46,16],[3,147,117,10,148,118],[3,73,45,23,74,46],[4,54,24,31,55,25],[11,45,15,31,46,16],[7,146,116,7,147,117],[21,73,45,7,74,46],[1,53,23,37,54,24],[19,45,15,26,46,16],[5,145,115,10,146,116],[19,75,47,10,76,48],[15,54,24,25,55,25],[23,45,15,25,46,16],[13,145,115,3,146,116],[2,74,46,29,75,47],[42,54,24,1,55,25],[23,45,15,28,46,16],[17,145,115],[10,74,46,23,75,47],[10,54,24,35,55,25],[19,45,15,35,46,16],[17,145,115,1,146,116],[14,74,46,21,75,47],[29,54,24,19,55,25],[11,45,15,46,46,16],[13,145,115,6,146,116],[14,74,46,23,75,47],[44,54,24,7,55,25],[59,46,16,1,47,17],[12,151,121,7,152,122],[12,75,47,26,76,48],[39,54,24,14,55,25],[22,45,15,41,46,16],[6,151,121,14,152,122],[6,75,47,34,76,48],[46,54,24,10,55,25],[2,45,15,64,46,16],[17,152,122,4,153,123],[29,74,46,14,75,47],[49,54,24,10,55,25],[24,45,15,46,46,16],[4,152,122,18,153,123],[13,74,46,32,75,47],[48,54,24,14,55,25],[42,45,15,32,46,16],[20,147,117,4,148,118],[40,75,47,7,76,48],[43,54,24,22,55,25],[10,45,15,67,46,16],[19,148,118,6,149,119],[18,75,47,31,76,48],[34,54,24,34,55,25],[20,45,15,61,46,16]],w=function(n,s){var t={};return t.totalCount=n,t.dataCount=s,t},g={},l=function(n,s){switch(s){case O.L:return x[(n-1)*4+0];case O.M:return x[(n-1)*4+1];case O.Q:return x[(n-1)*4+2];case O.H:return x[(n-1)*4+3];default:return}};return g.getRSBlocks=function(n,s){var t=l(n,s);if(typeof t>\"u\")throw\"bad rs block @ typeNumber:\"+n+\"/errorCorrectionLevel:\"+s;for(var r=t.length/3,h=[],i=0;i<r;i+=1)for(var v=t[i*3+0],_=t[i*3+1],B=t[i*3+2],y=0;y<v;y+=1)h.push(w(_,B));return h},g})(),G=function(){var x=[],w=0,g={};return g.getBuffer=function(){return x},g.getAt=function(l){var n=Math.floor(l/8);return(x[n]>>>7-l%8&1)==1},g.put=function(l,n){for(var s=0;s<n;s+=1)g.putBit((l>>>n-s-1&1)==1)},g.getLengthInBits=function(){return w},g.putBit=function(l){var n=Math.floor(w/8);x.length<=n&&x.push(0),l&&(x[n]|=128>>>w%8),w+=1},g},$=function(x){var w=D.MODE_NUMBER,g=x,l={};l.getMode=function(){return w},l.getLength=function(t){return g.length},l.write=function(t){for(var r=g,h=0;h+2<r.length;)t.put(n(r.substring(h,h+3)),10),h+=3;h<r.length&&(r.length-h==1?t.put(n(r.substring(h,h+1)),4):r.length-h==2&&t.put(n(r.substring(h,h+2)),7))};var n=function(t){for(var r=0,h=0;h<t.length;h+=1)r=r*10+s(t.charAt(h));return r},s=function(t){if(\"0\"<=t&&t<=\"9\")return t.charCodeAt(0)-48;throw\"illegal char :\"+t};return l},W=function(x){var w=D.MODE_ALPHA_NUM,g=x,l={};l.getMode=function(){return w},l.getLength=function(s){return g.length},l.write=function(s){for(var t=g,r=0;r+1<t.length;)s.put(n(t.charAt(r))*45+n(t.charAt(r+1)),11),r+=2;r<t.length&&s.put(n(t.charAt(r)),6)};var n=function(s){if(\"0\"<=s&&s<=\"9\")return s.charCodeAt(0)-48;if(\"A\"<=s&&s<=\"Z\")return s.charCodeAt(0)-65+10;switch(s){case\" \":return 36;case\"$\":return 37;case\"%\":return 38;case\"*\":return 39;case\"+\":return 40;case\"-\":return 41;case\".\":return 42;case\"/\":return 43;case\":\":return 44;default:throw\"illegal char :\"+s}};return l},V=function(x){var w=D.MODE_8BIT_BYTE,g=x,l=P.stringToBytes(x),n={};return n.getMode=function(){return w},n.getLength=function(s){return l.length},n.write=function(s){for(var t=0;t<l.length;t+=1)s.put(l[t],8)},n},q=function(x){var w=D.MODE_KANJI,g=x,l=P.stringToBytesFuncs.SJIS;if(!l)throw\"sjis not supported.\";(function(t,r){var h=l(t);if(h.length!=2||(h[0]<<8|h[1])!=r)throw\"sjis not supported.\"})(\"\\u53CB\",38726);var n=l(x),s={};return s.getMode=function(){return w},s.getLength=function(t){return~~(n.length/2)},s.write=function(t){for(var r=n,h=0;h+1<r.length;){var i=(255&r[h])<<8|255&r[h+1];if(33088<=i&&i<=40956)i-=33088;else if(57408<=i&&i<=60351)i-=49472;else throw\"illegal char at \"+(h+1)+\"/\"+i;i=(i>>>8&255)*192+(i&255),t.put(i,13),h+=2}if(h<r.length)throw\"illegal char at \"+(h+1)},s},j=function(){var x=[],w={};return w.writeByte=function(g){x.push(g&255)},w.writeShort=function(g){w.writeByte(g),w.writeByte(g>>>8)},w.writeBytes=function(g,l,n){l=l||0,n=n||g.length;for(var s=0;s<n;s+=1)w.writeByte(g[s+l])},w.writeString=function(g){for(var l=0;l<g.length;l+=1)w.writeByte(g.charCodeAt(l))},w.toByteArray=function(){return x},w.toString=function(){var g=\"\";g+=\"[\";for(var l=0;l<x.length;l+=1)l>0&&(g+=\",\"),g+=x[l];return g+=\"]\",g},w},z=function(){var x=0,w=0,g=0,l=\"\",n={},s=function(r){l+=String.fromCharCode(t(r&63))},t=function(r){if(!(r<0)){if(r<26)return 65+r;if(r<52)return 97+(r-26);if(r<62)return 48+(r-52);if(r==62)return 43;if(r==63)return 47}throw\"n:\"+r};return n.writeByte=function(r){for(x=x<<8|r&255,w+=8,g+=1;w>=6;)s(x>>>w-6),w-=6},n.flush=function(){if(w>0&&(s(x<<6-w),x=0,w=0),g%3!=0)for(var r=3-g%3,h=0;h<r;h+=1)l+=\"=\"},n.toString=function(){return l},n},rr=function(x){var w=x,g=0,l=0,n=0,s={};s.read=function(){for(;n<8;){if(g>=w.length){if(n==0)return-1;throw\"unexpected end of file./\"+n}var r=w.charAt(g);if(g+=1,r==\"=\")return n=0,-1;if(r.match(/^\\s$/))continue;l=l<<6|t(r.charCodeAt(0)),n+=6}var h=l>>>n-8&255;return n-=8,h};var t=function(r){if(65<=r&&r<=90)return r-65;if(97<=r&&r<=122)return r-97+26;if(48<=r&&r<=57)return r-48+52;if(r==43)return 62;if(r==47)return 63;throw\"c:\"+r};return s},tr=function(x,w){var g=x,l=w,n=new Array(x*w),s={};s.setPixel=function(i,v,_){n[v*g+i]=_},s.write=function(i){i.writeString(\"GIF87a\"),i.writeShort(g),i.writeShort(l),i.writeByte(128),i.writeByte(0),i.writeByte(0),i.writeByte(0),i.writeByte(0),i.writeByte(0),i.writeByte(255),i.writeByte(255),i.writeByte(255),i.writeString(\",\"),i.writeShort(0),i.writeShort(0),i.writeShort(g),i.writeShort(l),i.writeByte(0);var v=2,_=r(v);i.writeByte(v);for(var B=0;_.length-B>255;)i.writeByte(255),i.writeBytes(_,B,255),B+=255;i.writeByte(_.length-B),i.writeBytes(_,B,_.length-B),i.writeByte(0),i.writeString(\";\")};var t=function(i){var v=i,_=0,B=0,y={};return y.write=function(T,E){if(T>>>E)throw\"length over\";for(;_+E>=8;)v.writeByte(255&(T<<_|B)),E-=8-_,T>>>=8-_,B=0,_=0;B=T<<_|B,_=_+E},y.flush=function(){_>0&&v.writeByte(B)},y},r=function(i){for(var v=1<<i,_=(1<<i)+1,B=i+1,y=h(),T=0;T<v;T+=1)y.add(String.fromCharCode(T));y.add(String.fromCharCode(v)),y.add(String.fromCharCode(_));var E=j(),N=t(E);N.write(v,B);var m=0,U=String.fromCharCode(n[m]);for(m+=1;m<n.length;){var H=String.fromCharCode(n[m]);m+=1,y.contains(U+H)?U=U+H:(N.write(y.indexOf(U),B),y.size()<4095&&(y.size()==1<<B&&(B+=1),y.add(U+H)),U=H)}return N.write(y.indexOf(U),B),N.write(_,B),N.flush(),E.toByteArray()},h=function(){var i={},v=0,_={};return _.add=function(B){if(_.contains(B))throw\"dup key:\"+B;i[B]=v,v+=1},_.size=function(){return v},_.indexOf=function(B){return i[B]},_.contains=function(B){return typeof i[B]<\"u\"},_};return s},er=function(x,w,g){for(var l=tr(x,w),n=0;n<w;n+=1)for(var s=0;s<x;s+=1)l.setPixel(s,n,g(s,n));var t=j();l.write(t);for(var r=z(),h=t.toByteArray(),i=0;i<h.length;i+=1)r.writeByte(h[i]);return r.flush(),\"data:image/gif;base64,\"+r};return P})();(function(){qrcode.stringToBytesFuncs[\"UTF-8\"]=function(P){function D(O){for(var L=[],k=0;k<O.length;k++){var M=O.charCodeAt(k);M<128?L.push(M):M<2048?L.push(192|M>>6,128|M&63):M<55296||M>=57344?L.push(224|M>>12,128|M>>6&63,128|M&63):(k++,M=65536+((M&1023)<<10|O.charCodeAt(k)&1023),L.push(240|M>>18,128|M>>12&63,128|M>>6&63,128|M&63))}return L}return D(P)}})(),(function(P){typeof define==\"function\"&&define.amd?define([],P):typeof exports==\"object\"&&(module.exports=P())})(function(){return qrcode});</script>\n<script>\n(function () {\n  'use strict';\n\n  // ==================== 工具函数 ====================\n  function escapeHtml(str) {\n    if (str === null || str === undefined) return '';\n    return String(str)\n      .replace(/&/g, '&amp;')\n      .replace(/</g, '&lt;')\n      .replace(/>/g, '&gt;')\n      .replace(/\"/g, '&quot;')\n      .replace(/'/g, '&#39;');\n  }\n\n  function scrub(v,n){v=String(v==null?'':v);var o='';for(var i=0;i<v.length&&o.length<(n||80);i++){var c=v.charCodeAt(i);o+=(c<32||c===127)?' ':v[i];}return o.replace(/\\s+/g,' ').trim();}\n  function scrubHost(v){return String(v==null?'':v).replace(/[^A-Za-z0-9._:-]/g,'').slice(0,253);}\n  function scrubNum(v,d){var m=String(v==null?'':v).match(/\\d+/);return m?m[0]:d;}\n\n  function flagEmoji(code) {\n    if (!code) return '🌐';\n    const cc = String(code).toUpperCase();\n    if (!/^[A-Z]{2}$/.test(cc)) return '🌐';\n    const points = Array.from(cc).map((c) => 127397 + c.charCodeAt(0));\n    return String.fromCodePoint.apply(String, points);\n  }\n\n  function formatSpeed(bps) {\n    const mbps = bps / 1e6;\n    if (mbps >= 100) return mbps.toFixed(0) + ' Mbps';\n    return mbps.toFixed(1) + ' Mbps';\n  }\n\n  function formatBytes(bytes) {\n    const units = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'];\n    let v = Number(bytes) || 0;\n    let i = 0;\n    while (v >= 1024 && i < units.length - 1) {\n      v /= 1024;\n      i++;\n    }\n    return (v >= 100 ? v.toFixed(0) : v.toFixed(1)) + ' ' + units[i];\n  }\n\n  function formatDuration(ms) {\n    const totalMinutes = Math.floor((Number(ms) || 0) / 60000);\n    const days = Math.floor(totalMinutes / 1440);\n    const hours = Math.floor((totalMinutes % 1440) / 60);\n    const minutes = totalMinutes % 60;\n    if (days > 0) return days + ' 天 ' + hours + ' 小时';\n    if (hours > 0) return hours + ' 小时 ' + minutes + ' 分钟';\n    return minutes + ' 分钟';\n  }\n\n  function formatNumber(n) {\n    return Number(n || 0).toLocaleString('zh-CN');\n  }\n\n  function tierOf(v) {\n    const n = Number(v) || 0;\n    if (n < 50) return 'fast';\n    if (n < 100) return 'mid';\n    if (n < 150) return 'warm';\n    return 'slow';\n  }\n\n  function qualityBadge(q) {\n    if (!q) return '<span class=\"q-badge q-na\" title=\"暂无风险数据\">—</span>';\n    var cls = q.grade === 'clean' ? 'q-good' : (q.grade === 'mid' ? 'q-mid' : 'q-bad');\n    var tip = '纯净度' + q.clean + ' / 风险' + q.risk + (q.proxy ? ' · 已知代理' : '') + (q.hosting ? ' · 机房' : '') + (q.mobile ? ' · 移动' : '') + ' · ' + (q.isp || '');\n    return '<span class=\"q-badge ' + cls + '\" title=\"' + escapeHtml(tip) + '\">' + q.clean + '</span>';\n  }\n\n  function keyOf(server) {\n    return server.hostName + '|' + server.ip;\n  }\n\n  function safeDecodeBase64(b64) {\n    try {\n      const cleaned = String(b64 || '').replace(/\\s+/g, '');\n      const binary = atob(cleaned);\n      const bytes = new Uint8Array(binary.length);\n      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);\n      return new TextDecoder('utf-8').decode(bytes);\n    } catch (err) {\n      return '# 无法解码该节点的配置数据: ' + err.message;\n    }\n  }\n\n  // ==================== OpenVPN 配置解析 ====================\n  function parseOvpnConfig(raw) {\n    const lines = raw.split(/\\r\\n|\\r|\\n/);\n    const result = {\n      remoteHost: null, remotePort: null, proto: null,\n      cipher: null, auth: null, compLzo: null, dev: null,\n      ca: null, cert: null, key: null, tlsCrypt: null, tlsAuth: null,\n      keyDirection: null, authUserPass: false, mtu: null,\n      ping: null, pingRestart: null,\n    };\n\n    let block = null;\n    let blockLines = [];\n    const blockTagMap = {\n      '<ca>': 'ca', '</ca>': 'ca',\n      '<cert>': 'cert', '</cert>': 'cert',\n      '<key>': 'key', '</key>': 'key',\n      '<tls-crypt>': 'tlsCrypt', '</tls-crypt>': 'tlsCrypt',\n      '<tls-auth>': 'tlsAuth', '</tls-auth>': 'tlsAuth',\n    };\n\n    for (const rawLine of lines) {\n      const trimmed = rawLine.trim();\n\n      if (Object.prototype.hasOwnProperty.call(blockTagMap, trimmed)) {\n        const isClose = trimmed.indexOf('</') === 0;\n        const key = blockTagMap[trimmed];\n        if (!isClose) {\n          block = key;\n          blockLines = [];\n        } else {\n          result[key] = blockLines.join('\\n').trim();\n          block = null;\n        }\n        continue;\n      }\n\n      if (block) {\n        blockLines.push(rawLine.replace(/\\r$/, ''));\n        continue;\n      }\n\n      if (!trimmed || trimmed.charAt(0) === '#' || trimmed.charAt(0) === ';') continue;\n\n      const spaceIdx = trimmed.indexOf(' ');\n      const directive = (spaceIdx === -1 ? trimmed : trimmed.slice(0, spaceIdx)).toLowerCase();\n      const args = spaceIdx === -1 ? '' : trimmed.slice(spaceIdx + 1).trim();\n\n      switch (directive) {\n        case 'remote': {\n          const p = args.split(/\\s+/);\n          result.remoteHost = p[0];\n          if (p[1]) result.remotePort = p[1];\n          break;\n        }\n        case 'proto': {\n          const p = args.toLowerCase();\n          if (p.indexOf('tcp') === 0) result.proto = 'tcp';\n          else if (p.indexOf('udp') === 0) result.proto = 'udp';\n          break;\n        }\n        case 'port':\n          if (!result.remotePort) result.remotePort = args.trim();\n          break;\n        case 'cipher':\n          result.cipher = args.trim();\n          break;\n        case 'data-ciphers':\n          if (!result.cipher) result.cipher = args.split(':')[0].trim();\n          break;\n        case 'auth':\n          result.auth = args.trim();\n          break;\n        case 'comp-lzo':\n          result.compLzo = args.trim() || 'yes';\n          break;\n        case 'dev':\n        case 'dev-type': {\n          const d = args.toLowerCase();\n          if (d.indexOf('tun') === 0) result.dev = 'tun';\n          else if (d.indexOf('tap') === 0) result.dev = 'tap';\n          break;\n        }\n        case 'key-direction':\n          result.keyDirection = args.trim();\n          break;\n        case 'auth-user-pass':\n          result.authUserPass = true;\n          break;\n        case 'tun-mtu':\n        case 'link-mtu':\n          if (!result.mtu) result.mtu = args.trim();\n          break;\n        case 'ping':\n          result.ping = args.trim();\n          break;\n        case 'ping-restart':\n          result.pingRestart = args.trim();\n          break;\n        case 'keepalive': {\n          // keepalive <ping> <ping-restart> 是 ping/ping-restart 的简写指令\n          const p = args.split(/\\s+/);\n          if (p[0]) result.ping = p[0];\n          if (p[1]) result.pingRestart = p[1];\n          break;\n        }\n        default:\n          break;\n      }\n    }\n    return result;\n  }\n\n  // ==================== Mihomo openvpn 配置段生成 ====================\n  const SUPPORTED_CIPHERS = ['AES-128-GCM', 'AES-256-GCM', 'AES-128-CBC', 'AES-256-CBC', 'CHACHA20-POLY1305'];\n  const SUPPORTED_AUTH = ['MD5', 'SHA1', 'SHA256', 'SHA384', 'SHA512'];\n\n  function yamlQuote(str) {\n    return '\"' + String(str).replace(/\\\\/g, '\\\\\\\\').replace(/\"/g, '\\\\\"') + '\"';\n  }\n\n  function yamlBlock(value, indent) {\n    const pad = ' '.repeat(indent);\n    return String(value).replace(/\\r\\n/g, '\\n').split('\\n').map((l) => pad + l).join('\\n');\n  }\n\n  function buildMihomoProxySegment(server, parsed) {\n    const warnings = [];\n    const lines = [];\n    const name = `VPNGate-${scrub(server.countryShort || '??', 4)}-${scrubHost(server.ip)}`;\n\n    lines.push(`- name: ${yamlQuote(name)}`);\n    lines.push(`  type: openvpn`);\n    lines.push(`  server: ${scrubHost(parsed.remoteHost || server.ip)}`);\n    lines.push(`  port: ${scrubNum(parsed.remotePort, 1194)}`);\n\n    const proto = parsed.proto || 'udp';\n    lines.push(`  proto: ${proto}`);\n    // 注意: 这里的 udp 和上面的 proto 是两个完全不同的字段。\n    // proto 指隧道本身连接服务器所用的传输协议(对应 .ovpn 里的 proto 指令);\n    // udp 是 mihomo 所有代理类型通用的字段,表示\"是否允许 UDP 应用流量(DNS/游戏/QUIC等)通过该节点转发\"。\n    // OpenVPN 建立的是完整的 TUN 隧道,一旦连接建立,不论 proto 是 tcp 还是 udp,隧道内都能正常承载 UDP 应用流量,\n    // 因此这里恒为 true,不应跟随 proto 变化(这是早前版本的一个错误,已修正)。\n    lines.push(`  udp: true`);\n\n    if (parsed.authUserPass) {\n      lines.push(`  # 该配置需要用户名/密码认证 (auth-user-pass),请自行填写凭据`);\n      lines.push(`  # username: \"your-username\"`);\n      lines.push(`  # password: \"your-password\"`);\n    }\n\n    if (parsed.cipher) {\n      if (SUPPORTED_CIPHERS.indexOf(parsed.cipher.toUpperCase()) === -1) {\n        warnings.push(`原始 cipher \"${parsed.cipher}\" 不在 mihomo 已知支持列表(${SUPPORTED_CIPHERS.join('/')})中,请留意兼容性`);\n      }\n      lines.push(`  cipher: ${scrub(parsed.cipher, 40)}`);\n    }\n    if (parsed.auth) {\n      if (SUPPORTED_AUTH.indexOf(parsed.auth.toUpperCase()) === -1) {\n        warnings.push(`原始 auth \"${parsed.auth}\" 不在 mihomo 已知支持列表(${SUPPORTED_AUTH.join('/')})中,请留意兼容性`);\n      }\n      lines.push(`  auth: ${scrub(parsed.auth, 20)}`);\n    }\n\n    if (parsed.ca) {\n      lines.push(`  ca: |`);\n      lines.push(yamlBlock(parsed.ca, 4));\n    } else {\n      warnings.push('未在原始配置中找到 <ca> 证书块,而 mihomo 要求必须提供 ca 字段,请检查该节点配置');\n    }\n\n    if (parsed.cert) {\n      lines.push(`  cert: |`);\n      lines.push(yamlBlock(parsed.cert, 4));\n    }\n    if (parsed.key) {\n      lines.push(`  key: |`);\n      lines.push(yamlBlock(parsed.key, 4));\n    }\n    if (!parsed.cert && !parsed.key && !parsed.authUserPass) {\n      warnings.push('未找到客户端证书(cert/key),也未启用 auth-user-pass,请确认该节点的认证方式');\n    }\n\n    if (parsed.tlsCrypt) {\n      lines.push(`  tls-crypt: |`);\n      lines.push(yamlBlock(parsed.tlsCrypt, 4));\n    } else if (parsed.tlsAuth) {\n      lines.push(`  # 注意: 原配置使用的是 tls-auth(独立 HMAC 签名密钥${parsed.keyDirection ? ', key-direction ' + parsed.keyDirection : ''}),而非 tls-crypt`);\n      lines.push(`  # mihomo 文档目前只公开 tls-crypt 字段,以下为尽力映射,如连接异常请对照最新 mihomo 文档核实`);\n      lines.push(`  tls-crypt: |`);\n      lines.push(yamlBlock(parsed.tlsAuth, 4));\n      warnings.push('原始配置使用 tls-auth 而非 tls-crypt,已尽力映射,请手动确认兼容性');\n    }\n\n    if (parsed.compLzo) {\n      lines.push(`  comp-lzo: ${/^(yes|no|adaptive)$/i.test(parsed.compLzo) ? parsed.compLzo : 'yes'}`);\n    }\n\n    const dev = parsed.dev || 'tun';\n    if (dev === 'tap') {\n      warnings.push('原始配置使用 dev tap(二层网桥模式),mihomo 目前仅支持 tun,该节点可能无法通过 mihomo 使用');\n    }\n    // dev 字段不再写入配置: mihomo 只支持 tun 且这本身就是默认值,显式声明没有意义\n\n    if (parsed.mtu) lines.push(`  mtu: ${scrubNum(parsed.mtu, 1500)}`);\n    if (parsed.ping) lines.push(`  ping: ${scrubNum(parsed.ping, 10)}`);\n    if (parsed.pingRestart) lines.push(`  ping-restart: ${scrubNum(parsed.pingRestart, 60)}`);\n\n    return { yaml: lines.join('\\n'), warnings, name };\n  }\n\n  // ==================== 应用状态 ====================\n  const state = {\n    servers: [],\n    filtered: [],\n    search: '',\n    country: '',\n    sortValue: 'score-desc',\n    selected: new Set(),\n    updatedAt: null,\n  };\n\n  const el = (id) => document.getElementById(id);\n\n  // ==================== 数据获取 ====================\n  async function fetchServers(force) {\n    el('refreshBtn').disabled = true;\n    el('statusText').textContent = force ? '正在强制刷新…' : '正在连接 vpngate.net…';\n    hideBanner();\n    try {\n      const res = await fetch('/api/servers' + (force ? '?refresh=1' : ''), { cache: 'no-store' });\n      const data = await res.json();\n      if (!res.ok || data.error) {\n        throw new Error(data.message || ('HTTP ' + res.status));\n      }\n      state.servers = (data.servers || []).map((s) => {\n        try {\n          const raw = safeDecodeBase64(s.configDataBase64);\n          s.detectedProto = parseOvpnConfig(raw).proto || 'udp';\n        } catch (err) {\n          s.detectedProto = 'udp';\n        }\n        return s;\n      });\n      state.updatedAt = data.updatedAt;\n      state.selected.clear();\n      populateCountryOptions();\n      applyFiltersAndRender();\n      const timeStr = state.updatedAt ? new Date(state.updatedAt).toLocaleString('zh-CN') : '未知';\n      el('statusText').innerHTML = '<span class=\"dot-ok\">●</span> 已连接 · 共 ' + state.servers.length + ' 个节点 · 更新于 ' + escapeHtml(timeStr);\n      el('loadingRow').hidden = true;\n      el('listHead').hidden = state.servers.length === 0;\n    } catch (err) {\n      el('statusText').innerHTML = '<span class=\"dot-bad\">●</span> 连接失败';\n      el('loadingRow').hidden = true;\n      showBanner('无法获取 vpngate.net 的节点列表: ' + escapeHtml(err.message) + '。这可能是网络问题或该站点暂时无法访问,请稍后点击右上角\"刷新\"重试。');\n    } finally {\n      el('refreshBtn').disabled = false;\n      updateFixedOffsets();\n    }\n  }\n\n  function showBanner(html) {\n    const b = el('banner');\n    b.innerHTML = html;\n    b.hidden = false;\n  }\n  function hideBanner() {\n    el('banner').hidden = true;\n  }\n\n  // ==================== 筛选 / 排序 / 渲染 ====================\n  function populateCountryOptions() {\n    const counts = new Map();\n    state.servers.forEach((s) => {\n      const key = s.countryShort || '??';\n      const cur = counts.get(key) || { label: s.countryLong || key, count: 0 };\n      cur.count++;\n      counts.set(key, cur);\n    });\n    const entries = Array.from(counts.entries()).sort((a, b) => a[1].label.localeCompare(b[1].label));\n    const select = el('countrySelect');\n    const prevValue = select.value;\n    select.innerHTML = '<option value=\"\">全部国家 (' + state.servers.length + ')</option>';\n    entries.forEach(([code, info]) => {\n      const opt = document.createElement('option');\n      opt.value = code;\n      opt.textContent = flagEmoji(code) + ' ' + info.label + ' (' + info.count + ')';\n      select.appendChild(opt);\n    });\n    select.value = prevValue && counts.has(prevValue) ? prevValue : '';\n    state.country = select.value;\n  }\n\n  function applyFiltersAndRender() {\n    const q = state.search.trim().toLowerCase();\n    let list = state.servers.filter((s) => {\n      if (state.country && s.countryShort !== state.country) return false;\n      if (!q) return true;\n      return (\n        (s.hostName || '').toLowerCase().indexOf(q) !== -1 ||\n        (s.ip || '').toLowerCase().indexOf(q) !== -1 ||\n        (s.countryLong || '').toLowerCase().indexOf(q) !== -1 ||\n        (s.countryShort || '').toLowerCase().indexOf(q) !== -1 ||\n        (s.operator || '').toLowerCase().indexOf(q) !== -1\n      );\n    });\n\n    const [sortKey, sortDir] = state.sortValue.split('-');\n    const dir = sortDir === 'asc' ? 1 : -1;\n    list = list.slice().sort((a, b) => {\n      const qv=(x)=>sortKey==='clean'?(Number(x.quality&&x.quality.clean)||0):(Number(x[sortKey])||0);\n      const ka = qv(a);\n      const kb = qv(b);\n      if (ka < kb) return -1 * dir;\n      if (ka > kb) return 1 * dir;\n      return 0;\n    });\n\n    state.filtered = list;\n    renderList();\n    updateCounts();\n  }\n\n  function renderList() {\n    const html = state.filtered.map((s) => renderRow(s)).join('');\n    el('list').innerHTML = html;\n    el('emptyState').hidden = state.filtered.length !== 0;\n  }\n\n  const SPEED_BAR_MAX_MBPS = 1000; // 速度条固定刻度: 0-1000 Mbps,超过按满格显示\n  function speedBarPercent(bps) {\n    const mbps = (Number(bps) || 0) / 1e6;\n    return Math.max(2, Math.min(100, Math.round((mbps / SPEED_BAR_MAX_MBPS) * 100)));\n  }\n\n  function renderRow(s) {\n    const k = keyOf(s);\n    const checked = state.selected.has(k) ? 'checked' : '';\n    const pingTierName = tierOf(s.ping);\n    const sessionsTierName = tierOf(s.numSessions);\n    const speedPct = speedBarPercent(s.speed);\n    const hostSafe = escapeHtml(s.hostName);\n    const ipSafe = escapeHtml(s.ip);\n    const opSafe = escapeHtml(s.operator || '—');\n    const msgSafe = escapeHtml(s.message || '—');\n    const countryLabel = escapeHtml(s.countryLong || s.countryShort || '未知');\n    const proto = (s.detectedProto === 'tcp') ? 'tcp' : 'udp';\n\n    return (\n      '<div class=\"row row-body\" data-key=\"' + escapeHtml(k) + '\">' +\n        '<span class=\"cell cell-checkbox\"><input type=\"checkbox\" class=\"row-check\" data-key=\"' + escapeHtml(k) + '\" ' + checked + ' /></span>' +\n        '<span class=\"cell cell-country\" data-label=\"国家\" title=\"' + countryLabel + '\">' + flagEmoji(s.countryShort) + ' ' + escapeHtml(s.countryShort || '??') + '</span>' +\n        '<span class=\"cell cell-host\" data-label=\"主机/IP\">' +\n          '<span class=\"ip\">' + ipSafe + '</span>' +\n          '<span class=\"hostname\">' + hostSafe + '</span>' +\n        '</span>' +\n        '<span class=\"cell cell-score\" data-label=\"评分\">' + formatNumber(s.score) + '</span>' +\n        '<span class=\"cell cell-clean\" data-label=\"纯净度\">' + qualityBadge(s.quality) + '</span>' +\n        '<span class=\"cell cell-ping\" data-label=\"Ping\"><span class=\"ping-dot ' + pingTierName + '\"></span>' + formatNumber(s.ping) + ' ms</span>' +\n        '<span class=\"cell\" data-label=\"速度\">' +\n          '<span class=\"speed-wrap\">' +\n            '<span class=\"speed-label\">' + formatSpeed(s.speed) + '</span>' +\n            '<span class=\"speed-track\"><span class=\"speed-fill\" style=\"width:' + speedPct + '%\"></span></span>' +\n          '</span>' +\n        '</span>' +\n        '<span class=\"cell cell-sessions\" data-label=\"在线会话\"><span class=\"tier-badge ' + sessionsTierName + '\">' + formatNumber(s.numSessions) + '</span></span>' +\n        '<span class=\"cell cell-uptime\" data-label=\"运行时间\">' + formatDuration(s.uptime) + '</span>' +\n        '<span class=\"cell cell-users\" data-label=\"累积用户数\">' + formatNumber(s.totalUsers) + '</span>' +\n        '<span class=\"cell cell-traffic\" data-label=\"累积流量\">' + formatBytes(s.totalTraffic) + '</span>' +\n        '<span class=\"cell cell-operator\" data-label=\"运营者\" title=\"' + opSafe + '\">' + opSafe + '</span>' +\n        '<span class=\"cell cell-message\" data-label=\"说明\" title=\"' + msgSafe + '\">' + msgSafe + '</span>' +\n        '<span class=\"cell cell-protocol\" data-label=\"协议\"><span class=\"proto-badge proto-' + proto + '\">' + proto.toUpperCase() + '</span></span>' +\n        '<span class=\"cell cell-actions\" data-label=\"\">' +\n          '<button class=\"btn btn-sm view-ovpn-btn\" data-key=\"' + escapeHtml(k) + '\">OpenVPN</button>' +\n          '<button class=\"btn btn-sm view-mihomo-btn\" data-key=\"' + escapeHtml(k) + '\">Mihomo</button>' +\n        '</span>' +\n      '</div>'\n    );\n  }\n\n  function updateCounts() {\n    el('countBadge').textContent = state.filtered.length + ' 个节点' + (state.filtered.length !== state.servers.length ? ' (共 ' + state.servers.length + ')' : '');\n    const selCount = state.selected.size;\n    const bulkBtn = el('bulkExportBtn');\n    bulkBtn.textContent = '批量导出 Mihomo (' + selCount + ')';\n    bulkBtn.disabled = selCount === 0;\n\n    const allChecked = state.filtered.length > 0 && state.filtered.every((s) => state.selected.has(keyOf(s)));\n    el('selectAllCheckbox').checked = allChecked;\n  }\n\n  // ==================== 弹窗:节点详情 ====================\n  function showModal(id) {\n    el(id).hidden = false;\n  }\n  function hideModal(id) {\n    el(id).hidden = true;\n  }\n\n  function renderWarnings(targetId, warnings) {\n    const box = el(targetId);\n    if (!warnings || warnings.length === 0) {\n      box.hidden = true;\n      box.innerHTML = '';\n      return;\n    }\n    box.hidden = false;\n    box.innerHTML = '⚠️ 转换提示<ul>' + warnings.map((w) => '<li>' + escapeHtml(w) + '</li>').join('') + '</ul>';\n  }\n\n  function openDetailModal(server, initialTab) {\n    const raw = safeDecodeBase64(server.configDataBase64);\n    const parsed = parseOvpnConfig(raw);\n    const { yaml, warnings } = buildMihomoProxySegment(server, parsed);\n\n    el('modalTitle').textContent = flagEmoji(server.countryShort) + ' ' + (server.countryLong || server.countryShort || '未知地区');\n    el('modalSub').textContent = server.hostName + ' · ' + server.ip;\n\n    el('ovpnText').value = raw;\n    el('mihomoText').value = yamlBlock(yaml, 2);\n    renderWarnings('mihomoWarnings', warnings);\n\n    switchTab(initialTab || 'ovpn');\n    showModal('modalOverlay');\n  }\n\n  function switchTab(tab) {\n    document.querySelectorAll('#modalOverlay .tab').forEach((btn) => {\n      btn.classList.toggle('active', btn.getAttribute('data-tab') === tab);\n    });\n    el('tabOvpn').classList.toggle('active', tab === 'ovpn');\n    el('tabMihomo').classList.toggle('active', tab === 'mihomo');\n  }\n\n  // ==================== 每国择优(L1: 非 JP 每国各 1 个, 对齐后端 /sub?mode=merged) ====================\n  function perCountryPick() {\n    const MIN_SPEED = 2 * 1e6, MAX_PING = 300, MIN_CLEAN = 15, MAXC = 20;\n    const cand = [];\n    for (const s of state.servers) {\n      const cc = (s.countryShort || '').toUpperCase();\n      if (!cc || cc === 'JP') continue;\n      if (s.speed && s.speed < MIN_SPEED) continue;\n      if (s.ping > 0 && s.ping > MAX_PING) continue;\n      if (s.quality && s.quality.clean < MIN_CLEAN) continue;\n      let p = null;\n      try { p = parseOvpnConfig(safeDecodeBase64(s.configDataBase64)); } catch (e) { p = null; }\n      if (!p || !p.ca) continue;\n      cand.push(s);\n    }\n    const pv = (x) => (x.ping > 0 ? x.ping : 99999);\n    const cv = (x) => (x.quality ? Number(x.quality.clean) || 0 : 50);\n    cand.sort((a, b) => b.score - a.score || pv(a) - pv(b) || b.speed - a.speed || cv(b) - cv(a));\n    const byCc = new Map(), seenIp = new Set();\n    for (const s of cand) {\n      const cc = (s.countryShort || '').toUpperCase();\n      if (byCc.has(cc) || seenIp.has(s.ip)) continue;\n      byCc.set(cc, s); seenIp.add(s.ip);\n    }\n    let arr = Array.from(byCc.values());\n    arr.sort((a, b) => b.score - a.score || b.speed - a.speed || pv(a) - pv(b));\n    return arr.slice(0, MAXC);\n  }\n\n  function applyPerCountry() {\n    const pick = perCountryPick();\n    if (!pick.length) { showToast('当前没有符合 L1 宽松条件的其他国家节点', 'error'); return; }\n    state.search = ''; el('searchInput').value = '';\n    el('countrySelect').value = ''; state.country = '';\n    state.selected.clear();\n    pick.forEach((s) => state.selected.add(keyOf(s)));\n    applyFiltersAndRender();\n    showToast('已为 ' + pick.length + ' 个国家各选 1 个最优节点(L1 宽松)', 'success');\n    openBulkModal();\n  }\n\n  // ==================== 弹窗:批量导出 ====================\n  function openBulkModal() {\n    const selectedServers = state.servers.filter((s) => state.selected.has(keyOf(s)));\n    if (selectedServers.length === 0) {\n      showToast('请先勾选至少一个节点', 'error');\n      return;\n    }\n    const allWarnings = [];\n    const segments = selectedServers.map((s) => {\n      const raw = safeDecodeBase64(s.configDataBase64);\n      const parsed = parseOvpnConfig(raw);\n      const { yaml, warnings } = buildMihomoProxySegment(s, parsed);\n      warnings.forEach((w) => allWarnings.push('[' + s.countryShort + ' ' + s.ip + '] ' + w));\n      return yaml;\n    });\n    const full = 'proxies:\\n' + segments.map((seg) => yamlBlock(seg, 2)).join('\\n');\n    el('bulkSub').textContent = '已选 ' + selectedServers.length + ' 个节点';\n    el('bulkText').value = full;\n    renderWarnings('bulkWarnings', allWarnings);\n    showModal('bulkModalOverlay');\n  }\n\n  // ==================== 剪贴板 / 下载 / 提示 ====================\n  function legacyCopy(text) {\n    const ta = document.createElement('textarea');\n    ta.value = text;\n    ta.style.position = 'fixed';\n    ta.style.opacity = '0';\n    document.body.appendChild(ta);\n    ta.focus();\n    ta.select();\n    document.execCommand('copy');\n    document.body.removeChild(ta);\n  }\n\n  async function copyText(text, successMsg) {\n    try {\n      if (navigator.clipboard && window.isSecureContext) {\n        await navigator.clipboard.writeText(text);\n      } else {\n        legacyCopy(text);\n      }\n      showToast(successMsg || '已复制到剪贴板', 'success');\n    } catch (err) {\n      try {\n        legacyCopy(text);\n        showToast(successMsg || '已复制到剪贴板', 'success');\n      } catch (err2) {\n        showToast('复制失败,请手动选择文本复制', 'error');\n      }\n    }\n  }\n\n  function downloadText(filename, text) {\n    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });\n    const url = URL.createObjectURL(blob);\n    const a = document.createElement('a');\n    a.href = url;\n    a.download = filename;\n    document.body.appendChild(a);\n    a.click();\n    document.body.removeChild(a);\n    setTimeout(() => URL.revokeObjectURL(url), 1000);\n    showToast('已下载 ' + filename, 'success');\n  }\n\n  function showToast(msg, type) {\n    const container = el('toastContainer');\n    const item = document.createElement('div');\n    item.className = 'toast ' + (type === 'error' ? 'toast-error' : 'toast-success');\n    item.textContent = msg;\n    container.appendChild(item);\n    requestAnimationFrame(() => item.classList.add('show'));\n    setTimeout(() => {\n      item.classList.remove('show');\n      setTimeout(() => item.remove(), 300);\n    }, 2800);\n  }\n\n  // ==================== 订阅与导入 ====================\n  const SUB_PRESETS = {\n    default: { n: null, cc: '', proto: null, sort: null, min: null, clean: false },\n    jp: { n: null, cc: 'JP', proto: null, sort: 'clean', min: null, clean: true },\n    clean: { n: null, cc: '', proto: null, sort: 'clean', min: null, clean: true },\n    global: { n: 20, cc: '', proto: 'any', sort: 'score', min: 0, clean: false },\n  };\n\n  function buildSubUrl(o) {\n    const p = new URLSearchParams();\n    if (o.n != null) p.set('n', String(o.n));\n    if (o.cc) p.set('cc', o.cc);\n    if (o.proto) p.set('proto', o.proto);\n    if (o.sort) p.set('sort', o.sort);\n    if (o.min != null) p.set('min', String(o.min));\n    if (o.clean) p.set('clean', '1');\n    const qs = p.toString();\n    return location.origin + '/sub' + (qs ? '?' + qs : '');\n  }\n\n  function syncSubUrl() {\n    const o = {\n      n: Math.max(1, Math.min(30, parseInt(el('subN').value, 10) || 8)),\n      cc: el('subCc').value,\n      proto: el('subProto').value,\n      sort: el('subSort').value,\n      min: Math.max(0, parseInt(el('subMin').value, 10) || 0),\n      clean: el('subClean').checked,\n    };\n    el('subUrl').value = buildSubUrl(o);\n  }\n\n  function applySubPreset(name) {\n    const o = SUB_PRESETS[name] || SUB_PRESETS.default;\n    el('subN').value = o.n != null ? o.n : 8;\n    el('subCc').value = o.cc;\n    el('subProto').value = o.proto || 'tcp';\n    el('subSort').value = o.sort || 'score';\n    el('subMin').value = o.min != null ? o.min : 3;\n    el('subClean').checked = o.clean;\n    document.querySelectorAll('.sub-preset').forEach((b) => {\n      b.classList.toggle('active', b.getAttribute('data-preset') === name);\n    });\n    el('subUrl').value = buildSubUrl(o);\n  }\n\n  function openSubModal() {\n    const sel = el('subCc');\n    const prev = sel.value;\n    const seen = new Map();\n    state.servers.forEach((s) => {\n      const key = s.countryShort || '??';\n      if (!seen.has(key)) seen.set(key, s.countryLong || key);\n    });\n    sel.innerHTML = '<option value=\"\">全球</option>';\n    Array.from(seen.entries())\n      .sort((a, b) => a[1].localeCompare(b[1]))\n      .forEach(([code, label]) => {\n        const opt = document.createElement('option');\n        opt.value = code;\n        opt.textContent = flagEmoji(code) + ' ' + label;\n        sel.appendChild(opt);\n      });\n    sel.value = prev && seen.has(prev) ? prev : '';\n    if (!el('subUrl').value) applySubPreset('default');\n    else syncSubUrl();\n    el('subQrWrap').hidden = true;\n    el('subQrWrap').innerHTML = '';\n    showModal('subModalOverlay');\n  }\n\n  async function fetchSubConfig(url) {\n    const res = await fetch(url, { cache: 'no-store' });\n    if (!res.ok) throw new Error('HTTP ' + res.status);\n    return await res.text();\n  }\n\n  async function copySubConfig() {\n    const url = el('subUrl').value;\n    if (!url) return;\n    try {\n      const text = await fetchSubConfig(url);\n      await copyText(text, 'Mihomo 配置文字已复制');\n    } catch (e) {\n      showToast('获取配置失败: ' + (e && e.message ? e.message : e), 'error');\n    }\n  }\n\n  async function downloadSubConfig() {\n    const url = el('subUrl').value;\n    if (!url) return;\n    try {\n      const text = await fetchSubConfig(url);\n      downloadText('vpngate-mihomo.yaml', text);\n    } catch (e) {\n      showToast('获取配置失败: ' + (e && e.message ? e.message : e), 'error');\n    }\n  }\n\n  function importSubUrl() {\n    const u = el('subUrl').value;\n    if (!u) return;\n    window.location.href =\n      'clash://install-config?url=' + encodeURIComponent(u) + '&name=' + encodeURIComponent('VPNGate');\n    showToast('已尝试唤起 Mihomo 客户端，请在客户端中确认导入', 'success');\n  }\n\n  function toggleSubQr() {\n    const wrap = el('subQrWrap');\n    if (!wrap.hidden) {\n      wrap.hidden = true;\n      return;\n    }\n    const u = el('subUrl').value;\n    try {\n      const qr = qrcode(0, 'M');\n      qr.addData(u);\n      qr.make();\n      wrap.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true });\n      const svg = wrap.querySelector('svg');\n      if (svg) {\n        svg.setAttribute('width', '220');\n        svg.setAttribute('height', '220');\n        svg.style.background = '#fff';\n        svg.style.borderRadius = '8px';\n        svg.style.padding = '8px';\n      }\n      wrap.hidden = false;\n    } catch (e) {\n      wrap.textContent = '二维码生成失败，请直接复制订阅链接';\n      wrap.hidden = false;\n    }\n  }\n\n  // ==================== 事件绑定 ====================\n  function wireEvents() {\n    el('refreshBtn').addEventListener('click', () => fetchServers(true));\n\n    el('searchInput').addEventListener('input', (e) => {\n      state.search = e.target.value;\n      applyFiltersAndRender();\n    });\n    el('countrySelect').addEventListener('change', (e) => {\n      state.country = e.target.value;\n      applyFiltersAndRender();\n    });\n    el('sortSelect').addEventListener('change', (e) => {\n      state.sortValue = e.target.value;\n      applyFiltersAndRender();\n    });\n\n    el('selectAllCheckbox').addEventListener('change', (e) => {\n      if (e.target.checked) {\n        state.filtered.forEach((s) => state.selected.add(keyOf(s)));\n      } else {\n        state.filtered.forEach((s) => state.selected.delete(keyOf(s)));\n      }\n      renderList();\n      updateCounts();\n    });\n\n    (function () {\n      const btn = document.createElement('button');\n      btn.id = 'perCountryBtn';\n      btn.className = 'btn';\n      btn.title = '按 L1 宽松标准, 为除日本外每个国家各选 1 个最优节点并打开导出';\n      btn.textContent = '每国择优';\n      const bulk = el('bulkExportBtn');\n      if (bulk && bulk.parentNode) bulk.parentNode.insertBefore(btn, bulk);\n      btn.addEventListener('click', applyPerCountry);\n    })();\n    el('bulkExportBtn').addEventListener('click', openBulkModal);\n\n    // 订阅与导入\n    el('subModalBtn').addEventListener('click', openSubModal);\n    el('subModalClose').addEventListener('click', () => hideModal('subModalOverlay'));\n    el('subModalOverlay').addEventListener('click', (e) => {\n      if (e.target.id === 'subModalOverlay') hideModal('subModalOverlay');\n    });\n    document.querySelectorAll('.sub-preset').forEach((btn) => {\n      btn.addEventListener('click', () => applySubPreset(btn.getAttribute('data-preset')));\n    });\n    ['subN', 'subCc', 'subProto', 'subSort', 'subMin', 'subClean'].forEach((id) => {\n      el(id).addEventListener('change', syncSubUrl);\n      el(id).addEventListener('input', syncSubUrl);\n    });\n    el('copySubBtn').addEventListener('click', () => copyText(el('subUrl').value, '订阅链接已复制'));\n    el('copySubConfigBtn').addEventListener('click', copySubConfig);\n    el('downloadSubConfigBtn').addEventListener('click', downloadSubConfig);\n    el('importSubBtn').addEventListener('click', importSubUrl);\n    el('qrSubBtn').addEventListener('click', toggleSubQr);\n\n    // 事件委托: 行内 checkbox 与 \"查看配置\" 按钮\n    el('list').addEventListener('change', (e) => {\n      if (e.target.classList.contains('row-check')) {\n        const k = e.target.getAttribute('data-key');\n        if (e.target.checked) state.selected.add(k);\n        else state.selected.delete(k);\n        updateCounts();\n      }\n    });\n    el('list').addEventListener('click', (e) => {\n      const ovpnBtn = e.target.closest('.view-ovpn-btn');\n      const mihomoBtn = e.target.closest('.view-mihomo-btn');\n      const btn = ovpnBtn || mihomoBtn;\n      if (!btn) return;\n      const k = btn.getAttribute('data-key');\n      const server = state.servers.find((s) => keyOf(s) === k);\n      if (server) openDetailModal(server, mihomoBtn ? 'mihomo' : 'ovpn');\n    });\n\n    // 详情弹窗\n    el('modalClose').addEventListener('click', () => hideModal('modalOverlay'));\n    el('modalOverlay').addEventListener('click', (e) => {\n      if (e.target.id === 'modalOverlay') hideModal('modalOverlay');\n    });\n    document.querySelectorAll('#modalOverlay .tab').forEach((btn) => {\n      btn.addEventListener('click', () => switchTab(btn.getAttribute('data-tab')));\n    });\n    el('copyOvpnBtn').addEventListener('click', () => copyText(el('ovpnText').value, 'OpenVPN 配置已复制'));\n    el('downloadOvpnBtn').addEventListener('click', () => {\n      const name = (el('modalSub').textContent || 'vpngate').replace(/[^\\w.\\-]+/g, '_');\n      downloadText(name + '.ovpn', el('ovpnText').value);\n    });\n    el('copyMihomoBtn').addEventListener('click', () => copyText(el('mihomoText').value, 'Mihomo 配置段已复制'));\n    el('downloadMihomoBtn').addEventListener('click', () => {\n      const name = (el('modalSub').textContent || 'vpngate').replace(/[^\\w.\\-]+/g, '_');\n      downloadText(name + '.mihomo.yaml', el('mihomoText').value);\n    });\n\n    // 批量弹窗\n    el('bulkModalClose').addEventListener('click', () => hideModal('bulkModalOverlay'));\n    el('bulkModalOverlay').addEventListener('click', (e) => {\n      if (e.target.id === 'bulkModalOverlay') hideModal('bulkModalOverlay');\n    });\n    el('copyBulkBtn').addEventListener('click', () => copyText(el('bulkText').value, '已复制 ' + state.selected.size + ' 个节点的 Mihomo 配置'));\n    el('downloadBulkBtn').addEventListener('click', () => downloadText('vpngate-mihomo-proxies.yaml', el('bulkText').value));\n\n    document.addEventListener('keydown', (e) => {\n      if (e.key === 'Escape') {\n        hideModal('modalOverlay');\n        hideModal('bulkModalOverlay');\n        hideModal('subModalOverlay');\n      }\n    });\n\n    // 横向滚动同步: 固定表头随数据区域的横向滚动一起移动\n    el('tableScroll').addEventListener(\n      'scroll',\n      () => {\n        el('tableHeadFixed').scrollLeft = el('tableScroll').scrollLeft;\n      },\n      { passive: true }\n    );\n  }\n\n  // ==================== 固定定位布局: 动态测量高度,而不是写死像素值 ====================\n  function updateFixedOffsets() {\n    const topbarEl = document.querySelector('.topbar');\n    const toolbarEl = document.querySelector('.toolbar');\n    const headFixedEl = el('tableHeadFixed');\n    const mainEl = document.querySelector('main');\n    if (!topbarEl || !toolbarEl || !headFixedEl || !mainEl) return;\n\n    const topbarH = topbarEl.offsetHeight;\n    toolbarEl.style.top = topbarH + 'px';\n\n    const toolbarH = toolbarEl.offsetHeight;\n    headFixedEl.style.top = (topbarH + toolbarH) + 'px';\n\n    const headFixedVisible = getComputedStyle(headFixedEl).display !== 'none';\n    const headFixedH = headFixedVisible ? headFixedEl.offsetHeight : 0;\n\n    mainEl.style.paddingTop = (toolbarH + headFixedH) + 'px';\n  }\n\n  function setupFixedOffsetWatchers() {\n    updateFixedOffsets();\n    window.addEventListener('resize', updateFixedOffsets);\n    if (typeof ResizeObserver !== 'undefined') {\n      const ro = new ResizeObserver(() => updateFixedOffsets());\n      ro.observe(document.querySelector('.topbar'));\n      ro.observe(document.querySelector('.toolbar'));\n      ro.observe(el('listHead'));\n    }\n  }\n\n  wireEvents();\n  setupFixedOffsetWatchers();\n  fetchServers(false);\n})();\n</script>\n</body>\n</html>\n";

// ============================================================
// 端点：
//   /  /index.html   节点浏览器（表格含“纯净度”列，单节点/批量转 Mihomo）
//   /api/servers     实时节点 JSON（边缘缓存；每节点附 quality 风险画像）
//   /sub /mihomo /clash /subscribe   输出完整可直接订阅的 Mihomo 配置
//       参数: n=1..30(默认8)  cc=国家码  proto=tcp|udp|any(默认tcp)
//             sort=score|speed|ping|clean(默认score)  min=最低Mbps(默认3)
//             clean=1(只留非代理/非机房且clean>=50)  maxrisk=0..100 风险上限
//             name=选择组名  refresh=1(绕过缓存)
// 质量源: ip-api.com 批量接口；画像内存缓存6h，故障自动降级为 null，不阻断出节点
// ============================================================
const VPNGATE_API_URL = 'https://www.vpngate.net/api/iphone/';
const UPSTREAM_TTL = 120; // 上游列表边缘缓存 2 分钟，兼顾实时性与响应速度

// ============================================================
// 合并订阅(?mode=merged)专用：自建「日本承载IP落地」VLESS-Reality 节点
//   该节点落在 VPS 本机出口 IP(承载IP)，不经过 VPNGate tun0 住宅落地
// ⚠️ 私有参数请自行填写后再部署,切勿把真实 IP/UUID/密钥提交到公开仓库
// ============================================================
const SELF_JP_NODE = {
  name: '日本-自建承载落地',
  server: 'YOUR_SERVER_IP',
  port: 443,
  uuid: 'YOUR_UUID',
  network: 'tcp',
  flow: 'xtls-rprx-vision',
  sni: 'www.ibm.com',
  pbk: 'YOUR_REALITY_PUBLIC_KEY',
  sid: 'YOUR_REALITY_SHORT_ID',
  fp: 'chrome',
};
const PER_COUNTRY_MAX = 20;   // 非日本国家最多各取 1 个的国家数上限
const L1_MIN_CLEAN = 15;      // L1 宽松: 仅当“有画像且 clean<15(极脏)”才剔除; 无画像保留
const OTHER_MIN_SPEED = 2;    // 其他国家默认最低速度 Mbps
const OTHER_MAX_PING = 300;   // 其他国家默认最大延迟 ms

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const p = url.pathname.replace(/\/+$/, '') || '/';
    try {
      if (p === '/api/servers') return await handleServersApi(request, ctx);
      if (p === '/sub' || p === '/mihomo' || p === '/clash' || p === '/subscribe') {
        return await handleSubscription(url, ctx);
      }
      if (p === '/' || p === '/index.html') {
        return new Response(HTML_PAGE, {
          headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-cache' },
        });
      }
      return new Response('Not Found', { status: 404 });
    } catch (err) {
      return new Response('Worker error: ' + (err && err.message ? err.message : String(err)), {
        status: 500,
        headers: { 'content-type': 'text/plain; charset=utf-8' },
      });
    }
  },
};

// ------------------------------------------------------------
// 上游 VPNGate CSV 拉取 + 边缘缓存
// ------------------------------------------------------------
async function getServers(ctx, force) {
  const hasCache = typeof caches !== 'undefined' && caches.default;
  const cacheKey = new Request('https://vpngate-cache.internal/raw?v=1');
  let stale = null;
  if (hasCache) {
    const hit = await caches.default.match(cacheKey);
    if (hit) {
      if (!force) return { servers: parseVpnGateCsv(await hit.text()), cached: true };
      stale = hit; // 强制刷新时保留旧缓存作为失败兜底
    }
  }
  let text;
  try {
    const upstream = await fetch(VPNGATE_API_URL, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; VPNGateSubWorker/2.0)', Accept: 'text/plain,*/*' },
    });
    if (!upstream.ok) throw new Error('HTTP ' + upstream.status);
    text = await upstream.text();
    const parsed = parseVpnGateCsv(text);
    if (!parsed.length) throw new Error('empty');
    if (hasCache) {
      ctx.waitUntil(
        caches.default.put(
          cacheKey,
          new Response(text, { headers: { 'cache-control': 'public, max-age=' + UPSTREAM_TTL } })
        )
      );
    }
    return { servers: parsed, cached: false };
  } catch (err) {
    if (stale) return { servers: parseVpnGateCsv(await stale.text()), cached: true, stale: true };
    throw new Error('vpngate.net 拉取失败(' + (err && err.message) + ')且无可用缓存');
  }
}

async function handleServersApi(request, ctx) {
  const u = new URL(request.url);
  const { servers, cached } = await getServers(ctx, u.searchParams.get('refresh') === '1');
  // 附带 IP 纯净度/风险画像(一次批量 + 长缓存; 质量源故障时自动降级为 null, 不影响列表)
  try { await enrichQuality(servers, ctx); } catch (e) {}
  const out = servers.map((s) => {
    const o = Object.assign({}, s);
    o.quality = s._q || null;
    delete o._q;
    return o;
  });
  return jsonResponse(
    { error: false, updatedAt: new Date().toISOString(), cached, count: out.length, servers: out },
    200,
    60
  );
}

// ------------------------------------------------------------
// IP 纯净度 / 风险(欺诈)画像
//   主源 ip-api.com 批量接口(免 key): proxy/hosting/mobile/isp/asn/type
//   risk 0-100 越高越"脏", clean=100-risk 即纯净度; grade: clean/mid/risk
//   Scamalytics 有 Cloudflare 反爬, 云端无法稳定自动抓取,
//   故用业界通用的代理/机房/ASN 多信号合成可解释的风险(欺诈)分, 并长缓存
// ------------------------------------------------------------
const QUALITY_TTL_MS = 6 * 3600 * 1000; // IP 风险属性变化慢, 缓存 6 小时
const qualityMem = new Map();           // isolate 级内存缓存 ip -> {t, q}
const HOSTING_KEYWORDS = /(vpn|proxy|softether|hosting|datacenter|data.?center|cloud|vps|colocation|m247|digitalocean|ovh|hetzner|choopa|vultr|linode|amazon|aws|google|microsoft|azure|oracle|alibaba|tencent|quadranet|reliablesite|psychz|netcup|contabo|leaseweb|nforce|server|servers?)/i;

function assessQuality(r) {
  if (!r) return null;
  const proxy = r.proxy === true;
  const hosting = r.hosting === true;
  const mobile = r.mobile === true;
  const kind = String(r.type || '').toLowerCase();
  const orgText = [r.isp, r.org, r.as, r.asname, r.type].filter(Boolean).join(' ');
  let risk = 0;
  if (proxy) risk += 45;                 // 已知匿名代理/VPN 出口 —— 风险主因
  if (hosting) risk += 25;               // 机房/数据中心
  if (kind === 'business') risk += 6;
  if (HOSTING_KEYWORDS.test(orgText)) risk += 15; // ASN/ISP 命中托管或 VPN 关键词
  if (mobile) risk = Math.max(0, risk - 20);      // 蜂窝网络更接近住宅, 减分
  // 运营商住宅带宽(isp)且未被标代理/机房, 天然低风险, 封顶 10
  if (kind === 'isp' && !proxy && !hosting) risk = Math.min(risk, 10);
  risk = Math.max(0, Math.min(100, risk));
  const clean = 100 - risk;
  let grade = 'clean';
  if (clean < 50) grade = 'risk';
  else if (clean < 80) grade = 'mid';
  return { proxy, hosting, mobile, kind: kind || 'unknown', isp: r.isp || r.org || r.as || '', risk, clean, grade };
}

async function batchIpaQuality(ips) {
  // ip-api 批量接口一次最多 100 个; 免费版仅 http(Worker 可发起 http 子请求), 15 次/分
  const out = new Map();
  for (let i = 0; i < ips.length; i += 100) {
    const chunk = ips.slice(i, i + 100);
    try {
      const resp = await fetch('http://ip-api.com/batch?fields=query,countryCode,isp,org,as,asname,type,mobile,proxy,hosting', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'User-Agent': 'VPNGateSub/2.1' },
        body: JSON.stringify(chunk.map((ip) => ({ query: ip }))),
      });
      if (!resp.ok) continue;
      const rows = await resp.json();
      for (const r of rows) if (r && r.query) out.set(r.query, assessQuality(r));
    } catch (e) { /* 单批失败忽略, 该批质量降级为 null */ }
  }
  return out;
}

async function enrichQuality(servers, ctx) {
  const now = Date.now();
  const need = [];
  for (const s of servers) {
    const c = qualityMem.get(s.ip);
    if (!c || now - c.t > QUALITY_TTL_MS) need.push(s.ip);
  }
  if (need.length) {
    const got = await batchIpaQuality([...new Set(need)]);
    for (const ip of need) qualityMem.set(ip, { t: now, q: got.get(ip) || null });
  }
  for (const s of servers) s._q = (qualityMem.get(s.ip) || {}).q || null;
  try { await loadScamCache(); await enrichScam(servers, ctx); } catch (e) {}
  return servers;
}

// ------------------------------------------------------------
// Scamalytics 欺诈分(2026-09-10 实测 Worker 直连可达,无403):
//   仅对 ip-api 预筛后的头部候选做增量抓取,单请求子请求预算内(免费版50,留余量),
//   isolate 内存 + 边缘缓存 24h;score>=75 一票否决,50-74 重罚,25-49 中罚
// ------------------------------------------------------------
const SCAM_TTL_MS = 24 * 3600 * 1000;
const SCAM_FETCH_BATCH = 5;   // 并发
const SCAM_MAX_NEW = 28;      // 单次请求最多新抓的 IP 数
const scamMem = new Map();    // ip -> {t, score|null}

async function fetchScamScore(ip) {
  try {
    const r = await fetch('https://scamalytics.com/ip/' + ip, {
      headers: { 'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/126 Safari/537.36' },
    });
    if (!r.ok) return null;
    const t = await r.text();
    const m = t.match(/Fraud Score[^0-9]{0,40}([0-9]{1,3})/);
    const v = m ? parseInt(m[1], 10) : null;
    return v === null || isNaN(v) ? null : Math.min(100, v);
  } catch (e) { return null; }
}

async function enrichScam(servers, ctx) {
  const now = Date.now();
  const cands = servers
    .filter((s) => s._q && s._q.risk < 90)
    .sort((a, b) => a._q.risk - b._q.risk)
    .slice(0, 30);
  const need = [];
  for (const s of cands) {
    const c = scamMem.get(s.ip);
    if (!c || now - c.t > SCAM_TTL_MS) need.push(s.ip);
  }
  const budget = need.slice(0, SCAM_MAX_NEW);
  for (let i = 0; i < budget.length; i += SCAM_FETCH_BATCH) {
    const chunk = budget.slice(i, i + SCAM_FETCH_BATCH);
    const rs = await Promise.all(chunk.map((ip) => fetchScamScore(ip)));
    for (let j = 0; j < chunk.length; j++) {
      if (rs[j] !== null) scamMem.set(chunk[j], { t: now, score: rs[j] });
      else scamMem.set(chunk[j], { t: now - SCAM_TTL_MS / 2, score: null }); // 失败半期后重试
    }
  }
  for (const s of servers) {
    const c = scamMem.get(s.ip);
    if (!c || c.score === null || c.score === undefined || !s._q) continue;
    const scam = c.score;
    s._q.scam = scam;
    let risk = s._q.risk;
    if (scam >= 75) risk = Math.max(risk, 90);
    else if (scam >= 50) risk = Math.max(risk, 65);
    else if (scam >= 25) risk = Math.max(risk, 45);
    s._q.risk = Math.max(0, Math.min(100, risk));
    s._q.clean = 100 - s._q.risk;
    s._q.grade = s._q.clean < 50 ? 'risk' : s._q.clean < 80 ? 'mid' : 'clean';
  }
  if (ctx && typeof caches !== 'undefined' && caches.default && budget.length) {
    try {
      const dump = {};
      for (const [ip, c] of scamMem) dump[ip] = c;
      ctx.waitUntil(caches.default.put(
        new Request('https://vpngate-cache.internal/scam?v=1'),
        new Response(JSON.stringify(dump), { headers: { 'cache-control': 'public, max-age=86400' } })
      ));
    } catch (e) {}
  }
}

async function loadScamCache() {
  if (typeof caches === 'undefined' || !caches.default) return;
  try {
    const hit = await caches.default.match(new Request('https://vpngate-cache.internal/scam?v=1'));
    if (hit) {
      const dump = await hit.json();
      const now = Date.now();
      for (const ip of Object.keys(dump)) {
        const c = dump[ip];
        if (c && c.t && now - c.t < SCAM_TTL_MS && !scamMem.has(ip)) scamMem.set(ip, c);
      }
    }
  } catch (e) {}
}
const qRisk = (s) => (s && s._q ? s._q.risk : 999); // 无质量数据的排最后
const qGradeCN = (g) => (g === 'clean' ? '干净' : g === 'mid' ? '中等' : '高风险');

// ------------------------------------------------------------
// 自动优选订阅
// ------------------------------------------------------------
async function handleSubscription(url, ctx) {
  const q = url.searchParams;
  const mode = (q.get('mode') || '').trim().toLowerCase();
  if (mode === 'merged' || q.get('merge') === '1') return await handleMergedSubscription(q, ctx, false);
  if (mode === 'self') return await handleMergedSubscription(q, ctx, true);
  const opts = {
    n: clampInt(q.get('n'), 1, 30, 8),
    cc: (q.get('cc') || '').trim().toUpperCase(),
    proto: (q.get('proto') || 'tcp').trim().toLowerCase(), // 默认 tcp，更稳；udp / any
    sort: (q.get('sort') || 'score').trim().toLowerCase(),
    minSpeed: clampInt(q.get('min'), 0, 100000, 3) * 1e6, // 默认 ≥3Mbps
    group: q.get('name') || 'VPNGate',
    clean: q.get('clean') === '1',                        // 纯净模式: 只留非代理/非机房低风险 IP
    maxRisk: (() => { const v = clampInt(q.get('maxrisk'), 0, 100, -1); return v; })(),
  };
  const { servers, cached } = await getServers(ctx, q.get('refresh') === '1');
  await enrichQuality(servers, ctx);
  const picked = pickBest(servers, opts);
  if (!picked.length) {
    return new Response('# 当前没有符合条件的 VPNGate 节点，请稍后重试或放宽参数（如 ?proto=any&min=0，纯净模式无节点时去掉 clean=1）', {
      status: 502,
      headers: yamlHeaders(0),
    });
  }
  const yaml = buildMihomoSubscription(picked, opts);
  const qualityDesc = opts.clean
    ? `纯净模式=开(仅非代理/非机房/clean≥50${opts.maxRisk >= 0 ? ' 且 risk≤' + opts.maxRisk : ''})`
    : (opts.maxRisk >= 0 ? `风险上限=risk≤${opts.maxRisk}` : '纯净模式=关(速度优先,标注风险)');
  const headerNote =
    `# VPNGate 实时优选订阅（Cloudflare Worker 生成）\n` +
    `# 生成时间(UTC): ${new Date().toISOString()}  上游缓存: ${cached ? '命中' : '最新拉取'}\n` +
    `# 筛选: 国家=${opts.cc || '全球'} 协议=${opts.proto} 数量=${opts.n} 排序=${opts.sort} 最低=${opts.minSpeed / 1e6}Mbps  ${qualityDesc}\n` +
    `# 纯净度=100-风险分(代理/机房/ASN多信号合成); 想要更干净的出口加 clean=1\n` +
    `# 入选 ${picked.length} 个节点；客户端(Mihomo/ClashMeta内核)会在其中自动测速选最快\n\n`;
  return new Response(headerNote + yaml, { status: 200, headers: yamlHeaders(120) });
}

function yamlHeaders(ttl) {
  return {
    'content-type': 'text/yaml; charset=utf-8',
    'cache-control': 'public, max-age=' + ttl,
    'profile-update-interval': '12',
    'content-disposition': "attachment; filename*=utf-8''vpngate.yaml",
    'access-control-allow-origin': '*',
  };
}

// 综合优选：质量过滤 -> 过滤 -> 解析校验 -> 排序 -> IP 去重 -> 取前 N
function pickBest(servers, opts) {
  const ok = [];
  for (const s of servers) {
    if (opts.cc && (s.countryShort || '').toUpperCase() !== opts.cc) continue;
    if (s.speed && s.speed < opts.minSpeed) continue;
    // 纯净度/风险过滤
    const q = s._q;
    if (opts.clean) {
      // 纯净模式: 质量数据缺失时保守跳过; 必须非代理、非机房、clean≥50
      if (!q || q.proxy || q.hosting || q.clean < 50) continue;
    }
    if (opts.maxRisk >= 0) {
      if (!q || q.risk > opts.maxRisk) continue;
    }
    let parsed;
    try {
      parsed = parseOvpnConfig(b64Utf8(s.configDataBase64));
    } catch (e) {
      continue;
    }
    if (!parsed.ca) continue; // mihomo openvpn 必须有 CA
    const proto = parsed.proto || 'udp';
    if (opts.proto !== 'any' && proto !== opts.proto) continue;
    s._p = parsed;
    ok.push(s);
  }
  const pingV = (x) => (x.ping && x.ping > 0 ? x.ping : 99999);
  ok.sort((a, b) => {
    // 纯净优先: 风险升序, 同分再比综合分/延迟/速度
    if (opts.sort === 'clean') {
      return qRisk(a) - qRisk(b) || b.score - a.score || pingV(a) - pingV(b) || b.speed - a.speed;
    }
    if (opts.sort === 'speed') return b.speed - a.speed || qRisk(a) - qRisk(b) || pingV(a) - pingV(b) || b.score - a.score;
    if (opts.sort === 'ping') return pingV(a) - pingV(b) || qRisk(a) - qRisk(b) || b.score - a.score;
    // 默认 score 综合分; 同档时风险更低者优先
    return b.score - a.score || qRisk(a) - qRisk(b) || pingV(a) - pingV(b) || b.speed - a.speed;
  });
  const seen = new Set();
  const out = [];
  for (const s of ok) {
    if (seen.has(s.ip)) continue;
    seen.add(s.ip);
    out.push(s);
    if (out.length >= opts.n) break;
  }
  return out;
}

// ------------------------------------------------------------
// 合并订阅: 1 个自建日本承载落地(VLESS) + 非 JP 每个国家各 1 个 L1 宽松优选
// ------------------------------------------------------------
async function handleMergedSubscription(q, ctx, selfOnly) {
  const opts = {
    proto: (q.get('proto') || 'tcp').trim().toLowerCase(), // 其他国家优先协议, 默认 tcp; any=不限
    minSpeed: clampInt(q.get('min'), 0, 100000, OTHER_MIN_SPEED) * 1e6,
    maxPing: clampInt(q.get('maxping'), 0, 100000, OTHER_MAX_PING),
    group: q.get('name') || 'VPNGate',
  };
  let others = [], cached = false, ccList = '';
  if (!selfOnly) {
    // merged: 日本自建 + 非 JP 每国 L1 优选
    const got = await getServers(ctx, q.get('refresh') === '1');
    cached = got.cached;
    await enrichQuality(got.servers, ctx);
    others = pickPerCountry(got.servers, opts);
    if (!others.length) {
      return new Response('# 当前没有符合条件的非日本 VPNGate 节点，请稍后重试，或放宽参数（如 ?proto=any&min=0&maxping=500）', {
        status: 502,
        headers: yamlHeaders(0),
      });
    }
    ccList = others.map((s) => s._cc).join(',');
  }
  // selfOnly: 仅日本自建 VLESS, 不依赖 vpngate 上游, 最稳、兼容性最好
  const yaml = buildMergedSubscription(SELF_JP_NODE, others, opts);
  const headerNote = selfOnly
    ? `# VPNGate 日本自建承载落地订阅（Cloudflare Worker 生成）\n` +
      `# 生成时间(UTC): ${new Date().toISOString()}\n` +
      `# 仅含 1 个自建 VLESS-Reality 节点(出口=VPS 本机承载 IP), 不依赖公共节点池, 用于最稳接入/客户端导入自检\n\n`
    : `# VPNGate 全球合并优选订阅（Cloudflare Worker 生成）\n` +
      `# 生成时间(UTC): ${new Date().toISOString()}  上游缓存: ${cached ? '命中' : '最新拉取'}\n` +
      `# 结构: 日本=1 个自建 VLESS 承载落地(VPS 本机 IP 出口); 其余 ${others.length} 国各 1 个 L1 宽松优选\n` +
      `# L1 宽松口径: 允许机房/已知代理、画像缺失不剔除, 仅剔除有画像且 clean<${L1_MIN_CLEAN} 的极脏节点; 国内按 综合分→延迟→速度→风险 择优, 优先 ${opts.proto === 'any' ? '任意' : opts.proto} 协议(无则回退)\n` +
      `# 其他国家(${others.length}): ${ccList}\n` +
      `# 客户端在 VPNGate-Auto 组内自动测速选最快; 也可在选择组手动固定「日本自建」或某个国家\n\n`;
  return new Response(headerNote + yaml, { status: 200, headers: yamlHeaders(selfOnly ? 300 : 120) });
}

// 非 JP 每国择优(L1): 硬门槛(速度/延迟/配置完整/极脏) -> 全局择优排序 -> 每国取 1(优先指定协议) -> 国家排序截断
function pickPerCountry(servers, opts) {
  const pingV = (x) => (x.ping && x.ping > 0 ? x.ping : 99999);
  const riskV = (x) => (x._q ? x._q.risk : 50); // 无画像按中性风险, 不因其缺失而被歧视
  const ok = [];
  for (const s of servers) {
    const cc = (s.countryShort || '').toUpperCase();
    if (!cc || cc === 'JP') continue;                 // 日本走自建节点, 不取公共池
    if (s.speed && s.speed < opts.minSpeed) continue; // 速度门槛
    if (s.ping && s.ping > 0 && s.ping > opts.maxPing) continue; // 延迟门槛
    let parsed;
    try { parsed = parseOvpnConfig(b64Utf8(s.configDataBase64)); } catch (e) { continue; }
    if (!parsed.ca) continue;                         // mihomo openvpn 必须有 CA
    const q = s._q;
    if (q && q.clean < L1_MIN_CLEAN) continue;        // L1: 仅踢极脏; 无画像/机房/代理均保留
    s._p = parsed;
    s._cc = cc;
    ok.push(s);
  }
  // 全局择优: 综合分↓ -> 延迟↑ -> 速度↓ -> 风险↑(同档更干净者优先)
  ok.sort((a, b) => b.score - a.score || pingV(a) - pingV(b) || b.speed - a.speed || riskV(a) - riskV(b));
  const preferred = new Map(); // cc -> 协议匹配的最优
  const fallback = new Map();  // cc -> 任意协议兜底
  const seenIp = new Set();
  for (const s of ok) {
    if (seenIp.has(s.ip)) continue;
    const cc = s._cc;
    const proto = s._p.proto || 'udp';
    if (!fallback.has(cc)) { fallback.set(cc, s); seenIp.add(s.ip); }
    if ((opts.proto === 'any' || proto === opts.proto) && !preferred.has(cc)) preferred.set(cc, s);
  }
  const chosen = [];
  for (const [cc, fb] of fallback) chosen.push(preferred.get(cc) || fb);
  // 国家之间排序: 选中节点综合分↓ -> 速度↓ -> 延迟↑
  chosen.sort((a, b) => b.score - a.score || b.speed - a.speed || pingV(a) - pingV(b));
  return chosen.slice(0, PER_COUNTRY_MAX);
}

// 自建日本承载落地节点的 Mihomo VLESS-Reality 段
function selfVlessYaml(n) {
  const L = [];
  L.push(`  - name: ${yq(n.name)}`);
  L.push(`    type: vless`);
  L.push(`    server: ${scrubHost(n.server)}`);
  L.push(`    port: ${scrubNum(n.port, 443)}`);
  L.push(`    uuid: ${scrub(n.uuid, 64)}`);
  L.push(`    network: ${scrub(n.network || 'tcp', 8)}`);
  L.push(`    tls: true`);
  L.push(`    udp: true`);
  L.push(`    flow: ${scrub(n.flow, 40)}`);
  L.push(`    servername: ${scrub(n.sni, 80)}`);
  L.push(`    reality-opts:`);
  L.push(`      public-key: ${scrub(n.pbk, 64)}`);
  L.push(`      short-id: ${scrub(n.sid, 32)}`);
  L.push(`    client-fingerprint: ${scrub(n.fp || 'chrome', 16)}`);
  return L.join('\n');
}

// 合并订阅完整 Mihomo 配置: proxies=[自建日本 VLESS, ...每国 OpenVPN], Auto 自动测速 + 手动选择组
function buildMergedSubscription(self, others, opts) {
  others.forEach((s, i) => { s._idx = i + 1; });
  const g = scrub(opts.group || 'VPNGate', 40) || 'VPNGate';
  const auto = 'VPNGate-Auto';
  const proxies = [selfVlessYaml(self), ...others.map(proxyYaml)].join('\n');
  const allNames = [self.name, ...others.map(nodeName)];
  const nameList = allNames.map(yq).join(', ');
  return [
    'mixed-port: 7890',
    'allow-lan: false',
    'bind-address: "*"',
    'mode: rule',
    'log-level: info',
    'ipv6: false',
    'unified-delay: true',
    'tcp-concurrent: true',
    'find-process-mode: off',
    'proxies:',
    proxies,
    'proxy-groups:',
    `  - name: ${yq(auto)}`,
    '    type: url-test',
    '    url: http://www.gstatic.com/generate_204',
    '    interval: 300',
    '    tolerance: 120',
    `    proxies: [${nameList}]`,
    `  - name: ${yq(g)}`,
    '    type: select',
    `    proxies: [${yq(auto)}, ${nameList}, "DIRECT"]`,
    'rules:',
    '  - GEOIP,LAN,DIRECT,no-resolve',
    '  - GEOIP,CN,DIRECT',
    `  - MATCH,${g}`,
    '',
  ].join('\n');
}

// ------------------------------------------------------------
// Mihomo(Clash Meta) 完整订阅生成，type: openvpn
// ------------------------------------------------------------
// 国家码 -> 国旗 emoji（Worker 端，供订阅节点名称使用）
function flagEmoji(code) {
  const cc = String(code || '').toUpperCase();
  if (!/^[A-Z]{2}$/.test(cc)) return '🏳️';
  return String.fromCodePoint(...[...cc].map((c) => 127397 + c.charCodeAt(0)));
}
function nodeName(s) {
  const cc = String(s.countryShort || 'UN').toUpperCase();
  const flag = flagEmoji(cc);
  const idx = s._idx != null ? String(s._idx).padStart(2, '0') : '00';
  const clean = s._q && s._q.clean != null ? String(s._q.clean) : '未知';
  return `${flag} ${idx}-${cc}-纯净${clean}`;
}
function yq(str) {
  return '"' + String(str == null ? '' : str).replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"';
}
// 清洗来自第三方(VPNGate/ip-api/用户参数)的自由文本：去控制字符(含换行)、折叠空白、限长，防止 YAML 断行注入
function scrub(v, n = 80) {
  return String(v == null ? '' : v).replace(/[\x00-]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
}
// 仅保留主机名/IP 合法字符
function scrubHost(v) {
  return String(v == null ? '' : v).replace(/[^A-Za-z0-9._:\-]/g, '').slice(0, 253);
}
// 仅保留数字（端口/数值类指令），非法时回退默认值
function scrubNum(v, d) {
  const m = String(v == null ? '' : v).match(/\d+/);
  return m ? m[0] : d;
}
function block(value, indent) {
  const pad = ' '.repeat(indent);
  return String(value).replace(/\r\n/g, '\n').split('\n').map((l) => pad + l).join('\n');
}
function proxyYaml(s) {
  const p = s._p;
  const L = [];
  const q = s._q;
  const qNote = q
    ? ` 纯净度${q.clean}/风险${q.risk}(${qGradeCN(q.grade)}${q.proxy ? ',代理' : ''}${q.hosting ? ',机房' : ''}${q.mobile ? ',移动' : ''}; ${scrub(q.isp, 60)})`
    : ' 纯净度未知';
  L.push(`  - name: ${yq(nodeName(s))}`);
  L.push(`    type: openvpn`);
  L.push(`    server: ${scrubHost(p.remoteHost || s.ip)}`);
  L.push(`    port: ${scrubNum(p.remotePort, 1194)}`);
  L.push(`    proto: ${p.proto === 'tcp' ? 'tcp' : 'udp'}`);
  L.push(`    udp: true`);
  L.push(`    # score=${s.score} ping=${s.ping}ms speed=${(s.speed / 1e6).toFixed(1)}Mbps uptime_min=${Math.round(s.uptime / 60000)} country=${s.countryShort};${qNote}`);
  if (p.cipher) L.push(`    cipher: ${scrub(p.cipher, 40)}`);
  if (p.auth) L.push(`    auth: ${scrub(p.auth, 20)}`);
  if (p.ca) {
    L.push(`    ca: |`);
    L.push(block(p.ca, 6));
  }
  if (p.cert) {
    L.push(`    cert: |`);
    L.push(block(p.cert, 6));
  }
  if (p.key) {
    L.push(`    key: |`);
    L.push(block(p.key, 6));
  }
  if (p.tlsCrypt) {
    L.push(`    tls-crypt: |`);
    L.push(block(p.tlsCrypt, 6));
  } else if (p.tlsAuth) {
    L.push(`    tls-crypt: |`);
    L.push(block(p.tlsAuth, 6));
  }
  if (p.compLzo) L.push(`    comp-lzo: ${/^(yes|no|adaptive)$/i.test(p.compLzo) ? scrub(p.compLzo,10) : 'yes'}`);
  if (p.mtu) L.push(`    mtu: ${scrubNum(p.mtu, 1500)}`);
  if (p.ping) L.push(`    ping: ${scrubNum(p.ping, 10)}`);
  if (p.pingRestart) L.push(`    ping-restart: ${scrubNum(p.pingRestart, 60)}`);
  return L.join('\n');
}
function buildMihomoSubscription(list, opts) {
  list.forEach((s, i) => { s._idx = i + 1; });
  const names = list.map(nodeName);
  const auto = 'VPNGate-Auto';
  const g = scrub(opts.group || 'VPNGate', 40) || 'VPNGate';
  const sel = yq(g);
  const proxies = list.map(proxyYaml).join('\n');
  const nameList = names.map(yq).join(', ');
  return [
    'mixed-port: 7890',
    'allow-lan: false',
    'bind-address: "*"',
    'mode: rule',
    'log-level: info',
    'ipv6: false',
    'unified-delay: true',
    'tcp-concurrent: true',
    'find-process-mode: off',
    'proxies:',
    proxies,
    'proxy-groups:',
    `  - name: ${yq(auto)}`,
    '    type: url-test',
    '    url: http://www.gstatic.com/generate_204',
    '    interval: 300',
    '    tolerance: 120',
    `    proxies: [${nameList}]`,
    `  - name: ${sel}`,
    '    type: select',
    `    proxies: [${yq(auto)}, ${nameList}, "DIRECT"]`,
    'rules:',
    '  - GEOIP,LAN,DIRECT,no-resolve',
    '  - GEOIP,CN,DIRECT',
    `  - MATCH,${g}`,
    '',
  ].join('\n');
}

// ------------------------------------------------------------
// OpenVPN 配置解析（移植自原项目 page.html，Worker 端可用）
// ------------------------------------------------------------
function parseOvpnConfig(raw) {
  const lines = raw.split(/\r\n|\r|\n/);
  const r = {
    remoteHost: null, remotePort: null, proto: null,
    cipher: null, auth: null, compLzo: null, dev: null,
    ca: null, cert: null, key: null, tlsCrypt: null, tlsAuth: null,
    keyDirection: null, authUserPass: false, mtu: null, ping: null, pingRestart: null,
  };
  let block = null;
  let blockLines = [];
  const tagMap = {
    '<ca>': 'ca', '</ca>': 'ca',
    '<cert>': 'cert', '</cert>': 'cert',
    '<key>': 'key', '</key>': 'key',
    '<tls-crypt>': 'tlsCrypt', '</tls-crypt>': 'tlsCrypt',
    '<tls-auth>': 'tlsAuth', '</tls-auth>': 'tlsAuth',
  };
  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (Object.prototype.hasOwnProperty.call(tagMap, trimmed)) {
      const close = trimmed.indexOf('</') === 0;
      const k = tagMap[trimmed];
      if (!close) { block = k; blockLines = []; }
      else { r[k] = blockLines.join('\n').trim(); block = null; }
      continue;
    }
    if (block) { blockLines.push(rawLine.replace(/\r$/, '')); continue; }
    if (!trimmed || trimmed.charAt(0) === '#' || trimmed.charAt(0) === ';') continue;
    const si = trimmed.indexOf(' ');
    const dir = (si === -1 ? trimmed : trimmed.slice(0, si)).toLowerCase();
    const args = si === -1 ? '' : trimmed.slice(si + 1).trim();
    switch (dir) {
      case 'remote': {
        const p = args.split(/\s+/);
        r.remoteHost = p[0];
        if (p[1]) r.remotePort = p[1];
        break;
      }
      case 'proto':
        if (args.toLowerCase().indexOf('tcp') === 0) r.proto = 'tcp';
        else if (args.toLowerCase().indexOf('udp') === 0) r.proto = 'udp';
        break;
      case 'port':
        if (!r.remotePort) r.remotePort = args.trim();
        break;
      case 'cipher': r.cipher = args.trim(); break;
      case 'data-ciphers': if (!r.cipher) r.cipher = args.split(':')[0].trim(); break;
      case 'auth': r.auth = args.trim(); break;
      case 'comp-lzo': r.compLzo = args.trim() || 'yes'; break;
      case 'dev':
      case 'dev-type':
        if (args.toLowerCase().indexOf('tun') === 0) r.dev = 'tun';
        else if (args.toLowerCase().indexOf('tap') === 0) r.dev = 'tap';
        break;
      case 'key-direction': r.keyDirection = args.trim(); break;
      case 'auth-user-pass': r.authUserPass = true; break;
      case 'tun-mtu':
      case 'link-mtu': if (!r.mtu) r.mtu = args.trim(); break;
      case 'ping': r.ping = args.trim(); break;
      case 'ping-restart': r.pingRestart = args.trim(); break;
      case 'keepalive': {
        const p = args.split(/\s+/);
        if (p[0]) r.ping = p[0];
        if (p[1]) r.pingRestart = p[1];
        break;
      }
      default: break;
    }
  }
  return r;
}

// ------------------------------------------------------------
// VPNGate CSV 解析（沿用原项目稳健策略：前13固定 + 末尾base64）
// ------------------------------------------------------------
function parseVpnGateCsv(text) {
  const out = [];
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.charAt(0) === '*' || line.charAt(0) === '#') continue;
    const parts = rawLine.split(',');
    if (parts.length < 15) continue;
    const num = (x) => Number(x) || 0;
    out.push({
      hostName: parts[0],
      ip: parts[1],
      score: num(parts[2]),
      ping: num(parts[3]),
      speed: num(parts[4]),
      countryLong: parts[5],
      countryShort: parts[6],
      numSessions: num(parts[7]),
      uptime: num(parts[8]),
      totalUsers: num(parts[9]),
      totalTraffic: num(parts[10]),
      logType: parts[11],
      operator: parts[12],
      message: parts.slice(13, parts.length - 1).join(','),
      configDataBase64: parts[parts.length - 1].trim(),
    });
  }
  return out;
}

// base64 -> UTF-8 字符串（Worker 运行时）
function b64Utf8(b64) {
  const clean = String(b64).replace(/\s+/g, '');
  const bin = atob(clean);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder('utf-8').decode(bytes);
}
function clampInt(v, lo, hi, dft) {
  const n = parseInt(v, 10);
  if (isNaN(n)) return dft;
  return Math.max(lo, Math.min(hi, n));
}
function jsonResponse(obj, status, ttl) {
  return new Response(JSON.stringify(obj), {
    status: status || 200,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'access-control-allow-origin': '*',
      'cache-control': ttl ? 'public, max-age=' + ttl : 'no-store',
    },
  });
}