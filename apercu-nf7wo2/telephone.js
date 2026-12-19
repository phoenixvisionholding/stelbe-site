/* Stelbe, accueil : l'histoire du téléphone (photo et vocal de l'artisan, rangés, puis compte rendu au client).
   Elle se joue seule quand elle est à l'écran, recommence après une pause, et s'arrête hors de l'écran.
   Si l'appareil refuse les animations, ou sans JavaScript, la scène reste immobile et complète. */
(function () {
  var racine = document.documentElement;
  if (!racine.classList.contains("anime") || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  var demo = document.querySelector(".heroDemo");
  if (!demo) return;
  var $ = function (s) { return demo.querySelector(s); };
  var Q = function (s) { return demo.querySelectorAll(s); };
  var plateau = $(".plateau"), etapes = Q(".etapes li");

  function pos(el) {
    var p = plateau.getBoundingClientRect(), r = el.getBoundingClientRect();
    return { x: r.left - p.left, y: r.top - p.top, w: r.width, h: r.height };
  }
  function etape(n) { etapes.forEach(function (li) { li.classList.toggle("actif", +li.dataset.e === n); }); }
  function envol(tl, volant, depuis, vers, t, duree, opts) {
    opts = opts || {};
    tl.set(volant, { opacity: 0 }, t)
      .fromTo(volant,
        { x: function () { var a = pos($(depuis)); return a.x + a.w / 2 - volant.offsetWidth / 2; }, y: function () { var a = pos($(depuis)); return a.y + a.h / 2 - volant.offsetHeight / 2; }, scale: opts.de || 1, opacity: 1, rotation: 0 },
        { x: function () { var a = pos($(vers)); return a.x + a.w / 2 - volant.offsetWidth / 2; }, y: function () { var a = pos($(vers)); return a.y + a.h / 2 - volant.offsetHeight / 2; }, scale: opts.a || 1, rotation: opts.rot || 0, duration: duree, ease: "power2.inOut", immediateRender: false }, t)
      .to(volant, { opacity: 0, duration: .15 }, t + duree - .05);
  }

  function histoire(petit) {
    var tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    var entre = { opacity: 0, y: 12, transformOrigin: "100% 100%" };
    var q = function (s) { return gsap.utils.toArray(demo.querySelectorAll(s)); };
    tl.set(q(".m-photo, .m-voc, .m-ok, .m-cr, .d-ligne, .d-cr, .d-nouvelle, .d-lot"), { opacity: 0 })
      .set(q(".ecrit"), { display: "none" })
      .set($(".flux1"), { opacity: 1, x: 0 }).set($(".flux2"), { opacity: 0, x: 32 })
      .set($(".vue-de .v1"), { opacity: 1 }).set($(".vue-de .v2"), { opacity: 0 })
      .set($(".lu"), { left: "0%" })
      .call(etape, [1], 0)
      .fromTo($(".m-photo"), entre, { opacity: 1, y: 0, duration: .5 }, .2)
      .fromTo($(".m-voc"), entre, { opacity: 1, y: 0, duration: .45 }, 1)
      .to($(".lu"), { left: "100%", duration: 1.4, ease: "none" }, 1.4)
      .set($(".e1"), { display: "flex" }, 2.4)
      .set($(".e1"), { display: "none" }, 3.1)
      .fromTo($(".m-ok"), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .4 }, 3.1)
      .call(etape, [2], 3.9);
    if (petit) tl.fromTo($(".dossier"), { opacity: 0, y: 64 }, { opacity: 1, y: 0, duration: .5 }, 3.7);
    envol(tl, $(".v-photo"), ".m-photo .ph", ".d-case", 4, 1.1, { de: 1.6, a: .62 });
    tl.to($(".d-nouvelle"), { opacity: 1, duration: .3 }, 5);
    envol(tl, $(".v-voc"), ".m-voc", ".d-ligne", 5.3, 1);
    tl.fromTo($(".d-ligne"), { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: .35 }, 6.2)
      .to($(".d-lot"), { opacity: 1, duration: .3 }, 6.5)
      .call(etape, [3], 7.2)
      .fromTo($(".d-cr"), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .35 }, 7.2);
    envol(tl, $(".v-pdf"), ".d-cr", ".conv", 7.7, petit ? .7 : 1.1, { de: .5, a: 1 });
    if (petit) tl.to($(".dossier"), { opacity: 0, y: 64, duration: .4 }, 8.4);
    tl.to($(".vue-de .v1"), { opacity: 0, duration: .3 }, 8.6)
      .to($(".vue-de .v2"), { opacity: 1, duration: .3 }, 8.8)
      .to($(".flux1"), { opacity: 0, x: -32, duration: .4 }, 8.6)
      .to($(".flux2"), { opacity: 1, x: 0, duration: .4 }, 8.8)
      .set($(".e2"), { display: "flex" }, 9)
      .set($(".e2"), { display: "none" }, 9.6)
      .fromTo($(".m-cr"), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .5 }, 9.6)
      .to({}, { duration: 2.4 });
    return tl;
  }

  var mm = gsap.matchMedia();
  mm.add({ grand: "(min-width: 1001px)", petit: "(max-width: 1000px)" }, function (ctx) {
    if (ctx.conditions.petit) gsap.set($(".dossier"), { opacity: 0 });
    var tl = histoire(ctx.conditions.petit).repeat(-1).repeatDelay(2).pause();
    ScrollTrigger.create({ trigger: plateau, start: "top 85%", end: "bottom 10%", onToggle: function (s) { s.isActive ? tl.play() : tl.pause(); } });
  });
})();
