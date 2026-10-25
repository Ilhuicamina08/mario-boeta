/* Efectos de Volver a Sí. No cambia textos, precios ni preguntas. */
(function () {
  var vs = document.querySelector(".vs");
  if (!vs || typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;

  gsap.registerPlugin(ScrollTrigger);

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var mm = gsap.matchMedia();
  var enter = { start: "top 80%", once: true };
  var lenis = null;

  function refreshFx() {
    ScrollTrigger.refresh();
    if (lenis) lenis.resize();
  }

  function release(list) {
    Array.prototype.forEach.call(list, function (el) {
      el.classList.remove("reveal");
    });
  }

  /* Aparición suave cuando el sistema pide menos movimiento. */
  function fadeIn(nodes, trigger) {
    if (!nodes || !nodes.length) return;
    gsap.from(nodes, {
      autoAlpha: 0,
      duration: 0.45,
      stagger: 0.08,
      ease: "power1.out",
      scrollTrigger: { trigger: trigger || nodes[0], start: enter.start, once: true }
    });
  }

  /* Fondos, grano y barra de lectura. */
  function initBackgrounds() {
    var sky = document.createElement("div");
    sky.className = "vs-atmosphere";
    sky.setAttribute("aria-hidden", "true");
    vs.prepend(sky);

    ["a", "b", "c"].forEach(function (name) {
      var glow = document.createElement("div");
      glow.className = "vs-glow vs-glow--" + name;
      sky.appendChild(glow);
    });

    var grain = document.createElement("div");
    grain.className = "vs-grain";
    sky.appendChild(grain);

    var bar = document.createElement("div");
    bar.className = "vs-progress";
    bar.setAttribute("aria-hidden", "true");
    vs.appendChild(bar);

    function setProgress(progress) {
      var value = Math.max(0, Math.min(1, progress || 0));
      bar.style.transform = "scaleX(" + value + ")";
    }

    function nativeProgress() {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? window.scrollY / max : 0);
    }

    if (reduce || typeof Lenis === "undefined") {
      window.addEventListener("scroll", nativeProgress, { passive: true });
      nativeProgress();
      return;
    }

    document.documentElement.style.scrollBehavior = "auto";
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on("scroll", function (instance) {
      ScrollTrigger.update();
      setProgress(instance.progress);
    });
    gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);

    document.addEventListener("click", function (event) {
      var link = event.target.closest("a[href^='#']");
      if (!link) return;
      var hash = link.getAttribute("href");
      if (!hash || hash === "#") return;
      var target = document.querySelector(hash);
      if (!target) return;
      event.preventDefault();
      lenis.scrollTo(target, { offset: -12 });
    });

    var toggle = document.getElementById("nav-toggle");
    if (toggle) {
      toggle.addEventListener("change", function () {
        if (toggle.checked) lenis.stop();
        else lenis.start();
      });
    }
  }

  /* Títulos: palabras en máscara. Con menos movimiento, solo un fade. */
  function initTitles() {
    var heads = Array.prototype.filter.call(vs.querySelectorAll("h2"), function (h2) {
      return !h2.closest(".vs-manifesto");
    });
    if (reduce) {
      fadeIn(heads, vs);
      return;
    }
    heads.forEach(function (h2) {
      if (h2.dataset.split === "1" || typeof SplitType === "undefined") return;
      h2.dataset.split = "1";
      h2.classList.add("is-split");
      var split = new SplitType(h2, { types: "words" });
      var words = (split.words || []).map(function (word) {
        word.classList.add("split-word");
        var inner = document.createElement("span");
        inner.className = "split-word__in";
        while (word.firstChild) inner.appendChild(word.firstChild);
        word.appendChild(inner);
        return inner;
      });
      var scope = h2.parentElement;
      var eyebrow = scope ? scope.querySelector(".eyebrow") : null;
      var trigger = h2.closest(".section-head") || h2;
      if (trigger.classList) trigger.classList.remove("reveal");
      var tl = gsap.timeline({ scrollTrigger: { trigger: trigger, start: enter.start, once: true } });
      if (eyebrow) tl.from(eyebrow, { autoAlpha: 0, y: 8, duration: 0.4, ease: "power2.out" }, 0);
      if (words.length) {
        tl.from(words, { yPercent: 100, stagger: 0.06, duration: 0.75, ease: "power3.out" }, 0.16);
      }
      tl.eventCallback("onComplete", function () {
        gsap.set(words, { clearProps: "transform" });
        if (eyebrow) gsap.set(eyebrow, { clearProps: "opacity,visibility,transform" });
      });
    });
  }

  /* ¿Te suena familiar? */
  function initFamiliar() {
    var list = vs.querySelector(".checklist");
    if (!list) return;
    list.classList.remove("reveal");
    if (reduce) {
      fadeIn(list.children, list);
      return;
    }
    gsap.from(list.children, {
      x: -42,
      autoAlpha: 0,
      stagger: 0.15,
      duration: 0.7,
      ease: "power3.out",
      clearProps: "transform,opacity,visibility",
      scrollTrigger: { trigger: list, start: enter.start, once: true }
    });
  }

  /* ¿Para quién es? Entrada, tilt y borde. Sin tilt en táctiles. */
  function initPerfiles() {
    var grid = vs.querySelector(".grid-3");
    if (!grid) return;
    var cards = grid.querySelectorAll(".card");
    release(cards);
    if (reduce) {
      fadeIn(cards, grid);
      return;
    }
    gsap.timeline({ scrollTrigger: { trigger: grid, start: enter.start, once: true } })
      .from(cards, {
        y: 52,
        autoAlpha: 0,
        stagger: 0.14,
        duration: 0.8,
        ease: "power3.out",
        clearProps: "transform,opacity,visibility"
      });

    mm.add("(min-width: 768px) and (hover: hover) and (pointer: fine)", function () {
      grid.classList.add("is-tilting");
      var cleanups = [];
      Array.prototype.forEach.call(cards, function (card) {
        var rx = gsap.quickTo(card, "rotateX", { duration: 0.45, ease: "power3.out" });
        var ry = gsap.quickTo(card, "rotateY", { duration: 0.45, ease: "power3.out" });
        function move(event) {
          if (event.pointerType && event.pointerType !== "mouse") return;
          var rect = card.getBoundingClientRect();
          var px = (event.clientX - rect.left) / rect.width - 0.5;
          var py = (event.clientY - rect.top) / rect.height - 0.5;
          ry(Math.max(-6, Math.min(6, px * 12)));
          rx(Math.max(-6, Math.min(6, -py * 12)));
        }
        function leave() { rx(0); ry(0); }
        card.addEventListener("pointermove", move);
        card.addEventListener("pointerleave", leave);
        cleanups.push(function () {
          card.removeEventListener("pointermove", move);
          card.removeEventListener("pointerleave", leave);
          gsap.set(card, { clearProps: "rotateX,rotateY" });
        });
      });
      return function () {
        grid.classList.remove("is-tilting");
        cleanups.forEach(function (fn) { fn(); });
      };
    });
  }

  /* La promesa. Pin solo con mouse fino; en táctil, un fade. */
  function initPromesa() {
    var compare = vs.querySelector(".compare");
    if (!compare) return;
    var before = compare.querySelector(".card:not(.card--after)");
    var after = compare.querySelector(".card--after");
    var section = compare.closest(".section");
    release(compare.querySelectorAll(".card"));
    if (!before || !after || !section) return;

    var glow = document.createElement("span");
    glow.className = "compare-glow";
    glow.setAttribute("aria-hidden", "true");
    after.appendChild(glow);

    if (reduce) {
      fadeIn([before, after], compare);
      return;
    }

    mm.add("(min-width: 768px) and (pointer: fine)", function () {
      gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 12%",
          end: "+=80%",
          pin: section.querySelector(".container"),
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true
        }
      })
        .to(before, { opacity: 0.35, ease: "none" }, 0)
        .to(glow, { opacity: 1, ease: "none" }, 0);
    });

    mm.add("(max-width: 767px), (pointer: coarse)", function () {
      gsap.from([before, after], {
        autoAlpha: 0,
        y: 28,
        stagger: 0.18,
        duration: 0.7,
        ease: "power2.out",
        scrollTrigger: { trigger: compare, start: enter.start, once: true }
      });
    });
  }

  /* El método: la línea se dibuja y enciende cada paso. */
  function initMetodo() {
    var grid = vs.querySelector(".grid-5");
    if (!grid) return;
    var cards = grid.querySelectorAll(".card");
    release(cards);
    if (reduce) {
      fadeIn(cards, grid);
      return;
    }
    grid.classList.add("is-steps");

    var line = document.createElement("span");
    line.className = "method-line";
    line.setAttribute("aria-hidden", "true");
    var ink = document.createElement("span");
    line.appendChild(ink);
    grid.appendChild(line);

    var dots = [];
    Array.prototype.forEach.call(cards, function () {
      var dot = document.createElement("span");
      dot.className = "method-dot";
      dot.setAttribute("aria-hidden", "true");
      grid.appendChild(dot);
      dots.push(dot);
    });

    function layout(horizontal) {
      var gridRect = grid.getBoundingClientRect();
      var rects = Array.prototype.map.call(cards, function (card) {
        var rect = card.getBoundingClientRect();
        return {
          x: rect.left - gridRect.left + rect.width / 2,
          y: rect.top - gridRect.top
        };
      });
      if (!rects.length) return;
      if (horizontal) {
        var y = Math.max(0, rects[0].y - 14);
        line.style.left = rects[0].x + "px";
        line.style.top = y + "px";
        line.style.width = Math.max(1, rects[rects.length - 1].x - rects[0].x) + "px";
        line.style.height = "1px";
        dots.forEach(function (dot, index) {
          dot.style.left = rects[index].x + "px";
          dot.style.top = y + "px";
        });
      } else {
        var x = 16;
        var y1 = rects[0].y + 28;
        var y2 = rects[rects.length - 1].y + 28;
        line.style.left = x + "px";
        line.style.top = y1 + "px";
        line.style.width = "1px";
        line.style.height = Math.max(1, y2 - y1) + "px";
        dots.forEach(function (dot, index) {
          dot.style.left = x + "px";
          dot.style.top = (rects[index].y + 28) + "px";
        });
      }
    }

    function bind(horizontal) {
      layout(horizontal);
      gsap.set(ink, horizontal
        ? { scaleX: 0, scaleY: 1, transformOrigin: "left center" }
        : { scaleX: 1, scaleY: 0, transformOrigin: "center top" });

      function paint(progress) {
        gsap.set(ink, horizontal ? { scaleX: progress } : { scaleY: progress });
        dots.forEach(function (dot, index) {
          dot.classList.toggle("is-on", progress + 0.001 >= index / (dots.length - 1));
        });
      }

      ScrollTrigger.create({
        trigger: grid,
        start: enter.start,
        end: "bottom 70%",
        scrub: true,
        onRefresh: function (self) { layout(horizontal); paint(self.progress); },
        onUpdate: function (self) { paint(self.progress); }
      });
    }

    mm.add("(min-width: 1025px)", function () { bind(true); });
    mm.add("(max-width: 1024px)", function () { bind(false); });
  }

  /* Cómo se vive: iconos que se dibujan y tarjetas en stagger. */
  function initVive() {
    var grid = vs.querySelector(".grid-4");
    if (!grid) return;
    var cards = grid.querySelectorAll(".card");
    release(cards);
    if (reduce) {
      fadeIn(cards, grid);
      return;
    }
    gsap.from(cards, {
      y: 42,
      autoAlpha: 0,
      stagger: 0.12,
      duration: 0.75,
      ease: "power3.out",
      clearProps: "transform,opacity,visibility",
      scrollTrigger: { trigger: grid, start: enter.start, once: true }
    });
    Array.prototype.forEach.call(cards, function (card, index) {
      card.querySelectorAll("path, rect, line, polyline, circle").forEach(function (shape) {
        if (!shape.getTotalLength) return;
        var length = shape.getTotalLength();
        if (!length) return;
        gsap.set(shape, { strokeDasharray: length, strokeDashoffset: length });
        gsap.to(shape, {
          strokeDashoffset: 0,
          duration: 1.15,
          delay: index * 0.08,
          ease: "power2.inOut",
          scrollTrigger: { trigger: card, start: enter.start, once: true }
        });
      });
    });
  }

  /* Temario: indicador lateral y acordeón con altura suave. */
  function initTemario() {
    var section = document.getElementById("temario");
    if (!section) return;
    var weeks = section.querySelectorAll(".week");
    var block = section.querySelector(".weeks");
    if (block) block.classList.remove("reveal");

    var rail = document.createElement("p");
    rail.className = "week-rail";
    rail.setAttribute("aria-hidden", "true");
    var strong = document.createElement("strong");
    strong.textContent = "01";
    var kicker = document.createElement("span");
    kicker.textContent = "Semana";
    var total = document.createElement("span");
    total.textContent = "/ 08";
    rail.appendChild(kicker);
    rail.appendChild(strong);
    rail.appendChild(total);
    vs.appendChild(rail);

    function show(index) {
      var label = String(index + 1).padStart(2, "0");
      if (strong.textContent === label) return;
      strong.textContent = label;
      if (reduce) return;
      gsap.fromTo(strong, { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.3, overwrite: true });
    }

    function visibleWeek() {
      var line = Math.max(120, window.innerHeight * 0.2);
      var found = 0;
      Array.prototype.forEach.call(weeks, function (week, index) {
        if (week.getBoundingClientRect().top <= line) found = index;
      });
      return found;
    }

    mm.add("(min-width: 1400px)", function () {
      ScrollTrigger.create({
        trigger: "#temario",
        start: "top center",
        end: "bottom center",
        onEnter: function () {
          rail.classList.add("is-on");
          show(visibleWeek());
        },
        onEnterBack: function () {
          rail.classList.add("is-on");
          show(visibleWeek());
        },
        onLeave: function () { rail.classList.remove("is-on"); },
        onLeaveBack: function () { rail.classList.remove("is-on"); },
        onUpdate: function (self) {
          if (self.isActive) show(visibleWeek());
          else rail.classList.remove("is-on");
        }
      });
      return function () { rail.classList.remove("is-on"); };
    });

    if (!reduce) {
      vs.querySelectorAll(".week, .faq details").forEach(bindAccordion);
    }
  }

  function bindAccordion(details) {
    var summary = details.querySelector("summary");
    var content = null;
    Array.prototype.forEach.call(details.children, function (child) {
      if (child.tagName !== "SUMMARY") content = child;
    });
    if (!summary || !content) return;

    var wasOpen = details.open;
    details.open = true;
    var padBottom = getComputedStyle(content).paddingBottom;
    if (!wasOpen) details.open = false;

    summary.addEventListener("click", function (event) {
      event.preventDefault();
      gsap.killTweensOf(content);
      if (details.open) {
        gsap.to(content, {
          height: 0,
          paddingBottom: 0,
          overflow: "hidden",
          duration: 0.45,
          ease: "power2.inOut",
          onComplete: function () {
            details.open = false;
            gsap.set(content, { clearProps: "height,paddingBottom,overflow" });
            refreshFx();
          }
        });
      } else {
        details.open = true;
        gsap.fromTo(content, {
          height: 0,
          paddingBottom: 0,
          overflow: "hidden"
        }, {
          height: "auto",
          paddingBottom: padBottom,
          duration: 0.5,
          ease: "power2.inOut",
          overflow: "hidden",
          onComplete: function () {
            gsap.set(content, { clearProps: "height,paddingBottom,overflow" });
            refreshFx();
          }
        });
      }
    });
  }

  /* Inversión: conteo y el cambio entre un pago y dos. */
  function initInversion() {
    var price = vs.querySelector(".price");
    if (!price) return;
    price.classList.remove("reveal");
    var amount = price.querySelector(".price__amount");
    var small = amount.querySelector("small");
    var prefix = document.createTextNode("$");
    var num = document.createElement("span");
    num.className = "price__num";
    num.textContent = "1,800";
    amount.textContent = "";
    amount.appendChild(prefix);
    amount.appendChild(num);
    amount.appendChild(document.createTextNode(" "));
    amount.appendChild(small);

    var switcher = document.createElement("div");
    switcher.className = "pay-switch";
    switcher.setAttribute("role", "group");
    switcher.setAttribute("aria-label", "Forma de pago");
    var fullBtn = document.createElement("button");
    fullBtn.type = "button";
    fullBtn.textContent = "Pago único";
    fullBtn.className = "is-on";
    fullBtn.setAttribute("aria-pressed", "true");
    var splitBtn = document.createElement("button");
    splitBtn.type = "button";
    splitBtn.textContent = "Dos pagos";
    splitBtn.setAttribute("aria-pressed", "false");
    switcher.appendChild(fullBtn);
    switcher.appendChild(splitBtn);
    amount.parentNode.insertBefore(switcher, amount);

    var mode = "full";
    var countTween = null;

    function paint(next) {
      mode = next;
      var split = next === "split";
      prefix.nodeValue = split ? "2 × $" : "$";
      num.textContent = split ? "900" : "1,800";
      fullBtn.classList.toggle("is-on", !split);
      splitBtn.classList.toggle("is-on", split);
      fullBtn.setAttribute("aria-pressed", String(!split));
      splitBtn.setAttribute("aria-pressed", String(split));
    }

    function choose(next) {
      if (next === mode) return;
      if (countTween) {
        countTween.kill();
        countTween = null;
      }
      if (reduce) {
        paint(next);
        return;
      }
      gsap.to(amount, {
        autoAlpha: 0,
        y: -8,
        duration: 0.2,
        overwrite: true,
        onComplete: function () {
          paint(next);
          gsap.fromTo(amount, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: "power2.out" });
        }
      });
    }

    fullBtn.addEventListener("click", function () { choose("full"); });
    splitBtn.addEventListener("click", function () { choose("split"); });

    if (reduce) return;
    var counter = { value: 0 };
    countTween = gsap.to(counter, {
      value: 1800,
      duration: 1.2,
      ease: "power2.out",
      scrollTrigger: { trigger: price, start: enter.start, once: true },
      onStart: function () {
        if (mode === "full") num.textContent = "0";
      },
      onUpdate: function () {
        if (mode === "full") num.textContent = Math.round(counter.value).toLocaleString("en-US");
      },
      onComplete: function () { countTween = null; }
    });
  }

  /* Garantía: anillo con el texto circular. */
  function initGarantia() {
    var seal = vs.querySelector(".guarantee .seal");
    if (!seal || seal.closest(".seal-wrap")) return;
    var wrap = document.createElement("div");
    wrap.className = "seal-wrap";
    if (!reduce) wrap.classList.add("is-live");
    seal.parentNode.insertBefore(wrap, seal);
    wrap.appendChild(seal);

    var svgNS = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("class", "seal-ring");
    svg.setAttribute("viewBox", "0 0 200 200");
    svg.setAttribute("aria-hidden", "true");
    var defs = document.createElementNS(svgNS, "defs");
    var path = document.createElementNS(svgNS, "path");
    path.setAttribute("id", "vs-seal-path");
    path.setAttribute("d", "M100,100 m-80,0 a80,80 0 1,1 160,0 a80,80 0 1,1 -160,0");
    defs.appendChild(path);
    var text = document.createElementNS(svgNS, "text");
    var textPath = document.createElementNS(svgNS, "textPath");
    textPath.setAttribute("href", "#vs-seal-path");
    textPath.setAttributeNS("http://www.w3.org/1999/xlink", "xlink:href", "#vs-seal-path");
    textPath.setAttribute("textLength", "502");
    textPath.setAttribute("lengthAdjust", "spacing");
    textPath.textContent = "garantía 100% · volver a sí · garantía 100% · volver a sí · ";
    text.appendChild(textPath);
    svg.appendChild(defs);
    svg.appendChild(text);
    wrap.appendChild(svg);

    var block = vs.querySelector(".guarantee");
    if (block) block.classList.remove("reveal");
  }

  /* Cierre: la franja se mueve solo si el movimiento está permitido. */
  function initCierre() {
    var cta = vs.querySelector(".cta-final");
    if (!cta) return;
    var box = cta.querySelector(".container");
    if (box) box.classList.remove("reveal");
    var marquee = document.createElement("div");
    marquee.className = "vs-marquee";
    marquee.setAttribute("aria-hidden", "true");
    var track = document.createElement("div");
    track.className = "vs-marquee__track";
    var phrase = "volver a sí · volver a ti · ";
    function letters(text) {
      text.split("").forEach(function (ch) {
        var bit = document.createElement("span");
        bit.textContent = ch === " " ? "\u00a0" : ch;
        track.appendChild(bit);
      });
    }
    letters(phrase + phrase + phrase + phrase);
    letters(phrase + phrase + phrase + phrase);
    marquee.appendChild(track);
    cta.appendChild(marquee);
    if (reduce) return;

    function run() {
      var half = track.scrollWidth / 2;
      if (!half) return;
      gsap.killTweensOf(track);
      gsap.fromTo(track, { x: 0 }, { x: -half, duration: half / 75, ease: "none", repeat: -1 });
    }
    run();
    window.addEventListener("load", run);
  }

  /* Botones dorados que siguen un poco al cursor y vuelven con elastic. */
  function initMicro() {
    if (reduce) return;
    mm.add("(min-width: 768px) and (hover: hover) and (pointer: fine)", function () {
      var buttons = document.querySelectorAll(".vs .btn--gold, .vs-page .nav-enroll");
      var cleanups = [];
      Array.prototype.forEach.call(buttons, function (btn) {
        function move(event) {
          if (event.pointerType && event.pointerType !== "mouse") return;
          var rect = btn.getBoundingClientRect();
          var dx = event.clientX - (rect.left + rect.width / 2);
          var dy = event.clientY - (rect.top + rect.height / 2);
          btn.style.willChange = "transform";
          gsap.to(btn, {
            x: Math.max(-10, Math.min(10, dx * 0.35)),
            y: Math.max(-10, Math.min(10, dy * 0.35)),
            duration: 0.3,
            ease: "power3.out",
            overwrite: "auto"
          });
        }
        function leave() {
          gsap.to(btn, {
            x: 0,
            y: 0,
            duration: 0.9,
            ease: "elastic.out(1, 0.45)",
            overwrite: "auto",
            onComplete: function () { btn.style.willChange = "auto"; }
          });
        }
        btn.addEventListener("pointermove", move);
        btn.addEventListener("pointerleave", leave);
        cleanups.push(function () {
          btn.removeEventListener("pointermove", move);
          btn.removeEventListener("pointerleave", leave);
          gsap.set(btn, { clearProps: "x,y" });
          btn.style.willChange = "auto";
        });
      });
      return function () { cleanups.forEach(function (fn) { fn(); }); };
    });
  }

  /* Vidrio: menú al scrollear, manifiesto y reflejo de las tarjetas. */
  function initVidrio() {
    var header = document.querySelector(".vs-page .site-header");
    if (header) {
      function paintHeader() {
        var on = window.scrollY > 40;
        var narrow = window.matchMedia("(max-width: 1099px)").matches;
        if (on && narrow && !header.classList.contains("is-glass")) {
          document.body.style.paddingTop = header.offsetHeight + "px";
        }
        header.classList.toggle("is-glass", on);
        if (!on || !narrow) document.body.style.paddingTop = "";
      }
      window.addEventListener("scroll", paintHeader, { passive: true });
      paintHeader();
    }

    var manifesto = vs.querySelector(".vs-manifesto");
    if (manifesto) {
      var photo = manifesto.querySelector(".vs-manifesto__media img");
      var panel = manifesto.querySelector(".vs-manifesto__panel");
      if (!reduce && photo) {
        gsap.fromTo(photo, { yPercent: 5 }, {
          yPercent: -10,
          ease: "none",
          scrollTrigger: {
            trigger: manifesto,
            start: "top bottom",
            end: "bottom top",
            scrub: true
          }
        });
      }
      if (panel && !reduce) {
        gsap.from(panel, {
          scale: 0.94,
          autoAlpha: 0,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: manifesto, start: "top 80%", once: true }
        });
      } else if (panel && reduce) {
        fadeIn([panel], manifesto);
      }
    }
  }

  function initWaLift() {
    var bar = vs.querySelector(".sticky-buy");
    if (!bar) return;
    var probe = document.createElement("div");
    probe.style.cssText = "position:fixed;left:0;bottom:0;height:env(safe-area-inset-bottom);pointer-events:none;visibility:hidden";
    document.body.appendChild(probe);
    function place() {
      var safe = probe.offsetHeight || 0;
      var height = Math.max(0, bar.offsetHeight - safe);
      document.documentElement.style.setProperty("--sticky-h", height + "px");
    }
    place();
    window.addEventListener("resize", place, { passive: true });
  }

  initBackgrounds();
  initGarantia();
  initInversion();
  initCierre();
  initTitles();
  initFamiliar();
  initPerfiles();
  initPromesa();
  initMetodo();
  initVive();
  initTemario();
  initMicro();
  initVidrio();
  initWaLift();

  requestAnimationFrame(refreshFx);
  window.addEventListener("load", refreshFx);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refreshFx);
})();
