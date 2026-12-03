/* =======================================================
   COURTS - JavaScript (antes estaba dentro de courts.html)
======================================================= */
(function () {
    "use strict";

    const filterButtons = Array.from(
        document.querySelectorAll("#prime-court-filters [data-filter]")
    );

    const courtCards = Array.from(
        document.querySelectorAll("#prime-court-grid [data-court-id]")
    );

    const mapElement = document.getElementById("prime-map");
    const statusElement = document.getElementById("prime-map-status");
    const searchInput = document.getElementById("prime-map-search");
    const searchForm = document.getElementById("prime-map-search-form");
    const locationButton = document.getElementById("prime-map-location");
    const allButton = document.getElementById("prime-map-all");
    const mapSection = document.getElementById("prime-interactive-map");

    if (!window.L || !mapElement) {
        statusElement.textContent =
            "The map could not load. Check your internet connection and try again.";
        return;
    }

    /*
      DEMONSTRATION DATA ONLY:
      These coordinates are approximate sample pins around La Chorrera.
      They are NOT verified addresses or confirmed sports facilities.
      Replace them with confirmed coordinates before publishing.
    */
    const courts = [
        {
            id: 0, sport: "swimming",
            name: "La Chorrera Municipal Pool",
            label: "Swimming", price: "$25/hour",
            lat: 8.8806, lng: -79.7826
        },
        {
            id: 1, sport: "volleyball",
            name: "La Chorrera Volley Court",
            label: "Volleyball", price: "$40/hour",
            lat: 8.8745, lng: -79.7769
        },
        {
            id: 2, sport: "football",
            name: "La Chorrera Turf Pitch",
            label: "Football", price: "$28/hour",
            lat: 8.8868, lng: -79.7885
        },
        {
            id: 3, sport: "basketball",
            name: "La Chorrera Basketball Court",
            label: "Basketball", price: "$30/hour",
            lat: 8.8830, lng: -79.7750
        },
        {
            id: 4, sport: "tennis",
            name: "La Chorrera Tennis Court",
            label: "Tennis", price: "$35/hour",
            lat: 8.8770, lng: -79.7900
        },
        {
            id: 5, sport: "padel",
            name: "La Chorrera Padel Court",
            label: "Padel", price: "$32/hour",
            lat: 8.8705, lng: -79.7850
        }
    ];

    const map = L.map("prime-map").setView([8.8806, -79.7826], 13);

    const streetLayer = L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
            maxZoom: 19,
            attribution: "&copy; OpenStreetMap contributors"
        }
    ).addTo(map);

    const satelliteLayer = L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        {
            maxZoom: 19,
            attribution: "Tiles &copy; Esri"
        }
    );

    L.control.layers({
        "Street map": streetLayer,
        "Satellite": satelliteLayer
    }).addTo(map);

    L.control.scale().addTo(map);

    const markerLayer = L.layerGroup().addTo(map);
    const markerById = new Map();
    let activeFilter = "all";
    let userMarker = null;

    function setStatus(message) {
        statusElement.textContent = message;
    }

    function updateFilters(filter) {
        activeFilter = filter;

        filterButtons.forEach(function (button) {
            const active = button.dataset.filter === filter;
            button.classList.toggle("active", active);
            button.setAttribute("aria-pressed", String(active));
        });

        courtCards.forEach(function (card) {
            const show = filter === "all" || card.dataset.sport === filter;
            card.hidden = !show;
        });

        renderMarkers();

        const visibleCount = courts.filter(function (court) {
            return filter === "all" || court.sport === filter;
        }).length;

        setStatus(
            visibleCount + " demonstration map pin(s) shown. " +
            "Locations and facility details are not verified."
        );
    }

    function renderMarkers() {
        markerLayer.clearLayers();
        markerById.clear();

        courts.forEach(function (court) {
            if (activeFilter !== "all" && court.sport !== activeFilter) {
                return;
            }

            const marker = L.marker([court.lat, court.lng]);

            marker.bindPopup(
                "<strong>" + court.name + "</strong>" +
                "<br>" + court.label +
                "<br>" + court.price +
                "<br><small>Sample listing — location not verified.</small>" +
                '<br><a href="signin.html">Continue to Sign In</a>' +
                '<br><a target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps/dir/?api=1&destination=' +
                court.lat + "," + court.lng + '">Get directions</a>'
            );

            marker.addTo(markerLayer);
            markerById.set(court.id, marker);
        });
    }

    function focusCourt(id) {
        const court = courts.find(function (item) {
            return item.id === id;
        });

        if (!court) return;

        if (activeFilter !== "all" && activeFilter !== court.sport) {
            updateFilters(court.sport);
        }

        mapSection.scrollIntoView({ behavior: "smooth", block: "start" });

        window.setTimeout(function () {
            map.invalidateSize();
            map.flyTo([court.lat, court.lng], 16);

            window.setTimeout(function () {
                const marker = markerById.get(id);
                if (marker) marker.openPopup();
            }, 450);
        }, 300);
    }

    filterButtons.forEach(function (button) {
        button.addEventListener("click", function () {
            updateFilters(button.dataset.filter);
        });
    });

    courtCards.forEach(function (card) {
        card.addEventListener("click", function (event) {
            if (event.target.closest("a, button")) return;
            focusCourt(Number(card.dataset.courtId));
        });

        card.setAttribute("tabindex", "0");
        card.setAttribute("role", "button");
        card.setAttribute("aria-label", "Show " +
            card.querySelector("h3").textContent + " on the map");

        card.addEventListener("keydown", function (event) {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                focusCourt(Number(card.dataset.courtId));
            }
        });
    });

    searchForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const query = searchInput.value.trim();

        if (!query) {
            setStatus("Enter a place or address to search.");
            searchInput.focus();
            return;
        }

        setStatus("Searching for " + query + "...");

        try {
            const url = "https://nominatim.openstreetmap.org/search?format=json&limit=1&q=" +
                encodeURIComponent(query + ", Panama");

            const response = await fetch(url);

            if (!response.ok) throw new Error("Search request failed");

            const results = await response.json();

            if (!results.length) {
                setStatus("No results found. Try another place or address.");
                return;
            }

            const result = results[0];
            map.flyTo([Number(result.lat), Number(result.lon)], 15);

            setStatus("Search result: " + result.display_name);
        } catch (error) {
            setStatus(
                "Search is temporarily unavailable. You can still explore the map."
            );
        }
    });

    locationButton.addEventListener("click", function () {
        if (!navigator.geolocation) {
            setStatus("Your browser does not support location sharing.");
            return;
        }

        setStatus("Waiting for location permission...");

        navigator.geolocation.getCurrentPosition(
            function (position) {
                const lat = position.coords.latitude;
                const lng = position.coords.longitude;

                if (userMarker) map.removeLayer(userMarker);

                userMarker = L.circleMarker([lat, lng], {
                    radius: 9,
                    color: "#ffffff",
                    weight: 3,
                    fillColor: "#1877f2",
                    fillOpacity: 1
                }).addTo(map).bindPopup("Your current location");

                map.flyTo([lat, lng], 15);
                userMarker.openPopup();

                setStatus("Your location is shown on the map.");
            },
            function () {
                setStatus(
                    "Location unavailable or permission denied. You can search for a place instead."
                );
            },
            { enableHighAccuracy: true, timeout: 10000 }
        );
    });

    allButton.addEventListener("click", function () {
        updateFilters("all");

        const bounds = L.latLngBounds(
            courts.map(function (court) {
                return [court.lat, court.lng];
            })
        );

        map.fitBounds(bounds, { padding: [35, 35], maxZoom: 14 });
    });

    renderMarkers();

    /*
      Leaflet needs a size refresh after the page and layout have loaded.
    */
    window.setTimeout(function () {
        map.invalidateSize();
    }, 250);

})();

