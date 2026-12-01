/* =======================================================
   BLOG - Training platform (traído de Prime)
   - "ROUTINE INFORMATION": las 4 rutinas (edítalas aquí)
   - "SAVE CUSTOM PLAN": guarda el plan en localStorage
=======================================================*/
document.addEventListener("DOMContentLoaded", function () {

    const routinesView = document.getElementById("routinesView");
    const customizeView = document.getElementById("customizeView");
    const trainingTabs = document.querySelectorAll(".training-tab");

    let selectedRoutine = "";

    // ROUTINE INFORMATION

    const routines = {
        start: {
            title: "START STRONG",
            description: "A beginner-friendly session focused on building a comfortable and consistent activity habit.",
            time: "20 MINUTES",
            level: "BEGINNER",
            exercises: [
                ["Warm-up walk", "4 minutes"],
                ["Comfortable-paced walk", "5 minutes"],
                ["Easy step-ups or marching", "3 minutes"],
                ["Gentle mobility movements", "4 minutes"],
                ["Cool-down walk and stretching", "4 minutes"]
            ]
        },

        endurance: {
            title: "ENDURANCE BUILDER",
            description: "A balanced cardio session with moderate intervals to gradually develop stamina.",
            time: "30 MINUTES",
            level: "INTERMEDIATE",
            exercises: [
                ["Warm-up walk", "5 minutes"],
                ["Steady-paced walk or cycle", "6 minutes"],
                ["Moderate activity interval", "3 minutes"],
                ["Easy recovery movement", "3 minutes"],
                ["Repeat moderate interval", "6 minutes"],
                ["Cool-down and stretching", "7 minutes"]
            ]
        },

        power: {
            title: "POWER & AGILITY",
            description: "A balanced session combining coordination, controlled strength movements and mobility.",
            time: "35 MINUTES",
            level: "INTERMEDIATE",
            exercises: [
                ["Dynamic warm-up", "5 minutes"],
                ["Bodyweight squats", "3 sets of 8"],
                ["Standing knee raises", "3 sets of 30 seconds"],
                ["Side steps", "3 sets of 30 seconds"],
                ["Wall push-ups", "2 sets of 8"],
                ["Cool-down and stretching", "7 minutes"]
            ]
        },

        balance: {
            title: "ACTIVE BALANCE",
            description: "A gentle low-impact session focused on mobility, balance and comfortable movement.",
            time: "25 MINUTES",
            level: "LOW IMPACT",
            exercises: [
                ["Gentle warm-up walk", "5 minutes"],
                ["Shoulder and arm mobility", "4 minutes"],
                ["Standing balance practice", "4 minutes"],
                ["Gentle side steps", "4 minutes"],
                ["Light stretching", "8 minutes"]
            ]
        }
    };

    // SWITCH BETWEEN TABS

    function showTrainingView(viewName) {

        routinesView.hidden = viewName !== "routinesView";
        customizeView.hidden = viewName !== "customizeView";

        trainingTabs.forEach(function (tab) {
            tab.classList.toggle(
                "active",
                tab.dataset.view === viewName
            );
        });

    }

    trainingTabs.forEach(function (tab) {
        tab.addEventListener("click", function () {
            showTrainingView(tab.dataset.view);
        });
    });

    // SHOW ROUTINE DETAILS

    const routineDetails = document.getElementById("routineDetails");
    const routineDetailTitle = document.getElementById("routineDetailTitle");
    const routineDetailDescription = document.getElementById("routineDetailDescription");
    const routineDetailTime = document.getElementById("routineDetailTime");
    const routineDetailLevel = document.getElementById("routineDetailLevel");
    const routineExerciseList = document.getElementById("routineExerciseList");

    document.querySelectorAll(".routine-select").forEach(function (button) {

        button.addEventListener("click", function () {

            selectedRoutine = button.dataset.routine;

            const routine = routines[selectedRoutine];

            routineDetailTitle.textContent = routine.title;
            routineDetailDescription.textContent = routine.description;
            routineDetailTime.textContent = routine.time;
            routineDetailLevel.textContent = routine.level;

            routineExerciseList.innerHTML = "";

            routine.exercises.forEach(function (exercise, index) {

                const row = document.createElement("div");
                row.className = "exercise-row";

                const name = document.createElement("strong");
                name.textContent = (index + 1) + ". " + exercise[0];

                const duration = document.createElement("span");
                duration.textContent = exercise[1];

                row.append(name, duration);
                routineExerciseList.appendChild(row);

            });

            routineDetails.hidden = false;

            routineDetails.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

        });

    });

    // CLOSE ROUTINE DETAILS

    document.getElementById("closeRoutineDetails").addEventListener("click", function () {

        routineDetails.hidden = true;

        document.querySelector(".routine-grid").scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    });

    // USE A SELECTED ROUTINE IN CUSTOM PLAN

    document.getElementById("useRoutineBtn").addEventListener("click", function () {

        showTrainingView("customizeView");

        customizeView.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    });

    // SAVE CUSTOM PLAN

    const customPlanForm = document.getElementById("customPlanForm");
    const savedPlanMessage = document.getElementById("savedPlanMessage");

    customPlanForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const days = Array.from(
            document.querySelectorAll('input[name="trainingDays"]:checked')
        ).map(function (item) {
            return item.value;
        });

        const goals = Array.from(
            document.querySelectorAll('input[name="trainingGoals"]:checked')
        ).map(function (item) {
            return item.value;
        });

        if (days.length === 0) {
            alert("Please select at least one available day.");
            return;
        }

        if (goals.length === 0) {
            alert("Please select at least one training goal.");
            return;
        }

        const plan = {
            routine: selectedRoutine ? routines[selectedRoutine].title : "Custom plan",
            healthStatus: document.getElementById("healthStatus").value,
            budget: document.getElementById("trainingBudget").value,
            days: days,
            time: document.getElementById("trainingTime").value,
            goals: goals,
            notes: document.getElementById("trainingNotes").value,
            savedAt: new Date().toISOString()
        };

        try {

            localStorage.setItem(
                "primeTrainingPlan",
                JSON.stringify(plan)
            );

            savedPlanMessage.hidden = false;

            savedPlanMessage.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });

        } catch (error) {

            alert("Your browser could not save the plan. Please check your browser storage settings.");

        }

    });

});
