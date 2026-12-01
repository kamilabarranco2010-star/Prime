/* =======================================================
   MAPA 3D DE PRIME · Componente principal
   Es lo ÚNICO que importa mapa.html:
       <script type="module" src="mapa/componentes/Mapa.js"></script>

   Qué hace, en orden:
   1. Scroll suave de la página (Lenis).
   2. Lee mapa/data/lugares.json y pinta la lista y los filtros (funciona aunque el mapa falle).
   3. Cuando la sección del mapa entra en pantalla, carga MapLibre y Motion y crea el mapa.
   4. Intro de cámara, edificios 3D, pines, tarjeta, recorrido, controles y tema claro/oscuro.

   Tecnología gratis y sin claves: MapLibre GL JS + teselas de OpenFreeMap (datos OpenStreetMap).
======================================================= */

import { crearFiltros } from "./Filtros.js";
import { crearLista } from "./ListaLugares.js";
import { crearTarjeta } from "./Tarjeta.js";
import { crearMarcadores } from "./Marcadores.js";
import { crearControles } from "./Controles.js";
import { crearRecorrido } from "./Recorrido.js";
import { tieneCoordenadas, distanciaKm } from "../utilidades/distancia.js";

/* ---------- Librerías (versiones fijas + integridad SRI) ---------- */
const CDN = {
    maplibreCss: { href: "https://unpkg.com/maplibre-gl@5.24.1/dist/maplibre-gl.css", integrity: "sha384-uTttxo/aOKbdE5RlD/SPzSDoDmNvGlUYPjONi2MN/b7c9HPSvW07OIuyP7uL6jxK" },
    maplibreJs: { src: "https://unpkg.com/maplibre-gl@5.24.1/dist/maplibre-gl.js", integrity: "sha384-nXMl9YiLoSG5KBPTFgvxVuIqQQcqIvo0bFrvoEaGJC6r7IibIzF1S36Zbf/sKBtL" },
    motionJs: { src: "https://cdn.jsdelivr.net/npm/motion@14.14.0/dist/motion.js", integrity: "sha384-h780inJe2b0CurpoaBazVbWeqDdoRKVyEJr6FKch+CK4v6XkrP0WzW/FINvvvUKw" },
    lenisCss: { href: "https://unpkg.com/lenis@1.3.30/dist/lenis.css", integrity: "sha384-gvLq/iOMNnPchdosgVym5huSVkKipHCQaqSw2Eg0V52Mzmlf169ZOsXcNc2cNu8x" },
    lenisJs: { src: "https://unpkg.com/lenis@1.3.30/dist/lenis.min.js", integrity: "sha384-z+kih++H4MusvnV4RVSUxpzFn/GVoeNl+dnM4RUkmy8lIBvvB4E1q9sINYhS9Bcj" }
};

/* ---------- Estilos del mapa (OpenFreeMap) ---------- */
export const ESTILOS = {
    oscuro: "https://tiles.openfreemap.org/styles/dark",
    claro: "https://tiles.openfreemap.org/styles/positron"
};

/* Edificios 3D en tonos suaves de PRIME (cálidos, cerca del negro/blanco de la marca) */
const COLOR_EDIFICIOS = { oscuro: "#2b2622", claro: "#e4dbd2" };
const ACENTO = "#ff5a00";
const PITCH_3D = 58;

const RAIZ = document.getElementById("mapa-seccion");
const REDUCIR = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const CLAVE_TEMA = "prime-mapa-tema";

