// Gemensamt beteende för spekt.se: inglidning och mobilmeny
(function () {
  var reducerad = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var alla = document.querySelectorAll(".in");
  if (reducerad || !("IntersectionObserver" in window)) {
    alla.forEach(function (e) { e.classList.add("syns"); });
    return;
  }
  var io = new IntersectionObserver(function (poster) {
    poster.forEach(function (p) {
      if (p.isIntersecting) { p.target.classList.add("syns"); io.unobserve(p.target); }
    });
  }, { threshold: 0.12 });
  alla.forEach(function (e, i) {
    e.style.transitionDelay = Math.min(i % 4 * 90, 270) + "ms";
    io.observe(e);
  });
  // om sidan laddas i bakgrunden triggar aldrig observern — visa allt ändå
  setTimeout(function () {
    alla.forEach(function (e) { e.classList.add("syns"); });
  }, 2200);
})();

(function () {
  var knapp = document.querySelector(".burgare");
  var meny = document.getElementById("mobilmeny");
  function satt(oppen) {
    knapp.setAttribute("aria-expanded", oppen ? "true" : "false");
    meny.classList.toggle("oppen", oppen);
  }
  knapp.addEventListener("click", function () {
    satt(knapp.getAttribute("aria-expanded") !== "true");
  });
  meny.querySelectorAll("a").forEach(function (a) {
    a.addEventListener("click", function () { satt(false); });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape" || !meny.classList.contains("oppen")) return;
    var inne = meny.contains(document.activeElement);
    satt(false);
    if (inne) knapp.focus();
  });
  // menyn hör bara till mobilläget — stäng den om fönstret breddas förbi brytpunkten
  var mobil = matchMedia("(max-width: 820px)");
  function brytpunkt() { if (!mobil.matches) satt(false); }
  if (mobil.addEventListener) mobil.addEventListener("change", brytpunkt);
  else mobil.addListener(brytpunkt);
})();

// Erbjudande och Portfolio i toppmenyn: hovring med mus, tryck eller Enter för alla andra.
(function () {
  var delar = [];
  document.querySelectorAll(".menydel").forEach(function (del) {
    var knapp = del.querySelector(".menyknapp");
    var panel = del.querySelector(".panel");
    var vantar, nyssOppnad = 0;
    function satt(oppen) {
      clearTimeout(vantar);
      if (oppen) delar.forEach(function (d) { if (d.satt !== satt) d.satt(false); });
      knapp.setAttribute("aria-expanded", oppen ? "true" : "false");
      panel.classList.toggle("oppen", oppen);
    }
    function arOppen() { return panel.classList.contains("oppen"); }
    delar.push({ satt: satt, arOppen: arOppen, knapp: knapp, del: del });

    del.addEventListener("pointerenter", function (e) {
      if (e.pointerType !== "mouse") return;
      clearTimeout(vantar);
      if (!arOppen()) vantar = setTimeout(function () { satt(true); nyssOppnad = Date.now(); }, 80);
    });
    del.addEventListener("pointerleave", function (e) {
      if (e.pointerType !== "mouse") return;
      clearTimeout(vantar);
      vantar = setTimeout(function () { satt(false); }, 250);
    });
    knapp.addEventListener("click", function () {
      // den som hovrar och klickar i samma rörelse ska inte stänga det som just öppnades
      if (Date.now() - nyssOppnad < 500) return;
      satt(!arOppen());
    });
    panel.addEventListener("click", function (e) { if (e.target.closest("a")) satt(false); });
    del.addEventListener("focusout", function (e) {
      if (e.relatedTarget && !del.contains(e.relatedTarget)) satt(false);
    });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    delar.forEach(function (d) {
      if (!d.arOppen()) return;
      var inne = d.del.contains(document.activeElement);
      d.satt(false);
      if (inne) d.knapp.focus();
    });
  });
  document.addEventListener("pointerdown", function (e) {
    delar.forEach(function (d) { if (d.arOppen() && !d.del.contains(e.target)) d.satt(false); });
  });
})();
