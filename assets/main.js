(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var tc = document.querySelector('[data-timecode]');
  if (tc && !reduce) {
    var start = performance.now();
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    setInterval(function () {
      var t = (performance.now() - start) / 1000;
      var f = Math.floor((t % 1) * 24);
      var s = Math.floor(t) % 60, m = Math.floor(t / 60) % 60, h = Math.floor(t / 3600);
      tc.textContent = pad(h) + ':' + pad(m) + ':' + pad(s) + ':' + pad(f);
    }, 1000 / 24);
  }

  var videos = Array.prototype.slice.call(document.querySelectorAll('.clip video'));

  function load(v) {
    if (!v.src && v.dataset.src) { v.src = v.dataset.src; }
  }
  function play(v) {
    load(v);
    var p = v.play();
    if (p && p.catch) { p.catch(function () {}); }
  }

  videos.forEach(function (v) {
    var frame = v.parentElement;
    v.addEventListener('playing', function () { frame.classList.add('playing'); });
    v.addEventListener('pause', function () { frame.classList.remove('playing'); });
    frame.addEventListener('click', function () { v.paused ? play(v) : v.pause(); });
  });

  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting && e.intersectionRatio >= 0.6) { play(e.target); }
        else if (!e.target.paused) { e.target.pause(); }
      });
    }, { threshold: [0, 0.6] });
    videos.forEach(function (v) { io.observe(v); });
  }
})();
