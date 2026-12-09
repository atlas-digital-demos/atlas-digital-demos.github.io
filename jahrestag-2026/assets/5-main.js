/* Unser Jahr · main.js */
(function(){
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- Lenis smooth scroll ---------- */
  var lenis = null;
  if(!reduced && window.Lenis){
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function(t){ lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  /* ---------- Gold dust canvas ---------- */
  var cv = document.getElementById("dust"), cx = cv.getContext("2d");
  var W, H, parts = [], DPR = Math.min(window.devicePixelRatio || 1, 2);
  function resize(){
    W = cv.width = innerWidth * DPR; H = cv.height = innerHeight * DPR;
    cv.style.width = innerWidth + "px"; cv.style.height = innerHeight + "px";
  }
  resize(); addEventListener("resize", resize);
  var N = reduced ? 0 : Math.min(90, Math.floor(innerWidth / 14));
  for(var i = 0; i < N; i++){
    parts.push({
      x: Math.random(), y: Math.random(),
      r: (Math.random() * 1.4 + .4) * DPR,
      s: Math.random() * .00022 + .00006,
      o: Math.random() * .5 + .12,
      ph: Math.random() * Math.PI * 2
    });
  }
  (function loop(t){
    cx.clearRect(0, 0, W, H);
    for(var i = 0; i < parts.length; i++){
      var p = parts[i];
      p.y -= p.s; if(p.y < -0.02){ p.y = 1.02; p.x = Math.random(); }
      var tw = .55 + .45 * Math.sin(t * .0012 + p.ph);
      cx.globalAlpha = p.o * tw;
      cx.fillStyle = "#e9c96a";
      cx.beginPath();
      cx.arc(p.x * W + Math.sin(t * .0004 + p.ph) * 14 * DPR, p.y * H, p.r, 0, 6.283);
      cx.fill();
    }
    cx.globalAlpha = 1;
    requestAnimationFrame(loop);
  })(0);

  /* ---------- Preloader ---------- */
  var count = { v: 0 };
  var countEl = document.getElementById("preloaderCount");
  var barEl = document.getElementById("preloaderBar");
  gsap.set("[data-hero]", { yPercent: 60, opacity: 0 });
  gsap.timeline()
    .to(count, {
      v: 100, duration: reduced ? .3 : 2.1, ease: "power2.inOut",
      onUpdate: function(){
        var n = Math.round(count.v);
        countEl.textContent = n;
        barEl.style.width = n + "%";
      }
    })
    .to(".preloader-inner", { opacity: 0, y: -26, duration: .5, ease: "power2.in" }, "+=0.25")
    .to("#preloader", { yPercent: -100, duration: .9, ease: "power4.inOut" }, "-=0.1")
    .set("#preloader", { display: "none" })
    .to("[data-hero]", {
      yPercent: 0, opacity: 1, duration: 1.15, ease: "power3.out", stagger: .12
    }, "-=0.55");

  /* ---------- Hero slow zoom on scroll ---------- */
  gsap.to("#heroBg", {
    scale: 1.22, ease: "none",
    scrollTrigger: { trigger: "#hero", start: "top top", end: "bottom top", scrub: true }
  });
  gsap.to(".hero-content", {
    yPercent: -18, opacity: 0, ease: "none",
    scrollTrigger: { trigger: "#hero", start: "top top", end: "75% top", scrub: true }
  });

  /* ---------- Ink-fill statement ---------- */
  var ink = document.getElementById("inkfillText");
  var words = ink.textContent.trim().split(/\s+/);
  ink.innerHTML = words.map(function(w){
    var gold = /Jahr|Momente|Großes/.test(w) ? " gold" : "";
    return '<span class="w' + gold + '">' + w + "</span>";
  }).join(" ");
  var spans = ink.querySelectorAll(".w");
  ScrollTrigger.create({
    trigger: "#inkfill", start: "top 72%", end: "bottom 45%", scrub: true,
    onUpdate: function(self){
      var n = Math.floor(self.progress * spans.length * 1.15);
      spans.forEach(function(s, i){ s.classList.toggle("on", i < n); });
    }
  });

  /* ---------- Chapters horizontal scroll ---------- */
  var track = document.getElementById("chaptersTrack");
  var bar = document.getElementById("chaptersBar");
  function trackDist(){ return Math.max(0, track.scrollWidth - innerWidth); }
  gsap.to(track, {
    x: function(){ return -trackDist(); },
    ease: "none",
    scrollTrigger: {
      trigger: "#chaptersPin", start: "top top",
      end: function(){ return "+=" + (trackDist() + innerHeight * .4); },
      pin: true, scrub: 1, invalidateOnRefresh: true,
      onUpdate: function(self){ bar.style.width = (self.progress * 100) + "%"; }
    }
  });
  gsap.utils.toArray(".chapter-card").forEach(function(card){
    gsap.from(card, {
      opacity: 0, y: 60, duration: 1, ease: "power3.out",
      scrollTrigger: { trigger: "#chapters", start: "top 70%", once: true }
    });
  });
  gsap.from(".chapters-head > *", {
    opacity: 0, y: 40, stagger: .12, duration: 1, ease: "power3.out",
    scrollTrigger: { trigger: ".chapters-head", start: "top 78%", once: true }
  });

  /* ---------- Numbers counters ---------- */
  gsap.utils.toArray(".number-value[data-count]").forEach(function(el){
    var target = parseInt(el.dataset.count, 10);
    var obj = { v: 0 };
    ScrollTrigger.create({
      trigger: el, start: "top 85%", once: true,
      onEnter: function(){
        gsap.to(obj, {
          v: target, duration: 2, ease: "power2.out",
          onUpdate: function(){ el.textContent = Math.round(obj.v); }
        });
      }
    });
  });
  gsap.from(".number-item", {
    opacity: 0, y: 50, stagger: .15, duration: 1, ease: "power3.out",
    scrollTrigger: { trigger: "#numbers", start: "top 78%", once: true }
  });

  /* ---------- Hotel reveal: envelope opens, ticket rises ---------- */
  var tl = gsap.timeline({
    scrollTrigger: {
      trigger: "#revealPin", start: "top top",
      end: "+=180%", pin: true, scrub: 1
    }
  });
  tl.from("#revealEyebrow", { opacity: 0, y: 30, duration: .5 })
    .from("#revealTitle", { opacity: 0, y: 40, duration: .6 }, "<0.1")
    .to("#envelopeSeal", { scale: 0, opacity: 0, duration: .5, ease: "back.in(1.6)" }, "+=0.2")
    .to("#envelopeFlap", { rotationX: 170, duration: 1, ease: "power2.inOut",
        transformOrigin: "top center" }, "<")
    .set("#envelopeFlap", { zIndex: 1 })
    .to("#envelopeFlap", { opacity: 0, duration: .45, ease: "power1.out" }, "<0.25")
    .set("#ticket", { zIndex: 6 })
    .to("#ticket", { y: 0, opacity: 1, scale: 1, duration: 1.1, ease: "power3.out" }, "-=0.2")
    .to("#ticket", { y: "-38%", rotationY: 5, duration: .9, ease: "power2.inOut" })
    .to("#ticket", { rotationY: 0, duration: .5, ease: "sine.inOut" })
    .from("#revealCaption", { opacity: 0, y: 26, duration: .6 }, "-=0.4");

  /* ---------- Finale heartbeat ---------- */
  gsap.from(".finale > *", {
    opacity: 0, y: 46, stagger: .14, duration: 1.1, ease: "power3.out",
    scrollTrigger: { trigger: "#finale", start: "top 68%", once: true }
  });
  var heartPath = document.querySelector(".finale-heart path");
  if(heartPath && !reduced){
    var len = heartPath.getTotalLength();
    heartPath.style.strokeDasharray = len;
    heartPath.style.strokeDashoffset = len;
    gsap.to(heartPath, {
      strokeDashoffset: 0, duration: 2.4, ease: "power2.inOut",
      scrollTrigger: { trigger: "#finale", start: "top 68%", once: true }
    });
    gsap.to(".finale-heart", {
      scale: 1.07, duration: .9, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 2.4
    });
  }

  addEventListener("load", function(){ ScrollTrigger.refresh(); });
})();
