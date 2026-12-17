const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
const header = document.querySelector("header");

const logout = add("button", "Log out", "logout", header);
logout.onclick = () => { localStorage.removeItem("user"); welcome(); };

function page(showHeader) {
  clear();
  header.hidden = !showHeader;
  window.scrollTo(0, 0);
}

function welcome() {
  page(false);
  add("div", "\uD83C\uDF31", "mascot");
  add("h1", "SpeakSprout", "brand");
  add("p", "Learn English in small, fun steps, starting from your own language.");
  add("button", "Get started", "primary").onclick = () => form(true);
  add("button", "I already have an account").onclick = () => form(false);
}

async function hash(text) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, "0")).join("");
}

function form(isNew) {
  page(false);
  add("div", "\uD83C\uDF31", "mascot");
  add("h1", isNew ? "Create your account" : "Welcome back");
  const name = add("input", "");
  name.placeholder = "Username";
  const pass = add("input", "");
  pass.type = "password";
  pass.placeholder = "Password (6 or more characters)";
  const error = add("p", "", "error");
  const submit = add("button", isNew ? "Sign up" : "Log in", "primary");
  add("button", "Back").onclick = welcome;

  submit.onclick = async () => {
    const user = name.value.trim().toLowerCase();
    const users = read("users", {});
    if (!user || pass.value.length < 6) return error.textContent = "Enter a username and at least 6 characters.";
    const secret = await hash(user + ":" + pass.value);
    if (isNew) {
      if (Object.hasOwn(users, user)) return error.textContent = "That username is taken.";
      users[user] = secret;
      write("users", users);
    } else if (users[user] !== secret) {
      return error.textContent = "Wrong username or password.";
    }
    localStorage.setItem("user", user);
    enter();
  };
  pass.onkeydown = e => { if (e.key === "Enter") submit.click(); };
}

// Load this user's own progress
function enter() {
  const user = localStorage.getItem("user");
  Object.assign(save, { lang: 0, xp: 0, streak: 0, lastDay: "", unlocked: 1, ready: false }, read("bridge_" + user, {}));
  $("lang").value = save.lang;
  if (!save.ready) return chooseLanguage();
  page(true);
  home();
}

function chooseLanguage() {
  page(false);
  add("h1", "Which language do you know?");
  languages.forEach((language, i) => {
    add("button", language, "lang-tile").onclick = () => { save.lang = i; $("lang").value = i; chooseCourse(); };
  });
}

function chooseCourse() {
  page(false);
  add("h1", "What do you want to learn?");
  add("button", "\uD83C\uDDEC\uD83C\uDDE7 English", "primary").onclick = () => {
    save.ready = true;
    store();
    page(true);
    home();
  };
  add("button", "Back").onclick = chooseLanguage;
}

welcome();