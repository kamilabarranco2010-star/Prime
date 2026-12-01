/* =======================================================
   CONTACT - JavaScript (antes estaba dentro de contact.html)
======================================================= */
// Contact form: opens the visitor's email application.

const contactForm = document.getElementById("contactForm");

contactForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const topic = document.getElementById("topic").value;
    const message = document.getElementById("message").value.trim();

    const subject = encodeURIComponent(
        "PRIME Contact: " + topic
    );

    const body = encodeURIComponent(
        "Name: " + name + "\n" +
        "Email: " + email + "\n" +
        "Topic: " + topic + "\n\n" +
        "Message:\n" + message
    );

    window.location.href =
        "mailto:hello@prime.app?subject=" +
        subject + "&body=" + body;
});

// FAQ accordion.

const faqItems = document.querySelectorAll(
    ".contact-page .faq-item"
);

faqItems.forEach(function (item) {
    const question = item.querySelector(".faq-question");
    const symbol = question.querySelector("span");

    question.addEventListener("click", function () {
        const isOpen = item.classList.contains("active");

        faqItems.forEach(function (otherItem) {
            otherItem.classList.remove("active");

            const otherQuestion =
                otherItem.querySelector(".faq-question");

            otherQuestion.setAttribute("aria-expanded","false");
            otherQuestion.querySelector("span").textContent = "+";
        });

        if (!isOpen) {
            item.classList.add("active");
            question.setAttribute("aria-expanded", "true");
            symbol.textContent = "−";
        }
    });
});