/* Curva para la cámara: se mueve en pantalla, así que ease-in-out */
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/* =======================================================
   ESTADO COMPARTIDO entre componentes
======================================================= */
const app = {
    lugares: [],
    visibles: [],
    activo: null,
    usuario: null,          // {lat, lng} si la persona compartió su ubicación
    mapa: null,
    motion: null,
    tema: leerTema(),
    modo3d: true,
    reducir: REDUCIR,
    introTerminada: false,

    /* Mensaje corto para lectores de pantalla y para la vista (ej. "Nearest: ...") */
    avisar(texto) {
        const aviso = RAIZ.querySelector(".mapa-aviso");
        aviso.textContent = texto;
        aviso.hidden = !texto;
    },

    /* Seleccionar un lugar desde la lista, un pin o el recorrido */
    seleccionar(lugar, opciones) {
        const origen = (opciones && opciones.origen) || "usuario";
        if (origen === "usuario" && recorrido) recorrido.detener();

        app.activo = lugar;
        lista.marcarActivo(lugar.id);
        tarjeta.mostrar(lugar, app.usuario ? distanciaKm(app.usuario, lugar) : null);
        if (marcadores) marcadores.marcarActivo(lugar.id);
        actualizarHalo();

        if (app.mapa && tieneCoordenadas(lugar)) {
            const camara = {
                center: [lugar.lng, lugar.lat],
                zoom: 16.3,
                pitch: app.modo3d ? 62 : 0,
                bearing: app.mapa.getBearing() + (app.modo3d ? 22 : 0),
                padding: relleno()
            };
            if (REDUCIR) app.mapa.jumpTo(camara);
            else app.mapa.flyTo(Object.assign(camara, { duration: 1700, curve: 1.35, easing: easeInOutCubic }));
        }
        cerrarHoja();
    },

    deseleccionar() {
        app.activo = null;
        lista.marcarActivo(null);
        if (marcadores) marcadores.marcarActivo(null);
        actualizarHalo();
    },

    /* Encuadrar todos los lugares visibles */
    verTodos(animar) {
        if (!app.mapa) return;
        const camara = camaraTodos();
        if (!camara) return;
        if (animar === false || REDUCIR) app.mapa.jumpTo(camara);
        else app.mapa.easeTo(Object.assign(camara, { duration: 1400, easing: easeInOutCubic }));
    },

    cambiarTema(tema) {
        app.tema = tema;
        RAIZ.dataset.tema = tema;
        try { localStorage.setItem(CLAVE_TEMA, tema); } catch (e) { /* modo privado: no pasa nada */ }
        if (app.mapa) app.mapa.setStyle(ESTILOS[tema], { diff: false });
    },

    cambiarModo3d(activo) {
        app.modo3d = activo;
        if (!app.mapa) return;
        aplicarVisibilidadEdificios();
        const destino = { pitch: activo ? PITCH_3D : 0, bearing: activo ? app.mapa.getBearing() : 0 };
        if (REDUCIR) app.mapa.jumpTo(destino);
        else app.mapa.easeTo(Object.assign(destino, { duration: 700, easing: easeInOutCubic }));
    }
};

let lista, tarjeta, filtros, marcadores = null, controles, recorrido = null;

/* =======================================================
   1. SCROLL SUAVE (Lenis)
   El mapa y la lista llevan data-lenis-prevent: conservan su scroll/zoom normal.
======================================================= */
function iniciarLenis() {
    Promise.all([cargarCss(CDN.lenisCss), cargarScript(CDN.lenisJs)])
        .then(function () {
            if (window.Lenis) new window.Lenis({ autoRaf: true, anchors: true });
        })
        .catch(function () { /* sin Lenis la página usa el scroll normal */ });
}

