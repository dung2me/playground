/* kids-sfx app v1: short synthesized button sounds for the app's own pages (Web Audio, no files).
   The GitHub-hosted books carry their own copy (kids-concept-book assets/sfx.html), so this file
   is loaded only by bundled pages: index.html (picker + intro) and pieces/*.html.
   - island tap: hop, then a portal whoosh when the door opens (the page delays navigation itself)
   - links: back sound for "◀ ..." links, forward sound otherwise; navigation waits 150 ms so the sound is heard
   - buttons: ids in FWD / BACK, tabs = tick */
(function () {
  if (window.__kidsSfx) return; window.__kidsSfx = true;
  var FWD = ['next', 'toWrite'];
  var BACK = ['prev'];
  var ctx = null;
  function tone(f0, f1, at, dur, type, vol) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, at);
    o.frequency.exponentialRampToValueAtTime(f1, at + dur);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(vol, at + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(g); g.connect(ctx.destination);
    o.start(at); o.stop(at + dur + 0.02);
  }
  function play(kind) {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!ctx) ctx = new AC();
      if (ctx.state === 'suspended') ctx.resume();
      var t = ctx.currentTime + 0.01;
      if (kind === 'fwd') { tone(523, 784, t, 0.07, 'sine', 0.16); tone(784, 1175, t + 0.06, 0.09, 'sine', 0.13); }
      else if (kind === 'back') { tone(784, 523, t, 0.11, 'sine', 0.14); }
      else if (kind === 'hop') { tone(300, 620, t, 0.16, 'triangle', 0.18); }
      else if (kind === 'portal') { tone(330, 1320, t, 0.42, 'sine', 0.13); tone(990, 1760, t + 0.3, 0.18, 'triangle', 0.08); tone(1320, 2350, t + 0.42, 0.16, 'triangle', 0.06); }
      else { tone(660, 990, t, 0.08, 'triangle', 0.15); }
      var h = document.documentElement;
      h.setAttribute('data-sfx', String((+h.getAttribute('data-sfx') || 0) + 1));
      h.setAttribute('data-sfx-last', kind);
    } catch (e) {}
  }
  document.addEventListener('click', function (e) {
    if (e.target && e.target.closest && e.target.closest('#intro')) { play('fwd'); return; }  // tap to skip the intro
    var el = e.target && e.target.closest ? e.target.closest('a[href],button') : null;
    if (!el || el.disabled) return;
    if (el.tagName === 'A') {
      if (el.classList.contains('island')) {          // picker: page script animates, then navigates
        play('hop');
        setTimeout(function () { play('portal'); }, 600);
        return;
      }
      var href = el.getAttribute('href');
      if (!href || href.charAt(0) === '#' || el.target === '_blank') return;
      play(/^\s*◀/.test(el.textContent) ? 'back' : 'fwd');
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      setTimeout(function () { location.href = el.href; }, 150);
      return;
    }
    if (FWD.indexOf(el.id) >= 0) play('fwd');
    else if (BACK.indexOf(el.id) >= 0) play('back');
    else if (el.getAttribute('role') === 'tab') play('dot');
  }, true);
  window.kidsSfx = play;
})();
