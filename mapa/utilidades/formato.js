/* =======================================================
   UTILIDADES · Formato
   Nombres visibles de categorías y deportes, distancias y búsqueda.
   Si agregas un deporte o categoría nuevo en lugares.json, agrégalo aquí.
======================================================= */

export const CATEGORIAS = {
    cancha: { singular: "Court", plural: "Courts" },
    entrenador: { singular: "Coach", plural: "Coaches" },
    comunidad: { singular: "Community", plural: "Community" }
};

export const DEPORTES = {
    swimming: "Swimming",
    volleyball: "Volleyball",
    football: "Football",
    basketball: "Basketball",
    tennis: "Tennis",
    padel: "Padel"
};

export function nombreCategoria(id) {
    return (CATEGORIAS[id] || { singular: id }).singular;
}

export function nombreDeporte(id) {
    return DEPORTES[id] || id;
}

/** 0.4 -> "400 m", 2.345 -> "2.3 km" */
export function formatoDistancia(km) {
    if (km < 1) return Math.round(km * 1000 / 10) * 10 + " m";
    return km.toFixed(1) + " km";
}

/** Minúsculas y sin tildes, para que "Panamá" encuentre "panama". */
export function normalizar(texto) {
    return String(texto || "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "");
}

console.assert(formatoDistancia(0.4) === "400 m", "formatoDistancia m");
console.assert(formatoDistancia(2.345) === "2.3 km", "formatoDistancia km");
console.assert(normalizar("Panamá Oeste") === "panama oeste", "normalizar");
