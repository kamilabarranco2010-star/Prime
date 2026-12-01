/* =======================================================
   SIGNIN - JavaScript (antes estaba dentro de signin.html)
======================================================= */
// Show or hide password
const passwordInput = document.getElementById("signin-password");
const togglePasswordButton = document.getElementById("togglePassword");

togglePasswordButton.addEventListener("click", () => {
    const showingPassword = passwordInput.type === "password";

    passwordInput.type = showingPassword ? "text" : "password";
    togglePasswordButton.textContent = showingPassword ? "HIDE" : "SHOW";
    togglePasswordButton.setAttribute("aria-pressed", String(showingPassword));
    togglePasswordButton.setAttribute(
        "aria-label",
        showingPassword ? "Hide password" : "Show password"
    );
});

// Demo-only sign-in message; no credentials are sent or saved.
const signinForm = document.getElementById("primeSigninForm");
const signinStatus = document.getElementById("signinStatus");

signinForm.addEventListener("submit", (event) => {
    event.preventDefault();

    signinStatus.textContent =
        "Sign-in is not connected yet. A secure authentication service is needed to access an account.";
});

// Social sign-in placeholders
const socialButtons = document.querySelectorAll(".signin-social");
const socialStatus = document.getElementById("signinSocialStatus");

socialButtons.forEach((button) => {
    button.addEventListener("click", () => {
        socialStatus.textContent =
            button.dataset.provider +
            " sign-in is not connected yet.";
    });
});

// FAQ accordion
const signinFaqItems = document.querySelectorAll(".signin-faq-item");

signinFaqItems.forEach((item) => {
    const question = item.querySelector(".signin-faq-question");
    const icon = item.querySelector(".signin-faq-icon");

    question.addEventListener("click", () => {
        const wasOpen = item.classList.contains("open");

        signinFaqItems.forEach((otherItem) => {
            otherItem.classList.remove("open");
            otherItem.querySelector(".signin-faq-question")
                .setAttribute("aria-expanded", "false");
            otherItem.querySelector(".signin-faq-icon").textContent = "+";
        });

        if (!wasOpen) {
            item.classList.add("open");
            question.setAttribute("aria-expanded", "true");
            icon.textContent = "−";
        }
    });
});
