/* =======================================================
   NAV COMPARTIDO
   Carga nav.html dentro de <div id="nav"></div> en cada página,
   marca la página actual y maneja el botón "Menu" del celular.

   IMPORTANTE: abre el proyecto con Live Server (o cualquier servidor).
   Si abres el .html con doble clic (file://) el navegador bloquea fetch
   y el nav no aparece.
======================================================= */

(function () {
    "use strict";

    const box = document.getElementById("nav");
    if (!box) return;

    fetch("nav.html")
        .then(function (response) {
            if (!response.ok) throw new Error("nav.html no encontrado");
            return response.text();
        })
        .then(function (html) {
            box.innerHTML = html;

            // Marca el link de la página actual
            const page = location.pathname.split("/").pop() || "index.html";
            box.querySelectorAll(".prime-menu a").forEach(function (link) {
                if (link.getAttribute("href") === page) {
                    link.classList.add("active");
                    link.setAttribute("aria-current", "page");
                }
            });

            // Botón "Menu" en celular
            const button = box.querySelector(".prime-menu-btn");
            const menu = box.querySelector(".prime-menu");
            button.addEventListener("click", function () {
                const open = menu.classList.toggle("open");
                button.setAttribute("aria-expanded", String(open));
            });
        })
        .catch(function () {
            // Sin servidor: al menos un link para volver al inicio
            box.innerHTML = '<a href="index.html" class="prime-nav-fallback">PRIME - Home</a>';
            console.error("No se pudo cargar nav.html. Abre el proyecto con Live Server.");
        });
})();
