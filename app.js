const $ = id => document.getElementById(id);
let save = { lang: 0, xp: 0, streak: 0, lastDay: "", unlocked: 1 };
try { Object.assign(save, JSON.parse(localStorage.getItem("bridge"))); } catch {}
const store = () => localStorage.setItem("bridge_" + localStorage.getItem("user"), JSON.stringify(save));

let lesson, steps, total, done, hearts;
const shuffle = list => [...list].sort(() => Math.random() - 0.5);
const dayName = (ago = 0) => new Date(Date.now() - ago * 86400000).toDateString();
const meaning = word => word[save.lang + 1];

function add(tag, text, className, parent = $("screen")) {
  const el = document.createElement(tag);
  el.textContent = text; el.dir = "auto";
  if (className) el.className = className;
  parent.appendChild(el);
  return el;
}

function speak(text) {
  speechSynthesis.cancel();
  const voice = new SpeechSynthesisUtterance(text);
  voice.lang = "en-US";
  voice.rate = 0.85;
  speechSynthesis.speak(voice);
}

function clear() {
  $("screen").innerHTML = "";
  const alive = save.lastDay === dayName() || save.lastDay === dayName(1);
  $("streak").textContent = "\uD83D\uDD25 " + (alive ? save.streak : 0);
  $("xp").textContent = "\u2B50 " + save.xp;
}

function home() {
  clear();
  $("lang").disabled = false;
  add("h1", "SpeakSprout \uD83C\uDF31");
  let level = "";
  lessons.forEach((item, i) => {
    if ((item.level || "Basic") !== level) add("h2", level = item.level || "Basic");
    const btn = add("button", item.icon, "node");
    btn.disabled = i >= save.unlocked;
    btn.onclick = () => start(i);
    add("p", item.title);
  });
}

// Teach two words, practise them, then teach the next ones
function start(i) {
  lesson = i;
  const words = lessons[i].words;
  steps = [];
  for (let n = 0; n < words.length; n += 2) {
    const group = words.slice(n, n + 2);
    group.forEach(word => steps.push({ type: "teach", word }));
    group.forEach(word => steps.push({ type: "choose", word }));
    group.forEach(word => steps.push({ type: "listen", word }));
  }
  shuffle(words).forEach(word => steps.push({ type: word[0].split(" ").length > 2 ? "build" : "write", word }));
  total = steps.length;
  done = 0;
  hearts = 3;
  $("lang").disabled = true;
  next();
}

function next() {
  if (hearts === 0) return end(false);
  if (!steps.length) return end(true);
  clear();
  const top = add("div", "", "top");
  add("button", "\u2715", "close", top).onclick = home;
  const bar = add("progress", "", "", top);
  bar.max = total;
  bar.value = done;
  add("span", "\u2764\uFE0F " + hearts, "", top);

  const step = steps[0];
  if (step.type === "teach") return teach(step.word);
  exercise(step);
}

function teach(word) {
  add("h2", "New word \uD83C\uDF31");
  const card = add("div", "", "card");
  add("p", word[0], "word", card);
  add("p", meaning(word), "", card);
  add("button", "\uD83D\uDD0A Listen").onclick = () => speak(word[0]);
  add("button", "Got it", "primary").onclick = () => { steps.shift(); done++; next(); };
  speak(word[0]);
}

function exercise(step) {
  const word = step.word;
  let answer = "";
  let check;

  if (step.type === "listen") {
    add("h2", "What did you hear?");
    add("button", "\uD83D\uDD0A Play").onclick = () => speak(word[0]);
    speak(word[0]);
  } else {
    add("h2", step.type === "build" ? "Build the sentence" : step.type === "write" ? "Write this in English" : "Choose the English word");
    add("p", meaning(word), "word card");
  }

  if (step.type === "build") {
    const line = add("div", "", "card line");
    const bank = add("div", "");
    const update = () => {
      answer = [...line.children].map(t => t.textContent).join(" ");
      check.disabled = !answer;
    };
    shuffle(word[0].split(" ")).forEach(text => {
      const tile = add("button", text, "choice tile", bank);
      tile.onclick = () => { (tile.parentElement === bank ? line : bank).appendChild(tile); update(); };
    });
  } else if (step.type === "write") {
    const input = add("input", "");
    input.placeholder = "Type here";
    input.autocomplete = "off";
    input.oninput = () => { answer = input.value; check.disabled = !answer.trim(); };
    input.onkeydown = e => { if (e.key === "Enter" && !check.disabled) check.click(); };
    setTimeout(() => input.focus());
  } else {
    const others = shuffle(lessons[lesson].words.filter(w => w !== word)).slice(0, 2);
    shuffle([word, ...others]).forEach(choice => {
      const btn = add("button", choice[0], "choice");
      btn.onclick = () => {
        document.querySelectorAll(".choice").forEach(b => b.classList.remove("picked"));
        btn.classList.add("picked");
        answer = choice[0];
        check.disabled = false;
      };
    });
  }

  check = add("button", "Check", "primary");
  check.disabled = true;
  check.onclick = () => {
    const correct = answer.trim().toLowerCase() === word[0].toLowerCase();
    check.remove();
    document.querySelectorAll(".choice, input, .close").forEach(el => el.disabled = true);
    steps.shift();
    if (correct) done++;
    else { hearts--; steps.push(step); } // mistakes come back later
    const banner = add("div", "", "banner " + (correct ? "right" : "wrong"));
    add("h2", correct ? "Excellent!" : "Correct answer: " + word[0], "", banner);
    add("button", "Continue", "primary", banner).onclick = next;
    speak(word[0]);
  };
}

function end(won) {
  if (won) {
    save.xp += 10;
    if (save.lastDay !== dayName()) {
      save.streak = save.lastDay === dayName(1) ? save.streak + 1 : 1;
      save.lastDay = dayName();
    }
    save.unlocked = Math.max(save.unlocked, lesson + 2);
    store();
  }
  clear();
  add("h1", won ? "Lesson complete! \uD83C\uDFC6" : "Out of hearts \uD83D\uDC94");
  add("p", won ? "You earned 10 XP." : "Try again, you can do it.");
  add("button", "Continue", "primary").onclick = home;
}

languages.forEach((name, i) => $("lang").add(new Option(name, i)));
$("lang").value = save.lang;
$("lang").onchange = e => { save.lang = Number(e.target.value); store(); };
home();