/* 列表页跳转时才给条目加 view-transition-name。
   静态写在每一条上会让归档页（30+ 行）在导航时被整页快照，明显掉帧；
   点击前只给被点的那一条命名，快照数量从 O(N) 降到 1。 */
(function () {
  document.addEventListener("click", function (e) {
    var link = e.target.closest ? e.target.closest("a.post-row__link") : null;
    if (!link) return;
    var title = link.querySelector(".post-row__title");
    if (!title) return;
    var href = link.getAttribute("href") || "";
    var slug = href.replace(/^\/+|\/+$/g, "").replace(/\//g, "-");
    if (slug) title.style.viewTransitionName = "post-" + slug;
  });
})();
