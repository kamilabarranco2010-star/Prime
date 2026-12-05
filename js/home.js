/* =======================================================
   HOME - Carrusel del inicio (index.html "HERO CARRUSEL")
   - Primer slide (CONNECT WITH PRIME): 7 segundos
   - Fotografías siguientes: 3.5 segundos cada una
   - Flechas, puntitos y flechas del teclado
   - Se pausa mientras usas los controles o la pestaña no se ve.
======================================================= */

(function () {
    "use strict";

    const PRIMER_SLIDE_MS = 7000;
    const OTROS_SLIDES_MS = 3500;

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

    function scheduleNext() {
        if (reduceMotion || timer || document.hidden) return;
        const delay = current === 0 ? PRIMER_SLIDE_MS : OTROS_SLIDES_MS;
        timer = window.setTimeout(function () {
            timer = null;
            show(current + 1);
            scheduleNext();
        }, delay);
    }

    function start() {
        scheduleNext();
    }

    function stop() {
        window.clearTimeout(timer);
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

    // Pausa solo mientras el foco está en los controles.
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



/* =======================================================
   PRIME — GOOGLE SIGN-IN WELCOME ON HOMEPAGE
   The success message appears only after returning to index.
======================================================= */
(function () {
    "use strict";

    const params = new URLSearchParams(window.location.search);
    if (params.get("prime_google") !== "success") return;

    const SUPABASE_URL = "https://alcpmoqgikxmamctesbu.supabase.co";
    const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_OLjpEajTxys7CUGtJbM0Ow_41KI4lLR";
    if (!window.supabase?.createClient) return;

    const authClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

    authClient.auth.getSession().then(function ({ data, error }) {
        if (error || !data.session) return;

        window.history.replaceState({}, document.title, window.location.pathname + window.location.hash);

        const style = document.createElement("style");
        style.textContent = `
            #primeWelcomeOverlay {
                position: fixed; inset: 0; z-index: 99999; display: grid; place-items: center;
                padding: 24px; background: rgba(0,0,0,.94); backdrop-filter: blur(9px);
                animation: primeWelcomeFade .35s ease both;
            }
            #primeWelcomeOverlay .prime-welcome-card {
                width: min(560px, 100%); padding: 52px 28px; text-align: center;
                background: #080808; border: 1px solid #ff5a00; border-radius: 14px;
                box-shadow: 0 24px 90px rgba(0,0,0,.55);
                animation: primeWelcomePop .65s cubic-bezier(.2,1.4,.4,1) both;
            }
            #primeWelcomeOverlay .prime-welcome-mark {
                width: 54px; height: 54px; margin: 0 auto 22px; display: grid; place-items: center;
                border-radius: 50%; color: #080808; background: #ff5a00; font-size: 28px; font-weight: 900;
            }
            #primeWelcomeOverlay .prime-welcome-kicker {
                margin: 0 0 13px; color: #ff8a4a; font: 700 10px/1.5 'Space Mono', monospace;
                letter-spacing: 2px;
            }
            #primeWelcomeOverlay h2 {
                margin: 0; color: #fff; font: 900 clamp(38px,8vw,66px)/.95 Anton, Impact, sans-serif;
            }
            #primeWelcomeOverlay h2 span { display: block; margin-top: 8px; color: #ff5a00; }
            #primeWelcomeOverlay .prime-welcome-copy {
                margin: 22px 0 0; color: #b8b8b8; font: 400 13px/1.8 Inter, Arial, sans-serif;
            }
            #primeWelcomeOverlay .prime-welcome-loading {
                width: 100px; height: 3px; margin: 28px auto 0; overflow: hidden; background: #292929;
            }
            #primeWelcomeOverlay .prime-welcome-loading::after {
                content: ''; display: block; width: 45%; height: 100%; background: #ff5a00;
                animation: primeWelcomeLoad 2.5s ease-in-out forwards;
            }
            @keyframes primeWelcomeFade { from { opacity: 0 } to { opacity: 1 } }
            @keyframes primeWelcomePop { from { opacity: 0; transform: translateY(24px) scale(.94) } to { opacity: 1; transform: translateY(0) scale(1) } }
            @keyframes primeWelcomeLoad { from { transform: translateX(-110%) } to { transform: translateX(230%) } }
            @media (prefers-reduced-motion: reduce) {
                #primeWelcomeOverlay, #primeWelcomeOverlay .prime-welcome-card,
                #primeWelcomeOverlay .prime-welcome-loading::after { animation: none; }
            }`;
        document.head.appendChild(style);

        const overlay = document.createElement("div");
        overlay.id = "primeWelcomeOverlay";
        overlay.setAttribute("role", "status");
        overlay.setAttribute("aria-live", "polite");
        overlay.innerHTML = `
            <div class="prime-welcome-card">
                <div class="prime-welcome-mark">✓</div>
                <p class="prime-welcome-kicker">GOOGLE SIGN-IN SUCCESSFUL</p>
                <h2>CONGRATULATIONS!<span>YOU ARE PRIME.</span></h2>
                <p class="prime-welcome-copy">Welcome to the game. Your journey starts now.</p>
                <div class="prime-welcome-loading"></div>
            </div>`;
        document.body.appendChild(overlay);
        window.setTimeout(function () {
            overlay.style.animation = "primeWelcomeFade .3s ease reverse both";
            window.setTimeout(function () { overlay.remove(); }, 320);
        }, 2800);
    });
})();
