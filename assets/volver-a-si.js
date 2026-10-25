// Volver a Sí: animación de entrada y barra fija de compra en móvil
(() => {
  document.documentElement.classList.add("js");
  const vs = document.querySelector(".vs");
  if (!vs) return;

  const items = vs.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    items.forEach((el) => io.observe(el));
  } else {
    items.forEach((el) => el.classList.add("is-visible"));
  }

  const bar = vs.querySelector(".sticky-buy");
  if (bar) {
    const onScroll = () => {
      const pastHero = vs.getBoundingClientRect().top < 0;
      const nearEnd = window.innerHeight + window.scrollY > document.body.scrollHeight - 400;
      bar.classList.toggle("is-visible", pastHero && !nearEnd);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }
})();
