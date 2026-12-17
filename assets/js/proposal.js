/* 시안 전용: 머리줄 그림자 + 보일 때 등장(한 번만) */
(function () {
  var top = document.querySelector('.top');
  var onScroll = function () { top && top.classList.toggle('is-stuck', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  var sel = '.rcard, .plan, .dv, .rcardx, .auto-grid > li, .step-row li, .fit-cards, .statband, .proof-screen, .cmp-wrap, .faq-list, .host-pic';
  var els = document.querySelectorAll(sel);
  document.documentElement.classList.add('js-reveal');
  els.forEach(function (el, k) {
    el.setAttribute('data-rv', '');
    var sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
    el.style.setProperty('--i', Math.min(sib, 5));
  });
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
  els.forEach(function (el) { io.observe(el); });
})();
