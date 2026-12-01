/* =======================================================
   TARJETA · Detalle del lugar seleccionado
   Foto, nombre, deporte, dirección, horario, teléfono y botones
   "Cómo llegar" (Google Maps / Waze). Si es una cancha o un coach
   de PRIME, también un botón a su página dentro de PRIME.
   HTML: mapa.html "TARJETA DEL LUGAR"
======================================================= */

import { nombreCategoria, nombreDeporte, formatoDistancia } from "../utilidades/formato.js";
import { enlaceGoogleMaps, enlaceWaze } from "../utilidades/enlaces.js";
import { tieneCoordenadas } from "../utilidades/distancia.js";

const CURVA_SALIDA = [0.23, 1, 0.32, 1]; // ease-out fuerte para entrar/salir

export function crearTarjeta(el, app, alCerrar) {
    const campo = (nombre) => el.querySelector('[data-campo="' + nombre + '"]');
    const accion = (nombre) => el.querySelector('[data-accion="' + nombre + '"]');
    let animacion = null;

    el.querySelector(".mapa-tarjeta-cerrar").addEventListener("click", function () {
        cerrar();
        alCerrar();
    });

    el.addEventListener("keydown", function (evento) {
        if (evento.key === "Escape") {
            cerrar();
            alCerrar();
        }
    });

    function mostrar(lugar, km) {
        let foto = el.querySelector(".mapa-tarjeta-foto");
        if (!foto) {
            foto = document.createElement("img");
            foto.className = "mapa-tarjeta-foto";
            foto.width = 400;
            foto.height = 225;
            el.insertBefore(foto, el.querySelector(".mapa-tarjeta-cuerpo"));
        }
        foto.src = lugar.foto;
        foto.alt = lugar.foto_alt || "";

        campo("categoria").textContent = nombreCategoria(lugar.categoria);
        campo("deporte").textContent = nombreDeporte(lugar.deporte);
        campo("distancia").textContent = km == null ? "" : " · " + formatoDistancia(km) + " away";
        campo("nombre").textContent = lugar.nombre;
        campo("descripcion").textContent = lugar.descripcion;
        campo("direccion").textContent = lugar.direccion;
        campo("horario").textContent = lugar.horario;
        campo("telefono").textContent = lugar.telefono || "To be confirmed";
        campo("precio").textContent = lugar.precio || "";
        campo("precio").closest("div").hidden = !lugar.precio;

        // Aviso honesto: los datos de demo no están verificados
        const aviso = campo("aviso");
        aviso.hidden = lugar.estado !== "POR CONFIRMAR";
        aviso.textContent = tieneCoordenadas(lugar)
            ? "Sample location: confirm before visiting."
            : "Exact location to be confirmed. Directions search by name.";

        accion("google").href = enlaceGoogleMaps(lugar);
        accion("waze").href = enlaceWaze(lugar);

        const prime = accion("prime");
        const tienePagina = lugar.enlace && (lugar.categoria === "cancha" || lugar.categoria === "entrenador");
        prime.hidden = !tienePagina;
        if (tienePagina) {
            prime.href = lugar.enlace;
            prime.textContent = lugar.categoria === "cancha" ? "Book on PRIME" : "Train on PRIME";
        }

        const yaAbierta = !el.hidden;
        el.hidden = false;
        if (animacion) animacion.stop();

        // Entra suave: sube 16 px y aparece (240 ms). Con "reducir movimiento" solo aparece.
        const motion = app.motion;
        if (motion && !yaAbierta) {
            animacion = motion.animate(el,
                app.reducir
                    ? { opacity: [0, 1] }
                    : { opacity: [0, 1], transform: ["translateY(16px)", "translateY(0px)"] },
                { duration: 0.24, ease: CURVA_SALIDA });
        } else if (motion) {
            // Cambio de lugar con la tarjeta abierta: solo el contenido parpadea suave
            animacion = motion.animate(el.querySelector(".mapa-tarjeta-cuerpo"), { opacity: [0.4, 1] }, { duration: 0.2 });
        }
    }

    function cerrar() {
        if (el.hidden) return;
        const motion = app.motion;
        if (animacion) animacion.stop();
        if (!motion) {
            el.hidden = true;
            return;
        }
        // Sale más suave de lo que entra: solo 8 px
        animacion = motion.animate(el,
            app.reducir ? { opacity: 0 } : { opacity: 0, transform: "translateY(8px)" },
            { duration: 0.16, ease: CURVA_SALIDA });
        animacion.then(function () {
            el.hidden = true;
            el.style.opacity = "";
            el.style.transform = "";
        });
    }

    return { mostrar: mostrar, cerrar: cerrar };
}
