// Daily conversations: [what they say, best reply, wrong reply]
const talks = [
  { title: "\u2615 At a cafe", turns: [
    ["Hi! What would you like?", "I would like a tea, please.", "I am twenty years old."],
    ["Would you like sugar?", "Yes, a little, please.", "It is Monday."],
    ["That is fifty rupees.", "Here you are.", "I am from India."]] },
  { title: "\uD83D\uDC4B Meeting someone", turns: [
    ["Hello! What is your name?", "My name is Asha.", "I am fine, thanks."],
    ["How are you?", "I am good. And you?", "My name is Ravi."],
    ["Nice to meet you.", "Nice to meet you too.", "No, thank you."]] },
  { title: "\uD83D\uDE8C Asking the way", turns: [
    ["Can I help you?", "Where is the bus stop?", "I like mangoes."],
    ["Go straight and turn left.", "Is it far from here?", "Good night."],
    ["No, it is five minutes away.", "Thank you for your help.", "I am a student."]] },
  { title: "\uD83D\uDCDE Phone call", turns: [
    ["Hello, who is this?", "This is Asha speaking.", "I am speaking English."],
    ["He is not here right now.", "Can you ask him to call me?", "How much is this?"],
    ["Sure, I will tell him.", "Thank you. Goodbye.", "Yes, a little, please."]] }
];

const pathHome = home;
home = function () {
  pathHome();
  const btn = add("button", "\uD83D\uDCAC Talk time: daily conversations", "primary");
  $("screen").querySelector("h1").after(btn);
  btn.onclick = talkMenu;
};

function talkMenu() {
  clear();
  add("h1", "Talk time");
  talks.forEach(talk => add("button", talk.title).onclick = () => chat(talk, 0));
  add("button", "Back").onclick = home;
}

function chat(talk, n) {
  clear();
  if (n === talk.turns.length) {
    add("h1", "You had a conversation! \uD83C\uDF80");
    add("button", "More talks", "primary").onclick = talkMenu;
    return;
  }
  const [line, good, bad] = talk.turns[n];
  add("h2", talk.title);
  add("p", line, "card");
  add("button", "\uD83D\uDD0A Hear it").onclick = () => speak(line);
  add("p", "Choose your reply");
  const buttons = shuffle([good, bad]).map(text => {
    const btn = add("button", text);
    btn.onclick = () => {
      if (text !== good) { btn.disabled = true; btn.classList.add("wrong"); return; }
      buttons.forEach(b => b.disabled = true);
      btn.classList.add("right");
      speak(good);
      sayIt(good);
      add("button", "Next", "primary").onclick = () => chat(talk, n + 1);
    };
    return btn;
  });
  add("button", "Quit").onclick = talkMenu;
  speak(line);
}

function sayIt(target) {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) return;
  const mic = add("button", "\uD83C\uDFA4 Now say it");
  const result = add("p", "");
  const plain = text => text.toLowerCase().replace(/[^a-z ]/g, "").trim();
  mic.onclick = () => {
    speechSynthesis.cancel();
    const listener = new Recognition();
    listener.lang = "en-IN";
    listener.onresult = e => {
      const heard = e.results[0][0].transcript;
      result.textContent = plain(heard) === plain(target) ? "Perfect! \u2B50" : "I heard: " + heard + ". Try again.";
    };
    listener.onerror = () => result.textContent = "The microphone did not work. You can skip this.";
    listener.start();
  };
}