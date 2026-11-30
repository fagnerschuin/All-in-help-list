(function(){
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var yr = document.getElementById('yr'); if (yr) yr.textContent = new Date().getFullYear();

  // entrance
  requestAnimationFrame(function(){ requestAnimationFrame(function(){ document.body.classList.add('ready'); }); });
  setTimeout(function(){ document.body.classList.add('ready'); }, 120);

  // waving flag (canvas)
  (function(){
    var cv = document.getElementById('flag'); if (!cv) return;
    var ctx = cv.getContext('2d');
    var FW = 1520, FH = 800, src = document.createElement('canvas');
    src.width = FW; src.height = FH;
    var g = src.getContext('2d'), sh = FH/13;
    for (var i=0;i<13;i++){ g.fillStyle = i%2 ? '#f4f1ea' : '#b22234'; g.fillRect(0, i*sh, FW, Math.ceil(sh)); }
    var cw = FW*0.4, ch = sh*7; g.fillStyle = '#1c2f5e'; g.fillRect(0,0,cw,ch);
    function star(x,y,r){ g.beginPath(); for(var k=0;k<10;k++){ var a=-Math.PI/2+k*Math.PI/5, rr=k%2?r*0.382:r; g.lineTo(x+rr*Math.cos(a), y+rr*Math.sin(a)); } g.closePath(); g.fill(); }
    g.fillStyle = '#f4f1ea';
    var dx = cw/12, dy = ch/10, r = sh*0.616*0.5;
    for (var row=0; row<9; row++){ for (var c=0; c<11; c++){ if ((row+c)%2) continue; star(dx*(c+1), dy*(row+1), r); } }
    var t = 0, W, H, dpr, last = 0, run = true;
    function size(){ dpr = Math.min(devicePixelRatio||1, 1.5); W = cv.clientWidth; H = cv.clientHeight; cv.width = W*dpr; cv.height = H*dpr; }
    function draw(){
      ctx.setTransform(dpr,0,0,dpr,0,0); ctx.fillStyle = '#0a1630'; ctx.fillRect(0,0,W,H);
      var s = Math.max(W*1.12/FW, H*1.18/FH), dw = FW*s, dh = FH*s, ox = W < 760 ? -dw*0.03 : (W-dw)/2, oy = (H-dh)/2;
      var step = 3, n = Math.ceil(FW/step), amp = dh*0.035;
      for (var i=0;i<n;i++){
        var sx = i*step, u = sx/FW, ph = u*9 - t*1.6;
        var y = Math.sin(ph)*amp*(0.35+u) + Math.sin(u*4 - t*0.9)*amp*0.4;
        var x0 = Math.floor(ox + sx*s), x1 = Math.floor(ox + (sx+step)*s), yy = Math.round(oy + y);
        ctx.drawImage(src, sx, 0, step, FH, x0, yy, x1 - x0 + 1, dh);
        var shade = Math.cos(ph);
        ctx.fillStyle = shade > 0 ? 'rgba(255,255,255,'+(shade*0.10).toFixed(3)+')' : 'rgba(0,0,0,'+(-shade*0.28).toFixed(3)+')';
        ctx.fillRect(x0, yy, x1 - x0, dh);
      }
    }
    function loop(ts){ if(!run) return; t += Math.min((ts-(last||ts))/1000, .05); last = ts; draw(); requestAnimationFrame(loop); }
    size(); draw(); cv.classList.add('on');
    addEventListener('resize', function(){ size(); draw(); });
    if (!reduce){
      requestAnimationFrame(loop);
      if ('IntersectionObserver' in window){
        new IntersectionObserver(function(es){ var vis = es[0].isIntersecting; if (vis && !run){ run = true; last = 0; requestAnimationFrame(loop); } else if (!vis) run = false; }).observe(cv);
      }
    }
  })();

  // nav background
  var nav = document.getElementById('nav');
  function onScroll(){ nav.classList.toggle('scrolled', scrollY > 60); }
  addEventListener('scroll', onScroll, {passive:true}); onScroll();

  // mobile menu
  var mb = document.getElementById('menuBtn');
  function setMenu(open){
    nav.classList.toggle('open', open);
    mb.setAttribute('aria-expanded', open ? 'true' : 'false');
    mb.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.documentElement.style.overflow = open ? 'hidden' : '';
  }
  if (mb){
    mb.addEventListener('click', function(){ setMenu(!nav.classList.contains('open')); });
    nav.querySelectorAll('.links a').forEach(function(a){ a.addEventListener('click', function(){ setMenu(false); }); });
    addEventListener('keydown', function(e){ if (e.key === 'Escape' && nav.classList.contains('open')){ setMenu(false); mb.focus(); } });
    addEventListener('resize', function(){ if (innerWidth > 980) setMenu(false); });
  }

  // reveals
  var els = document.querySelectorAll('.rv');
  if (!('IntersectionObserver' in window) || reduce){ els.forEach(function(e){ e.classList.add('in'); }); }
  else {
    var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target);} }); }, {threshold:.15});
    els.forEach(function(e){ io.observe(e); });
  }

  // ledger: cross items off one by one
  var ledger = document.getElementById('ledger');
  var items = ledger ? ledger.querySelectorAll('li') : [];
  function crossAll(){ items.forEach(function(li,i){ setTimeout(function(){ li.classList.add('done'); }, reduce ? 0 : 500 + i*420); }); }
  if (!ledger) {}
  else if (!('IntersectionObserver' in window) || reduce) crossAll();
  else {
    var lo = new IntersectionObserver(function(es){ if(es[0].isIntersecting){ crossAll(); lo.disconnect(); } }, {threshold:.45});
    lo.observe(ledger);
  }

})();
