/* 설정(site.config.js)을 화면에 반영한다. 외부로 아무것도 보내지 않는다. */
(function () {
  var C = window.SITE_CONFIG || {};
  var review = !!C.reviewMode;
  var $ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var has = function (v) { return typeof v === 'string' && v.trim() !== ''; };
  var showCase = C.showCase !== false;
  var showReport = C.showReportItem !== false;
  var reviews = Array.isArray(C.reviews) ? C.reviews.filter(function (r) { return r && has(r.text || r.image); }) : [];

  // 검토 띠
  $('[data-review]').forEach(function (el) { el.hidden = !review; });

  // 확인 필요 표시(검토 모드에서 빈칸만)
  var biz = C.business || {};
  var bizFilled = ['name', 'owner', 'regNo', 'address'].some(function (k) { return has(biz[k]); });
  var empty = {
    applyUrl: !has(C.applyUrl),
    priceStandard: !has(C.priceStandard),
    priceExpert: !has(C.priceExpert),
    business: !bizFilled,
    report: showReport && !C.reportConfirmed,
    reviews1: showCase && !reviews.some(function (r) { return +r.case === 1; }),
    reviews2: showCase && !reviews.some(function (r) { return +r.case === 2; }),
    caseTitle: showCase && !C.caseShowTitle,
    breakeven: !(C.breakevenFees && C.breakevenFees.length),
    editCount: true,   // 수정 횟수: 가격 확정 때 정함(검토용에서만 보임)
    beSheet: true      // 손익분기점 계산서·시트를 어느 구성에 드릴지(검토용에서만 보임)
  };
  $('[data-need]').forEach(function (el) {
    el.hidden = !(review && empty[el.getAttribute('data-need')]);
  });

  // 회차별 결과 보고서 항목 / 성과 구간 켜고 끄기
  $('[data-report-item]').forEach(function (el) { el.hidden = !showReport; });
  $('[data-case-section]').forEach(function (el) { el.hidden = !showCase; });
  $('[data-case-on]').forEach(function (el) { el.hidden = !showCase; });
  $('[data-case-off]').forEach(function (el) { el.hidden = showCase; });

  // 성과 카드: 가린 이름, 책 제목(동의 뒤에만)
  var names = C.caseNames || {};
  var titles = C.caseTitles || {};
  $('[data-case-name]').forEach(function (el) {
    var k = el.getAttribute('data-case-name');
    if (has(names[k])) el.textContent = names[k];
  });
  $('[data-case-title]').forEach(function (el) {
    var k = el.getAttribute('data-case-title');
    var ok = !!C.caseShowTitle && has(titles[k]);
    el.hidden = !ok;
    if (ok) el.textContent = '『' + titles[k] + '』';
  });

  // 후기 칸: 있으면 말풍선, 없으면 검토용은 자리 표시, 배포용은 칸을 통째로 숨김
  $('[data-reviews]').forEach(function (box) {
    var n = +box.getAttribute('data-reviews');
    var list = reviews.filter(function (r) { return +r.case === n; });
    var slot = $('[data-rev-empty]', box)[0];
    var out = $('[data-rev-list]', box)[0];
    if (list.length) {
      box.hidden = false;
      if (slot) slot.hidden = true;
      list.forEach(function (r) {
        var q = document.createElement('figure');
        q.className = 'bubble';
        if (has(r.image)) {
          var im = document.createElement('img');
          im.src = r.image; im.alt = '수강생 후기 캡처'; im.loading = 'lazy';
          q.appendChild(im);
        }
        if (has(r.text)) {
          var p = document.createElement('blockquote');
          p.textContent = r.text; q.appendChild(p);
        }
        if (has(r.who)) {
          var c = document.createElement('figcaption');
          c.textContent = r.who; q.appendChild(c);
        }
        out.appendChild(q);
      });
    } else {
      box.hidden = !review;
      if (slot) slot.hidden = !review;
    }
  });

  // 신청 버튼
  if (has(C.applyUrl)) {
    $('[data-apply-main]').forEach(function (a) { a.href = C.applyUrl; });
  } else {
    // 12/4 사장님: 테스트 홈페이지. 신청 버튼은 보이게 두되 아직 어디에도 연결하지 않는다.
    $('[data-apply-main]').forEach(function (a) {
      a.removeAttribute('target'); a.removeAttribute('href');
      a.setAttribute('role', 'button'); a.setAttribute('aria-disabled', 'true'); a.setAttribute('tabindex', '0');
      var note = document.createElement('p');
      note.className = 'apply-note'; note.textContent = '상담 접수는 준비 중입니다.';
      if (!review) a.parentNode.insertBefore(note, a.nextSibling);
    });
  }

  // 가격
  if (has(C.priceStandard)) $('[data-price="standard"]').forEach(function (e) { e.textContent = C.priceStandard; });
  if (has(C.priceExpert)) $('[data-price="expert"]').forEach(function (e) { e.textContent = C.priceExpert; });

  // 손익분기점: 컨설팅비가 들어오면 본전 부수 열을 계산해 붙인다(정산 대상 금액 = 책값 x 65%, 소수점 올림)
  var fees = (C.breakevenFees || []).filter(function (n) { return typeof n === 'number' && n > 0; });
  $('[data-be]').forEach(function (t) {
    if (!fees.length) return;
    var head = t.tHead.rows[0];
    fees.forEach(function (f) {
      var th = document.createElement('th'); th.scope = 'col';
      th.textContent = (f / 10000).toLocaleString('ko-KR') + '만 원 본전'; head.appendChild(th);
    });
    $('tbody tr', t).forEach(function (tr) {
      var price = +tr.getAttribute('data-price');
      fees.forEach(function (f) {
        var td = document.createElement('td');
        td.textContent = Math.ceil(f / (price * 0.65)) + '부'; tr.appendChild(td);
      });
    });
    $('[data-be-fee]').forEach(function (e) { e.hidden = false; });
  });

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