/* =======================================================
   RESERVA (ventana "Book Court", idea de Prime)
   Cada botón .court-book-button trae data-court y data-price.
======================================================= */
(function () {
    "use strict";

    const dialog = document.getElementById("bookingDialog");
    const form = document.getElementById("bookingForm");
    const ok = document.getElementById("bookingOk");

    document.querySelectorAll(".court-book-button[data-court]").forEach(function (button) {
        button.addEventListener("click", function () {
            document.getElementById("bookingTitle").textContent = button.dataset.court;
            document.getElementById("bookingPrice").textContent = button.dataset.price;
            form.reset();
            form.hidden = false;
            ok.hidden = true;
            dialog.showModal();
        });
    });

    form.addEventListener("submit", function (event) {
        event.preventDefault();
        form.hidden = true;
        ok.hidden = false;
    });

    dialog.querySelector("[data-close]").addEventListener("click", function () {
        dialog.close();
    });

    dialog.addEventListener("click", function (event) {
        if (event.target === dialog) dialog.close();
    });
})();


/* =======================================================
   COURTS — SCROLL REVEAL ANIMATIONS
   Leaves filters, map, booking and existing interactions intact.
======================================================= */
(function () {
    "use strict";
    const selectors = [
        ".courts-section-heading",
        ".court-filters",
        ".court-card",
        ".courts-note",
        ".prime-map-heading",
        ".prime-map-panel"
    ];
    const targets = selectors.flatMap(function (selector) {
        return Array.from(document.querySelectorAll(".courts-page " + selector));
    });
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduceMotion || !("IntersectionObserver" in window)) {
        targets.forEach(function (target) { target.classList.add("reveal-in"); });
        return;
    }

    const observer = new IntersectionObserver(function (entries, currentObserver) {
        entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("reveal-in");
            currentObserver.unobserve(entry.target);
        });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });

    targets.forEach(function (target) { observer.observe(target); });
})();
