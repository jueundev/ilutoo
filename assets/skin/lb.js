/* I Love You Too Jekyll 판 보조 스크립트. 티스토리 스킨(skin.js) 다음에 돈다.
   1. 댓글과 공감: giscus 를 지금 테마(라이트/다크)로 붙이고, 테마를 바꾸면 따라 바꾼다.
   2. 검색: /ilutoo/search/?q= 에서 search.json 을 읽어 카드 목록을 만든다. */
(function () {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // 1. giscus
  var mount = document.getElementById('giscusMount');
  function giscusTheme() {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark_dimmed' : 'light';
  }
  if (mount) {
    var d = mount.dataset;
    var s = document.createElement('script');
    s.src = 'https://giscus.app/client.js';
    s.async = true;
    s.crossOrigin = 'anonymous';
    var attrs = {
      'data-repo': d.repo, 'data-repo-id': d.repoId,
      'data-category': d.category, 'data-category-id': d.categoryId,
      'data-mapping': d.mapping || 'pathname', 'data-strict': '1',
      'data-reactions-enabled': '1', 'data-emit-metadata': '0',
      'data-input-position': 'top', 'data-theme': giscusTheme(),
      'data-lang': 'ko', 'data-loading': 'lazy'
    };
    if (d.term) attrs['data-term'] = d.term;
    Object.keys(attrs).forEach(function (k) { if (attrs[k]) s.setAttribute(k, attrs[k]); });
    mount.appendChild(s);
    new MutationObserver(function () {
      var f = document.querySelector('iframe.giscus-frame');
      if (f && f.contentWindow) {
        f.contentWindow.postMessage({ giscus: { setConfig: { theme: giscusTheme() } } }, 'https://giscus.app');
      }
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  }

  // 누적 방문 수 (GoatCounter 설정에서 "Allow adding visitor counts on your website" 를 켜야 읽힌다)
  var fv = document.getElementById('lbFooterVisits');
  if (fv && fv.dataset.goatcounter && window.fetch) {
    fetch('https://' + fv.dataset.goatcounter + '.goatcounter.com/counter/TOTAL.json')
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        if (!j) return;
        document.getElementById('lbFooterVisitsNum').textContent = j.count;
        fv.hidden = false;
      }).catch(function () {});
  }

  // 2. 검색
  var entries = document.getElementById('entries');
  var title = document.getElementById('listTitle');
  if (document.body.id === 'tt-body-search' && entries && entries.getAttribute('data-index') && window.fetch) {
    var q = (new URLSearchParams(location.search).get('q') || '').trim();
    var input = document.getElementById('searchInput');
    if (input) input.value = q;
    var empty = document.getElementById('searchEmpty');
    var showEmpty = function (msg) { if (empty) { empty.textContent = msg; empty.hidden = false; } };
    if (title) title.firstChild.nodeValue = (q || '검색') + ' ';
    if (!q) {
      showEmpty('검색어를 입력해 주세요.');
    } else {
      document.title = "'" + q + "' 검색 결과 | " + document.title.replace(/^.*\|\s*/, '');
      fetch(entries.getAttribute('data-index')).then(function (r) { return r.json(); }).then(function (list) {
        var words = q.toLowerCase().split(/\s+/).filter(Boolean);
        var hits = list.filter(function (p) {
          var hay = [p.title, p.category, (p.tags || []).join(' '), p.summary, p.text].join(' ').toLowerCase();
          return words.every(function (w) { return hay.indexOf(w) > -1; });
        });
        var cnt = document.getElementById('listCount');
        if (cnt) cnt.textContent = '(' + hits.length + ')';
        if (!hits.length) { showEmpty('검색 결과가 없습니다.'); return; }
        entries.innerHTML = hits.map(function (p) {
          return '<article class="card"><a href="' + esc(p.url) + '" class="card-link">' +
            '<div class="card-media">' + (p.thumb ? '<img src="' + esc(p.thumb) + '" alt="" loading="lazy">' : '') + '</div>' +
            '<div class="card-body"><p class="card-meta"><span class="card-cat">' + esc(p.category) + '</span>' +
            '<time class="card-date">' + esc(p.date) + '</time></p>' +
            '<h2 class="card-title">' + esc(p.title) + '</h2>' +
            '<p class="card-summary">' + esc(p.summary) + '</p></div></a></article>';
        }).join('');
      }).catch(function () { showEmpty('검색 목록을 읽지 못했습니다. 잠시 뒤 다시 해 주세요.'); });
    }
  }
})();
