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
    business: !bizFilled,
    report: showReport && !C.reportConfirmed,
    reviews1: showCase && !reviews.some(function (r) { return +r.case === 1; }),
    reviews2: showCase && !reviews.some(function (r) { return +r.case === 2; }),
    caseTitle: showCase && !C.caseShowTitle,
    editCount: true    // 수정 횟수: 상담 때 정함(검토용에서만 보임)
  };
  $('[data-need]').forEach(function (el) {
    el.hidden = !(review && empty[el.getAttribute('data-need')]);
  });

  // 회차별 결과 보고서 항목 / 성과 구간 켜고 끄기
  $('[data-report-item]').forEach(function (el) { el.hidden = !showReport; });
  $('[data-data-samples]').forEach(function (el) { el.hidden = C.showDataSamples === false; });
  $('[data-case-section]').forEach(function (el) { el.hidden = !showCase; });
  $('[data-case-on]').forEach(function (el) { el.hidden = !showCase; });
  $('[data-case-off]').forEach(function (el) { el.hidden = showCase; });

  // 실적 칸 스토어 화면: 기본 = 컨설팅한 책 칸의 표지·제목·작가를 흐리게(a), 동의 뒤 caseShowTitle: true = 선명(b), showCase: false = 카이안 책만 강조(c)
  $('[data-proof-img]').forEach(function (img) {
    var v = !showCase ? 'c' : (C.caseShowTitle ? 'b' : 'a');
    img.src = 'assets/img/proof-' + v + '.webp';
    img.setAttribute('data-proof-variant', v);
    if (v === 'c') img.alt = '디하북스 스토어 베스트셀러 화면. 첫 줄 세 번째가 카이안의 『스마트 유튜브』입니다. 다른 책은 흐리게 가렸습니다.';
    if (v === 'b' && has((C.caseTitles || {}).c1)) {
      var who = has((C.caseNames || {}).c1) ? C.caseNames.c1 + '님 ' : '';
      $('[data-legend-consult]').forEach(function (s) { s.textContent = '컨설팅한 책: ' + who + '『' + C.caseTitles.c1 + '』, 둘째 줄 첫 번째'; });
    }
    if (v === 'b') img.alt ='디하북스 스토어 베스트셀러 화면. 첫 줄 세 번째가 카이안의 『스마트 유튜브』(직접 쓴 책), 둘째 줄 첫 번째가 컨설팅한 책(베스트셀러)입니다. 나머지 책은 흐리게 가렸습니다.';
  });

  // 성과 카드: 가린 이름, 책 제목(동의 뒤에만)
  var names = C.caseNames || {};
  var titles = C.caseTitles || {};
  $('[data-case-name]').forEach(function (el) {
    var k = el.getAttribute('data-case-name');
    if (has(names[k])) el.textContent = names[k];
  });
  // 책 표지 3D 목업은 책 제목 공개(caseShowTitle)일 때만, 아니면 회색 책 실루엣
  $('[data-case-cover]').forEach(function (el) { el.hidden = !C.caseShowTitle; });
  $('[data-case-sil]').forEach(function (el) { el.hidden = !!C.caseShowTitle; });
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
      list.forEach(function (r, k) {
        var q = document.createElement('figure');
        q.className = 'bubble rev';
        if (has(r.title)) {                       // 원문에서 뽑은 대표 문장(크게)
          var t = document.createElement('p');
          t.className = 'rev-title'; t.textContent = r.title; q.appendChild(t);
        }
        if (has(r.image)) {
          var im = document.createElement('img');
          im.src = r.image; im.alt = '수강생 후기 캡처'; im.loading = 'lazy';
          q.appendChild(im);
        }
        if (has(r.text)) {
          var bq = document.createElement('blockquote');
          bq.className = 'rev-body';
          bq.id = 'rev-' + n + '-' + k;
          var hl = Array.isArray(r.hl) ? r.hl.filter(has) : [];
          // 문단은 빈 줄로 나누고, 문단 안 줄바꿈(메신저 줄바꿈)은 띄어쓰기로 이어 읽기 쉽게
          r.text.split(/\n\s*\n/).forEach(function (para) {
            var pe = document.createElement('p');
            var s = para.replace(/\s*\n\s*/g, ' ').trim();
            while (s) {                            // 강조 구절은 <mark>로, 나머지는 글자 그대로(textContent)
              var at = -1, hit = '';
              hl.forEach(function (h) { var i = s.indexOf(h); if (i >= 0 && (at < 0 || i < at)) { at = i; hit = h; } });
              if (at < 0) { pe.appendChild(document.createTextNode(s)); break; }
              if (at > 0) pe.appendChild(document.createTextNode(s.slice(0, at)));
              var mk = document.createElement('mark'); mk.textContent = hit; pe.appendChild(mk);
              s = s.slice(at + hit.length);
            }
            bq.appendChild(pe);
          });
          q.appendChild(bq);
          var more = document.createElement('button');
          more.type = 'button'; more.className = 'rev-more';
          more.setAttribute('aria-controls', bq.id); more.setAttribute('aria-expanded', 'false');
          more.textContent = '후기 전체 보기';
          more.addEventListener('click', function () {
            var open = q.classList.toggle('is-open');
            more.setAttribute('aria-expanded', open ? 'true' : 'false');
            more.textContent = open ? '접기' : '후기 전체 보기';
          });
          q.appendChild(more);
          q.classList.add('is-clamp');
        }
        if (has(r.who)) {
          var c = document.createElement('figcaption');
          var av = document.createElement('span');
          av.className = 'rev-av'; av.setAttribute('aria-hidden', 'true'); av.textContent = r.who.trim().charAt(0);
          var nm = document.createElement('span');
          nm.textContent = r.who;
          c.appendChild(av); c.appendChild(nm); q.appendChild(c);
        }
        out.appendChild(q);
        // 짧아서 접을 필요가 없으면 버튼 숨김
        requestAnimationFrame(function () {
          var bq2 = q.querySelector('.rev-body'), btn = q.querySelector('.rev-more');
          if (bq2 && btn && bq2.scrollHeight <= bq2.clientHeight + 4) { q.classList.remove('is-clamp'); btn.hidden = true; }
        });
      });
    } else {
      var keep = Array.isArray(C.reviewSlots) && C.reviewSlots.indexOf(n) >= 0;   // 후기 받기 전 빈칸을 미리 보이게 할 사례
      box.hidden = !(review || keep);
      if (slot) slot.hidden = !(review || keep);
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
