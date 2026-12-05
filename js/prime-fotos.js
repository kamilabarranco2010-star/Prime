/* PRIME — scroll animations for the four photo sections. Existing background images are never moved or changed. */
(() => {
  "use strict";
  const sections = Array.from(document.querySelectorAll("body.home main > section.home-feature, body.home main > section.home-community, body.home main > section.home-blog, body.home main > section.home-profile"));
  if (!sections.length) return;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
  sections.forEach(section => {
    const content = $(".home-section-content", section)[0];
    if (!content) return;
    const heading = $("h2", content)[0];
    if (heading && !heading.dataset.pfPrepared) {
      let index = 0, html = "";
      const wrapWord = word => '<span class="pf-m"><i style="--d:' + (0.15 + index++ * 0.1).toFixed(2) + 's">' + word + "</i></span> ";
      heading.childNodes.forEach(node => {
        if (node.nodeType === Node.TEXT_NODE) node.textContent.trim().split(/\s+/).filter(Boolean).forEach(word => html += wrapWord(word));
        else if (node.nodeName === "BR") html += "<br>";
        else if (node.nodeType === Node.ELEMENT_NODE) html += wrapWord(node.outerHTML);
      });
      heading.innerHTML = html;
      heading.dataset.pfPrepared = "true";
    }
    $(".hero-label", content).forEach(el => { el.classList.add("pf-up"); el.style.setProperty("--d", "0s"); });
    $("p", content).forEach(el => {
      el.classList.add("pf-up"); el.style.setProperty("--d", ".7s");
      if (!el.dataset.pfPrepared) {
        el.innerHTML = el.textContent.trim().split(/\s+/).map(word => '<span class="pf-f">' + word + "</span>").join(" ");
        el.dataset.pfPrepared = "true";
      }
    });
    $(".btn", content).forEach(el => { el.classList.add("pf-up"); el.style.setProperty("--d", ".95s"); });
  });
  if (reduceMotion || !("IntersectionObserver" in window)) { sections.forEach(s => s.classList.add("pf-in")); return; }
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add("pf-in"); observer.unobserve(entry.target); }
  }), { threshold: 0.3 });
  sections.forEach(s => observer.observe(s));
  let pending = false;
  const update = () => {
    pending = false; const vh = window.innerHeight;
    sections.forEach(section => {
      const rect = section.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > vh) return;
      $(".pf-f", section).forEach((word, i, all) => {
        const pr = word.parentElement.getBoundingClientRect();
        const progress = clamp((vh * .9 - pr.top) / (vh * .35));
        word.classList.toggle("on", i < Math.round(progress * all.length));
      });
    });
  };
  const requestUpdate = () => { if (!pending) { pending = true; requestAnimationFrame(update); } };
  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", requestUpdate);
  update();
})();