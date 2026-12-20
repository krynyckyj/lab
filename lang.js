// Language: the visitor's own pick > country from IP > browser language.
// The pick is a cookie on .krynyckyj.dev, shared with the main site
// (same logic as src/context/LanguageContext.jsx there; keep them in step).
;(function () {
  var COOKIE = 'kry-lang'
  var btn = document.getElementById('lang')

  function readChoice() {
    var m = document.cookie.match(/(?:^|; )kry-lang=(cs|en)/)
    return m ? m[1] : null
  }
  function saveChoice(code) {
    var domain = location.hostname.slice(-13) === 'krynyckyj.dev' ? '; domain=krynyckyj.dev' : ''
    document.cookie = COOKIE + '=' + code + '; path=/; max-age=31536000; SameSite=Lax' + domain
  }
  function fromBrowser() {
    var prefs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || '']
    return prefs.some(function (l) { return /^(cs|sk)\b/i.test(l) }) ? 'cs' : 'en'
  }

  function apply(code) {
    document.documentElement.lang = code
    document.querySelectorAll('[data-cs]').forEach(function (el) {
      var text = el.getAttribute('data-' + code)
      if (el.tagName === 'META') el.setAttribute('content', text)
      else el.textContent = text
    })
    document.title = 'Hardware — Maxim Krynyckyj'
    var next = code === 'cs' ? 'en' : 'cs'
    btn.setAttribute('lang', next)
    btn.setAttribute('aria-label', next === 'en' ? 'Switch to English' : 'Přepnout do češtiny')
  }

  apply(readChoice() || fromBrowser())

  // No pick yet: ask Cloudflare for the country (works once the domain is proxied).
  if (!readChoice()) {
    fetch('/cdn-cgi/trace', { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw 0; return r.text() })
      .then(function (t) {
        var loc = (t.match(/^loc=([A-Z]{2})$/m) || [])[1]
        if (loc && !readChoice()) apply(loc === 'CZ' || loc === 'SK' ? 'cs' : 'en')
      })
      .catch(function () {})
  }

  btn.addEventListener('click', function () {
    var code = document.documentElement.lang === 'cs' ? 'en' : 'cs'
    saveChoice(code)
    apply(code)
  })
})()
