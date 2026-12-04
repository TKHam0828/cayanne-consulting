/* 설정(site.config.js)을 화면에 반영한다. 외부로 아무것도 보내지 않는다. */
(function () {
  var C = window.SITE_CONFIG || {};
  var review = !!C.reviewMode;
  var $ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var has = function (v) { return typeof v === 'string' && v.trim() !== ''; };

  // 검토 띠
  $('[data-review]').forEach(function (el) { el.hidden = !review; });

  // 확인 필요 표시(검토 모드에서 빈칸만)
  var biz = C.business || {};
  var bizFilled = ['name', 'owner', 'regNo', 'address'].some(function (k) { return has(biz[k]); });
  var empty = {
    applyUrl: !has(C.applyUrl),
    priceStandard: !has(C.priceStandard),
    priceExpert: !has(C.priceExpert),
    business: !bizFilled
  };
  $('[data-need]').forEach(function (el) {
    el.hidden = !(review && empty[el.getAttribute('data-need')]);
  });

  // 신청 버튼
  if (has(C.applyUrl)) {
    $('[data-apply-main]').forEach(function (a) { a.href = C.applyUrl; });
  } else {
    // 12/4 사장님: 테스트 홈페이지 — 신청 버튼은 보이게 두되 아직 어디에도 연결하지 않는다.
    // 머리·첫 화면 버튼은 맨 아래 신청 칸으로 내려가기만 하고, 신청 칸 버튼은 눌러도 이동하지 않는다.
    $('[data-apply-main]').forEach(function (a) {
      a.removeAttribute('target'); a.removeAttribute('href');
      a.setAttribute('role', 'button'); a.setAttribute('aria-disabled', 'true'); a.setAttribute('tabindex', '0');
      var note = document.createElement('p');
      note.className = 'apply-note'; note.textContent = '상담 접수는 준비 중입니다.';
      note.style.cssText = 'margin:12px 0 0;font-size:14px;opacity:.85';
      if (!review) a.parentNode.insertBefore(note, a.nextSibling);
    });
  }

  // 가격
  if (has(C.priceStandard)) $('[data-price="standard"]').forEach(function (e) { e.textContent = C.priceStandard; });
  if (has(C.priceExpert)) $('[data-price="expert"]').forEach(function (e) { e.textContent = C.priceExpert; });

  // 문의 메일
  if (has(C.contactEmail)) {
    $('[data-contact]').forEach(function (p) { p.hidden = false; });
    $('[data-email]').forEach(function (a) { a.href = 'mailto:' + C.contactEmail; a.textContent = C.contactEmail; });
  }

  // 사업자 정보
  var labels = [['name', '상호'], ['owner', '대표자'], ['regNo', '사업자등록번호'], ['mailOrderNo', '통신판매업 신고번호'], ['address', '주소'], ['email', '메일']];
  $('[data-biz]').forEach(function (dl) {
    var n = 0;
    labels.forEach(function (l) {
      if (!has(biz[l[0]])) return;
      var w = document.createElement('div');
      var dt = document.createElement('dt'); dt.textContent = l[1];
      var dd = document.createElement('dd'); dd.textContent = biz[l[0]];
      w.appendChild(dt); w.appendChild(dd); dl.appendChild(w); n++;
    });
    dl.hidden = n === 0;
  });
})();
