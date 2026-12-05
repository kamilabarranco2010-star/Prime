/* PRIME — photo-section animations only. Keeps the original section design and backgrounds. */
(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sections = Array.from(document.querySelectorAll(
    "body.home main > section.home-feature, " +
    "body.home main > section.home-community, " +
    "body.home main > section.home-blog, " +
    "body.home main > section.home-profile"
  ));

  if (!sections.length) return;

  const $ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));

  sections.forEach(section => {
    /* Preserve the exact computed background (including its existing overlay gradient). */
    const computed = getComputedStyle(section);
    const backgroundImage = computed.backgroundImage;

    if (backgroundImage && backgroundImage !== "none") {
      const layer = document.createElement("div");
      layer.className = "pf-bg";
      const image = document.createElement("div");
      image.className = "pf-img";
      image.style.backgroundImage = backgroundImage;
      image.style.backgroundPosition = computed.backgroundPosition;
      image.style.backgroundRepeat = computed.backgroundRepeat;
      image.style.backgroundSize = computed.backgroundSize;
      layer.appendChild(image);
      section.prepend(layer);
      section.style.backgroundImage = "none";
    }

    const content = $(".home-section-content", section)[0];
    if (!content) return;

    /* Split heading text into animated words while retaining line breaks and inline markup. */
    const heading = $("h2", content)[0];
    if (heading && !heading.dataset.pfPrepared) {
      let index = 0;
      let html = "";
      const wrapWord = word =>
        '<span class="pf-m"><i style="--d:' + (0.15 + index++ * 0.1).toFixed(2) + 's">' +
        word + "</i></span> ";

      heading.childNodes.forEach(node => {
        if (node.nodeType === Node.TEXT_NODE) {
          node.textContent.trim().split(/\s+/).filter(Boolean).forEach(word => {
            html += wrapWord(document.createTextNode(word).textContent);
          });
        } else if (node.nodeName === "BR") {
          html += "<br>";
        } else if (node.nodeType === Node.ELEMENT_NODE) {
          html += wrapWord(node.outerHTML);
        }
      });
      heading.innerHTML = html;
      heading.dataset.pfPrepared = "true";
    }

    $(".hero-label", content).forEach(element => {
      element.classList.add("pf-up");
      element.style.setProperty("--d", "0s");
    });

    $("p", content).forEach(element => {
      element.classList.add("pf-up");
      element.style.setProperty("--d", ".7s");
      if (!element.dataset.pfPrepared) {
        element.innerHTML = element.textContent.trim().split(/\s+/)
          .map(word => '<span class="pf-f">' + document.createTextNode(word).textContent + "</span>")
          .join(" ");
        element.dataset.pfPrepared = "true";
      }
    });

    $(".btn", content).forEach(element => {
      element.classList.add("pf-up");
      element.style.setProperty("--d", ".95s");
    });
  });

  if (reduceMotion || !("IntersectionObserver" in window)) {
    sections.forEach(section => section.classList.add("pf-in"));
    return;
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("pf-in");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.3 });

  sections.forEach(section => observer.observe(section));

  /* Scroll-driven image reveal, gentle zoom/parallax and paragraph fill. */
  let framePending = false;

  const updateScrollEffects = () => {
    framePending = false;
    const viewportHeight = window.innerHeight;

    sections.forEach(section => {
      const rect = section.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > viewportHeight) return;

      const progress = clamp((viewportHeight - rect.top) / (viewportHeight * 0.85));
      const eased = 1 - Math.pow(1 - progress, 3);
      const midpoint = (rect.top + rect.height / 2 - viewportHeight / 2) / viewportHeight;

      section.style.setProperty("--cy", ((1 - eased) * 14) + "%");
      section.style.setProperty("--cx", ((1 - eased) * 10) + "%");
      section.style.setProperty("--cr", ((1 - eased) * 48) + "px");
      section.style.setProperty("--s", (1 + (1 - eased) * 0.3 + Math.abs(midpoint) * 0.08).toFixed(4));
      section.style.setProperty("--ty", (-midpoint * 60).toFixed(1) + "px");

      const content = $(".home-section-content", section)[0];
      if (content) content.style.translate = "0 " + (-midpoint * 30).toFixed(1) + "px";

      $(".pf-f", section).forEach((word, index, allWords) => {
        const paragraphRect = word.parentElement.getBoundingClientRect();
        const fill = clamp((viewportHeight * 0.9 - paragraphRect.top) / (viewportHeight * 0.35));
        word.classList.toggle("on", index < Math.round(fill * allWords.length));
      });
    });
  };

  const requestScrollUpdate = () => {
    if (framePending) return;
    framePending = true;
    requestAnimationFrame(updateScrollEffects);
  };

  window.addEventListener("scroll", requestScrollUpdate, { passive: true });
  window.addEventListener("resize", requestScrollUpdate);
  updateScrollEffects();
})();
