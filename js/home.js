/* =======================================================
   HOME - Carrusel del inicio (index.html "HERO CARRUSEL")
   - Avanza solo cada 5 segundos (cambia INTERVALO si quieres)
   - Flechas, puntitos y flechas del teclado
   - Se pausa mientras usas el teclado dentro del carrusel o la pestaña no se ve.
     No avanza solo si el usuario pidió menos movimiento en su sistema.
======================================================= */

(function () {
    "use strict";

    const INTERVALO = 5000; // 5 s: da tiempo a leer el texto del primer slide

    const carousel = document.getElementById("homeCarousel");
    if (!carousel) return;

    const slides = Array.from(carousel.querySelectorAll(".slide"));
    const dotsBox = carousel.querySelector(".carousel-dots");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let current = 0;
    let timer = null;

    // Un puntito por slide
    const dots = slides.map(function (slide, i) {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "carousel-dot";
        dot.setAttribute("aria-label", "Go to slide " + (i + 1));
        dot.addEventListener("click", function () {
            show(i);
            restart();
        });
        dotsBox.appendChild(dot);
        return dot;
    });

    function show(index) {
        current = (index + slides.length) % slides.length;
        slides.forEach(function (slide, i) {
            const active = i === current;
            slide.classList.toggle("active", active);
            slide.setAttribute("aria-hidden", String(!active));
            // Que los links de slides ocultos no reciban foco con Tab
            slide.querySelectorAll("a").forEach(function (link) {
                link.tabIndex = active ? 0 : -1;
            });
        });
        dots.forEach(function (dot, i) {
            dot.setAttribute("aria-current", i === current ? "true" : "false");
        });
    }

    function start() {
        if (reduceMotion || timer) return;
        timer = setInterval(function () { show(current + 1); }, INTERVALO);
    }

    function stop() {
        clearInterval(timer);
        timer = null;
    }

    function restart() {
        stop();
        start();
    }

    carousel.querySelector(".prev").addEventListener("click", function () { show(current - 1); restart(); });
    carousel.querySelector(".next").addEventListener("click", function () { show(current + 1); restart(); });

    carousel.addEventListener("keydown", function (event) {
        if (event.key === "ArrowLeft") { show(current - 1); restart(); }
        if (event.key === "ArrowRight") { show(current + 1); restart(); }
    });

    // Pausa solo mientras el foco está en los controles (no en todo el hero,
    // porque ocupa toda la pantalla y nunca avanzaría)
    carousel.addEventListener("focusin", stop);
    carousel.addEventListener("focusout", start);

    document.addEventListener("visibilitychange", function () {
        if (document.hidden) stop(); else start();
    });

    show(0);
    start();
})();


/* =======================================================
   PRIME — LOWER HOMEPAGE MOTION
   Scroll reveals + count-up statistics.
   Runs independently from the hero carousel.
======================================================= */
(function () {
    "use strict";

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const revealTargets = [
        ...document.querySelectorAll("body.home .home-stats"),
        ...document.querySelectorAll("body.home .home-section-content"),
        ...document.querySelectorAll("body.home footer")
    ];

    if (reduceMotion || !("IntersectionObserver" in window)) {
        revealTargets.forEach(function (target) {
            target.classList.add("is-visible");
        });
        return;
    }

    const observer = new IntersectionObserver(function (entries, currentObserver) {
        entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;

            entry.target.classList.add("is-visible");

            if (entry.target.classList.contains("home-stats")) {
                entry.target.querySelectorAll(".home-stat strong").forEach(animateCounter);
            }

            currentObserver.unobserve(entry.target);
        });
    }, {
        threshold: 0.18,
        rootMargin: "0px 0px -45px 0px"
    });

    revealTargets.forEach(function (target) {
        observer.observe(target);
    });

    function animateCounter(element) {
        if (element.dataset.counted === "true") return;

        const original = element.textContent.trim();
        const match = original.match(/^([+]?)(\d+)(.*)$/);
        if (!match) return;

        element.dataset.counted = "true";

        const prefix = match[1];
        const finalValue = Number(match[2]);
        const suffix = match[3];
        const duration = 1250;
        const startTime = performance.now();

        function frame(now) {
            const progress = Math.min((now - startTime) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 4);
            const currentValue = Math.round(finalValue * eased);

            element.textContent = prefix + currentValue + suffix;

            if (progress < 1) {
                requestAnimationFrame(frame);
            } else {
                element.textContent = original;
            }
        }

        requestAnimationFrame(frame);
    }
})();
