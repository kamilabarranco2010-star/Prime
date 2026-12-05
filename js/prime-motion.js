/* PRIME MOTION PACK — homepage only
   Loaded after home.js and prime-effects.js. Respects reduced motion. */
(() => {
  "use strict";
  if (!document.body.classList.contains("home")) return;

  const RM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => [...r.querySelectorAll(s)];
  const body = document.body;

  // 1. Intro loader
  if (!RM) {
    const loader = document.createElement("div");
    loader.className = "pm-loader";
    loader.innerHTML = "<b>PRIME</b>";
    body.prepend(loader);
    let hidden = false;
    const hide = () => {
      if (hidden) return;
      hidden = true;
      loader.classList.add("done");
      window.setTimeout(() => loader.remove(), 900);
    };
    window.addEventListener("load", () => window.setTimeout(hide, 450), { once: true });
    window.setTimeout(hide, 3000);
  }

  // 2. Reading progress and subtle cursor light
  const bar = Object.assign(document.createElement("div"), { className: "pm-bar" });
  body.append(bar);

  if (!RM && window.matchMedia("(pointer:fine)").matches) {
    const glow = Object.assign(document.createElement("div"), { className: "pm-glow" });
    body.append(glow);
    let glowFrame = 0;
    window.addEventListener("pointermove", event => {
      if (glowFrame) return;
      const x = event.clientX;
      const y = event.clientY;
      glowFrame = requestAnimationFrame(() => {
        glow.style.translate = `${x}px ${y}px`;
        glow.style.opacity = ".55";
        glowFrame = 0;
      });
    }, { passive: true });
    window.addEventListener("pointerleave", () => { glow.style.opacity = "0"; });
  }

  // 3. Word-by-word hero title and ambient orbs
  if (!RM) {
    $(".slide-text h1").forEach(heading => {
      if (heading.dataset.pmWrapped === "true") return;
      let index = 0;
      let html = "";
      const wrap = content => {
        const delay = (.18 + index++ * .09).toFixed(2);
        return `<span class="pm-w"><i style="--d:${delay}s">${content}</i></span> `;
      };
      heading.childNodes.forEach(node => {
        if (node.nodeType === Node.TEXT_NODE) {
          node.textContent.trim().split(/\s+/).filter(Boolean).forEach(word => { html += wrap(document.createTextNode(word).textContent); });
        } else if (node.nodeName === "BR") {
          html += "<br>";
        } else if (node.nodeType === Node.ELEMENT_NODE) {
          const clone = node.cloneNode(true);
          clone.classList.add("pm-hl");
          html += wrap(clone.outerHTML);
        }
      });
      heading.innerHTML = html;
      heading.dataset.pmWrapped = "true";
    });

    $(".slide-text").forEach(slide => {
      if (!slide.querySelector(".pm-orbs")) {
        slide.insertAdjacentHTML("afterbegin", '<div class="pm-orbs" aria-hidden="true"><i></i><i></i><i></i></div>');
      }
    });
  }

  // 4. Sports ticker and moving image gallery
  const stats = $(".home-stats")[0];
  if (stats && !document.querySelector(".pm-band")) {
    const track = (html, cls, speed) =>
      `<div class="pm-track ${cls}" style="--s:${speed}s">${html}${html}</div>`;

    const words = ["FOOTBALL", "BASKETBALL", "BOXING", "BASEBALL", "TENNIS", "VOLLEYBALL", "TRAINING", "COMMUNITY"]
      .map(word => `<span>${word}</span>`).join("");

    const images = $(".slide img").map(img =>
      `<img src="${img.getAttribute("src")}" alt="${img.alt.replace(/&/g, "&amp;").replace(/"/g, "&quot;")}" loading="lazy">`
    );
    if (images.length) {
      const rowOne = images.join("");
      const rowTwo = [...images].reverse().join("");

      const band = document.createElement("div");
      band.className = "pm-band";
      band.setAttribute("aria-label", "Sports at PRIME");
      band.innerHTML = track(words, "", 30);

      const gallery = document.createElement("section");
      gallery.className = "pm-gallery";
      gallery.setAttribute("aria-label", "Prime sports gallery");
      gallery.innerHTML =
        `<p class="pm-gl pm-r">THE PRIME SCENE</p>${track(rowOne, "", 48)}${track(rowTwo, "rev", 56)}`;

      stats.after(band);
      band.after(gallery);
    }
  }

  // 5. Large background words and restrained section parallax
  const sections = [
    [".home-feature", "COURTS", "left"],
    [".home-community", "COMMUNITY", "right"],
    [".home-blog", "BLOG", "zoom"],
    [".home-profile", "PROFILE", "left"]
  ];
  const parallaxSections = [];

  sections.forEach(([selector, word, direction]) => {
    const section = $(selector)[0];
    if (!section) return;

    if (!section.querySelector(".pm-ghost")) {
      section.insertAdjacentHTML("afterbegin", `<span class="pm-ghost" aria-hidden="true">${word}</span>`);
    }
    parallaxSections.push(section);

    $(".home-section-content > *", section).forEach((element, index) => {
      element.classList.add("pm-r");
      element.dataset.pm = direction;
      element.style.setProperty("--d", `${index * .1}s`);
    });
  });

  // 6. Reveal statistics and footer
  $(".home-stat").forEach((element, index) => {
    element.classList.add("pm-r");
    element.dataset.pm = "zoom";
    element.style.setProperty("--d", `${index * .12}s`);
  });

  $(".footer-brand, .footer-links, .footer-bottom").forEach((element, index) => {
    element.classList.add("pm-r");
    element.style.setProperty("--d", `${index * .1}s`);
  });

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in");
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: .14, rootMargin: "0px 0px -40px 0px" });
    $(".pm-r").forEach(element => revealObserver.observe(element));
  } else {
    $(".pm-r").forEach(element => element.classList.add("in"));
  }

  // 7. Count-up animation (keeps the original + sign and final value)
  if (!RM && "IntersectionObserver" in window) {
    const counterObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const element = entry.target;
        counterObserver.unobserve(element);
        const match = element.textContent.trim().match(/^(\D*)(\d+)(\D*)$/);
        if (!match) return;

        const prefix = match[1];
        const end = Number(match[2]);
        const suffix = match[3];
        const start = performance.now();
        const duration = 1500;

        const frame = now => {
          const progress = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 4);
          element.textContent = prefix + Math.round(end * eased) + suffix;
          if (progress < 1) requestAnimationFrame(frame);
          else {
            element.textContent = prefix + end + suffix;
            element.classList.add("pop");
          }
        };
        requestAnimationFrame(frame);
      });
    }, { threshold: .65 });
    $(".home-stat strong").forEach(element => counterObserver.observe(element));
  }

  // 8. Scroll progress and light parallax
  let scrollQueued = false;
  const onScroll = () => {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(() => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = `scaleX(${maxScroll > 0 ? window.scrollY / maxScroll : 0})`;
      body.classList.toggle("is-scrolled", window.scrollY > 40);

      if (!RM) {
        parallaxSections.forEach(section => {
          const rect = section.getBoundingClientRect();
          if (rect.bottom < 0 || rect.top > window.innerHeight) return;
          const progress = (rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight;
          section.style.setProperty("--gx", `${progress * -110}px`);
          const content = section.querySelector(".home-section-content");
          if (content) content.style.setProperty("--py", `${progress * -18}px`);
        });
      }
      scrollQueued = false;
    });
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  onScroll();

  // 9. Gentle magnetic buttons and click ripple
  $(".btn").forEach(button => {
    if (!RM && window.matchMedia("(pointer:fine)").matches) {
      button.addEventListener("pointermove", event => {
        const rect = button.getBoundingClientRect();
        const dx = (event.clientX - rect.left - rect.width / 2) * .12;
        const dy = (event.clientY - rect.top - rect.height / 2) * .16;
        button.style.translate = `${dx}px ${dy}px`;
      });
      button.addEventListener("pointerleave", () => { button.style.translate = ""; });
    }

    button.addEventListener("click", event => {
      if (RM) return;
      const rect = button.getBoundingClientRect();
      const diameter = Math.max(rect.width, rect.height) * 1.7;
      const ripple = document.createElement("span");
      ripple.className = "pm-rip";
      ripple.style.cssText =
        `width:${diameter}px;height:${diameter}px;left:${event.clientX - rect.left - diameter / 2}px;top:${event.clientY - rect.top - diameter / 2}px`;
      button.append(ripple);
      window.setTimeout(() => ripple.remove(), 650);
    });
  });
})();
