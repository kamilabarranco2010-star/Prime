/* =======================================================
   LISTA DE LUGARES
   Al lado del mapa en computadora, en la hoja deslizable en el celular.
   Funciona aunque el mapa no cargue (cada fila abre la tarjeta con
   los botones "Cómo llegar").
   HTML: mapa.html <ul id="mapa-lista">
======================================================= */

import { nombreCategoria, nombreDeporte, formatoDistancia } from "../utilidades/formato.js";
import { tieneCoordenadas, distanciaKm } from "../utilidades/distancia.js";

export function crearLista(ul, app) {
    let activoId = null;

    function pintar(visibles) {
        ul.textContent = "";

        if (!visibles.length) {
            const vacio = document.createElement("li");
            vacio.className = "mapa-lista-vacia";
            vacio.textContent = "No places match. Clear the search or choose All.";
            ul.appendChild(vacio);
            return;
        }

        // Con la ubicación de la persona, los más cercanos primero
        const ordenados = app.usuario
            ? visibles.slice().sort(function (a, b) { return distancia(a) - distancia(b); })
            : visibles;

        ordenados.forEach(function (lugar) {
            const li = document.createElement("li");
            const boton = document.createElement("button");
            boton.type = "button";
            boton.className = "mapa-fila";
            boton.dataset.id = lugar.id;
            boton.dataset.categoria = lugar.categoria;
            if (lugar.id === activoId) boton.setAttribute("aria-current", "true");

            const foto = document.createElement("img");
            foto.src = lugar.foto;
            foto.alt = ""; // decorativa: el nombre va al lado
            foto.loading = "lazy";
            foto.width = 56;
            foto.height = 56;

            const texto = document.createElement("span");
            texto.className = "mapa-fila-texto";

            const nombre = document.createElement("strong");
            nombre.textContent = lugar.nombre;

            const meta = document.createElement("span");
            meta.className = "mapa-fila-meta";
            meta.textContent = nombreCategoria(lugar.categoria) + " · " + nombreDeporte(lugar.deporte);

            const extra = document.createElement("span");
            extra.className = "mapa-fila-extra";
            if (!tieneCoordenadas(lugar)) extra.textContent = "Location to be confirmed";
            else if (app.usuario) extra.textContent = formatoDistancia(distancia(lugar)) + " away";
            else extra.textContent = lugar.precio || lugar.horario;

            texto.append(nombre, meta, extra);
            boton.append(foto, texto);
            boton.addEventListener("click", function () { app.seleccionar(lugar); });

            li.appendChild(boton);
            ul.appendChild(li);
        });
    }

    function distancia(lugar) {
        return tieneCoordenadas(lugar) ? distanciaKm(app.usuario, lugar) : Infinity;
    }

    function filaActiva() {
        return activoId ? ul.querySelector('[data-id="' + activoId + '"]') : null;
    }

    return {
        pintar: pintar,

        marcarActivo(id) {
            activoId = id;
            ul.querySelectorAll(".mapa-fila").forEach(function (fila) {
                if (fila.dataset.id === id) fila.setAttribute("aria-current", "true");
                else fila.removeAttribute("aria-current");
            });
            // Mover SOLO la lista (scrollIntoView también movía la sección del mapa)
            const fila = filaActiva();
            if (fila) {
                const caja = ul.getBoundingClientRect();
                const r = fila.getBoundingClientRect();
                if (r.top < caja.top) ul.scrollTop -= caja.top - r.top;
                else if (r.bottom > caja.bottom) ul.scrollTop += r.bottom - caja.bottom;
            }
        },

        enfocarActivo() {
            const fila = filaActiva();
            if (fila) fila.focus();
        }
    };
}
