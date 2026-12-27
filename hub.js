(function () {
  'use strict';

  var LANG_KEY = 'pwe-hub-lang';
  var THEME_KEY = 'pwe-hub-theme';

  var state = {
    lang: 'zh',
    data: null
  };

  var ICONS = window.PWEMatrix ? window.PWEMatrix.ICONS : {};

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function iconSvg(name) {
    var d = ICONS[name] || ICONS.compass || '';
    return '<svg class="card-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  }

  function initLang() {
    var q = '';
    try { q = (new URLSearchParams(window.location.search).get('lang') || '').toLowerCase(); } catch (_) {}
    if (q === 'en' || q === 'zh') {
      state.lang = q;
      return;
    }
    var saved = '';
    try { saved = (localStorage.getItem(LANG_KEY) || '').toLowerCase(); } catch (_) {}
    if (saved === 'en' || saved === 'zh') {
      state.lang = saved;
    }
  }

  function initTheme() {
    var root = document.documentElement;
    var saved = '';
    try { saved = localStorage.getItem(THEME_KEY) || ''; } catch (_) {}
    root.setAttribute('data-theme', saved === 'light' ? 'light' : 'dark');
    updateThemeBtn();
  }

  function updateThemeBtn() {
    var btn = document.getElementById('theme-toggle');
    if (!btn) return;
    var theme = document.documentElement.getAttribute('data-theme') || 'dark';
    var en = state.lang === 'en';
    btn.textContent = theme === 'light' ? (en ? 'Night' : '夜色') : (en ? 'Day' : '晨色');
    btn.setAttribute('aria-label', en ? 'Switch color theme' : '切换晨夜配色');
  }

  function syncUrlLang() {
    try {
      var url = new URL(window.location.href);
      if (state.lang === 'en') url.searchParams.set('lang', 'en');
      else url.searchParams.delete('lang');
      window.history.replaceState(null, '', url.toString());
    } catch (_) {}
  }

  function render() {
    var data = state.data;
    if (!data) return;
    var en = state.lang === 'en';
    var title = en ? (data.hub.labelEn || 'PWE Artifacts') : (data.hub.label || 'PWE 制品');

    document.documentElement.lang = en ? 'en' : 'zh-CN';
    document.documentElement.setAttribute('data-lang', state.lang);
    document.title = title + ' · Play With Experiences';

    var heading = document.getElementById('hero-heading');
    var langBtn = document.getElementById('lang-toggle');
    var footAuthor = document.getElementById('foot-author');
    var sectionsHost = document.getElementById('matrix-sections');

    if (heading) {
      heading.textContent = en
        ? data.hub.vision
        : (data.hub.visionZh || '为了自己和类似的人，通过游戏创造认识自己的机会。');
    }
    if (langBtn) langBtn.textContent = en ? '中文' : 'EN';
    if (footAuthor) footAuthor.textContent = 'by ' + data.hub.author;
    if (sectionsHost) sectionsHost.setAttribute('aria-label', title);

    updateThemeBtn();

    if (sectionsHost) {
      sectionsHost.innerHTML = data.groups.map(function (g) {
        var items = data.artifacts.filter(function (a) { return a.group === g.id; });
        var cards = items.map(function (item) {
          var href = en ? (item.urlEn || item.url) : item.url;
          var name = en ? (item.nameEn || item.name) : item.name;
          var summary = en ? (item.summaryEn || item.summary) : item.summary;
          var zhOnlyInEn = en && Array.isArray(item.langs) && item.langs.indexOf('EN') === -1;
          return (
            '<a class="artifact-card" data-group="' + esc(item.group) + '" href="' + esc(href) + '" target="_blank" rel="noopener noreferrer">' +
              '<div class="card-top">' +
                iconSvg(item.icon) +
                '<span class="card-top-right">' +
                  (zhOnlyInEn ? '<span class="card-lang-note">ZH</span>' : '') +
                  '<span class="card-arrow" aria-hidden="true">↗</span>' +
                '</span>' +
              '</div>' +
              '<h3 class="card-title">' + esc(name) + '</h3>' +
              '<p class="card-summary">' + esc(summary) + '</p>' +
            '</a>'
          );
        }).join('');

        var gridCls = items.length === 4 ? 'artifact-grid is-count-4' : items.length === 2 ? 'artifact-grid is-count-2' : items.length === 1 ? 'artifact-grid is-count-1' : 'artifact-grid';
        return (
          '<section class="matrix-group" data-group="' + esc(g.id) + '">' +
            '<h2 class="group-title">' + esc(en ? g.en : g.zh) + '</h2>' +
            '<div class="' + gridCls + '">' + cards + '</div>' +
          '</section>'
        );
      }).join('');
    }
  }

  function bindControls() {
    var themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) {
      themeBtn.addEventListener('click', function () {
        var root = document.documentElement;
        var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        root.setAttribute('data-theme', next);
        try { localStorage.setItem(THEME_KEY, next); } catch (_) {}
        updateThemeBtn();
      });
    }

    var langBtn = document.getElementById('lang-toggle');
    if (langBtn) {
      langBtn.addEventListener('click', function () {
        state.lang = state.lang === 'zh' ? 'en' : 'zh';
        try { localStorage.setItem(LANG_KEY, state.lang); } catch (_) {}
        syncUrlLang();
        render();
      });
    }
  }

  initLang();
  initTheme();
  bindControls();

  fetch('./matrix.json')
    .then(function (r) { return r.json(); })
    .then(function (json) {
      state.data = json;
      render();
    })
    .catch(function () {
      if (window.PWEMatrix && window.PWEMatrix.SNAPSHOT) {
        state.data = window.PWEMatrix.SNAPSHOT;
        render();
      }
    });
})();
