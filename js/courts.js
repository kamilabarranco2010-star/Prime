
/* =====================================================
   PRIME — COURTS JAVASCRIPT
   Search / Filters / Favorites / Booking / Details
===================================================== */

(function () {
    "use strict";


    /* =================================================
       ELEMENTS
    ================================================= */

    const filterButtons = Array.from(
        document.querySelectorAll(
            "#prime-court-filters [data-filter]"
        )
    );

    const courtGrid = document.getElementById("prime-court-grid");

    const courtCards = Array.from(
        courtGrid.querySelectorAll(".court-card")
    );

    const searchInput = document.getElementById("court-search");
    const sortSelect = document.getElementById("court-sort");

    const courtCount = document.getElementById("court-count");
    const resultsMessage = document.getElementById("results-message");

    const favoritesToggle = document.getElementById("show-favorites");

    const noResults = document.getElementById("no-results");
    const resetButton = document.getElementById("reset-filters");

    const toast = document.getElementById("primeToast");

    const detailsDialog = document.getElementById("detailsDialog");
    const bookingDialog = document.getElementById("bookingDialog");

    const bookingForm = document.getElementById("bookingForm");
    const bookingSuccess = document.getElementById("bookingOk");

    const bookingDate = document.getElementById("bookingDate");
    const bookingDuration = document.getElementById("bookingDuration");


    /* =================================================
       STATE
    ================================================= */

    let activeFilter = "all";
    let showingFavorites = false;

    let selectedCourt = null;
    let toastTimeout = null;

    let favorites = new Set();

    const FAVORITES_KEY = "prime_court_favorites";


    /* =================================================
       FAVORITES STORAGE
    ================================================= */

    function loadFavorites() {

        try {

            const saved = JSON.parse(
                localStorage.getItem(FAVORITES_KEY) || "[]"
            );

            if (Array.isArray(saved)) {
                favorites = new Set(
                    saved.filter(id =>
                        courtCards.some(card =>
                            card.dataset.courtId === String(id)
                        )
                    ).map(String)
                );
            }

        } catch (error) {

            favorites = new Set();

        }

    }


    function saveFavorites() {

        try {

            localStorage.setItem(
                FAVORITES_KEY,
                JSON.stringify(Array.from(favorites))
            );

        } catch (error) {

            showToast("Favorites could not be saved in this browser.");

        }

    }


    function updateFavoriteButtons() {

        courtCards.forEach(function (card) {

            const id = card.dataset.courtId;

            const button = card.querySelector(".favorite-button");

            const isFavorite = favorites.has(id);

            button.classList.toggle("active", isFavorite);

            button.setAttribute(
                "aria-pressed",
                String(isFavorite)
            );

            button.setAttribute(
                "aria-label",
                isFavorite
                    ? "Remove from favorites"
                    : "Add to favorites"
            );

            button.textContent = isFavorite ? "♥" : "♡";

        });

    }


    /* =================================================
       NOTIFICATIONS
    ================================================= */

    function showToast(message) {

        toast.textContent = message;

        toast.classList.add("show");

        clearTimeout(toastTimeout);

        toastTimeout = window.setTimeout(function () {

            toast.classList.remove("show");

        }, 2600);

    }


    /* =================================================
       SEARCH AND FILTERS
    ================================================= */

    function updateFilters(filter) {

        activeFilter = filter;

        filterButtons.forEach(function (button) {

            const isActive =
                button.dataset.filter === filter;

            button.classList.toggle("active", isActive);

            button.setAttribute(
                "aria-pressed",
                String(isActive)
            );

        });

        renderCourts();

    }


    function renderCourts() {

        const searchTerm = searchInput.value
            .trim()
            .toLowerCase();

        const sortValue = sortSelect.value;

        let visibleCards = courtCards.filter(function (card) {

            const sport = card.dataset.sport;

            const name = card.dataset.name.toLowerCase();

            const location = card.dataset.location.toLowerCase();

            const description = (
                card.querySelector(".court-description").textContent
            ).toLowerCase();

            const matchesSport =
                activeFilter === "all" ||
                sport === activeFilter;

            const matchesSearch =
                name.includes(searchTerm) ||
                sport.includes(searchTerm) ||
                location.includes(searchTerm) ||
                description.includes(searchTerm);

            const matchesFavorite =
                !showingFavorites ||
                favorites.has(card.dataset.courtId);

            return (
                matchesSport &&
                matchesSearch &&
                matchesFavorite
            );

        });


        /* SORTING */

        visibleCards.sort(function (a, b) {

            const priceA = Number(a.dataset.price);
            const priceB = Number(b.dataset.price);

            const ratingA = Number(a.dataset.rating);
            const ratingB = Number(b.dataset.rating);

            const nameA = a.dataset.name.toLowerCase();
            const nameB = b.dataset.name.toLowerCase();

            switch (sortValue) {

                case "price-low":
                    return priceA - priceB;

                case "price-high":
                    return priceB - priceA;

                case "rating":
                    return ratingB - ratingA;

                case "name":
                    return nameA.localeCompare(nameB);

                default:
                    return (
                        Number(a.dataset.courtId) -
                        Number(b.dataset.courtId)
                    );

            }

        });


        /* UPDATE DOM */

        const visibleSet = new Set(visibleCards);

        courtCards.forEach(function (card) {

            card.hidden = !visibleSet.has(card);

        });

        visibleCards.forEach(function (card) {

            courtGrid.appendChild(card);

        });


        /* UPDATE COUNTERS */

        const total = visibleCards.length;

        courtCount.textContent = String(total).padStart(2, "0");

        noResults.hidden = total !== 0;

        let message = "Showing all sports facilities";

        if (showingFavorites) {

            message = "Showing your favorite courts";

        } else if (activeFilter !== "all") {

            message = "Showing " + activeFilter + " facilities";

        }

        if (searchTerm) {

            message += ' matching "' + searchTerm + '"';

        }

        resultsMessage.textContent =
            message + " (" + total + ")";

    }


    /* =================================================
       FAVORITES TOGGLE
    ================================================= */

    favoritesToggle.addEventListener("click", function () {

        showingFavorites = !showingFavorites;

        favoritesToggle.classList.toggle(
            "active",
            showingFavorites
        );

        favoritesToggle.setAttribute(
            "aria-pressed",
            String(showingFavorites)
        );

        favoritesToggle.textContent = showingFavorites
            ? "♥ My Favorites"
            : "♡ My Favorites";

        renderCourts();

    });


    /* =================================================
       SEARCH EVENTS
    ================================================= */

    searchInput.addEventListener("input", function () {

        renderCourts();

    });


    sortSelect.addEventListener("change", function () {

        renderCourts();

    });


    filterButtons.forEach(function (button) {

        button.addEventListener("click", function () {

            updateFilters(button.dataset.filter);

        });

    });


    resetButton.addEventListener("click", function () {

        searchInput.value = "";

        sortSelect.value = "recommended";

        showingFavorites = false;

        favoritesToggle.classList.remove("active");

        favoritesToggle.setAttribute("aria-pressed", "false");

        favoritesToggle.textContent = "♡ My Favorites";

        updateFilters("all");

        showToast("Filters have been reset.");

    });


    /* =================================================
       FAVORITE BUTTON EVENTS
    ================================================= */

    courtCards.forEach(function (card) {

        const favoriteButton =
            card.querySelector(".favorite-button");

        favoriteButton.addEventListener("click", function () {

            const id = card.dataset.courtId;

            if (favorites.has(id)) {

                favorites.delete(id);

                showToast("Removed from your favorites.");

            } else {

                favorites.add(id);

                showToast("Added to your favorites.");

            }

            saveFavorites();

            updateFavoriteButtons();

            renderCourts();

        });

    });


    /* =================================================
       FACILITY DETAILS
    ================================================= */

    function openDetails(card) {

        selectedCourt = card;

        document.getElementById("detailsTitle").textContent =
            card.dataset.name;

        document.getElementById("detailsDescription").textContent =
            card.dataset.description;

        document.getElementById("detailsSport").textContent =
            card.dataset.sport.toUpperCase();

        document.getElementById("detailsLocation").textContent =
            card.dataset.location;

        document.getElementById("detailsSurface").textContent =
            card.dataset.surface;

        document.getElementById("detailsCapacity").textContent =
            card.dataset.capacity;

        document.getElementById("detailsHours").textContent =
            card.dataset.hours;

        document.getElementById("detailsAmenities").textContent =
            card.dataset.amenities;

        document.getElementById("detailsPrice").textContent =
            "$" + Number(card.dataset.price).toFixed(2) + " / hour";

        if (!detailsDialog.open) {

            detailsDialog.showModal();

        }

    }


    document.querySelectorAll(".details-button").forEach(
        function (button) {

            button.addEventListener("click", function () {

                const card = button.closest(".court-card");

                openDetails(card);

            });

        }
    );


    /* =================================================
       BOOKING SYSTEM
    ================================================= */

    function openBooking(card) {

        selectedCourt = card;

        const name = card.dataset.name;

        const price = Number(card.dataset.price);

        document.getElementById("bookingTitle").textContent =
            name;

        document.getElementById("bookingPrice").textContent =
            "$" + price.toFixed(2) + " per hour";

        bookingForm.reset();

        bookingForm.hidden = false;

        bookingSuccess.hidden = true;

        bookingDate.min = getLocalDate();

        updateBookingTotal();

        if (!bookingDialog.open) {

            bookingDialog.showModal();

        }

    }


    /* OPEN BOOKING FROM COURT CARDS */

    document.querySelectorAll(".court-book-button").forEach(
        function (button) {

            button.addEventListener("click", function () {

                const card = button.closest(".court-card");

                openBooking(card);

            });

        }
    );


    /* OPEN BOOKING FROM DETAILS */

    document.getElementById("detailsBook").addEventListener(
        "click",
        function () {

            if (!selectedCourt) return;

            const card = selectedCourt;

            if (detailsDialog.open) {

                detailsDialog.close();

            }

            openBooking(card);

        }
    );


    /* =================================================
       LOCAL DATE
    ================================================= */

    function getLocalDate() {

        const now = new Date();

        const year = now.getFullYear();

        const month = String(
            now.getMonth() + 1
        ).padStart(2, "0");

        const day = String(
            now.getDate()
        ).padStart(2, "0");

        return year + "-" + month + "-" + day;

    }


    /* =================================================
       AUTOMATIC PRICE CALCULATION
    ================================================= */

    function updateBookingTotal() {

        if (!selectedCourt) return;

        const price = Number(selectedCourt.dataset.price);

        const duration = Number(bookingDuration.value);

        const total = price * duration;

        document.getElementById("bookingTotal").textContent =
            "$" + total.toFixed(2);

    }


    bookingDuration.addEventListener(
        "change",
        updateBookingTotal
    );


    /* =================================================
       BOOKING VALIDATION AND CONFIRMATION
    ================================================= */

    bookingForm.addEventListener("submit", function (event) {

        event.preventDefault();

        if (!selectedCourt) {

            showToast("Please select a court first.");

            return;

        }

        if (!bookingForm.reportValidity()) return;

        const name = document.getElementById("bookingName")
            .value.trim();

        const date = bookingDate.value;

        const time = document.getElementById("bookingTime").value;

        const duration = Number(bookingDuration.value);

        const price = Number(selectedCourt.dataset.price);

        const total = price * duration;

        if (!name || !date || !time) {

            showToast("Please complete all booking fields.");

            return;

        }

        if (date < getLocalDate()) {

            showToast("Please select a valid future date.");

            return;

        }


        /* SHOW CONFIRMATION */

        const confirmation =
            document.getElementById("bookingConfirmation");

        confirmation.textContent =
            "Facility: " + selectedCourt.dataset.name +
            " | Date: " + date +
            " | Time: " + time +
            " | Duration: " + duration + " hour(s)" +
            " | Estimated total: $" + total.toFixed(2);

        bookingForm.hidden = true;

        bookingSuccess.hidden = false;

        showToast("Your demonstration booking is ready.");

    });


    /* =================================================
       DIALOG CLOSE BUTTONS
    ================================================= */

    document.querySelectorAll("[data-close-details]").forEach(
        function (button) {

            button.addEventListener("click", function () {

                detailsDialog.close();

            });

        }
    );


    document.querySelectorAll("[data-close-booking]").forEach(
        function (button) {

            button.addEventListener("click", function () {

                bookingDialog.close();

            });

        }
    );


    /* CLOSE WHEN CLICKING OUTSIDE */

    [detailsDialog, bookingDialog].forEach(
        function (dialog) {

            dialog.addEventListener("click", function (event) {

                if (event.target === dialog) {

                    dialog.close();

                }

            });

        }
    );



    /* =================================================
       SCROLL REVEALS — COURTS PAGE
    ================================================= */

    const motionTargets = document.querySelectorAll(
        ".courts-intro, .courts-section-heading, .court-tools, " +
        ".court-filters, .results-toolbar, .court-card, " +
        ".prime-benefits, .how-it-works, .sports-guide, " +
        ".courts-faq, .courts-cta"
    );

    motionTargets.forEach(function (element, index) {
        element.classList.add("courts-reveal");

        if (element.classList.contains("court-card")) {
            const cardIndex = Array.from(element.parentElement.children).indexOf(element);
            element.classList.add(cardIndex % 2 === 0 ? "courts-from-left" : "courts-from-right");
            element.style.transitionDelay = (cardIndex % 3) * 130 + "ms";
        } else {
            element.classList.add(index % 2 === 0 ? "courts-from-left" : "courts-from-right");
        }
    });

    if ("IntersectionObserver" in window) {
        const courtsObserver = new IntersectionObserver(function (entries, observer) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
            });
        }, {
            threshold: 0.12,
            rootMargin: "0px 0px -45px 0px"
        });

        motionTargets.forEach(function (element) {
            courtsObserver.observe(element);
        });
    } else {
        motionTargets.forEach(function (element) {
            element.classList.add("is-visible");
        });
    }


    /* =================================================
       INITIALIZATION
    ================================================= */

    loadFavorites();

    updateFavoriteButtons();

    renderCourts();

})();
