/* =======================================================
   FILTROS · Buscador + categoría + deporte
   HTML: mapa.html "FILTROS"
   Cada cambio llama alFiltrar(lugaresVisibles).
======================================================= */

import { DEPORTES, normalizar } from "../utilidades/formato.js";

export function crearFiltros(el, app, alFiltrar) {
    const buscador = el.querySelector("#mapa-buscar");
    const chips = Array.from(el.querySelectorAll("[data-categoria]"));
    const selectDeporte = el.querySelector("#mapa-deporte");

    let categoria = "todas";

    // Opciones de deporte: solo los que existen en los datos
    const deportes = Array.from(new Set(app.lugares.map(function (l) { return l.deporte; })));
    deportes.forEach(function (id) {
        const opcion = document.createElement("option");
        opcion.value = id;
        opcion.textContent = DEPORTES[id] || id;
        selectDeporte.appendChild(opcion);
    });

    chips.forEach(function (chip) {
        chip.addEventListener("click", function () {
            categoria = chip.dataset.categoria;
            chips.forEach(function (c) {
                c.setAttribute("aria-pressed", String(c === chip));
            });
            aplicar();
        });
    });

    buscador.addEventListener("input", aplicar);
    selectDeporte.addEventListener("change", aplicar);

    // Enter en el buscador abre el primer resultado
    buscador.addEventListener("keydown", function (evento) {
        if (evento.key === "Enter" && app.visibles.length) {
            evento.preventDefault();
            app.seleccionar(app.visibles[0]);
        }
    });

    function aplicar() {
        const texto = normalizar(buscador.value.trim());
        const deporte = selectDeporte.value;

        const visibles = app.lugares.filter(function (l) {
            if (categoria !== "todas" && l.categoria !== categoria) return false;
            if (deporte && l.deporte !== deporte) return false;
            if (!texto) return true;
            return normalizar(l.nombre + " " + l.direccion + " " + (DEPORTES[l.deporte] || "")).includes(texto);
        });

        alFiltrar(visibles);
    }

    aplicar();
    return { aplicar: aplicar };
}
