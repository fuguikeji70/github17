/* ==========================================================================
   无极限 · 首页静态复刻 —— 交互脚本（纯前端，无网络请求）
   - 卡片按数据渲染
   - 在线人数随机浮动
   - 下载弹层 / 客服面板 / 本地演示会话   ========================================================================== */
(function () {
  "use strict";

  /* ==========================================================================
     客服跳转配置 —— 对接其他客服系统只改这一段
     入口按钮（悬浮球 / 控制台 / 卡片）只负责弹出客服面板；
     面板里不论选哪个咨询类型，点「连接在线客服」都跳到下面这一个地址。
     url        : 你的客服系统地址；留空或 "#" 则退回本地演示会话
     target     : "_blank" 新标签打开；"_self" 当前页跳转
     topicParam : 需要在地址上带咨询类型时填参数名（如 "topic"）；默认不带
     ========================================================================== */
  var SERVICE = {
    url: "https://tawk.to/chat/6b0ffc3aabfddf3cf418bb45/1k8r72hq9",
    target: "_blank",
    topicParam: ""
  };

  /* ---------- 数据 ---------- */
  var TAGS = ["澳洲5/10", "极速赛车", "极速飞艇", "极速时时彩", "重庆时时彩", "幸运飞艇"];

  var APPS = [
    { name: "名爵 APP", icon: "assets/app-mingjue.png", url: "https://mjbot.vip", room: "823333" },
    { name: "即将上线", icon: "", url: "#", comingSoon: true },
    { name: "即将上线", icon: "", url: "#", comingSoon: true },
    { name: "即将上线", icon: "", url: "#", comingSoon: true }
  ];

  /* ---------- 节点 ---------- */
  var appList = document.getElementById("appList");
  var overlay = document.getElementById("overlay");
  var dialog = document.getElementById("dialog");
  var dialogTitle = document.getElementById("dialogTitle");
  var dialogBody = document.getElementById("dialogBody");
  var onlineCount = document.getElementById("onlineCount");

  var online = 930;
  var selectedTopic = "其他咨询";
  var lastFocus = null;
  var closeTimer = null;

  /* ---------- 工具 ---------- */
  function escapeHtml(value) {
    var box = document.createElement("div");
    box.textContent = value == null ? "" : String(value);
    return box.innerHTML;
  }

  function clock() {
    var d = new Date();
    var pad = function (n) { return n < 10 ? "0" + n : "" + n; };
    return pad(d.getHours()) + ":" + pad(d.getMinutes());
  }

  /* ---------- 应用卡片 ---------- */
  function tagHtml(list) {
    return list.map(function (t) { return "<span>" + escapeHtml(t) + "</span>"; }).join("");
  }

  /* 卡角皇冠（矢量，跟随 currentColor） */
  var CROWN = '<svg class="card-crown" viewBox="0 0 64 42" aria-hidden="true">' +
    '<path d="M4 33 L9 9 L23 24 L32 3 L41 24 L55 9 L60 33 Z"/>' +
    '<rect x="4" y="33" width="56" height="7" rx="2"/>' +
    '<circle cx="9" cy="8" r="2.6"/><circle cx="32" cy="2.6" r="2.6"/><circle cx="55" cy="8" r="2.6"/>' +
  '</svg>';

  function cardHtml(app, index) {
    if (app.comingSoon) {
      return '<article class="app-card is-coming">' +
        '<div class="app-main">' +
          '<span class="coming-emblem"><b>无极限</b><small>COMING SOON</small></span>' +
          '<div class="app-copy">' +
            '<div class="app-title"><h2>全新应用 · 即将上线</h2></div>' +
            '<p>平台正在筹备中，正式开放后将在这里公布。</p>' +
          '</div>' +
        '</div>' +
        '<div class="actions coming-actions">' +
          '<button type="button" disabled>即将上线</button>' +
          '<button type="button" disabled>敬请期待</button>' +
          '<button type="button" data-action="service">实力入驻</button>' +
        '</div>' +
      '</article>';
    }

    return '<article class="app-card">' +
      CROWN +
      '<div class="app-main">' +
        '<img class="app-icon" src="' + app.icon + '" alt="' + escapeHtml(app.name) + '" loading="lazy">' +
        '<div class="app-copy">' +
          '<div class="app-title">' +
            '<h2>' + escapeHtml(app.name) + '</h2>' +
            (app.room ? '<span class="app-room">房间号：<b>' + escapeHtml(app.room) + '</b></span>' : '') +
            '<img src="assets/img2.png" alt="福利" loading="lazy">' +
          '</div>' +
          '<div class="tags">' + tagHtml(TAGS) + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="actions">' +
        '<button type="button" data-action="download" data-index="' + index + '"><img src="assets/icon6.png" alt="">下载APP</button>' +
        '<button type="button" data-action="service"><img src="assets/icon7.png" alt="">在线客服</button>' +
      '</div>' +
    '</article>';
  }

  appList.innerHTML = APPS.map(cardHtml).join("");

  /* ---------- 在线人数 ---------- */
  window.setInterval(function () {
    online = Math.max(800, Math.min(5000, online + Math.floor(Math.random() * 50) - 20));
    onlineCount.textContent = online.toLocaleString();
    onlineCount.classList.remove("number-pop");
    void onlineCount.offsetWidth; /* 强制回流，重放动画 */
    onlineCount.classList.add("number-pop");
  }, 3000);

  /* ---------- 弹层基础 ---------- */
  function openDialog(kind, title, html) {
    window.clearTimeout(closeTimer);
    lastFocus = document.activeElement;
    dialogTitle.textContent = title;
    dialogBody.innerHTML = html;
    dialog.dataset.kind = kind;
    overlay.dataset.kind = kind;
    overlay.hidden = false;
    document.body.classList.add("modal-open");
    requestAnimationFrame(function () {
      dialog.classList.add("is-visible");
      dialog.querySelector(".close").focus();
    });
  }

  function closeDialog() {
    dialog.classList.remove("is-visible");
    closeTimer = window.setTimeout(function () {
      overlay.hidden = true;
      document.body.classList.remove("modal-open");
      if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
    }, 180);
  }

  /* ---------- 下载弹层 ---------- */
  function openDownload(app) {
    var href = app.url || "#";
    openDialog("download", app.name + " 官方下载",
      '<div class="download-brand">' +
        '<img src="' + app.icon + '" alt="">' +
        '<strong>' + escapeHtml(app.name) + '</strong>' +
      '</div>' +
      '<a href="' + href + '">　苹果官方下载</a>' +
      '<a href="' + href + '">　安卓官方下载</a>'
    );
  }

  /* ---------- 客服面板 ---------- */
  function servicePanelHtml() {
    return '<div class="player-support-head">' +
        '<span class="player-support-mark" aria-hidden="true"></span>' +
        '<div><small>PLAYER SUPPORT</small><strong>无极限玩家服务中心</strong></div>' +
        '<b><i></i> 在线</b>' +
      '</div>' +
      '<div class="support-card">' +
        '<div class="support-avatar"><img src="assets/service.png" alt="在线客服头像"><i></i></div>' +
        '<div class="support-intro"><strong>玩家专属客服</strong><span><i></i> 当前在线 · 快速响应</span></div>' +
      '</div>' +
      '<div class="support-message"><span>客服消息</span>' +
        '<p>您好，欢迎来到无极限玩家服务中心。请选择需要咨询的内容，我们将为您接入在线客服。</p>' +
      '</div>' +
      '<div class="topic-grid" role="group" aria-label="选择咨询类型">' +
        '<button type="button" data-topic="APP下载咨询"><span>↓</span>APP 下载</button>' +
        '<button type="button" data-topic="安全码房间号"><span>◇</span>安全码 / 房间号</button>' +
        '<button type="button" data-topic="充值提款咨询"><span>¥</span>充值 / 提款</button>' +
        '<button type="button" data-topic="其他咨询" class="is-active"><span>•••</span>其他问题</button>' +
      '</div>' +
      '<button class="start-chat" type="button" data-start-chat>' +
        '<span class="chat-bubble">●</span><span data-chat-label>连接在线客服</span><i>›</i>' +
      '</button>' +
      '<div class="service-note"><i></i> 安全连接 · 隐私保护 · 玩家专属通道</div>';
  }

  function openServicePanel() {
    selectedTopic = "其他咨询";
    openDialog("service", "玩家在线客服", servicePanelHtml());
  }

  /* ---------- 面板内「连接在线客服」：带着咨询类型跳转到外部客服系统 ---------- */
  function serviceTargetUrl(topic) {
    if (!SERVICE.url || SERVICE.url === "#") return "";
    if (!SERVICE.topicParam) return SERVICE.url;
    var sep = SERVICE.url.indexOf("?") === -1 ? "?" : "&";
    return SERVICE.url + sep + SERVICE.topicParam + "=" + encodeURIComponent(topic);
  }

  function goService(topic) {
    var target = serviceTargetUrl(topic);
    if (!target) {           /* 没配地址：退回本地演示会话，方便预览面板效果 */
      openChat(topic);
      return;
    }
    if (SERVICE.target === "_self") {
      window.location.href = target;
    } else {
      window.open(target, "_blank", "noopener");
    }
  }

  /* ---------- 会话（本地演示，不发起任何请求） ---------- */
  function openChat(topic) {
    openDialog("live-chat", "玩家在线客服",
      '<div class="live-chat-head">' +
        '<div class="support-avatar"><img src="assets/service.png" alt="客服头像"><i></i></div>' +
        '<div><strong>无极限玩家客服</strong><span data-chat-state><i></i>在线</span></div>' +
        '<button type="button" data-new-chat>新咨询</button>' +
      '</div>' +
      '<div class="live-chat-topic">咨询类型：<b>' + escapeHtml(topic) + '</b></div>' +
      '<div class="live-chat-messages" data-chat-messages aria-live="polite"></div>' +
      '<form class="live-chat-compose" data-chat-form>' +
        '<label class="chat-image-button" title="发送图片">📷<input class="chat-image-input" type="file" name="image" accept="image/*"></label>' +
        '<input name="message" maxlength="1000" autocomplete="off" placeholder="输入消息…" aria-label="输入消息">' +
        '<button type="submit">发送</button>' +
      '</form>' +
      '<div class="service-note"><i></i> 静态演示 · 消息仅在本页显示</div>'
    );

    pushMessage("agent", "无极限玩家客服",
      "您好，欢迎来到无极限玩家服务中心，已收到您的「" + topic + "」咨询。");
    dialogBody.querySelector("input[name=message]").focus();
  }

  function pushMessage(who, name, text) {
    var list = dialogBody.querySelector("[data-chat-messages]");
    if (!list) return;
    var mine = who === "visitor";
    var item = document.createElement("div");
    item.className = "chat-message " + (mine ? "is-mine" : "is-agent");
    item.innerHTML = "<span>" + escapeHtml(name) + "</span><p>" + escapeHtml(text) + "</p><time>" + clock() + "</time>";
    list.appendChild(item);
    list.scrollTop = list.scrollHeight;
  }

  /* ---------- 事件绑定 ---------- */
  appList.addEventListener("click", function (event) {
    var button = event.target.closest("button[data-action]");
    if (!button) return;
    if (button.dataset.action === "download") {
      openDownload(APPS[Number(button.dataset.index)]);
    } else {
      openServicePanel();      /* 入口只弹面板，跳转发生在面板里的按钮上 */
    }
  });

  document.querySelectorAll("[data-service]").forEach(function (entry) {
    entry.addEventListener("click", function (event) {
      event.preventDefault();
      openServicePanel();
    });
  });

  dialogBody.addEventListener("click", function (event) {
    var topic = event.target.closest("[data-topic]");
    if (topic) {
      selectedTopic = topic.dataset.topic;
      dialogBody.querySelectorAll("[data-topic]").forEach(function (item) {
        item.classList.toggle("is-active", item === topic);
      });
      return;
    }
    if (event.target.closest("[data-start-chat]")) {
      goService(selectedTopic);   /* ← 选完问题点这里，跳转外部客服系统 */
    }
    if (event.target.closest("[data-new-chat]")) {
      openServicePanel();
    }
  });

  dialogBody.addEventListener("submit", function (event) {
    var form = event.target.closest("[data-chat-form]");
    if (!form) return;
    event.preventDefault();
    var input = form.querySelector("input[name=message]");
    var text = input.value.trim();
    if (!text) return;
    pushMessage("visitor", "我", text);
    input.value = "";
    window.setTimeout(function () {
      pushMessage("agent", "无极限玩家客服", "演示环境：消息仅在本地显示，尚未接入真实客服。");
    }, 700);
  });

  dialogBody.addEventListener("change", function (event) {
    var input = event.target.closest('input[type="file"][name="image"]');
    if (!input || !input.files || !input.files[0]) return;
    var file = input.files[0];
    if (file.size > 5242880) {
      window.alert("图片不能超过5MB");
      input.value = "";
      return;
    }
    var list = dialogBody.querySelector("[data-chat-messages]");
    if (list) {
      var item = document.createElement("div");
      item.className = "chat-message is-mine";
      item.innerHTML = "<span>我</span><p>" + escapeHtml(file.name) + "</p><time>" + clock() + "</time>";
      list.appendChild(item);
      list.scrollTop = list.scrollHeight;
    }
    input.value = "";
  });

  overlay.addEventListener("click", function (event) {
    if (event.target === overlay || event.target.closest("[data-close]")) closeDialog();
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !overlay.hidden) closeDialog();
  });
})();
