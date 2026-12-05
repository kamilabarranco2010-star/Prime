/* PRIME — shared scroll reveals and gentle page interactions */
(function () {
  "use strict";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sections = Array.from(document.querySelectorAll("main > section:not(.hero-carousel)"));

  if (reduceMotion || !("IntersectionObserver" in window)) {
    sections.forEach(section => section.classList.add("prime-reveal-visible"));
    return;
  }

  document.documentElement.classList.add("prime-motion-ready");
  const observer = new IntersectionObserver((entries, activeObserver) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("prime-reveal-visible");
      activeObserver.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -36px 0px" });

  sections.forEach(section => observer.observe(section));
})();
