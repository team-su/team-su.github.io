/* Table of contents — sticky sidebar on wide screens, bottom sheet on narrow
   ones. Ported from the previous su-theme (aside.toc + #toc-toggle), with the
   classes renamed to post-toc/… and the scroll-spy kept as-is:
   - clicking a link closes the sheet and jumps to the heading
   - the active link follows the viewport (IntersectionObserver, scroll fallback)
   - the TOC box auto-scrolls so the active link stays visible */
(function () {
  var toc = document.getElementById("toc");
  var toggle = document.getElementById("toc-toggle");
  var overlay = document.getElementById("toc-overlay");
  if (!toc || !toggle) return;

  var body = document.body;

  function openToc() {
    toc.classList.add("post-toc--open");
    toggle.classList.add("toc-toggle--active");
    toggle.setAttribute("aria-expanded", "true");
    if (overlay) overlay.classList.add("toc-overlay--visible");
    body.classList.add("toc-panel-open");
  }

  function closeToc() {
    toc.classList.remove("post-toc--open");
    toggle.classList.remove("toc-toggle--active");
    toggle.setAttribute("aria-expanded", "false");
    if (overlay) overlay.classList.remove("toc-overlay--visible");
    body.classList.remove("toc-panel-open");
  }

  toggle.addEventListener("click", function () {
    if (toc.classList.contains("post-toc--open")) closeToc();
    else openToc();
  });

  if (overlay) overlay.addEventListener("click", closeToc);

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && toc.classList.contains("post-toc--open")) {
      closeToc();
      toggle.focus();
    }
  });

  var links = toc.querySelectorAll("a");
  var headings = []; // [{ link: <a>, el: <heading> }]

  function headingId(href) {
    if (!href || href.charAt(0) !== "#") return "";
    try {
      return decodeURIComponent(href.substring(1));
    } catch (err) {
      return href.substring(1);
    }
  }

  function jumpToHeading(href) {
    var id = headingId(href);
    var el = id ? document.getElementById(id) : null;
    if (!el) return false;
    closeToc();
    el.scrollIntoView({ behavior: "auto", block: "start" });
    try {
      history.replaceState(null, "", "#" + id);
    } catch (err) {}
    return true;
  }

  toc.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a || !toc.contains(a)) return;
    if (jumpToHeading(a.getAttribute("href"))) e.preventDefault();
  });

  for (var i = 0; i < links.length; i++) {
    var el = document.getElementById(headingId(links[i].getAttribute("href")));
    if (el) headings.push({ link: links[i], el: el });
  }

  if (headings.length === 0) return;

  var activeLink = null;
  var HEADING_OFFSET = 64;

  function setActive(current) {
    if (current === activeLink) return;
    for (var k = 0; k < links.length; k++) {
      links[k].classList.remove("post-toc__link--active");
      links[k].removeAttribute("aria-current");
    }
    if (current) {
      current.classList.add("post-toc__link--active");
      current.setAttribute("aria-current", "true");
      if (toc.scrollHeight > toc.clientHeight) {
        var linkOffset =
          current.getBoundingClientRect().top -
          toc.getBoundingClientRect().top +
          toc.scrollTop;
        var linkH = current.getBoundingClientRect().height;
        var tocH = toc.clientHeight;
        var margin = 16;
        if (linkOffset < toc.scrollTop + margin) {
          toc.scrollTop = linkOffset - margin;
        } else if (linkOffset + linkH > toc.scrollTop + tocH - margin) {
          toc.scrollTop = linkOffset + linkH - tocH + margin;
        }
      }
    }
    activeLink = current;
  }

  function fallbackActive() {
    var current = null;
    for (var j = 0; j < headings.length; j++) {
      if (headings[j].el.getBoundingClientRect().top <= HEADING_OFFSET) {
        current = headings[j].link;
      }
    }
    if (!current) {
      var atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 80;
      if (atBottom) current = headings[headings.length - 1].link;
    }
    setActive(current);
  }

  /* 用滚动位置算"最后一个越过阈值线的标题"，比 IntersectionObserver
     更稳：快速跳转/即时定位时 IO 可能整段跳过、状态残留，这里随时都能重算。 */
  var pending = false;
  function onScroll() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(function () {
      fallbackActive();
      pending = false;
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  fallbackActive();
})();
