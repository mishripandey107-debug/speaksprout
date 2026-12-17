// SpeakSprout - real sign-up and login with Firebase (email + password, and Google).
// If firebase-config.js is still empty, this file does nothing and the practice login stays.
(function () {
  if (!(window.firebase && typeof firebaseConfig !== "undefined" && firebaseConfig.apiKey)) return;
  const auth = firebase.auth();

  const style = document.createElement("style");
  style.textContent =
    ".google-btn{background:#fff!important;color:#3c4043!important;border:2px solid #dadce0!important}" +
    ".or{text-align:center;opacity:.6;margin:6px 0}";
  document.head.appendChild(style);

  const MESSAGES = {
    "auth/email-already-in-use": "This email already has an account. Try logging in.",
    "auth/invalid-email": "That email does not look right.",
    "auth/weak-password": "Use a password with at least 6 characters.",
    "auth/invalid-credential": "Wrong email or password.",
    "auth/user-not-found": "Wrong email or password.",
    "auth/wrong-password": "Wrong email or password.",
    "auth/too-many-requests": "Too many tries. Wait a little and try again.",
    "auth/popup-closed-by-user": "The Google window was closed. Try again.",
    "auth/popup-blocked": "Your browser blocked the Google window. Allow pop-ups and try again.",
    "auth/unauthorized-domain": "This website is not in Firebase's Authorized domains yet.",
    "auth/operation-not-allowed": "This sign-in method is not turned on in Firebase yet.",
    "auth/network-request-failed": "No internet. Check your connection and try again."
  };
  const friendly = e => MESSAGES[e.code] || "Something went wrong (" + (e.code || e.message) + ").";
  const needsHttp = () => location.protocol === "file:"
    ? "Sign-in needs a web address. Open the app with Live Server (http://localhost:5500) or your Vercel link."
    : "";

  function enterAs(prefix, user, name) {
    const id = prefix + user.uid;
    const key = "bridge_" + id;
    const old = read(key, {});
    if (!old.name && name) write(key, Object.assign({}, old, { name }));
    localStorage.setItem("user", id);
    enter();
  }

  function googleButton(getError) {
    const btn = add("button", "G   Continue with Google", "google-btn");
    btn.onclick = async () => {
      const error = getError();
      error.textContent = needsHttp();
      if (error.textContent) return;
      try {
        const result = await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider());
        enterAs("g_", result.user, result.user.displayName);
      } catch (e) { error.textContent = friendly(e); }
    };
  }

  welcome = function () {
    page(false);
    add("div", "\uD83C\uDF31", "mascot");
    add("h1", "SpeakSprout", "brand");
    add("p", "Learn to speak English in 365 days, starting from your own language.");
    let error;
    googleButton(() => error);
    add("p", "or", "or");
    add("button", "Sign up with email", "primary").onclick = () => form(true);
    add("button", "I already have an account").onclick = () => form(false);
    error = add("p", "", "error");
  };

  form = function (isNew) {
    page(false);
    add("div", "\uD83C\uDF31", "mascot");
    add("h1", isNew ? "Create your account" : "Welcome back");
    let name;
    if (isNew) {
      name = add("input", "");
      name.placeholder = "Your name";
      name.autocomplete = "name";
    }
    const email = add("input", "");
    email.type = "email";
    email.placeholder = "Email";
    email.autocomplete = "email";
    const pass = add("input", "");
    pass.type = "password";
    pass.placeholder = isNew ? "Password (6 or more characters)" : "Password";
    pass.autocomplete = isNew ? "new-password" : "current-password";
    const error = add("p", "", "error");
    const submit = add("button", isNew ? "Sign up" : "Log in", "primary");

    if (!isNew) {
      add("button", "Forgot password?").onclick = async () => {
        const em = email.value.trim();
        if (!em) return error.textContent = "Type your email first, then tap Forgot password.";
        error.textContent = needsHttp();
        if (error.textContent) return;
        try {
          await auth.sendPasswordResetEmail(em);
          error.textContent = "Done! We sent a reset link. Check your inbox and spam folder.";
        } catch (e) { error.textContent = friendly(e); }
      };
    }
    add("p", "or", "or");
    googleButton(() => error);
    add("button", "Back").onclick = welcome;

    submit.onclick = async () => {
      error.textContent = needsHttp();
      if (error.textContent) return;
      const em = email.value.trim();
      if (isNew && !name.value.trim()) return error.textContent = "Please enter your name.";
      if (!em || pass.value.length < 6) return error.textContent = "Enter your email and a password of 6 or more characters.";
      submit.disabled = true;
      try {
        let cred;
        if (isNew) {
          cred = await auth.createUserWithEmailAndPassword(em, pass.value);
          await cred.user.updateProfile({ displayName: name.value.trim() });
        } else {
          cred = await auth.signInWithEmailAndPassword(em, pass.value);
        }
        enterAs("f_", cred.user, cred.user.displayName || (name && name.value.trim()));
      } catch (e) {
        error.textContent = friendly(e);
        submit.disabled = false;
      }
    };
    pass.onkeydown = e => { if (e.key === "Enter") submit.click(); };
  };

  welcome();
})();