/* =======================================================
   2. DATOS + LISTA + FILTROS (no dependen del mapa)
======================================================= */
async function iniciar() {
    RAIZ.dataset.tema = app.tema;
    iniciarLenis();

    let datos;
    try {
        const respuesta = await fetch("mapa/data/lugares.json");
        if (!respuesta.ok) throw new Error(respuesta.status);
        datos = await respuesta.json();
    } catch (error) {
        app.avisar("The places could not be loaded. Open the site with Live Server and try again.");
        return;
    }

    app.lugares = datos.lugares;
    app.centro = datos.centro;
    pintarResumen();

    tarjeta = crearTarjeta(RAIZ.querySelector(".mapa-tarjeta"), app, function alCerrar() {
        app.deseleccionar();
        lista.enfocarActivo();
    });
    lista = crearLista(RAIZ.querySelector("#mapa-lista"), app);
    filtros = crearFiltros(RAIZ.querySelector(".mapa-filtros"), app, function alFiltrar(visibles) {
        app.visibles = visibles;
        lista.pintar(visibles);
        RAIZ.querySelector("#mapa-conteo").textContent =
            visibles.length + (visibles.length === 1 ? " place" : " places");
        if (marcadores) marcadores.actualizar(visibles);
        if (app.activo && visibles.indexOf(app.activo) === -1) {
            tarjeta.cerrar();
            app.deseleccionar();
        }
        if (app.activo) lista.marcarActivo(app.activo.id);
    });
    app.refrescarLista = function () { filtros.aplicar(); };

    iniciarHoja();

    // 3. El mapa solo se carga cuando su sección entra en pantalla
    const observador = new IntersectionObserver(function (entradas) {
        if (entradas.some(function (e) { return e.isIntersecting; })) {
            observador.disconnect();
            cargarMapa();
        }
    }, { rootMargin: "200px" });
    observador.observe(RAIZ);
}

/* Las cifras del encabezado salen de los datos, no se escriben a mano */
function pintarResumen() {
    const contar = (cat) => app.lugares.filter((l) => l.categoria === cat).length;
    document.querySelectorAll("[data-cuenta]").forEach(function (el) {
        el.textContent = contar(el.dataset.cuenta);
    });
}

/* =======================================================
   3. CARGAR EL MAPA
======================================================= */
async function cargarMapa() {
    RAIZ.classList.add("cargando");

    if (!soportaWebGL()) return modoSinMapa("Your browser can't show the 3D map. Here is the list with directions.");

    try {
        await Promise.all([cargarCss(CDN.maplibreCss), cargarScript(CDN.maplibreJs)]);
    } catch (error) {
        return modoSinMapa("The map could not load. Here is the list with directions.");
    }

    // Motion es opcional: sin él todo funciona, solo que sin animaciones de la interfaz
    try {
        await cargarScript(CDN.motionJs);
        app.motion = window.Motion || null;
    } catch (error) {
        app.motion = null;
    }

    const centro = [app.centro.lng, app.centro.lat];
    const mapa = new window.maplibregl.Map({
        container: "mapa-lienzo",
        style: ESTILOS[app.tema],
        center: centro,
        // Intro: empieza alto y girado; con "reducir movimiento" empieza ya en su sitio
        zoom: REDUCIR ? 14 : 10.6,
        pitch: REDUCIR ? PITCH_3D : 0,
        bearing: REDUCIR ? -18 : -80,
        maxPitch: 70,
        attributionControl: false,
        cooperativeGestures: false
    });
    app.mapa = mapa;

    // El estilo de OpenFreeMap ya trae su crédito (OpenFreeMap, OpenMapTiles, OpenStreetMap)
    mapa.addControl(new window.maplibregl.AttributionControl({ compact: true }), "bottom-right");

    let cargado = false;
    mapa.on("error", function (evento) {
        // Un error antes de cargar el estilo significa que no hay mapa: mostrar la lista
        if (!cargado) modoSinMapa("The map tiles could not load. Here is the list with directions.");
        else if (evento && evento.error) console.warn("Mapa:", evento.error.message);
    });

    // Cada vez que cambia el estilo (tema claro/oscuro) hay que volver a poner nuestras capas
    mapa.on("style.load", function () {
        agregarCapas();
        if (marcadores) marcadores.reconectarFuente();
    });

    mapa.once("load", function () {
        cargado = true;
        RAIZ.classList.remove("cargando");
        RAIZ.classList.add("listo");

        marcadores = crearMarcadores(mapa, app);
        marcadores.actualizar(app.visibles);

        controles = crearControles(RAIZ.querySelector(".mapa-controles"), app);
        recorrido = crearRecorrido(RAIZ.querySelector(".mapa-recorrido"), app);

        intro();
    });
}

