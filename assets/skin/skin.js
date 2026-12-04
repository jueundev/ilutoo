/* ilutoo 티스토리 스킨(ilutoo-skin 317559d)의 script.js 를 Jekyll 판으로 옮긴 것. 바꾼 곳은 'Jekyll 판' 주석 한 곳뿐이다. */
/* ilutoo Journal - Tistory skin script */
(function () {
  'use strict';

  var doc = document;
  var body = doc.body;
  var root = doc.documentElement;
  var bodyId = body.id || '';
  var THEME_KEY = 'ilutoo-theme';

  function $(id) { return doc.getElementById(id); }

  /* ---------- 테마 ---------- */
  var themeBtn = $('themeToggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
    });
  }

  /* ---------- 서랍 메뉴 ---------- */
  var drawer = $('drawer');
  var drawerOpen = $('drawerOpen');
  function setDrawer(open) {
    body.classList.toggle('drawer-open', open);
    if (drawer) drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    if (drawerOpen) drawerOpen.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (!open && drawerOpen) drawerOpen.focus({ preventScroll: true });
  }
  if (drawerOpen) drawerOpen.addEventListener('click', function () { setDrawer(true); });
  if ($('drawerClose')) $('drawerClose').addEventListener('click', function () { setDrawer(false); });
  if ($('drawerDim')) $('drawerDim').addEventListener('click', function () { setDrawer(false); });

  /* ---------- 검색 ---------- */
  var layer = $('searchLayer');
  function setSearch(open) {
    if (!layer) return;
    layer.classList.toggle('is-open', open);
    if (open) {
      var input = $('searchInput');
      if (input) setTimeout(function () { input.focus(); input.select(); }, 60);
    }
  }
  if ($('searchOpen')) $('searchOpen').addEventListener('click', function () { setSearch(true); });
  if ($('searchClose')) $('searchClose').addEventListener('click', function () { setSearch(false); });
  if (layer) {
    layer.addEventListener('click', function (e) { if (e.target === layer) setSearch(false); });
  }
  doc.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { setSearch(false); if (body.classList.contains('drawer-open')) setDrawer(false); }
    var tag = (e.target && e.target.tagName) || '';
    if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(tag) && !(e.target && e.target.isContentEditable)) {
      e.preventDefault(); setSearch(true);
    }
  });

  /* ---------- 홈 ---------- */
  var params = new URLSearchParams(location.search);
  var page = parseInt(params.get('page') || '1', 10);
  if (page > 1) body.classList.add('is-paged');

  /* ---------- 홈 커버: 최근 글 카드 띠 ---------- */
  var reel = $('coverReel');
  if (reel && bodyId === 'tt-body-index' && page === 1) {
    var textOf = function (root, sel) {
      var el = root.querySelector(sel);
      return el ? el.textContent.trim() : '';
    };
    var seen = {};
    var collect = function (root, list) {
      root.querySelectorAll('#entries .card').forEach(function (card) {
        var link = card.querySelector('.card-link');
        var href = link ? link.getAttribute('href') : '';
        if (!href || seen[href]) return;
        seen[href] = true;
        var img = card.querySelector('.card-media img');
        list.push({
          href: href,
          img: img ? img.getAttribute('src') : '',
          title: textOf(card, '.card-title'),
          cat: textOf(card, '.card-cat'),
          date: textOf(card, '.card-date')
        });
      });
      return list;
    };
    var posts = collect(doc, []);
    var pin = $('coverPin'); // 스킨 설정의 '홈 사진'은 맨 앞에 고정

    var makeItem = function (it) {
      var el = doc.createElement(it.href ? 'a' : 'div');
      el.className = 'reel-item' + (it.img ? ' has-photo' : '');
      if (it.href) { el.href = it.href; el.tabIndex = -1; }
      if (it.img) {
        var im = doc.createElement('img');
        im.src = it.img;
        im.alt = '';
        el.appendChild(im);
        if (it.title) {
          var cap = doc.createElement('span');
          cap.className = 'reel-cap';
          cap.textContent = it.title;
          el.appendChild(cap);
        }
      } else {
        [['span', 'reel-cat', it.cat], ['strong', 'reel-title', it.title], ['span', 'reel-date', it.date]].forEach(function (p) {
          var n = doc.createElement(p[0]);
          n.className = p[1];
          n.textContent = p[2];
          el.appendChild(n);
        });
      }
      return el;
    };

    // 두 줄에 글을 번갈아 나눠 담아서, 같은 글이 화면에 동시에 보이지 않게 한다
    var build = function () {
      if (!posts.length && !pin) { reel.classList.add('is-empty'); return; }
      var rows = [[], []];
      if (pin && pin.getAttribute('src')) rows[0].push({ href: '', img: pin.getAttribute('src'), title: '' });
      posts.forEach(function (it, i) { rows[i % 2].push(it); });
      if (!rows[1].length) rows[1] = rows[0].slice().reverse();
      reel.querySelectorAll('.reel-track').forEach(function (track, ri) {
        var list = rows[ri] || rows[0];
        // 화면을 채울 만큼 반복하고, 끊김 없이 돌도록 같은 묶음을 한 번 더 붙인다
        var set = [];
        while (set.length < 9) set = set.concat(list);
        set.concat(set).forEach(function (it) { track.appendChild(makeItem(it)); });
        track.style.animationDuration = (set.length * 6) + 's';
      });
      reel.classList.add('is-ready');
    };

    // 첫 페이지 글만으로 모자라면 2페이지 글을 더 가져온다
    if (posts.length >= 18 || window.ILUTOO_NO_PAGE2) { // Jekyll 판: 한 페이지에 글을 다 싣기 때문에 2페이지를 가져오지 않는다
      build();
    } else {
      fetch('/?page=2', { credentials: 'same-origin' })
        .then(function (r) { return r.ok ? r.text() : ''; })
        .then(function (html) {
          if (html) collect(new DOMParser().parseFromString(html, 'text/html'), posts);
        })
        .catch(function () {})
        .then(build);
    }
  }

  /* ---------- 최근 글 머리: 카테고리 칩 ---------- */
  // 서랍의 카테고리 목록에서 글이 있는 것만 뽑는다. 하위 카테고리가 있으면 하위 이름으로 보여 준다
  var catBox = $('homeCats');
  if (catBox && bodyId === 'tt-body-index' && page === 1) {
    var countOf = function (a) {
      var c = a.querySelector('.c_cnt');
      var n = c ? parseInt((c.textContent || '').replace(/[^0-9]/g, ''), 10) : 0;
      return isNaN(n) ? 0 : n;
    };
    var nameOf = function (a) {
      var copy = a.cloneNode(true);
      copy.querySelectorAll('.c_cnt, .cat-new').forEach(function (n) { n.parentNode.removeChild(n); });
      return copy.textContent.replace(/\s+/g, ' ').trim();
    };
    var picks = [];
    doc.querySelectorAll('.drawer-cat .category_list > li').forEach(function (li) {
      var top = li.querySelector(':scope > .link_item');
      if (!top) return;
      var subs = [];
      li.querySelectorAll(':scope > .sub_category_list > li > .link_sub_item').forEach(function (a) {
        if (countOf(a) > 0) subs.push(a);
      });
      if (subs.length) picks = picks.concat(subs);
      else if (countOf(top) > 0) picks.push(top);
    });
    var allLink = doc.querySelector('.drawer-cat .link_tit');
    var addChip = function (el, label, count, extra) {
      el.className = 'cat-chip' + (extra ? ' ' + extra : '');
      el.appendChild(doc.createTextNode(label));
      if (count !== null) {
        var b = doc.createElement('b');
        b.textContent = String(count);
        el.appendChild(b);
      }
      catBox.appendChild(el);
    };
    var linkTo = function (a) {
      var el = doc.createElement('a');
      el.href = a.getAttribute('href') || '/category';
      return el;
    };
    var MAX_CHIPS = 8;
    if (allLink && picks.length) {
      addChip(linkTo(allLink), '전체', countOf(allLink), 'is-all');
      picks.slice(0, MAX_CHIPS).forEach(function (a) { addChip(linkTo(a), nameOf(a), countOf(a)); });
      if (picks.length > MAX_CHIPS) {
        var more = doc.createElement('button');
        more.type = 'button';
        more.addEventListener('click', function () { setDrawer(true); });
        addChip(more, '카테고리 더 보기', null, 'is-more');
      }
      catBox.hidden = false;
    }
  }

  /* ---------- 홈 글 목록: 왼쪽 날짜 칸 ---------- */
  // 글 날짜(예: 2022. 4. 29.)를 일(크게)과 연월(작게)로 나눈다. 모양이 다르면 받은 글자를 그대로 둔다
  if (bodyId === 'tt-body-index') {
    var two = function (n) { return (n.length < 2 ? '0' : '') + n; };
    doc.querySelectorAll('#entries > .card').forEach(function (card) {
      var link = card.querySelector('.card-link');
      var dateEl = card.querySelector('.card-date');
      var raw = dateEl ? dateEl.textContent.replace(/\s+/g, ' ').trim() : '';
      if (!link || !raw) return;
      var m = raw.match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/);
      var when = doc.createElement('span');
      when.className = 'card-when';
      var day = doc.createElement('b');
      var ym = doc.createElement('span');
      if (m) {
        day.textContent = two(m[3]);
        ym.textContent = m[1] + '.' + two(m[2]);
      } else {
        ym.textContent = raw;
      }
      when.appendChild(day);
      when.appendChild(ym);
      link.insertBefore(when, link.firstChild);
      card.classList.add('has-when');
    });
  }

  /* ---------- 목록 페이지 ---------- */
  var kicker = $('listKicker');
  if (kicker) {
    var labels = {
      'tt-body-category': '카테고리',
      'tt-body-search': '검색 결과',
      'tt-body-tag': '태그',
      'tt-body-archive': '보관함'
    };
    if (labels[bodyId]) kicker.textContent = labels[bodyId];
  }
  // 카드가 있으면 제목 목록은 숨김 (티스토리 설정이 목록만 표시여도 볼 수 있게 유지)
  var rows = $('listRows');
  var entries = $('entries');
  if (rows && entries && entries.querySelector('.card, .protected')) rows.classList.add('is-hidden');

  /* ---------- 서랍 카테고리: 글이 없는 카테고리는 숨김 ---------- */
  // 방문자에게는 공개 글 수만 보이므로 비공개 글만 있는 예전 카테고리가 여기서 빠진다
  doc.querySelectorAll('.drawer-cat .c_cnt').forEach(function (cnt) {
    if (!/^\(?\s*0\s*\)?$/.test((cnt.textContent || '').trim())) return;
    var li = cnt.closest('li');
    var link = cnt.closest('a');
    if (link && link.classList.contains('link_tit')) return; // 분류 전체보기는 남긴다
    if (li) li.classList.add('is-empty');
  });

  /* ---------- 서랍 카테고리: 새 글 N 그림을 글자 배지로 ---------- */
  // 그림은 CSS로 숨기고, 이름 바로 뒤(글 수 앞)에 배지를 둔다. 글 수는 margin-left:auto로 오른쪽 끝에 남는다
  doc.querySelectorAll('.drawer-cat .tt_category a > img').forEach(function (img) {
    var link = img.parentNode;
    if (link.querySelector('.cat-new')) return;
    var badge = doc.createElement('span');
    badge.className = 'cat-new';
    badge.textContent = 'N';
    badge.title = '새 글';
    badge.setAttribute('aria-label', '새 글');
    link.insertBefore(badge, link.querySelector('.c_cnt') || img);
  });

  /* ---------- 현재 메뉴 표시 ---------- */
  var path = decodeURIComponent(location.pathname).replace(/\/+$/, '') || '/';
  doc.querySelectorAll('.gnb a, .drawer-menu a').forEach(function (a) {
    var href = a.getAttribute('href') || '';
    var p;
    try { p = decodeURIComponent(new URL(href, location.href).pathname).replace(/\/+$/, '') || '/'; } catch (e) { return; }
    if (p === path || (p !== '/' && path.indexOf(p + '/') === 0)) a.classList.add('is-current');
  });

  /* ---------- 글 본문 ---------- */
  var postBody = $('postBody');
  if (postBody && bodyId === 'tt-body-page') {
    // 외부 링크는 새 창
    postBody.querySelectorAll('a[href^="http"]').forEach(function (a) {
      if (a.hostname && a.hostname !== location.hostname) {
        a.setAttribute('target', '_blank');
        a.setAttribute('rel', 'noopener');
      }
    });

    // 읽는 시간 (한글 기준 1분에 500자 정도로 잡는다)
    var readTime = $('readTime');
    var contents = postBody.querySelector('.tt_article_useless_p_margin') || postBody;
    if (readTime) {
      var chars = (contents.textContent || '').replace(/\s+/g, '').length;
      if (chars > 200) readTime.textContent = Math.max(1, Math.round(chars / 500)) + '분';
    }

    // 원본이 큰 사진과 사진 묶음은 본문보다 넓게 펼친다 (작은 사진은 그대로)
    contents.querySelectorAll('figure.imagegridblock, figure.imageslideblock').forEach(function (f) {
      f.classList.add('is-wide');
    });
    contents.querySelectorAll('figure.imageblock').forEach(function (f) {
      if (f.classList.contains('floatLeft') || f.classList.contains('floatRight')) return;
      var img = f.querySelector('img');
      if (!img) return;
      var w = parseInt(img.getAttribute('data-origin-width') || img.getAttribute('width') || '0', 10);
      if (w >= 1000) f.classList.add('is-wide');
    });

    // 읽기 진행바
    var bar = $('readProgress');
    if (bar) {
      var updateBar = function () {
        var rect = postBody.getBoundingClientRect();
        var total = rect.height - window.innerHeight * 0.6;
        var done = Math.min(Math.max(-rect.top + window.innerHeight * 0.2, 0), Math.max(total, 1));
        bar.style.width = (total > 0 ? (done / total) * 100 : 0) + '%';
      };
      window.addEventListener('scroll', updateBar, { passive: true });
      window.addEventListener('resize', updateBar);
      updateBar();
    }
  }

  /* ---------- 링크 복사 ---------- */
  var copyBtn = $('copyLink');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var url = location.href.split('#')[0];
      var done = function () {
        var label = copyBtn.querySelector('span') || copyBtn;
        label.textContent = '복사 완료';
        copyBtn.classList.add('is-done');
        setTimeout(function () { label.textContent = '링크 복사'; copyBtn.classList.remove('is-done'); }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(done, function () { window.prompt('주소를 복사해 주세요', url); });
      } else {
        window.prompt('주소를 복사해 주세요', url);
      }
    });
  }

  /* ---------- 헤더, 맨 위로 ---------- */
  var header = $('siteHeader');
  var toTop = $('toTop');
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle('is-scrolled', y > 8);
    if (toTop) toTop.classList.toggle('is-visible', y > 600);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

  /* ---------- 푸터 연도 ---------- */
  var year = $('footerYear');
  if (year) year.textContent = String(new Date().getFullYear());
})();
