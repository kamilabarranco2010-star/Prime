/* =======================================================
   COMMUNITY - JavaScript

   DONDE ESTA CADA PARTE:
   "COMPARTIR GRUPO" ...... botón Share de cada grupo (data-group)
   "VENTANAS" ............. abrir/cerrar los <dialog> (data-open / data-close)
   "JUGADORES" ............ lista de jugadores (edítala aquí)
   "CREAR EQUIPO" ......... formulario del equipo con vista previa de foto
======================================================= */

(function () {
    "use strict";

    /* ---------- COMPARTIR GRUPO ---------- */
    document.querySelectorAll(".group-share-button[data-group]").forEach(function (button) {
        button.addEventListener("click", function () {
            const text = "Check out the " + button.dataset.group + " group on PRIME!";

            if (navigator.share) {
                navigator.share({ title: "PRIME Community", text: text }).catch(function () {});
            } else if (navigator.clipboard) {
                navigator.clipboard.writeText(text).then(function () {
                    const original = button.textContent;
                    button.textContent = "Copied!";
                    setTimeout(function () { button.textContent = original; }, 1800);
                });
            }
        });
    });

    /* ---------- VENTANAS ---------- */
    document.querySelectorAll("[data-open]").forEach(function (button) {
        button.addEventListener("click", function () {
            document.getElementById(button.dataset.open).showModal();
        });
    });

    document.querySelectorAll("dialog [data-close]").forEach(function (button) {
        button.addEventListener("click", function () {
            button.closest("dialog").close();
        });
    });

    // Cerrar al tocar fuera de la ventana
    document.querySelectorAll("dialog.prime-dialog").forEach(function (dialog) {
        dialog.addEventListener("click", function (event) {
            if (event.target === dialog) dialog.close();
        });
    });

    /* ---------- JUGADORES ---------- */
    const players = [
        { name: "Daniel Torres", age: 17, sport: "Football", position: "Forward" },
        { name: "Sofia Herrera", age: 16, sport: "Basketball", position: "Point Guard" },
        { name: "Mateo Castillo", age: 18, sport: "Football", position: "Goalkeeper" },
        { name: "Valeria Mendoza", age: 17, sport: "Volleyball", position: "Setter" },
        { name: "Gabriel Rios", age: 16, sport: "Tennis", position: "Singles Player" },
        { name: "Isabella Cruz", age: 18, sport: "Basketball", position: "Shooting Guard" },
        { name: "Samuel Ortega", age: 17, sport: "Football", position: "Midfielder" },
        { name: "Camila Flores", age: 16, sport: "Volleyball", position: "Libero" },
        { name: "Adrian Vega", age: 18, sport: "Swimming", position: "Freestyle" },
        { name: "Lucia Navarro", age: 17, sport: "Football", position: "Defender" },
        { name: "Nicolas Reyes", age: 16, sport: "Basketball", position: "Center" },
        { name: "Martina Lopez", age: 18, sport: "Tennis", position: "Singles Player" }
    ];

    const playersList = document.getElementById("playersList");

    players.forEach(function (player) {
        const card = document.createElement("article");
        card.className = "player-card";

        const label = document.createElement("span");
        label.className = "player-sport";
        label.textContent = player.sport;

        const name = document.createElement("h3");
        name.textContent = player.name;

        const info = document.createElement("p");
        info.textContent = "Age " + player.age + " · " + player.position;

        card.append(label, name, info);
        playersList.appendChild(card);
    });

    /* ---------- CREAR EQUIPO ---------- */
    const teamForm = document.getElementById("teamForm");
    const teamImage = document.getElementById("teamImage");
    const teamPreview = document.getElementById("teamPreview");
    const teamResult = document.getElementById("teamResult");

    teamImage.addEventListener("change", function () {
        const file = teamImage.files[0];
        if (!file) {
            teamPreview.hidden = true;
            return;
        }
        teamPreview.src = URL.createObjectURL(file);
        teamPreview.hidden = false;
    });

    teamForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const name = document.getElementById("teamName").value.trim();
        const sport = document.getElementById("teamSport").value;

        teamResult.textContent = "";
        const title = document.createElement("strong");
        title.textContent = name + " is ready!";
        const text = document.createElement("p");
        text.textContent = sport + " team created (demo: it is not saved anywhere yet).";
        teamResult.append(title, text);

        teamForm.hidden = true;
        teamResult.hidden = false;
    });

    // Al cerrar la ventana se reinicia el formulario
    document.getElementById("teamDialog").addEventListener("close", function () {
        teamForm.reset();
        teamForm.hidden = false;
        teamPreview.hidden = true;
        teamResult.hidden = true;
    });
})();


    /* ---------- PRIME SCROLL REVEALS ---------- */
    const revealItems = document.querySelectorAll(
        ".community-section-heading, .community-group-card, .community-tool-card, .community-cta, .community-note"
    );

    revealItems.forEach(function (item) {
        item.classList.add("reveal-on-scroll");
    });

    if ("IntersectionObserver" in window) {
        const revealObserver = new IntersectionObserver(function (entries, observer) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });

        revealItems.forEach(function (item) {
            revealObserver.observe(item);
        });
    } else {
        revealItems.forEach(function (item) {
            item.classList.add("is-visible");
        });
    }