/* =======================================================
   INTRO DE CÁMARA: baja girando sobre La Chorrera (2,8 s, se puede saltar)
======================================================= */
function intro() {
    const mapa = app.mapa;
    const final = camaraTodos();
    const saltar = RAIZ.querySelector(".mapa-saltar");

    function terminar() {
        if (app.introTerminada) return;
        app.introTerminada = true;
        saltar.hidden = true;
        mapa.getCanvas().removeEventListener("pointerdown", saltarIntro);
        marcadores.revelar();
    }

    function saltarIntro() {
        if (app.introTerminada) return;
        mapa.jumpTo(final);
        terminar();
    }

    if (REDUCIR || !final) {
        if (final) mapa.jumpTo(final);
        terminar();
        return;
    }

    saltar.hidden = false;
    saltar.onclick = saltarIntro;
    // Si la persona toca el mapa durante la intro, se le devuelve el control
    mapa.getCanvas().addEventListener("pointerdown", saltarIntro, { once: true });

    mapa.easeTo(Object.assign({}, final, { duration: 2800, easing: easeInOutCubic }));
    mapa.once("moveend", terminar);
}

/* Cámara que encuadra todos los lugares visibles con coordenadas */
function camaraTodos() {
    const conCoords = app.visibles.filter(tieneCoordenadas);
    if (!conCoords.length) return null;
    const limites = new window.maplibregl.LngLatBounds();
    conCoords.forEach(function (l) { limites.extend([l.lng, l.lat]); });
    const camara = app.mapa.cameraForBounds(limites, { padding: relleno(), maxZoom: 16, bearing: -18 });
    if (!camara) return null;
    return {
        center: camara.center,
        zoom: Math.min(camara.zoom, 15.6),
        bearing: -18,
        pitch: app.modo3d ? PITCH_3D : 0,
        padding: relleno()
    };
}

/* Espacio que ocupan el panel y los controles, para que los lugares no queden debajo */
function relleno() {
    const ancho = RAIZ.clientWidth;
    const tarjeta = RAIZ.querySelector(".mapa-tarjeta");
    const tarjetaAbierta = tarjeta && !tarjeta.hidden;
    if (ancho >= 900) {
        // La tarjeta ocupa la derecha: el lugar queda centrado en el espacio libre
        return { top: 70, bottom: 70, left: 420, right: tarjetaAbierta ? 460 : 90 };
    }
    // Celular: la hoja (152px) y, si está abierta, la tarjeta ocupan la parte de abajo
    const abajo = tarjetaAbierta ? 152 + 24 + tarjeta.offsetHeight : 190;
    return { top: 70, bottom: Math.min(abajo, RAIZ.clientHeight - 140), left: 30, right: 76 };
}

/* =======================================================
   CAPAS PROPIAS: edificios 3D, grupos (clusters) y el resalte del lugar activo
======================================================= */
function agregarCapas() {
    const mapa = app.mapa;
    const estilo = mapa.getStyle();
    const primeraEtiqueta = (estilo.layers.find(function (c) { return c.type === "symbol"; }) || {}).id;

    // Edificios 3D (la fuente "openmaptiles" ya viene en los estilos de OpenFreeMap)
    if (estilo.sources.openmaptiles && !mapa.getLayer("prime-edificios")) {
        mapa.addLayer({
            id: "prime-edificios",
            type: "fill-extrusion",
            source: "openmaptiles",
            "source-layer": "building",
            minzoom: 13.5,
            filter: ["!", ["has", "hide_3d"]],
            paint: {
                "fill-extrusion-color": COLOR_EDIFICIOS[app.tema],
                "fill-extrusion-height": ["coalesce", ["get", "render_height"], 6],
                "fill-extrusion-base": ["coalesce", ["get", "render_min_height"], 0],
                "fill-extrusion-opacity": 0.88
            }
        }, primeraEtiqueta);
    }

    // Resalte del lugar activo: un disco naranja que se levanta un poco del suelo
    mapa.addSource("prime-activo", { type: "geojson", data: geojsonHalo() });
    mapa.addLayer({
        id: "prime-activo-halo",
        type: "fill-extrusion",
        source: "prime-activo",
        paint: {
            "fill-extrusion-color": ACENTO,
            "fill-extrusion-height": 4,
            "fill-extrusion-opacity": 0.45
        }
    }, primeraEtiqueta);

    aplicarVisibilidadEdificios();
}

