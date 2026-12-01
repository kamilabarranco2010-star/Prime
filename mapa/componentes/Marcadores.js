/* =======================================================
   MARCADORES · Pines SVG por categoría + grupos con número
   - Cada lugar es un <button> (se puede usar con teclado).
   - El ícono sale de mapa/assets/iconos/<categoria>.svg (CSS mask, color por categoría).
   - Los pines cercanos se agrupan en un círculo con el número (cluster de MapLibre).
   - Al terminar la intro, los pines caen con rebote uno tras otro (Motion).
   - El pin activo late suave (animación CSS en mapa.css).
======================================================= */

import { tieneCoordenadas } from "../utilidades/distancia.js";
import { nombreCategoria, nombreDeporte } from "../utilidades/formato.js";

const FUENTE = "prime-lugares";
const SEPARACION_PX = 34; // separación visual de lugares que comparten la misma coordenada

export function crearMarcadores(mapa, app) {
    const desplazamientos = calcularDesplazamientos(app.lugares.filter(tieneCoordenadas));
    const marcadores = new Map(); // id -> { marker, el }
    let datos = coleccion([]);
    let revelado = false;
    let primeraCaida = true;
    let activoId = null;

    crearFuente();

    /* ---------- Grupos (clusters): al tocarlos se acerca el mapa ---------- */
    mapa.on("click", "prime-grupos", async function (evento) {
        const grupo = evento.features[0];
        const zoom = await mapa.getSource(FUENTE).getClusterExpansionZoom(grupo.properties.cluster_id);
        mapa.easeTo({ center: grupo.geometry.coordinates, zoom: zoom + 0.4, duration: app.reducir ? 0 : 700 });
    });
    mapa.on("mouseenter", "prime-grupos", function () { mapa.getCanvas().style.cursor = "pointer"; });
    mapa.on("mouseleave", "prime-grupos", function () { mapa.getCanvas().style.cursor = ""; });

    /* Mostrar solo los pines que no están dentro de un grupo */
    mapa.on("render", sincronizar);
    mapa.on("idle", sincronizar); // red de seguridad: cuando todo terminó de cargar

    function crearFuente() {
        if (mapa.getSource(FUENTE)) return;
        mapa.addSource(FUENTE, {
            type: "geojson",
            data: datos,
            cluster: true,
            clusterRadius: 48,
            clusterMaxZoom: 15
        });
        mapa.addLayer({
            id: "prime-grupos",
            type: "circle",
            source: FUENTE,
            filter: ["has", "point_count"],
            paint: {
                "circle-color": "#ff5a00",
                "circle-radius": ["step", ["get", "point_count"], 18, 4, 22, 8, 26],
                "circle-stroke-width": 3,
                "circle-stroke-color": app.tema === "oscuro" ? "#0b0b0b" : "#ffffff"
            }
        });
        mapa.addLayer({
            id: "prime-grupos-numero",
            type: "symbol",
            source: FUENTE,
            filter: ["has", "point_count"],
            layout: {
                "text-field": ["get", "point_count_abbreviated"],
                "text-font": ["Noto Sans Regular"],
                "text-size": 15,
                "text-allow-overlap": true
            },
            paint: { "text-color": "#111111" }
        });
    }

    function sincronizar() {
        if (!revelado || !mapa.getSource(FUENTE) || !mapa.isSourceLoaded(FUENTE)) return;

        const ids = new Set();
        mapa.querySourceFeatures(FUENTE).forEach(function (f) {
            if (!f.properties.cluster) ids.add(f.properties.id);
        });

        let orden = 0;
        ids.forEach(function (id) {
            if (marcadores.has(id)) return;
            const lugar = app.lugares.find(function (l) { return l.id === id; });
            if (!lugar) return;
            const nuevo = crearMarcador(lugar);
            marcadores.set(id, nuevo);
            animarEntrada(nuevo.el, orden++);
        });

        marcadores.forEach(function (m, id) {
            if (!ids.has(id)) {
                m.marker.remove();
                marcadores.delete(id);
            }
        });

        if (orden > 0) primeraCaida = false;
    }

    function crearMarcador(lugar) {
        const el = document.createElement("button");
        el.type = "button";
        el.className = "pin" + (lugar.id === activoId ? " activo" : "");
        el.dataset.categoria = lugar.categoria;
        el.setAttribute("aria-label",
            lugar.nombre + ", " + nombreCategoria(lugar.categoria) + ", " + nombreDeporte(lugar.deporte));
        el.innerHTML = '<span class="pin-cuerpo"><span class="pin-icono" aria-hidden="true"></span></span>';
        el.addEventListener("click", function (evento) {
            evento.stopPropagation();
            app.seleccionar(lugar);
        });

        const marker = new window.maplibregl.Marker({
            element: el,
            anchor: "bottom",
            offset: desplazamientos[lugar.id] || [0, 0]
        }).setLngLat([lugar.lng, lugar.lat]).addTo(mapa);

        return { marker: marker, el: el };
    }

    /* Primera vez: caen con rebote uno tras otro. Después (al hacer zoom): aparecen suave. */
    function animarEntrada(el, orden) {
        const cuerpo = el.querySelector(".pin-cuerpo");
        const motion = app.motion;
        if (!motion || app.reducir) return;

        if (primeraCaida) {
            motion.animate(cuerpo,
                { transform: ["translateY(-56px)", "translateY(0px)"], opacity: [0, 1] },
                { type: "spring", bounce: 0.35, duration: 0.7, delay: 0.08 * orden });
        } else {
            motion.animate(cuerpo, { opacity: [0, 1] }, { duration: 0.18, ease: [0.23, 1, 0.32, 1] });
        }
    }

    return {
        /* Nuevos lugares visibles (por filtros o búsqueda) */
        actualizar(visibles) {
            datos = coleccion(visibles.filter(tieneCoordenadas));
            const fuente = mapa.getSource(FUENTE);
            if (fuente) fuente.setData(datos);
            const ids = new Set(visibles.map(function (l) { return l.id; }));
            marcadores.forEach(function (m, id) {
                if (!ids.has(id)) { m.marker.remove(); marcadores.delete(id); }
            });
            mapa.triggerRepaint();
        },

        /* Después de cambiar de tema el estilo se recarga: volver a crear la fuente */
        reconectarFuente() {
            crearFuente();
        },

        /* Se llama al terminar la intro */
        revelar() {
            revelado = true;
            mapa.triggerRepaint();
        },

        marcarActivo(id) {
            activoId = id;
            marcadores.forEach(function (m, mid) {
                m.el.classList.toggle("activo", mid === id);
            });
        }
    };
}

function coleccion(lugares) {
    return {
        type: "FeatureCollection",
        features: lugares.map(function (l) {
            return {
                type: "Feature",
                properties: { id: l.id },
                geometry: { type: "Point", coordinates: [l.lng, l.lat] }
            };
        })
    };
}

/* Lugares con la misma coordenada (un coach que entrena en una cancha) se separan unos px */
function calcularDesplazamientos(lugares) {
    const grupos = {};
    lugares.forEach(function (l) {
        const clave = l.lat + "," + l.lng;
        (grupos[clave] = grupos[clave] || []).push(l.id);
    });
    const resultado = {};
    Object.keys(grupos).forEach(function (clave) {
        const ids = grupos[clave];
        ids.forEach(function (id, i) {
            resultado[id] = [(i - (ids.length - 1) / 2) * SEPARACION_PX, 0];
        });
    });
    return resultado;
}
