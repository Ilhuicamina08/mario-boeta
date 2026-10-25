(function () {
  var toggle = document.getElementById("nav-toggle");
  var label = document.querySelector(".nav-toggle");
  var nav = document.getElementById("menu");
  var dock = document.querySelector("[data-dock]");
  var hero = document.querySelector("[data-hero]");

  function syncNav() {
    if (!toggle || !label) return;
    var open = toggle.checked;
    label.setAttribute("aria-expanded", open ? "true" : "false");
    label.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  }

  if (toggle && label) {
    toggle.addEventListener("change", syncNav);
    syncNav();
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && toggle.checked) {
        toggle.checked = false;
        syncNav();
        toggle.focus();
      }
    });
  }

  if (nav && toggle) {
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        if (window.matchMedia("(max-width: 1099px)").matches) {
          toggle.checked = false;
          syncNav();
        }
      });
    });
  }

  document.querySelectorAll("img").forEach(function (img) {
    if (img.complete && img.naturalWidth === 0) img.remove();
  });

  function syncDockSpace() {
    if (!dock) return;
    document.documentElement.style.setProperty("--dock-h", dock.offsetHeight + "px");
  }

  if (dock && hero && "IntersectionObserver" in window) {
    var dockEnd = document.querySelector("[data-dock-end]");
    var heroSeen = true;
    var endSeen = false;
    var vsPage = document.querySelector(".vs-page");

    function syncDock() {
      var show = !heroSeen && !endSeen;
      if (vsPage && !window.matchMedia("(max-width: 767px)").matches) show = false;
      dock.classList.toggle("is-on", show);
    }

    var heroObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        heroSeen = entry.isIntersecting;
      });
      syncDock();
    });
    heroObserver.observe(hero);

    if (dockEnd) {
      var endObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          endSeen = entry.isIntersecting;
        });
        syncDock();
      }, { threshold: 0.2 });
      endObserver.observe(dockEnd);
    }

    syncDockSpace();
    window.addEventListener("resize", function () {
      syncDockSpace();
      syncDock();
    });
  }

  var page = document.querySelector(".vs-page");
  var motionOk = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (page && motionOk && "IntersectionObserver" in window) {
    var reveals = page.querySelectorAll(".vs-reveal");
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.16 });
    page.classList.add("is-live");
    reveals.forEach(function (el) {
      revealObserver.observe(el);
    });
  }
})();
