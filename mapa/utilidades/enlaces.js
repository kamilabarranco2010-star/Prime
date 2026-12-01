/* =======================================================
   UTILIDADES · Enlaces "Cómo llegar"
   Enlaces normales: abren Google Maps o Waze en el celular de la persona.
   No usan ninguna API ni clave.
======================================================= */

import { tieneCoordenadas } from "./distancia.js";

/** Ruta en Google Maps hasta el lugar (o búsqueda por dirección si no hay coordenadas). */
export function enlaceGoogleMaps(lugar) {
    if (tieneCoordenadas(lugar)) {
        return "https://www.google.com/maps/dir/?api=1&destination=" + lugar.lat + "," + lugar.lng;
    }
    return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(lugar.nombre + ", " + lugar.direccion);
}

/** Navegación en Waze hasta el lugar (o búsqueda por nombre si no hay coordenadas). */
export function enlaceWaze(lugar) {
    if (tieneCoordenadas(lugar)) {
        return "https://waze.com/ul?ll=" + lugar.lat + "," + lugar.lng + "&navigate=yes";
    }
    return "https://waze.com/ul?q=" + encodeURIComponent(lugar.nombre + " " + lugar.direccion) + "&navigate=yes";
}

console.assert(
    enlaceWaze({ lat: 8.88, lng: -79.78 }) === "https://waze.com/ul?ll=8.88,-79.78&navigate=yes",
    "enlaceWaze"
);
