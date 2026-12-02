
/* =========================================================
   PRIME BLOG 2.0
   Articles + Favorites + Training Center + Custom Plans
========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    /* =====================================================
       1. STORAGE UTILITIES
    ===================================================== */

    const STORAGE = {
        favorites: "primeBlogFavorites",
        plan: "primeTrainingPlan"
    };

    function readStorage(key, fallback) {
        try {
            const value = localStorage.getItem(key);
            return value ? JSON.parse(value) : fallback;
        } catch (error) {
            console.warn("Storage could not be read:", error);
            return fallback;
        }
    }

    function writeStorage(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.warn("Storage could not be saved:", error);
            return false;
        }
    }

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char]);
    }


    /* =====================================================
       2. ARTICLE INFORMATION
    ===================================================== */

    const articles = {

        endurance: {
            category: "TRAINING",
            title: "4 ways to build your endurance",
            readTime: "5 MIN READ",

            content: `
                <p>Endurance is the ability to continue an activity comfortably over time. It is useful in many sports, from football and basketball to swimming and cycling.</p>

                <h3>1. Start with activities you enjoy</h3>
                <p>Walking, cycling, dancing or swimming can all be enjoyable ways to stay active. Choose an activity that fits your interests.</p>

                <h3>2. Build consistency gradually</h3>
                <p>Regular, comfortable movement can help establish an activity habit. You do not need to do everything at once. Start with manageable sessions and allow time for recovery.</p>

                <h3>3. Include variety</h3>
                <p>Changing activities can make your sessions more interesting. Try combining different types of movement throughout your week.</p>

                <h3>4. Pay attention to recovery</h3>
                <p>Rest, sleep and hydration are important parts of an active lifestyle. Give yourself time to recover between demanding activities.</p>

                <div class="article-tip">
                    <strong>PRIME TIP</strong>
                    <p>Enjoying your activity is a great starting point. Find movement that makes you feel comfortable and motivated.</p>
                </div>

                <h3>Final thought</h3>
                <p>Developing endurance is a gradual process. Be patient, enjoy the experience and celebrate small improvements in your skills.</p>
            `
        },

        recovery: {
            category: "HEALTH",
            title: "Why recovery matters",
            readTime: "4 MIN READ",

            content: `
                <p>Physical activity is only one part of a healthy routine. Recovery gives your body time to rest after movement and helps you return to activities feeling refreshed.</p>

                <h3>1. Make room for rest</h3>
                <p>Rest days are a normal part of an active lifestyle. They provide time away from demanding activities and help prevent unnecessary fatigue.</p>

                <h3>2. Stay hydrated</h3>
                <p>Water is important for everyday body functions. Remember to drink water throughout the day, especially when participating in physical activities.</p>

                <h3>3. Prioritize sleep</h3>
                <p>Good sleep supports concentration, learning, mood and general well-being. A consistent sleep schedule can be helpful.</p>

                <h3>4. Enjoy balanced meals</h3>
                <p>Regular, varied meals provide energy and nutrients for everyday activities. There is no need for extreme food rules or restrictive plans.</p>

                <div class="article-tip">
                    <strong>PRIME TIP</strong>
                    <p>Listen to your body. If you feel unusually tired or uncomfortable, take a break and talk to a trusted adult or health professional when needed.</p>
                </div>

                <h3>Final thought</h3>
                <p>Recovery is not wasted time. It is an important part of enjoying sports and movement in a balanced way.</p>
            `
        },

        teamwork: {
            category: "COMMUNITY",
            title: "The power of playing together",
            readTime: "4 MIN READ",

            content: `
                <p>Sports can bring people together. Whether you play on a team or participate in a friendly activity, sharing the experience can create meaningful connections.</p>

                <h3>1. Communication</h3>
                <p>Team activities encourage people to share information, listen to others and express ideas clearly.</p>

                <h3>2. Cooperation</h3>
                <p>Working together helps participants understand different roles and recognize that everyone can contribute.</p>

                <h3>3. Motivation</h3>
                <p>Friends and teammates can encourage each other, celebrate achievements and make activities more enjoyable.</p>

                <h3>4. Respect and inclusion</h3>
                <p>A positive sports environment welcomes different abilities, experiences and backgrounds. Respect makes the experience better for everyone.</p>

                <div class="article-tip">
                    <strong>PRIME TIP</strong>
                    <p>A good teammate communicates, respects others and celebrates the team's effort.</p>
                </div>

                <h3>Final thought</h3>
                <p>Sports are not only about results. They are also about friendship, cooperation and shared experiences.</p>
            `
        },

        match: {
            category: "SPORTS",
            title: "Get ready for your next match",
            readTime: "5 MIN READ",

            content: `
                <p>Preparing for a sports match involves more than showing up at the venue. A little organization can make the experience more comfortable and enjoyable.</p>

                <h3>1. Check the details</h3>
                <p>Confirm the location, meeting time, rules and any equipment you may need.</p>

                <h3>2. Prepare your equipment</h3>
                <p>Check that your sports clothing, footwear and equipment are appropriate for the activity.</p>

                <h3>3. Arrive with enough time</h3>
                <p>Give yourself time to get organized, meet your teammates and become familiar with the playing space.</p>

                <h3>4. Communicate with your team</h3>
                <p>Talk about roles, expectations and the way your team wants to work together.</p>

                <h3>5. Enjoy the experience</h3>
                <p>Remember that sports are an opportunity to learn, participate and have fun. A match is more than its final score.</p>

                <div class="article-tip">
                    <strong>PRIME TIP</strong>
                    <p>Respect the rules, communicate clearly and show good sportsmanship.</p>
                </div>
            `
        },

        skills: {
            category: "TRAINING",
            title: "Small habits that improve your game",
            readTime: "4 MIN READ",

            content: `
                <p>Developing a sports skill takes practice, patience and opportunities to learn. Small habits can help you become more familiar with an activity.</p>

                <h3>1. Understand the fundamentals</h3>
                <p>Learn the basic rules, movements and techniques of your chosen sport.</p>

                <h3>2. Practice with purpose</h3>
                <p>Choose one skill to work on during a session. Having a clear focus can make practice more meaningful.</p>

                <h3>3. Ask for feedback</h3>
                <p>Coaches, teachers and teammates can offer useful observations that help you understand what you are learning.</p>

                <h3>4. Stay curious</h3>
                <p>Watch demonstrations, ask questions and explore different ways of practicing a skill.</p>

                <div class="article-tip">
                    <strong>PRIME TIP</strong>
                    <p>Learning is a process. Mistakes are opportunities to understand and improve a technique.</p>
                </div>

                <h3>Final thought</h3>
                <p>Focus on learning and enjoying the sport instead of comparing your progress with other people.</p>
            `
        },

        consistency: {
            category: "HEALTH",
            title: "Build a routine that works for you",
            readTime: "5 MIN READ",

            content: `
                <p>A useful activity routine should fit into everyday life. It should be flexible, enjoyable and realistic for your schedule.</p>

                <h3>1. Choose activities you enjoy</h3>
                <p>Walking, swimming, dancing, team sports and recreational activities are all options. Enjoyment can make it easier to participate regularly.</p>

                <h3>2. Consider your schedule</h3>
                <p>Think about school, family responsibilities, hobbies and free time when organizing activities.</p>

                <h3>3. Keep your plan flexible</h3>
                <p>Schedules can change. Allow yourself to adjust your plans without feeling that every session must happen exactly as expected.</p>

                <h3>4. Include different activities</h3>
                <p>Variety can make a routine more interesting and provide opportunities to explore new sports and skills.</p>

                <div class="article-tip">
                    <strong>PRIME TIP</strong>
                    <p>A balanced routine leaves room for school, sleep, friends, rest and activities you enjoy.</p>
                </div>

                <h3>Final thought</h3>
                <p>Your routine should support your everyday life, not make it more stressful.</p>
            `
        }
    };


    /* =====================================================
       3. ARTICLE SEARCH AND FILTERS
    ===================================================== */

    const blogGrid = document.getElementById("blogGrid");
    const articleSearch = document.getElementById("articleSearch");
    const filterButtons = document.querySelectorAll(".filter-btn");
    const noArticles = document.getElementById("noArticles");
    const resultsCount = document.getElementById("resultsCount");

    let activeFilter = "all";

    function getFavorites() {
        const favorites = readStorage(STORAGE.favorites, []);
        return Array.isArray(favorites) ? favorites : [];
    }

    function updateSavedCounter() {
        const counter = document.getElementById("savedCount");
        const favorites = getFavorites();

        if (counter) {
            counter.textContent = favorites.length;
        }
    }

    function updateArticleButtons() {
        const favorites = getFavorites();

        document.querySelectorAll("[data-save]").forEach(button => {
            const isSaved = favorites.includes(button.dataset.save);

            button.classList.toggle("saved", isSaved);
            button.textContent = isSaved ? "♥" : "♡";
            button.setAttribute(
                "aria-label",
                isSaved ? "Remove saved article" : "Save article"
            );
            button.setAttribute("aria-pressed", String(isSaved));
        });

        updateSavedCounter();
    }

    function filterArticles() {

        const search = articleSearch.value.trim().toLowerCase();
        const favorites = getFavorites();

        const cards = document.querySelectorAll(".blog-card");

        let visible = 0;

        cards.forEach(card => {

            const category = card.dataset.category;
            const articleId = card.dataset.article;

            const title = card.querySelector("h3").textContent.toLowerCase();
            const excerpt = card.querySelector(".blog-excerpt").textContent.toLowerCase();

            const matchesSearch =
                title.includes(search) || excerpt.includes(search);

            const matchesCategory =
                activeFilter === "all" ||
                category === activeFilter ||
                (activeFilter === "saved" && favorites.includes(articleId));

            const show = matchesSearch && matchesCategory;

            card.hidden = !show;

            if (show) visible++;
        });

        noArticles.hidden = visible !== 0;

        resultsCount.textContent =
            `Showing ${visible} of ${cards.length} articles`;

    }

    filterButtons.forEach(button => {

        button.addEventListener("click", () => {

            filterButtons.forEach(item => item.classList.remove("active"));

            button.classList.add("active");

            activeFilter = button.dataset.filter;

            filterArticles();
        });

    });

    articleSearch.addEventListener("input", filterArticles);

    document.getElementById("clearSearch").addEventListener("click", () => {
        articleSearch.value = "";
        filterArticles();
        articleSearch.focus();
    });

    document.getElementById("resetFilters").addEventListener("click", () => {

        articleSearch.value = "";
        activeFilter = "all";

        filterButtons.forEach(button => {
            button.classList.toggle("active", button.dataset.filter === "all");
        });

        filterArticles();
    });


    /* =====================================================
       4. FAVORITES
    ===================================================== */

    document.querySelectorAll("[data-save]").forEach(button => {

        button.addEventListener("click", () => {

            const id = button.dataset.save;
            let favorites = getFavorites();

            if (favorites.includes(id)) {
                favorites = favorites.filter(item => item !== id);
            } else {
                favorites.push(id);
            }

            if (!writeStorage(STORAGE.favorites, favorites)) {
                alert("Unable to save favorites in this browser.");
                return;
            }

            updateArticleButtons();
            filterArticles();

        });

    });


    /* =====================================================
       5. ARTICLE MODAL
    ===================================================== */

    const articleDialog = document.getElementById("articleDialog");
    const modalTitle = document.getElementById("modalTitle");
    const modalCategory = document.getElementById("modalCategory");
    const modalMeta = document.getElementById("modalMeta");
    const modalBody = document.getElementById("modalBody");
    const modalSaveBtn = document.getElementById("modalSaveBtn");

    let currentArticle = "";

    function openArticle(id) {

        const article = articles[id];

        if (!article) return;

        currentArticle = id;

        modalTitle.textContent = article.title;
        modalCategory.textContent = article.category;
        modalMeta.textContent = `PRIME EDITORIAL · ${article.readTime}`;

        // This content is authored locally in the article data above.
        modalBody.innerHTML = article.content;

        updateModalSaveButton();

        articleDialog.showModal();

    }

    function updateModalSaveButton() {

        const isSaved = getFavorites().includes(currentArticle);

        modalSaveBtn.textContent = isSaved
            ? "♥ REMOVE FROM SAVED"
            : "♡ SAVE ARTICLE";

    }

    document.querySelectorAll("[data-read]").forEach(button => {

        button.addEventListener("click", () => {
            openArticle(button.dataset.read);
        });

    });

    modalSaveBtn.addEventListener("click", () => {

        if (!currentArticle) return;

        let favorites = getFavorites();

        if (favorites.includes(currentArticle)) {
            favorites = favorites.filter(item => item !== currentArticle);
        } else {
            favorites.push(currentArticle);
        }

        if (!writeStorage(STORAGE.favorites, favorites)) {
            alert("Unable to save this article.");
            return;
        }

        updateArticleButtons();
        updateModalSaveButton();
        filterArticles();

    });


    /* =====================================================
       6. CLOSE MODALS
    ===================================================== */

    document.querySelectorAll("[data-close]").forEach(button => {

        button.addEventListener("click", () => {

            const dialog = document.getElementById(button.dataset.close);

            if (dialog) dialog.close();

        });

    });

    document.querySelectorAll("dialog").forEach(dialog => {

        dialog.addEventListener("click", event => {

            if (event.target === dialog) {
                dialog.close();
            }

        });

    });


    /* =====================================================
       7. ROUTINE INFORMATION
    ===================================================== */

    const routines = {

        start: {
            title: "START STRONG",
            description:
                "A beginner-friendly example session focused on comfortable movement, basic coordination and establishing an enjoyable activity habit.",
            time: "20 MINUTES",
            level: "BEGINNER FRIENDLY",

            exercises: [
                ["Easy warm-up walk", "4 minutes"],
                ["Comfortable-paced movement", "5 minutes"],
                ["Gentle marching or step movements", "3 minutes"],
                ["Shoulder and arm mobility", "4 minutes"],
                ["Cool-down and comfortable stretching", "4 minutes"]
            ]
        },

        endurance: {
            title: "ENDURANCE BUILDER",
            description:
                "An example cardio session combining comfortable movement and recovery periods. Adapt the pace to your preferences.",
            time: "30 MINUTES",
            level: "CARDIO & MOVEMENT",

            exercises: [
                ["Gentle warm-up", "5 minutes"],
                ["Comfortable walking or cycling", "7 minutes"],
                ["Optional moderate movement", "3 minutes"],
                ["Easy recovery movement", "5 minutes"],
                ["Comfortable activity", "5 minutes"],
                ["Cool-down", "5 minutes"]
            ]
        },

        power: {
            title: "POWER & AGILITY",
            description:
                "A coordination-focused example session with controlled body movements and comfortable mobility exercises.",
            time: "25 MINUTES",
            level: "COORDINATION",

            exercises: [
                ["Gentle warm-up", "5 minutes"],
                ["Controlled sit-to-stand movements", "3 minutes"],
                ["Standing knee raises", "3 minutes"],
                ["Comfortable side steps", "3 minutes"],
                ["Wall-supported arm movements", "4 minutes"],
                ["Cool-down and mobility", "7 minutes"]
            ]
        },

        balance: {
            title: "ACTIVE BALANCE",
            description:
                "A gentle low-impact activity example focusing on mobility, balance and comfortable movement.",
            time: "20 MINUTES",
            level: "LOW IMPACT",

            exercises: [
                ["Gentle walking", "4 minutes"],
                ["Shoulder mobility", "4 minutes"],
                ["Supported balance practice", "4 minutes"],
                ["Gentle side steps", "4 minutes"],
                ["Relaxed stretching", "4 minutes"]
            ]
        }

    };


    /* =====================================================
       8. TRAINING TABS
    ===================================================== */

    const trainingTabs = document.querySelectorAll(".training-tab");

    const trainingViews = {
        routinesView: document.getElementById("routinesView"),
        customizeView: document.getElementById("customizeView"),
        myPlanView: document.getElementById("myPlanView")
    };

    function showTrainingView(viewName) {

        Object.entries(trainingViews).forEach(([name, view]) => {
            view.hidden = name !== viewName;
        });

        trainingTabs.forEach(tab => {
            const active = tab.dataset.view === viewName;

            tab.classList.toggle("active", active);
            tab.setAttribute("aria-selected", String(active));
        });

        if (viewName === "myPlanView") {
            renderSavedPlan();
        }

    }

    trainingTabs.forEach(tab => {

        tab.addEventListener("click", () => {
            showTrainingView(tab.dataset.view);
        });

    });


    /* =====================================================
       9. ROUTINE MODAL
    ===================================================== */

    const routineDialog = document.getElementById("routineDialog");

    const routineDetailTitle = document.getElementById("routineDetailTitle");
    const routineDetailDescription = document.getElementById("routineDetailDescription");
    const routineDetailTime = document.getElementById("routineDetailTime");
    const routineDetailLevel = document.getElementById("routineDetailLevel");
    const routineExerciseList = document.getElementById("routineExerciseList");

    let selectedRoutine = "";

    function openRoutine(id) {

        const routine = routines[id];

        if (!routine) return;

        selectedRoutine = id;

        routineDetailTitle.textContent = routine.title;
        routineDetailDescription.textContent = routine.description;
        routineDetailTime.textContent = routine.time;
        routineDetailLevel.textContent = routine.level;

        routineExerciseList.replaceChildren();

        routine.exercises.forEach((exercise, index) => {

            const row = document.createElement("div");
            row.className = "exercise-row";

            const name = document.createElement("strong");
            name.textContent = `${index + 1}. ${exercise[0]}`;

            const duration = document.createElement("span");
            duration.textContent = exercise[1];

            row.append(name, duration);

            routineExerciseList.appendChild(row);

        });

        routineDialog.showModal();

    }

    document.querySelectorAll(".routine-select").forEach(button => {

        button.addEventListener("click", () => {
            openRoutine(button.dataset.routine);
        });

    });

    document.getElementById("useRoutineBtn").addEventListener("click", () => {

        routineDialog.close();

        showTrainingView("customizeView");

        document.getElementById("customizeView").scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    });


    /* =====================================================
       10. NOTES CHARACTER COUNTER
    ===================================================== */

    const notes = document.getElementById("trainingNotes");
    const notesCount = document.getElementById("notesCount");

    notes.addEventListener("input", () => {
        notesCount.textContent = notes.value.length;
    });


    /* =====================================================
       11. CUSTOM PLAN FORM
    ===================================================== */

    const customPlanForm = document.getElementById("customPlanForm");
    const savedPlanMessage = document.getElementById("savedPlanMessage");

    function getCheckedValues(name) {

        return Array.from(
            document.querySelectorAll(`input[name="${name}"]:checked`)
        ).map(input => input.value);

    }

    function fillPlanForm(plan) {

        if (!plan) return;

        document.getElementById("activityLevel").value =
            plan.activityLevel || "";

        document.getElementById("activityPreference").value =
            plan.activityPreference || "";

        document.getElementById("trainingTime").value =
            plan.time || "";

        document.getElementById("trainingFrequency").value =
            plan.frequency || "";

        document.getElementById("trainingNotes").value =
            plan.notes || "";

        document.querySelectorAll('input[name="trainingDays"]').forEach(input => {
            input.checked = (plan.days || []).includes(input.value);
        });

        document.querySelectorAll('input[name="trainingGoals"]').forEach(input => {
            input.checked = (plan.goals || []).includes(input.value);
        });

        notesCount.textContent = (plan.notes || "").length;

    }

    customPlanForm.addEventListener("submit", event => {

        event.preventDefault();

        const days = getCheckedValues("trainingDays");
        const goals = getCheckedValues("trainingGoals");

        if (days.length === 0) {
            alert("Please select at least one available day.");
            return;
        }

        if (goals.length === 0) {
            alert("Please select at least one interest.");
            return;
        }

        const existingPlan = readStorage(STORAGE.plan, null);

        const plan = {

            routine: selectedRoutine
                ? routines[selectedRoutine].title
                : (existingPlan?.routine || "Custom activity plan"),

            routineId: selectedRoutine || existingPlan?.routineId || "",

            activityLevel:
                document.getElementById("activityLevel").value,

            activityPreference:
                document.getElementById("activityPreference").value,

            days: days,

            time:
                document.getElementById("trainingTime").value,

            frequency:
                document.getElementById("trainingFrequency").value,

            goals: goals,

            notes:
                document.getElementById("trainingNotes").value.trim(),

            savedAt: new Date().toISOString()

        };

        if (!writeStorage(STORAGE.plan, plan)) {

            alert("Your browser could not save the plan. Check your browser storage settings.");
            return;

        }

        savedPlanMessage.hidden = false;

        savedPlanMessage.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

    });


    /* =====================================================
       12. VIEW SAVED PLAN
    ===================================================== */

    function renderSavedPlan() {

        const container = document.getElementById("myPlanContent");

        const plan = readStorage(STORAGE.plan, null);

        container.replaceChildren();

        if (!plan) {

            const empty = document.createElement("div");
            empty.className = "empty-plan";

            empty.innerHTML = `
                <span>＋</span>
                <h3>No saved plan yet.</h3>
                <p>Create your first plan to see your preferences here.</p>
                <button type="button" class="training-primary-btn" id="createFirstPlan">
                    CREATE MY PLAN
                </button>
            `;

            container.appendChild(empty);

            document.getElementById("createFirstPlan").addEventListener("click", () => {
                showTrainingView("customizeView");
            });

            return;
        }

        const savedDate = plan.savedAt
            ? new Date(plan.savedAt).toLocaleString()
            : "Previously saved";

        const fields = [
            ["ACTIVITY EXPERIENCE", plan.activityLevel],
            ["PREFERRED ACTIVITY", plan.activityPreference],
            ["AVAILABLE DAYS", (plan.days || []).join(", ")],
            ["PREFERRED TIME", plan.time],
            ["FREQUENCY", plan.frequency],
            ["INTERESTS", (plan.goals || []).join(", ")],
            ["SELECTED ROUTINE", plan.routine]
        ];

        const card = document.createElement("div");
        card.className = "plan-card";

        const header = document.createElement("div");
        header.className = "plan-card-header";

        header.innerHTML = `
            <div>
                <span class="section-label">YOUR PRIME PLAN</span>
                <h3>MY ACTIVITY PREFERENCES</h3>
                <p>Last saved: ${escapeHTML(savedDate)}</p>
            </div>
        `;

        const grid = document.createElement("div");
        grid.className = "plan-details-grid";

        fields.forEach(([label, value]) => {

            const detail = document.createElement("div");
            detail.className = "plan-detail";

            const small = document.createElement("small");
            small.textContent = label;

            const strong = document.createElement("strong");
            strong.textContent = value || "Not specified";

            detail.append(small, strong);
            grid.appendChild(detail);

        });

        card.append(header, grid);

        if (plan.notes) {

            const note = document.createElement("div");
            note.className = "plan-notes";

            const label = document.createElement("small");
            label.textContent = "ADDITIONAL NOTES";

            const text = document.createElement("p");
            text.textContent = plan.notes;

            note.append(label, text);
            card.appendChild(note);

        }

        const actions = document.createElement("div");
        actions.className = "plan-actions";

        const editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.className = "training-primary-btn";
        editBtn.textContent = "EDIT MY PLAN ↗";

        editBtn.addEventListener("click", () => {

            fillPlanForm(plan);
            savedPlanMessage.hidden = true;
            showTrainingView("customizeView");

            document.getElementById("customizeView").scrollIntoView({
                behavior: "smooth"
            });

        });

        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.className = "plan-delete-btn";
        deleteBtn.textContent = "DELETE PLAN";

        deleteBtn.addEventListener("click", () => {

            const confirmed = confirm(
                "Are you sure you want to delete your saved plan?"
            );

            if (!confirmed) return;

            try {
                localStorage.removeItem(STORAGE.plan);
            } catch (error) {
                alert("Unable to delete your plan.");
                return;
            }

            selectedRoutine = "";
            renderSavedPlan();

        });

        actions.append(editBtn, deleteBtn);
        card.appendChild(actions);

        container.appendChild(card);

    }


    /* =====================================================
       13. OPEN SAVED PLAN
    ===================================================== */

    document.getElementById("viewSavedPlanBtn").addEventListener("click", () => {

        showTrainingView("myPlanView");

        document.getElementById("training").scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    });


    /* =====================================================
       14. INITIALIZE
    ===================================================== */

    updateArticleButtons();
    filterArticles();
    renderSavedPlan();

    const existingPlan = readStorage(STORAGE.plan, null);

    if (existingPlan) {
        fillPlanForm(existingPlan);
    }

    console.log("PRIME Blog 2.0 initialized successfully.");

});
