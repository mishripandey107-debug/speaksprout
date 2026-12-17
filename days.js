// Add a line here for each new day: ["Topic", [[question, reply], [question, reply], [question, reply]]]
const days = [
["Greetings",[["Good morning!","Good morning! How are you?"],["How are you?","I am fine, thank you."],["See you tomorrow.","Bye, take care."]]],
["About me",[["What is your name?","My name is Asha."],["Where are you from?","I am from India."],["How old are you?","I am twenty years old."]]],
["My family",[["Who is she?","She is my mother."],["Do you have a brother?","Yes, I have one brother."],["Where is your father?","He is at work."]]],
["Food",[["Are you hungry?","Yes, I am very hungry."],["What do you want to eat?","I want rice and dal."],["Do you like fruit?","Yes, I like mangoes."]]],
["Time",[["What time is it?","It is nine o'clock."],["What day is today?","Today is Monday."],["When do you sleep?","I sleep at ten."]]],
["My home",[["Where do you live?","I live in a small house."],["Where is the kitchen?","It is on the left."],["Is your room big?","No, it is small."]]],
["Colours and clothes",[["What colour is your shirt?","My shirt is blue."],["Do you like this dress?","Yes, it is pretty."],["Where are my shoes?","They are near the door."]]],
["Weather",[["How is the weather?","It is very hot today."],["Is it raining?","Yes, take an umbrella."],["Do you like winter?","Yes, I love cool days."]]],
["Feelings",[["Are you okay?","I am a little tired."],["Why are you happy?","I passed my exam."],["Do you need help?","Yes, please help me."]]],
["At school",[["What are you studying?","I am studying English."],["Is this your book?","Yes, it is mine."],["Who is your teacher?","Mr. Rao is my teacher."]]],
["Morning routine",[["When do you wake up?","I usually wake up at six."],["What do you do after that?","I brush my teeth and have tea."],["How do you go to work?","I go to work by bus."]]],
["Shopping",[["Can I help you?","I am looking for a blue shirt."],["What size do you need?","I need a medium size."],["Can I pay by phone?","Yes, you can scan this code."]]],
["Travel",[["Where are you going?","I am going to Mumbai."],["When does the train leave?","It leaves at half past seven."],["Is this seat free?","Yes, please sit down."]]],
["Health",[["How long have you had a cough?","I have had it for three days."],["Did you take any medicine?","No, I have not taken any."],["What did the doctor say?","She told me to rest."]]],
["Weekend plans",[["What are you doing on Sunday?","I am going to visit my friend."],["Would you like to come?","Sure, I would love to."],["Where shall we meet?","Let us meet at the park."]]],
["The past",[["What did you do yesterday?","I cleaned my house."],["Did you watch the match?","No, I was too busy."],["How was your trip?","It was long but fun."]]],
["Phone calls",[["May I speak to Ravi?","Sorry, he is not available."],["Can I take a message?","Please ask him to call me back."],["Can you hear me?","Your voice is breaking up."]]],
["Cooking",[["What are you making?","I am making vegetable curry."],["Does it need more salt?","Yes, add a little more."],["Who taught you to cook?","My grandmother taught me."]]],
["Hobbies",[["What do you do in your free time?","I enjoy reading and drawing."],["Can you swim?","No, but I want to learn."],["How often do you play cricket?","I play twice a week."]]],
["Directions",[["Excuse me, where is the hospital?","Take the second road on the right."],["How far is it?","It is about ten minutes on foot."],["Can I get an auto here?","Yes, the stand is over there."]]],
["Job interview",[["Tell me about yourself.","I am a hardworking and curious person."],["Why do you want this job?","I want to learn and grow here."],["What are your strengths?","I am patient and I learn quickly."]]],
["Office meetings",[["Could you give us an update?","We have completed most of the work."],["Is there any problem?","We may need two more days."],["Can you handle that?","Yes, I will take care of it."]]],
["Giving opinions",[["What do you think about this plan?","I think it could work well."],["Do you agree?","I agree, but it may be expensive."],["What would you suggest?","We should start with a small test."]]],
["Solving problems",[["What seems to be the problem?","My order has not arrived yet."],["Could you share the order number?","Certainly, I will send it now."],["Would you like a refund?","I would prefer a replacement."]]],
["Polite requests",[["Would you mind closing the window?","Not at all, I will close it."],["Could I borrow your pen?","Of course, here you go."],["Could you speak more slowly?","Sure, I will slow down."]]],
["Making apologies",[["Why are you late?","I am sorry, I was stuck in traffic."],["Did you forget our call?","I apologise, it slipped my mind."],["Can we meet another day?","Would Friday work for you?"]]],
["News and events",[["Did you hear the news?","No, what happened?"],["Are you going to the festival?","I would not miss it."],["How was the wedding?","It was wonderful to see everyone."]]],
["Technology",[["Why is your phone not working?","The battery has run out."],["Have you updated the app?","Not yet, I will do it tonight."],["Can you send me the file?","I have just emailed it to you."]]],
["Future goals",[["Where do you see yourself in five years?","I hope to run my own business."],["What if it does not work?","I will learn from it and try again."],["Why is English important to you?","It will help me find better work."]]],
["Storytelling",[["What was your best day?","The day I got my first job."],["How did you feel?","I could not believe it."],["What did your family do?","They were so proud that they cooked a feast."]]]
];

