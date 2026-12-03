/* PRIME authentication powered by Supabase */
(() => {
  "use strict";

  const SUPABASE_URL = "https://alcpmoqgikxmamctesbu.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_OLjpEajTxys7CUGtJbM0Ow_41KI4lLR";
  const client = window.supabase?.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
  const form = document.getElementById("primeSigninForm");
  const emailInput = document.getElementById("signin-email");
  const passwordInput = document.getElementById("signin-password");
  const submitButton = form?.querySelector('button[type="submit"]');
  const status = document.getElementById("signinStatus");
  const socialStatus = document.getElementById("signinSocialStatus");
  const signupLink = document.getElementById("toggleSignup");
  const forgotLink = document.getElementById("forgotPasswordLink");
  const heading = document.querySelector(".signin-card-heading h2");
  const headingNote = document.querySelector(".signin-card-heading > p:last-child");
  let mode = "signin";

  const say = (node, message, error = false) => {
    if (!node) return;
    node.textContent = message;
    node.dataset.state = error ? "error" : "success";
  };
  const setBusy = (busy, label) => {
    if (!submitButton) return;
    submitButton.disabled = busy;
    submitButton.setAttribute("aria-busy", String(busy));
    submitButton.innerHTML = busy ? "PLEASE WAIT…" : label;
  };
  const signinLabel = 'SIGN IN <span>↗</span>';
  const signupLabel = 'CREATE ACCOUNT <span>↗</span>';

  document.getElementById("togglePassword")?.addEventListener("click", () => {
    const show = passwordInput.type === "password";
    passwordInput.type = show ? "text" : "password";
    document.getElementById("togglePassword").textContent = show ? "HIDE" : "SHOW";
    document.getElementById("togglePassword").setAttribute("aria-pressed", String(show));
    document.getElementById("togglePassword").setAttribute("aria-label", show ? "Hide password" : "Show password");
  });

  signupLink?.addEventListener("click", (event) => {
    event.preventDefault();
    mode = mode === "signin" ? "signup" : "signin";
    if (heading) heading.innerHTML = mode === "signup" ? 'Create account<span>.</span>' : 'Sign in<span>.</span>';
    if (headingNote) headingNote.textContent = mode === "signup" ? "Create your PRIME account with your email." : "Enter your details to continue.";
    if (submitButton) submitButton.innerHTML = mode === "signup" ? signupLabel : signinLabel;
    signupLink.textContent = mode === "signup" ? "Already have an account? Sign in" : "Create an account";
    passwordInput.autocomplete = mode === "signup" ? "new-password" : "current-password";
    say(status, "");
  });

  forgotLink?.addEventListener("click", async (event) => {
    event.preventDefault();
    const email = emailInput.value.trim();
    if (!email) {
      say(status, "Enter your email address first, then choose Forgot password again.", true);
      emailInput.focus();
      return;
    }
    if (!client) return say(status, "Authentication could not load. Refresh and try again.", true);
    say(status, "Sending password reset email…");
    const redirectTo = new URL("signin.html#reset", window.location.href).href;
    const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo });
    say(status, error ? error.message : "If an account exists for this email, a password reset link has been sent.", Boolean(error));
  });

  form?.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!client) return say(status, "Supabase did not load. Check your connection and refresh.", true);
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    if (password.length < 8) return say(status, "Use a password with at least 8 characters.", true);
    setBusy(true, mode === "signup" ? signupLabel : signinLabel);
    say(status, mode === "signup" ? "Creating your account…" : "Signing in…");
    try {
      if (mode === "signup") {
        const { data, error } = await client.auth.signUp({
          email, password,
          options: { emailRedirectTo: new URL("signin.html", window.location.href).href }
        });
        if (error) throw error;
        if (data.session) {
          say(status, "Your account is ready. Redirecting to your profile…");
          window.location.href = "profile.html";
        } else {
          say(status, "Account created. Check your email and confirm your address before signing in.");
        }
      } else {
        const { error } = await client.auth.signInWithPassword({ email, password });
        if (error) throw error;
        say(status, "Signed in successfully. Opening your profile…");
        window.location.href = "profile.html";
      }
    } catch (error) {
      say(status, error.message || "Could not complete authentication. Please try again.", true);
    } finally {
      setBusy(false, mode === "signup" ? signupLabel : signinLabel);
    }
  });

  document.querySelectorAll(".signin-social").forEach((button) => {
    button.addEventListener("click", async () => {
      if (!client) return say(socialStatus, "Supabase did not load. Refresh and try again.", true);
      const provider = button.dataset.provider?.toLowerCase();
      if (!["google", "apple"].includes(provider)) return;
      say(socialStatus, "Redirecting to " + button.dataset.provider + "…");
      const { error } = await client.auth.signInWithOAuth({
        provider,
        options: { redirectTo: new URL("signin.html?prime_google=success", window.location.href).href }
      });
      if (error) say(socialStatus, error.message, true);
    });
  });

  const showPrimeWelcome = () => {
    if (document.getElementById("primeWelcomeOverlay")) return;

    const style = document.createElement("style");
    style.textContent = `
      #primeWelcomeOverlay {
        position: fixed; inset: 0; z-index: 99999; display: grid; place-items: center;
        padding: 24px; background: rgba(0,0,0,.94); backdrop-filter: blur(9px);
        animation: primeWelcomeFade .35s ease both;
      }
      #primeWelcomeOverlay .prime-welcome-card {
        width: min(560px, 100%); padding: 52px 28px; text-align: center;
        background: #080808; border: 1px solid #ff5a00; border-radius: 14px;
        box-shadow: 0 24px 90px rgba(0,0,0,.55);
        animation: primeWelcomePop .65s cubic-bezier(.2,1.4,.4,1) both;
      }
      #primeWelcomeOverlay .prime-welcome-mark {
        width: 54px; height: 54px; margin: 0 auto 22px; display: grid; place-items: center;
        border-radius: 50%; color: #080808; background: #ff5a00; font-size: 28px; font-weight: 900;
      }
      #primeWelcomeOverlay .prime-welcome-kicker {
        margin: 0 0 13px; color: #ff8a4a; font: 700 10px/1.5 'Space Mono', monospace;
        letter-spacing: 2px;
      }
      #primeWelcomeOverlay h2 {
        margin: 0; color: #fff; font: 900 clamp(38px,8vw,66px)/.95 Anton, Impact, sans-serif;
      }
      #primeWelcomeOverlay h2 span { display: block; margin-top: 8px; color: #ff5a00; }
      #primeWelcomeOverlay .prime-welcome-copy {
        margin: 22px 0 0; color: #b8b8b8; font: 400 13px/1.8 Inter, Arial, sans-serif;
      }
      #primeWelcomeOverlay .prime-welcome-loading {
        width: 100px; height: 3px; margin: 28px auto 0; overflow: hidden; background: #292929;
      }
      #primeWelcomeOverlay .prime-welcome-loading::after {
        content: ''; display: block; width: 45%; height: 100%; background: #ff5a00;
        animation: primeWelcomeLoad 2.5s ease-in-out forwards;
      }
      @keyframes primeWelcomeFade { from { opacity: 0 } to { opacity: 1 } }
      @keyframes primeWelcomePop { from { opacity: 0; transform: translateY(24px) scale(.94) } to { opacity: 1; transform: translateY(0) scale(1) } }
      @keyframes primeWelcomeLoad { from { transform: translateX(-110%) } to { transform: translateX(230%) } }
      @media (prefers-reduced-motion: reduce) {
        #primeWelcomeOverlay, #primeWelcomeOverlay .prime-welcome-card,
        #primeWelcomeOverlay .prime-welcome-loading::after { animation: none; }
      }`;
    document.head.appendChild(style);

    const overlay = document.createElement("div");
    overlay.id = "primeWelcomeOverlay";
    overlay.setAttribute("role", "status");
    overlay.setAttribute("aria-live", "polite");
    overlay.innerHTML = `
      <div class="prime-welcome-card">
        <div class="prime-welcome-mark">✓</div>
        <p class="prime-welcome-kicker">GOOGLE SIGN-IN SUCCESSFUL</p>
        <h2>CONGRATULATIONS!<span>YOU ARE PRIME.</span></h2>
        <p class="prime-welcome-copy">Welcome to the game. Your journey starts now.</p>
        <div class="prime-welcome-loading"></div>
      </div>`;
    document.body.appendChild(overlay);
    window.setTimeout(() => { window.location.href = "index.html"; }, 2800);
  };

  const googleCallback = new URLSearchParams(window.location.search).get("prime_google") === "success";

  client?.auth.onAuthStateChange((event, session) => {
    if (event === "SIGNED_IN" && session && googleCallback) {
      window.history.replaceState({}, document.title, window.location.pathname);
      showPrimeWelcome();
    }

    if (event === "PASSWORD_RECOVERY") {
      const nextPassword = window.prompt("Enter your new password (at least 8 characters):");
      if (!nextPassword) return;
      if (nextPassword.length < 8) return say(status, "Password must contain at least 8 characters.", true);
      client.auth.updateUser({ password: nextPassword }).then(({ error }) => {
        say(status, error ? error.message : "Password updated. You can now sign in.", Boolean(error));
      });
    }
  });

  document.querySelectorAll(".signin-faq-item").forEach((item) => {
    const question = item.querySelector(".signin-faq-question");
    const icon = item.querySelector(".signin-faq-icon");
    question?.addEventListener("click", () => {
      const opening = !item.classList.contains("open");
      document.querySelectorAll(".signin-faq-item").forEach((other) => {
        other.classList.remove("open");
        other.querySelector(".signin-faq-question")?.setAttribute("aria-expanded", "false");
        const otherIcon = other.querySelector(".signin-faq-icon");
        if (otherIcon) otherIcon.textContent = "+";
      });
      if (opening) {
        item.classList.add("open");
        question.setAttribute("aria-expanded", "true");
        if (icon) icon.textContent = "−";
      }
    });
  });
})();