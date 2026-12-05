/* PRIME — homepage staggered scroll reveal */
(function () {
  "use strict";

  const panels = Array.from(document.querySelectorAll(
    "body.home main > section.home-feature, " +
    "body.home main > section.home-community, " +
    "body.home main > section.home-blog, " +
    "body.home main > section.home-profile"
  ));

  if (!panels.length) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  panels.forEach(function (panel) {
    panel.classList.add("prime-home-reveal");
    const contentItems = Array.from(
      panel.querySelectorAll(".home-section-content > *")
    );

    contentItems.forEach(function (item, index) {
      item.classList.add("prime-stagger-item");
      item.style.transitionDelay = reduceMotion ? "0s" : (0.12 + index * 0.16) + "s";
    });
  });

  if (reduceMotion || !("IntersectionObserver" in window)) {
    panels.forEach(function (panel) {
      panel.classList.add("prime-home-in", "prime-reveal-visible");
    });
    return;
  }

  const observer = new IntersectionObserver(function (entries, activeObserver) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("prime-home-in", "prime-reveal-visible");
      activeObserver.unobserve(entry.target);
    });
  }, {
    threshold: 0.16,
    rootMargin: "0px 0px -8% 0px"
  });

  panels.forEach(function (panel) {
    observer.observe(panel);
  });
})();
