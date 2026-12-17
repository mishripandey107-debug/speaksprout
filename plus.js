// Each grammar unit: title, rule, then [question, right, wrong]
const grammar = [
  ["A or An", "Use 'an' before a vowel sound, 'a' before other sounds.", [["I ate ___ apple.","an","a"],["She has ___ dog.","a","an"],["We waited for ___ hour.","an","a"]]],
  ["Am, Is, Are", "I am. He, she, it is. You, we, they are.", [["I ___ happy.","am","is"],["She ___ a doctor.","is","are"],["They ___ at home.","are","is"]]],
  ["Daily habits", "With he, she or it, add s to the verb: he plays.", [["He ___ tea every day.","drinks","drink"],["I ___ to school.","walk","walks"],["My mother ___ well.","cooks","cook"]]],
  ["The past", "Many past verbs end in -ed. Some change: go, went.", [["Yesterday I ___ TV.","watched","watch"],["She ___ to Delhi last week.","went","goed"],["We ___ lunch an hour ago.","ate","eat"]]],
  ["The future", "Use 'will' and the simple verb.", [["I ___ call you tomorrow.","will","did"],["He will ___ next week.","come","comes"],["It ___ rain tonight.","will","was"]]],
  ["In, On, At", "At for clock times, on for days, in for months.", [["The class is ___ 5 o'clock.","at","in"],["See you ___ Monday.","on","at"],["My birthday is ___ June.","in","on"]]]
];

const me = () => Object.assign({ name: "", rate: 0.85, goal: 1, tests: {} }, read("plus_" + localStorage.getItem("user"), {}));
const keep = data => write("plus_" + localStorage.getItem("user"), data);

speak = function (text) {
  speechSynthesis.cancel();
  const voice = new SpeechSynthesisUtterance(text);
  voice.lang = "en-IN";
  voice.rate = me().rate;
  speechSynthesis.speak(voice);
};

const talkHome = home;
home = function () {
  talkHome();
  const menu = add("div", "");
  [["\uD83D\uDCD8 Grammar", grammarMenu], ["\u270D\uFE0F Write and speak", writeSpeak], ["\uD83D\uDCCA My progress", progressPage], ["\u2699\uFE0F Settings", settings]]
    .forEach(([label, go]) => add("button", label, "lang-tile", menu).onclick = go);
  $("screen").querySelector("h1").after(menu);
  if (me().name) menu.before(add("p", "Hi, " + me().name + "!"));
};

function grammarMenu() {
  clear();
  add("h1", "Grammar");
  grammar.forEach(unit => add("button", unit[0]).onclick = () => {
    clear();
    add("h1", unit[0]);
    add("p", unit[1], "card");
    add("button", "Practise", "primary").onclick = () => quiz(unit[0], unit[2].map(([q, right, wrong]) => ({ q, right, options: shuffle([right, wrong]) })));
  });
  add("button", "Back").onclick = home;
}

// Used by grammar practice (with options) and topic tests (typed)
function quiz(title, questions, n = 0, score = 0) {
  clear();
  if (n === questions.length) {
    const data = me();
    const percent = Math.round(score / n * 100);
    const old = data.tests[title] || { best: 0, tries: 0 };
    data.tests[title] = { best: Math.max(old.best, percent), tries: old.tries + 1, date: new Date().toLocaleDateString() };
    keep(data);
    add("h1", percent + "%");
    add("p", percent >= 80 ? "Passed! \uD83C\uDF80" : "Practise a little more, then try again.");
    add("button", "Continue", "primary").onclick = home;
    return;
  }
  const item = questions[n];
  add("p", "Question " + (n + 1) + " of " + questions.length);
  add("h2", item.q);
  const answer = text => {
    const ok = text.trim().toLowerCase() === item.right.toLowerCase();
    $("screen").querySelectorAll("button, input").forEach(el => el.disabled = true);
    add("p", ok ? "Correct!" : "Answer: " + item.right, "card " + (ok ? "right" : "wrong"));
    add("button", "Next", "primary").onclick = () => quiz(title, questions, n + 1, score + ok);
  };
  if (item.options) {
    item.options.forEach(option => add("button", option).onclick = () => answer(option));
  } else {
    const input = add("input", "");
    input.placeholder = "Type in English";
    add("button", "Check").onclick = () => answer(input.value);
  }
  add("button", "Quit").onclick = home;
}

const plainEnd = end;
end = function (won) {
  plainEnd(won);
  if (!won) return;
  const topic = lessons[lesson];
  add("button", "\uD83D\uDCDD Take the topic test").onclick = () =>
    quiz(topic.title, shuffle(topic.words).map(w => ({ q: meaning(w), right: w[0] })));
};

function writeSpeak() {
  clear();
  const word = shuffle(lessons.slice(0, save.unlocked).flatMap(l => l.words))[0];
  add("h2", "1. Write it in English");
  add("p", meaning(word), "word card");
  const input = add("input", "");
  const check = add("button", "Check", "primary");
  const result = add("p", "");
  check.onclick = () => {
    if (input.value.trim().toLowerCase() !== word[0].toLowerCase()) {
      result.textContent = "Not yet. It starts with " + word[0][0] + ".";
      return;
    }
    check.disabled = true;
    result.textContent = "Correct!";
    add("h2", "2. Now say it");
    add("button", "\uD83D\uDD0A Hear it").onclick = () => speak(word[0]);
    sayIt(word[0]);
    add("button", "Next word").onclick = writeSpeak;
  };
  add("button", "Back").onclick = home;
}

function progressPage() {
  clear();
  const tests = Object.entries(me().tests);
  add("h1", "My progress");
  add("p", "\uD83D\uDD25 " + $("streak").textContent.replace(/\D/g, "") + " of 365 days", "card");
  if (!tests.length) add("p", "Take a test to see your scores here.");
  tests.forEach(([title, t]) => add("p", title + ": best " + t.best + "%, tries " + t.tries + " (" + t.date + ")", "card"));
  add("button", "Back").onclick = home;
}

function settings() {
  clear();
  const data = me();
  add("h1", "Settings");
  add("p", "Your name");
  const name = add("input", "");
  name.value = data.name;
  add("p", "Voice speed");
  const rate = add("select", "");
  [["Slow", 0.6], ["Normal", 0.85], ["Fast", 1.1]].forEach(([label, value]) => rate.add(new Option(label, value)));
  rate.value = data.rate;
  add("button", "Save", "primary").onclick = () => {
    keep({ ...data, name: name.value.trim(), rate: Number(rate.value) });
    home();
  };
  add("button", "Change my language").onclick = chooseLanguage;
}