/* بوابة نُمُو: اختيار إجباري بين نُمُو التسويقية ونُمُو التعليمية عند أول صفحة من كل زيارة.
   تُحمَّل في <head> كل صفحات الموقع التسويقي، ولا تُحمَّل في /numuedu/.
   بدون JavaScript تظهر الصفحة كالمعتاد. */
(function () {
  "use strict";

  var KEY = "numu-gateway-choice";
  var EDU_URL = "/numuedu/";
  var MARKETING_LOGO = "/assets/logo/numu-full-logo-color.svg";
  var EDU_LOGO = "/assets/logo/numu-edu-logo-640.jpg";

  // اختيار «التسويقية» يبقى طوال الجلسة فقط، فكل زيارة جديدة تبدأ بالاختيار.
  function chosen() {
    try { return sessionStorage.getItem(KEY) === "marketing"; } catch (e) { return false; }
  }
  function remember() {
    try { sessionStorage.setItem(KEY, "marketing"); } catch (e) { /* التخزين محجوب: نكمل بدونه */ }
  }

  if (chosen() || /^\/numuedu(\/|$)/.test(location.pathname)) return;

  var root = document.documentElement;
  root.classList.add("numu-gate-on");

  var css =
    "html.numu-gate-on,html.numu-gate-on body{overflow:hidden!important}" +
    "html.numu-gate-on body>*:not(#numu-gate){visibility:hidden!important}" +
    "#numu-gate{position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;" +
    "padding:24px 16px;overflow-y:auto;background:#F7F5F0;color:#1C2433;direction:rtl;" +
    "font-family:\"IBM Plex Sans Arabic\",\"Noto Sans Arabic\",Tahoma,sans-serif}" +
    "#numu-gate .ng-box{width:100%;max-width:720px;margin:auto;text-align:center}" +
    "#numu-gate h1{margin:0 0 6px;font-size:1.625rem;font-weight:700;color:#16284A;line-height:1.4}" +
    "#numu-gate p{margin:0 0 28px;font-size:1rem;color:#5B6170}" +
    "#numu-gate .ng-grid{display:grid;grid-template-columns:1fr 1fr;gap:20px}" +
    "#numu-gate .ng-card{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;" +
    "min-height:280px;padding:28px 20px;border-radius:20px;border:2px solid transparent;cursor:pointer;" +
    "font:inherit;text-decoration:none;transition:transform .2s ease,box-shadow .2s ease,border-color .2s ease;" +
    "box-shadow:0 1px 0 rgba(22,40,74,.04),0 18px 40px -18px rgba(22,40,74,.35);-webkit-tap-highlight-color:transparent}" +
    "#numu-gate .ng-card:hover{transform:translateY(-3px)}" +
    "#numu-gate .ng-card:focus-visible{outline:3px solid #E6A645;outline-offset:3px}" +
    "#numu-gate .ng-mkt{background:#FFFFFF;border-color:#E3DED3;color:#16284A}" +
    "#numu-gate .ng-mkt:hover{border-color:#4A7857}" +
    "#numu-gate .ng-edu{background:#09193D;color:#FFFFFF}" +
    "#numu-gate .ng-edu:hover{border-color:#55DBB6}" +
    "#numu-gate .ng-logo{display:flex;align-items:center;justify-content:center;height:150px;width:100%}" +
    "#numu-gate .ng-mkt img{max-width:78%;max-height:110px}" +
    "#numu-gate .ng-edu img{width:150px;height:150px;border-radius:12px}" +
    "#numu-gate .ng-label{font-size:1.375rem;font-weight:700;line-height:1.3}" +
    "#numu-gate .ng-edu .ng-label{color:#55DBB6}" +
    "@media (max-width:560px){#numu-gate .ng-grid{grid-template-columns:1fr;gap:14px}" +
    "#numu-gate .ng-card{min-height:0;padding:20px 16px;gap:12px}" +
    "#numu-gate .ng-logo{height:104px}#numu-gate .ng-mkt img{max-height:84px}" +
    "#numu-gate .ng-edu img{width:104px;height:104px}#numu-gate h1{font-size:1.375rem}}" +
    "@media (prefers-reduced-motion:reduce){#numu-gate .ng-card{transition:none}#numu-gate .ng-card:hover{transform:none}}";

  var style = document.createElement("style");
  style.id = "numu-gate-style";
  style.textContent = css;
  (document.head || root).appendChild(style);

  // الموقع يفتح نافذة ترحيب (اختبار التحليل) تلقائياً بـ showModal، والنافذة المشروطة تعطّل النقر على البوابة.
  // لذلك نؤجّل أي نافذة تُفتح والبوابة ظاهرة، ونفتحها بعد اختيار «التسويقية».
  var deferred = [];
  var proto = window.HTMLDialogElement && HTMLDialogElement.prototype;
  var nativeShowModal = proto && proto.showModal;
  if (nativeShowModal) {
    proto.showModal = function () {
      if (root.classList.contains("numu-gate-on")) { if (deferred.indexOf(this) < 0) deferred.push(this); return; }
      return nativeShowModal.apply(this, arguments);
    };
  }

  function close(gate) {
    remember();
    gate.remove();
    style.remove();
    root.classList.remove("numu-gate-on");
    if (nativeShowModal) proto.showModal = nativeShowModal;
    deferred.forEach(function (dlg) {
      if (dlg.isConnected && !dlg.open) { try { nativeShowModal.call(dlg); } catch (e) { /* تجاهل */ } }
    });
    deferred = [];
  }

  function build() {
    var gate = document.createElement("div");
    gate.id = "numu-gate";
    gate.setAttribute("role", "dialog");
    gate.setAttribute("aria-modal", "true");
    gate.setAttribute("aria-labelledby", "numu-gate-title");
    gate.innerHTML =
      '<div class="ng-box">' +
        '<h1 id="numu-gate-title">أهلاً بك في نُمُو</h1>' +
        "<p>اختر القسم الذي تريد زيارته</p>" +
        '<div class="ng-grid">' +
          '<button type="button" class="ng-card ng-mkt">' +
            '<span class="ng-logo"><img src="' + MARKETING_LOGO + '" alt="" width="240" height="110"></span>' +
            '<span class="ng-label">نُمُو التسويقية</span>' +
          "</button>" +
          '<a class="ng-card ng-edu" href="' + EDU_URL + '">' +
            '<span class="ng-logo"><img src="' + EDU_LOGO + '" alt="" width="150" height="150"></span>' +
            '<span class="ng-label">نُمُو التعليمية</span>' +
          "</a>" +
        "</div>" +
      "</div>";

    var mkt = gate.querySelector(".ng-mkt");
    var edu = gate.querySelector(".ng-edu");
    mkt.addEventListener("click", function () { close(gate); });

    // الاختيار إجباري: لا إغلاق بزر Esc، ويبقى التنقل بلوحة المفاتيح داخل الزرين.
    gate.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { e.preventDefault(); return; }
      if (e.key !== "Tab") return;
      var first = mkt, last = edu;
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });

    document.body.appendChild(gate);
    mkt.focus({ preventScroll: true });
  }

  if (document.body) build();
  else document.addEventListener("DOMContentLoaded", build);
})();
