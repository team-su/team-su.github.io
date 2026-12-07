/* Long tables of contents only — ported from the flavor theme.
   The median post has six headings, so most lists are shown whole. Above
   LONG_THRESHOLD entries the list is capped (see .is-long in the css) and
   this adds a bottom fade while it actually overflows — the scrollbar
   itself stays hidden so the list never turns back into a framed panel.

   原位实现只在加载/resize 时算一次，内层滚到底后遮罩不会消失，最后几条
   一直压在渐隐里（几乎点不到）。这里改成跟着内层滚动实时更新：只有下方
   确实还有内容时才渐隐，滚到底就是清爽的最后一条。 */
(function () {
  var LONG_THRESHOLD = 25;

  var block = document.querySelector(".post-toc");
  var body = block && block.querySelector(".post-toc__body");
  if (!body) return;

  function overflowingBelow() {
    // 2px 容差：亚像素滚动位置会让差值停在 1px 上下
    return body.scrollHeight - body.scrollTop - body.clientHeight > 2;
  }

  function update() {
    var items = body.querySelectorAll("li").length;
    var long = items > LONG_THRESHOLD;
    block.classList.toggle("is-long", long);
    if (!long) {
      body.classList.remove("is-clipped");
      return;
    }
    body.classList.toggle("is-clipped", overflowingBelow());
  }

  var frame = 0;
  function schedule() {
    if (frame) return;
    frame = requestAnimationFrame(function () {
      frame = 0;
      update();
    });
  }

  body.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", update);
  // 链接跳转后列表可能刚被布局改变，等一帧再算
  block.addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest("a")) requestAnimationFrame(update);
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(update);

  update();
})();
