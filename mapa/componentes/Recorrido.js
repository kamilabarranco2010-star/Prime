/* =======================================================
   RECORRIDO · Tour automático de lugar en lugar, con pausa
   - Vuela a cada lugar visible, espera 4,5 s y sigue.
   - Se pausa con el mismo botón o si la persona toca/mueve el mapa.
   - Con "reducir movimiento" el botón no aparece (no hay tour automático).
   HTML: mapa.html "RECORRIDO"
======================================================= */

import { tieneCoordenadas } from "../utilidades/distancia.js";

const PARADA_MS = 4500;

export function crearRecorrido(el, app) {
    const boton = el.querySelector(".mapa-recorrido-boton");
    const etiqueta = el.querySelector(".mapa-recorrido-texto");
    const barra = el.querySelector(".mapa-recorrido-progreso");

    if (app.reducir) {
        el.hidden = true;
        return { detener: function () {} };
    }
    el.hidden = false;

    let activo = false;
    let indice = 0;
    let temporizador = null;

    boton.addEventListener("click", function () {
        if (activo) detener();
        else iniciar();
    });

    // Si la persona toma el control del mapa, el tour se pausa
    const lienzo = app.mapa.getCanvas();
    lienzo.addEventListener("pointerdown", function () { if (activo) detener(); });
    lienzo.addEventListener("wheel", function () { if (activo) detener(); }, { passive: true });

    function paradas() {
        return app.visibles.filter(tieneCoordenadas);
    }

    function iniciar() {
        if (!paradas().length) {
            app.avisar("No places on the map to tour. Change the filters.");
            return;
        }
        activo = true;
        boton.setAttribute("aria-pressed", "true");
        etiqueta.textContent = "Pause tour";
        siguiente();
    }

    function siguiente() {
        const lista = paradas();
        if (!activo || !lista.length) return detener();

        const lugar = lista[indice % lista.length];
        const numero = (indice % lista.length) + 1;
        indice++;

        app.avisar("Tour " + numero + " of " + lista.length + ": " + lugar.nombre);
        app.seleccionar(lugar, { origen: "recorrido" });

        app.mapa.once("moveend", function () {
            if (!activo) return;
            avanzarBarra();
            temporizador = setTimeout(siguiente, PARADA_MS);
        });
    }

    // Barra de progreso de la parada: lineal, porque mide tiempo
    function avanzarBarra() {
        barra.style.transition = "none";
        barra.style.transform = "scaleX(0)";
        void barra.offsetWidth; // reinicia la transición
        barra.style.transition = "transform " + PARADA_MS + "ms linear";
        barra.style.transform = "scaleX(1)";
    }

    function detener() {
        if (!activo) return;
        activo = false;
        clearTimeout(temporizador);
        boton.setAttribute("aria-pressed", "false");
        etiqueta.textContent = indice > 0 ? "Resume tour" : "Start tour";
        barra.style.transition = "none";
        barra.style.transform = "scaleX(0)";
        app.avisar("");
    }

    return { detener: detener };
}
