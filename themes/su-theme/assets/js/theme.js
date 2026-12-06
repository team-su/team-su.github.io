/* 主题切换：localStorage 持久化，未设置时跟随系统。 */
(function () {
  var KEY = "theme";
  var root = document.documentElement;
  var stored = null;
  try { stored = localStorage.getItem(KEY); } catch (e) {}
  var value =
    (window.__theme && window.__theme.value) ||
    (stored === "light" || stored === "dark" ? stored : null) ||
    (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");

  function reflect() {
    root.setAttribute("data-theme", value);
    var btn = document.getElementById("theme-toggle");
    if (btn) {
      btn.setAttribute("aria-label", value === "dark" ? "Switch to light theme" : "Switch to dark theme");
      btn.setAttribute("aria-live", "polite");
    }
    var bg = value === "dark" ? "#212737" : "#fdfdfd";
    var metas = document.querySelectorAll('meta[name="theme-color"]');
    for (var i = 0; i < metas.length; i++) metas[i].setAttribute("content", bg);
  }

  reflect();

  document.addEventListener("click", function (e) {
    var btn = e.target.closest && e.target.closest("#theme-toggle");
    if (!btn) return;
    e.preventDefault();
    value = value === "dark" ? "light" : "dark";
    try { localStorage.setItem(KEY, value); } catch (err) {}
    reflect();
  });

  // 用户没手动选过时，跟随系统切换
  if (window.matchMedia) {
    var mq = window.matchMedia("(prefers-color-scheme: dark)");
    if (mq.addEventListener) {
      mq.addEventListener("change", function (ev) {
        var current = null;
        try { current = localStorage.getItem(KEY); } catch (err) {}
        if (current) return;
        value = ev.matches ? "dark" : "light";
        reflect();
      });
    }
  }
})();
