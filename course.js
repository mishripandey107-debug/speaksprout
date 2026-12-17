// SpeakSprout - the 365-day course player. Reads COURSE (month1.js...) and MEANINGS (hi.js...).
(function () {
  const LANG = "hi"; // later: pick from the learner's chosen language
  const meaning = d => (MEANINGS[LANG] || MEANINGS.hi)[d.day];

  function wordQuestions(days, count) {
    const pool = [];
    days.forEach(d => d.words.forEach((en, i) => pool.push({ en, hi: meaning(d).words[i] })));
    return shuffle(pool.slice()).slice(0, count).map(w => {
      const others = shuffle(pool.filter(p => p.en !== w.en)).slice(0, 2).map(p => p.en);
      return { hi: w.hi, en: w.en, options: shuffle([w.en].concat(others)) };
    });
  }

  function stepsFor(d, ctx) {
    const m = meaning(d), steps = [];
    const head = text => add("p", d.level + ", day " + d.day + ": " + d.title + (text ? " - " + text : ""));
    const nextBtn = go => add("button", "Next", "primary").onclick = go;
    const quit = () => add("button", "Quit").onclick = home;

    if (d.type === "lesson") {
      d.words.forEach((en, k) => steps.push(go => {
        head("new word " + (k + 1) + " of " + d.words.length);
        add("h1", en, "word");
        add("p", m.words[k], "word");
        add("button", "\uD83D\uDD0A Hear it").onclick = () => speak(en);
        sayIt(en);
        speak(en);
        nextBtn(go); quit();
      }));
      steps.push(go => {
        head("grammar");
        add("h2", d.grammar.title);
        add("p", d.grammar.rule, "card");
        add("p", m.rule);
        add("p", d.grammar.example, "word");
        add("p", m.example);
        add("button", "\uD83D\uDD0A Hear it").onclick = () => speak(d.grammar.example);
        nextBtn(go); quit();
      });
      d.talk.forEach((line, k) => steps.push(go => {
        head("daily talk " + (k + 1) + " of " + d.talk.length);
        add("p", line, "card");
        add("p", m.talk[k]);
        add("button", "\uD83D\uDD0A Hear it").onclick = () => speak(line);
        sayIt(line);
        speak(line);
        nextBtn(go); quit();
      }));
      wordQuestions([d], d.words.length).forEach(q => steps.push(go => quizStep(q, go, false)));
      d.speak.forEach((line, k) => steps.push(go => {
        head("speak out loud " + (k + 1) + " of " + d.speak.length);
        add("h2", "Say it");
        add("p", line, "word");
        add("p", m.speak[k]);
        add("button", "\uD83D\uDD0A Hear it").onclick = () => speak(line);
        sayIt(line);
        nextBtn(go); quit();
      }));
    } else {
      const days = COURSE.filter(x => d.reviewDays.includes(x.day));
      wordQuestions(days, d.questionCount).forEach(q => steps.push(go => quizStep(q, go, true)));
    }

    function quizStep(q, go, isTest) {
      head(isTest ? "test" : "quiz");
      add("h2", "What is this in English?");
      add("p", q.hi, "word");
      let answered = false;
      q.options.forEach(text => {
        const btn = add("button", text);
        btn.onclick = () => {
          if (answered && isTest) return;
          const ok = text === q.en;
          btn.classList.add(ok ? "right" : "wrong");
          btn.disabled = true;
          if (isTest) { answered = true; if (ok) ctx.score++; nextBtn(go); }
          else if (ok) { speak(q.en); nextBtn(go); }
        };
      });
      quit();
    }
    return steps;
  }

  function run(idx, i, ctx) {
    ctx = ctx || { score: 0 };
    const d = COURSE[idx];
    const steps = stepsFor(d, ctx);
    clear();
    if (i >= steps.length) return finish(idx, ctx);
    steps[i](() => run(idx, i + 1, ctx));
  }

  function finish(idx, ctx) {
    const d = COURSE[idx];
    const data = me();
    const isTest = d.type === "test";
    if (isTest) {
      data.scores = data.scores || {};
      data.scores[d.day] = Math.max(data.scores[d.day] || 0, ctx.score);
      keep(data);
      clear();
      add("h1", "Your score: " + ctx.score + " / " + d.questionCount);
      if (ctx.score < d.passMark) {
        add("p", "You need " + d.passMark + " to pass. Let us try again!");
        add("button", "Try again", "primary").onclick = () => run(idx, 0);
        add("button", "Back home").onclick = home;
        return;
      }
    }
    data.course = Math.max(data.course || 0, idx + 1);
    keep(data);
    if (save.lastDay !== dayName()) {
      save.streak = save.lastDay === dayName(1) ? save.streak + 1 : 1;
      save.lastDay = dayName();
    }
    save.xp += isTest ? 40 : 20;
    store();
    clear();
    add("h1", "Day " + d.day + " complete! \uD83C\uDF80");
    add("button", "Continue", "primary").onclick = home;
  }

  const prevHome = home;
  home = function () {
    prevHome();
    [...$("screen").querySelectorAll("button")].forEach(b => { if (b.textContent.startsWith("\uD83D\uDCC5")) b.remove(); });
    const n = me().course || 0;
    const label = n < COURSE.length ? "\uD83C\uDF31 Day " + COURSE[n].day + ": " + COURSE[n].title : "Week 1 done! More days soon";
    const btn = add("button", label, "primary");
    btn.disabled = n >= COURSE.length;
    btn.onclick = () => run(n, 0);
    $("screen").querySelector("h1").after(btn);
  };
})();
