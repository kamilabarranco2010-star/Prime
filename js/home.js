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