function aplicarVisibilidadEdificios() {
    if (app.mapa && app.mapa.getLayer("prime-edificios")) {
        app.mapa.setLayoutProperty("prime-edificios", "visibility", app.modo3d ? "visible" : "none");
    }
}

function actualizarHalo() {
    const fuente = app.mapa && app.mapa.getSource("prime-activo");
    if (fuente) fuente.setData(geojsonHalo());
}

/* Círculo de ~55 m alrededor del lugar activo, como polígono */
function geojsonHalo() {
    const lugar = app.activo;
    if (!lugar || !tieneCoordenadas(lugar)) return { type: "FeatureCollection", features: [] };
    const radio = 55, pasos = 48, puntos = [];
    const dLat = radio / 111320;
    const dLng = radio / (111320 * Math.cos(lugar.lat * Math.PI / 180));
    for (let i = 0; i <= pasos; i++) {
        const a = (i / pasos) * Math.PI * 2;
        puntos.push([lugar.lng + dLng * Math.cos(a), lugar.lat + dLat * Math.sin(a)]);
    }
    return { type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [puntos] } };
}

/* =======================================================
   HOJA DESLIZABLE (celular): la lista sube y baja desde abajo
======================================================= */
function iniciarHoja() {
    const asa = RAIZ.querySelector(".mapa-panel-asa");
    asa.addEventListener("click", function () {
        ponerHoja(asa.getAttribute("aria-expanded") !== "true");
    });
}

function cerrarHoja() {
    ponerHoja(false);
}

function ponerHoja(abierta) {
    const asa = RAIZ.querySelector(".mapa-panel-asa");
    asa.setAttribute("aria-expanded", String(abierta));
    asa.querySelector("span:last-child").textContent = abierta ? "Hide list" : "Show list";
    RAIZ.querySelector(".mapa-panel").classList.toggle("abierta", abierta);
}

/* =======================================================
   SI EL MAPA FALLA: queda la lista con direcciones y enlaces
======================================================= */
function modoSinMapa(mensaje) {
    RAIZ.classList.remove("cargando");
    RAIZ.classList.add("sin-mapa");
    app.avisar(mensaje);
}

/* =======================================================
   AYUDANTES
======================================================= */
function leerTema() {
    try {
        const guardado = localStorage.getItem(CLAVE_TEMA);
        if (guardado === "claro" || guardado === "oscuro") return guardado;
    } catch (e) { /* sin localStorage */ }
    return "oscuro"; // PRIME es oscuro por defecto
}

function soportaWebGL() {
    try {
        const lienzo = document.createElement("canvas");
        return !!(lienzo.getContext("webgl2") || lienzo.getContext("webgl"));
    } catch (e) {
        return false;
    }
}

function cargarScript(recurso) {
    return new Promise(function (resolver, rechazar) {
        const script = document.createElement("script");
        script.src = recurso.src;
        script.integrity = recurso.integrity;
        script.crossOrigin = "anonymous";
        script.onload = resolver;
        script.onerror = rechazar;
        document.head.appendChild(script);
    });
}

function cargarCss(recurso) {
    return new Promise(function (resolver, rechazar) {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = recurso.href;
        link.integrity = recurso.integrity;
        link.crossOrigin = "anonymous";
        link.onload = resolver;
        link.onerror = rechazar;
        document.head.appendChild(link);
    });
}

iniciar();