const plusHome = home;
home = function () {
  plusHome();
  const n = me().day || 0;
  const label = n < days.length ? "\uD83D\uDCC5 Day " + (n + 1) + ": " + days[n][0] : "All " + days.length + " days done!";
  const btn = add("button", label, "primary");
  btn.disabled = n >= days.length;
  btn.onclick = () => daily(n, 0);
  $("screen").querySelector("h1").after(btn);
};

// Three rounds: learn, choose the reply, build the reply
function daily(n, step) {
  clear();
  if (step === 9) return finishDay(n);
  const [title, pairs] = days[n];
  const [question, reply] = pairs[step % 3];
  const level = n < 10 ? "Basic" : n < 20 ? "Intermediate" : "Advanced";
  add("p", level + ", day " + (n + 1) + ": " + title);
  add("p", question, "card");
  add("button", "\uD83D\uDD0A Hear it").onclick = () => speak(question);
  const next = () => add("button", "Next", "primary").onclick = () => daily(n, step + 1);

  if (step < 3) {
    add("h2", "Learn the reply");
    add("p", reply, "word");
    add("button", "\uD83D\uDD0A Hear the reply").onclick = () => speak(reply);
    sayIt(reply);
    next();
  } else if (step < 6) {
    add("h2", "Choose the reply");
    const others = shuffle(pairs.map(p => p[1]).filter(r => r !== reply));
    shuffle([reply, others[0]]).forEach(text => {
      const btn = add("button", text);
      btn.onclick = () => {
        btn.disabled = true;
        btn.classList.add(text === reply ? "right" : "wrong");
        if (text === reply) next();
      };
    });
  } else {
    add("h2", "Build the reply");
    const line = add("div", "", "card line");
    const bank = add("div", "");
    shuffle(reply.split(" ")).forEach(text => {
      const tile = add("button", text, "tile", bank);
      tile.onclick = () => (tile.parentElement === bank ? line : bank).appendChild(tile);
    });
    const result = add("p", "");
    const check = add("button", "Check", "primary");
    check.onclick = () => {
      if ([...line.children].map(t => t.textContent).join(" ") !== reply) return result.textContent = "Not yet. Try another order.";
      check.remove();
      result.textContent = "Correct!";
      speak(reply);
      next();
    };
  }
  add("button", "Quit").onclick = home;
}

function finishDay(n) {
  const data = me();
  data.day = Math.max(data.day || 0, n + 1);
  keep(data);
  if (save.lastDay !== dayName()) {
    save.streak = save.lastDay === dayName(1) ? save.streak + 1 : 1;
    save.lastDay = dayName();
  }
  save.xp += 20;
  store();
  clear();
  add("h1", "Day " + (n + 1) + " complete! \uD83C\uDF80");
  add("button", "Continue", "primary").onclick = home;
}