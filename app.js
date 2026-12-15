(function () {
  "use strict";

  // Answers live only in localStorage on this phone. Nothing is sent anywhere.

  const STORAGE_KEY = "gentle-confession.v1";

  // Saturday, December 19, 2026 at 8 AM.
  const CONFESSION_END = new Date(2026, 11, 19, 23, 59, 59, 999);

  const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];

  const DAYS = [
    {
      id: "monday",
      name: "Monday",
      jsDay: 1,
      questions: [
        { ask: "Did I put anything before God?", tell: "I put something before God." },
        { ask: "Did I use God's name in a bad way?", tell: "I used God's name in a bad way." },
        { ask: "Pride: Did I act like I'm better than others?", tell: "Pride. I acted like I am better than others." },
      ],
    },
    {
      id: "tuesday",
      name: "Tuesday",
      jsDay: 2,
      questions: [
        { ask: "Did I miss Mass on purpose?", tell: "I missed Mass on purpose." },
        { ask: "Did I disobey or disrespect my parents?", tell: "I disobeyed or disrespected my parents." },
        { ask: "Sloth: Was I lazy with work, chores or prayer?", tell: "Sloth. I was lazy with work, chores, or prayer." },
      ],
    },
    {
      id: "wednesday",
      name: "Wednesday",
      jsDay: 3,
      questions: [
        { ask: "Did I hit, yell at or hurt anyone?", tell: "I hit, yelled at, or hurt someone." },
        { ask: "Anger: Did I stay mad or want revenge?", tell: "Anger. I stayed mad or wanted revenge." },
        { ask: "Lust: Did I do touching or looking that I know is wrong?", tell: "Lust. I did touching or looking that I know is wrong." },
      ],
    },
    {
      id: "thursday",
      name: "Thursday",
      jsDay: 4,
      questions: [
        { ask: "Did I take something that is not mine?", tell: "I took something that is not mine." },
        { ask: "Did I lie or say mean things about someone?", tell: "I lied or said mean things about someone." },
        { ask: "Greed: Did I want too much stuff or not share?", tell: "Greed. I wanted too much stuff or did not share." },
      ],
    },
    {
      id: "friday",
      name: "Friday",
      jsDay: 5,
      questions: [
        { ask: "Did I keep bad thoughts on purpose?", tell: "I kept bad thoughts on purpose." },
        { ask: "Envy: Did I get upset wanting what others have?", tell: "Envy. I got upset wanting what others have." },
        { ask: "Gluttony: Did I eat or drink way too much?", tell: "Gluttony. I ate or drank way too much." },
      ],
    },
  ];

  const ACT_OF_CONTRITION = [
    "My God,",
    "I am sorry for my sins with all my heart.",
    "In choosing to do wrong",
    "and failing to do good,",
    "I have sinned against you",
    "whom I should love above all things.",
    "I firmly intend, with your help,",
    "to do penance,",
    "to sin no more,",
    "and to avoid whatever leads me to sin.",
    "Our Savior Jesus Christ",
    "suffered and died for us.",
    "In his name, my God, have mercy.",
    "Amen.",
  ].join("\n");

  const PRACTICE_STEPS = [
    { emoji: "🙏", title: "Wait your turn and pray quietly." },
    { emoji: "🚪", title: "Go in, kneel or sit (behind the screen or face to face, your choice)." },
    { emoji: "✝️", title: "Make the Sign of the Cross." },
    {
      emoji: "💬",
      title: "Say “Bless me Father, for I have sinned. It has been ___ since my last confession.”",
      help: "The blank is a time, like one week or one month.",
    },
    { emoji: "📋", title: "Tell your sins from your list." },
    { emoji: "🤍", title: "Say “For these and all my sins, I am sorry.”" },
    { emoji: "👂", title: "Listen to the priest's advice and remember your penance." },
    { emoji: "📖", title: "Say the Act of Contrition.", prayer: true },
    { emoji: "🕊️", title: "The priest says the prayer of absolution, you can say “Amen.”" },
    { emoji: "🤝", title: "Say “Thank you, Father,” and leave." },
    { emoji: "⭐", title: "Do your penance right away." },
  ];

  const STAR_PATH = "M32 4.5 39.8 22.2 58.8 23.6 44.2 36.2 48.8 54.6 32 44.6 15.2 54.6 19.8 36.2 5.2 23.6 24.2 22.2 Z";

  const KIND_LINE = "Thank you for being honest.";
  const DAY_PRAISE = "Great job, Mathew! God loves you.";
  const ORDER_PRAISE = "You know how to go to confession!";
  const PRIVACY_NOTE = "Your answers stay only on this phone.";

  const app = document.getElementById("app");
  let state = loadState();
  let screen = landingScreen();
  let lastKey = "";
  let storageOk = true;

  function h(tag, props, ...children) {
    const node = document.createElement(tag);
    if (props) {
      for (const [key, value] of Object.entries(props)) {
        if (value == null || value === false) continue;
        if (key === "class") node.className = value;
        else if (key === "onClick") node.addEventListener("click", value);
        else node.setAttribute(key, value === true ? "true" : String(value));
      }
    }
    if (tag === "button" && !node.hasAttribute("type")) node.type = "button";
    appendChildren(node, children);
    return node;
  }

  function appendChildren(node, children) {
    for (const child of children) {
      if (Array.isArray(child)) appendChildren(node, child);
      else if (child == null || child === false) continue;
      else node.append(child instanceof Node ? child : document.createTextNode(String(child)));
    }
  }

  function starSvg(filled, className) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 64 64");
    svg.setAttribute("class", className || (filled ? "star-icon on" : "star-icon"));
    svg.setAttribute("aria-hidden", "true");
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", STAR_PATH);
    path.setAttribute("fill", filled ? "currentColor" : "none");
    path.setAttribute("stroke", "currentColor");
    path.setAttribute("stroke-width", filled ? "1.5" : "3.5");
    path.setAttribute("stroke-linejoin", "round");
    svg.append(path);
    return svg;
  }

  function defaultState() {
    const days = {};
    for (const day of DAYS) {
      days[day.id] = { answers: [null, null, null], completed: false };
    }
    return { days, practice: { walkthrough: false, order: false } };
  }

  function normalize(raw) {
    const base = defaultState();
    if (!raw || typeof raw !== "object") return base;
    for (const day of DAYS) {
      const src = raw.days && raw.days[day.id];
      if (!src) continue;
      const incoming = Array.isArray(src.answers) ? src.answers.slice(0, 3) : [];
      while (incoming.length < 3) incoming.push(null);
      base.days[day.id] = {
        answers: incoming.map((answer) => (answer === true || answer === false ? answer : null)),
        completed: src.completed === true,
      };
    }
    if (raw.practice && typeof raw.practice === "object") {
      base.practice.walkthrough = raw.practice.walkthrough === true;
      base.practice.order = raw.practice.order === true;
    }
    return base;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      return normalize(JSON.parse(raw));
    } catch (err) {
      storageOk = false;
      return defaultState();
    }
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      storageOk = true;
    } catch (err) {
      storageOk = false;
    }
  }

  function today() {
    return new Date();
  }

  function formatDate(date) {
    return WEEKDAYS[date.getDay()] + ", " + MONTHS[date.getMonth()] + " " + date.getDate() + ", " + date.getFullYear();
  }

  function inPrepWindow(date) {
    return date.getTime() <= CONFESSION_END.getTime();
  }

  function dayById(id) {
    return DAYS.find((day) => day.id === id);
  }

  function todayRecord(date) {
    return DAYS.find((day) => day.jsDay === date.getDay()) || null;
  }

  function landingScreen() {
    const day = today().getDay();
    if (day === 0) return { name: "rest", landing: true };
    if (day === 6) return { name: "confession", landing: true };
    return { name: "home" };
  }

  function countAnswered(id) {
    return state.days[id].answers.filter((answer) => answer === true || answer === false).length;
  }

  function firstUnanswered(id) {
    return state.days[id].answers.findIndex((answer) => answer == null);
  }

  function phaseOf(id) {
    const completed = state.days[id].completed;
    const count = countAnswered(id);
    if (completed && count === 0) return "cleared";
    if (completed) return "done";
    if (count === 0) return "new";
    if (firstUnanswered(id) === -1) return "almost";
    return "partial";
  }

  function yesItems() {
    const items = [];
    for (const day of DAYS) {
      day.questions.forEach((question, index) => {
        if (state.days[day.id].answers[index] === true) items.push(question.tell);
      });
    }
    return items;
  }

  function shuffleIds() {
    const ids = PRACTICE_STEPS.map((_, index) => index);
    for (let i = ids.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const swap = ids[i];
      ids[i] = ids[j];
      ids[j] = swap;
    }
    const alreadyOrdered = ids.every((id, index) => id === index);
    if (alreadyOrdered) {
      const swap = ids[0];
      ids[0] = ids[1];
      ids[1] = swap;
    }
    return ids;
  }

  function newOrderScreen() {
    return { name: "order", remaining: shuffleIds(), locked: [], wrongId: null, wrongNonce: 0 };
  }

  function go(next) {
    screen = next;
    render();
  }

  function goHome() {
    go(landingScreen());
  }

  function announce(message) {
    const live = document.getElementById("live");
    if (!live) return;
    live.textContent = "";
    requestAnimationFrame(() => {
      live.textContent = message;
    });
  }

  function screenKey(value) {
    if (value.name === "question" || value.name === "thanks") return value.name + ":" + value.dayId + ":" + value.index;
    if (value.name === "done" || value.name === "restart") return value.name + ":" + value.dayId;
    if (value.name === "walk") return "walk:" + value.step;
    return value.name;
  }

  function documentTitle(value) {
    if (value.name === "question" || value.name === "thanks") {
      const day = dayById(value.dayId);
      return day.name + ", " + (value.index + 1) + " of 3";
    }
    if (value.name === "done") return DAY_PRAISE;
    if (value.name === "confession") return confessionHeading(today());
    if (value.name === "rest") return "Rest day";
    if (value.name === "walk") return (value.step + 1) + " of " + PRACTICE_STEPS.length;
    if (value.name === "walk-done") return "You walked through every step.";
    if (value.name === "order") return "Tap the next step";
    if (value.name === "order-done") return ORDER_PRAISE;
    if (value.name === "clear") return "Clear your list?";
    if (value.name === "restart") return value.dayId === todayRecord(today())?.id ? "Start over today?" : "Start this day over?";
    if (value.name === "install") return "Add to Home Screen";
    return "Gentle Confession";
  }

  function render() {
    const key = screenKey(screen);
    const keepScroll = key === lastKey;
    const y = window.scrollY;
    app.dataset.screen = screen.name;
    if (screen.dayId) app.dataset.day = screen.dayId;
    else delete app.dataset.day;
    document.title = documentTitle(screen);
    app.replaceChildren(build());
    if (keepScroll) {
      window.scrollTo(0, y);
    } else {
      lastKey = key;
      window.scrollTo(0, 0);
      const heading = app.querySelector("h1");
      if (heading) {
        heading.setAttribute("tabindex", "-1");
        heading.focus({ preventScroll: true });
      }
    }
  }

  function build() {
    switch (screen.name) {
      case "home": return viewHome();
      case "rest": return viewRest();
      case "question": return viewQuestion();
      case "thanks": return viewThanks();
      case "done": return viewDone();
      case "confession": return viewConfession();
      case "walk": return viewWalk();
      case "walk-done": return viewWalkDone();
      case "order": return viewOrder();
      case "order-done": return viewOrderDone();
      case "install": return viewInstall();
      case "clear": return viewClear();
      case "restart": return viewRestart();
      default: return viewHome();
    }
  }

  function showHomeButton() {
    if (screen.name === "home") return false;
    if (screen.name === "rest" && screen.landing) return false;
    if (screen.name === "confession" && screen.landing) return false;
    return true;
  }

  function frame(nodes) {
    return h("div", { class: "wrap" }, showHomeButton() ? homeButton() : null, nodes, footer());
  }

  function homeButton() {
    return h("button", { class: "home-btn", onClick: goHome }, "Home");
  }

  function footer() {
    const bits = [h("p", { class: "note" }, PRIVACY_NOTE)];
    if (!storageOk) {
      bits.push(h("p", { class: "note" }, "This phone could not save just now. If you close the app, these answers may not stay."));
    }
    return bits;
  }

  function reward(celebrate) {
    return h("div", { class: celebrate ? "reward-wrap celebrate" : "reward-wrap" },
      starSvg(true, "reward-star"),
      h("span", { class: "sr-only" }, "Gold star")
    );
  }

  function progressBits(index, total) {
    const dots = [];
    for (let i = 0; i < total; i += 1) {
      dots.push(h("span", { class: i <= index ? "dot on" : "dot" }));
    }
    return [
      h("p", { class: "progress" }, (index + 1) + " of " + total),
      h("div", { class: "dots", "aria-hidden": "true" }, dots),
    ];
  }

  function statusBits(isToday, done) {
    const bits = [];
    if (isToday) bits.push("Today");
    bits.push(done ? "Done" : "Ready");
    return bits;
  }

  function starButton(label, done, isToday, onClick) {
    const bits = statusBits(isToday, done);
    return h("button", {
      class: "day-btn" + (isToday ? " is-today" : ""),
      "aria-label": label + ", " + bits.join(", "),
      onClick,
    },
      h("span", { class: "day-name" }, label),
      h("span", { class: "day-meta" },
        starSvg(done),
        h("span", null, bits.join(" · "))
      )
    );
  }

  function dayButtons() {
    const date = today();
    const rows = DAYS.map((day) => starButton(
      day.name,
      state.days[day.id].completed,
      date.getDay() === day.jsDay,
      () => openDay(day.id)
    ));
    const saturdayToday = date.getDay() === 6;
    rows.push(h("button", {
      class: "day-btn" + (saturdayToday ? " is-today" : ""),
      "aria-label": "Saturday confession" + (saturdayToday ? ", Today" : ""),
      onClick: () => go({ name: "confession", landing: saturdayToday }),
    },
      h("span", { class: "day-name" }, "Saturday"),
      h("span", { class: "day-meta" }, h("span", null, saturdayToday ? "Today" : "Confession"))
    ));
    return h("section", null, h("h2", null, "Your stars"), rows);
  }

  function practiceButtons() {
    return h("section", null,
      h("h2", null, "Practice"),
      starButton("Walk through the steps", state.practice.walkthrough, false, () => go({ name: "walk", step: 0 })),
      starButton("Put the steps in order", state.practice.order, false, () => go(newOrderScreen()))
    );
  }

  function extraButtons() {
    return [
      h("button", { class: "quiet-btn", onClick: () => go({ name: "install" }) }, "Add to Home Screen"),
      h("button", { class: "quiet-btn", onClick: () => go({ name: "clear", backName: screen.name, backLanding: !!screen.landing }) }, "Clear my list"),
    ];
  }

  function appointmentLine(date) {
    if (!inPrepWindow(date)) return null;
    if (date.getDay() === 6) return "Saturday, December 19, 2026.";
    return "Confession is Saturday, December 19 at 8 AM.";
  }

  function openDay(id) {
    if (state.days[id].completed) {
      go({ name: "done", dayId: id, celebrate: false });
      return;
    }
    const index = firstUnanswered(id);
    if (index === -1) {
      go({ name: "thanks", dayId: id, index: 2 });
      return;
    }
    go({ name: "question", dayId: id, index });
  }

  function viewHome() {
    const date = today();
    const record = todayRecord(date);
    const line = appointmentLine(date);
    const top = [
      h("h1", null, "Hello, Mathew"),
      h("p", { class: "lede" }, "Today is " + formatDate(date) + "."),
      line ? h("p", { class: "appointment" }, line) : null,
    ];
    if (record) top.push(todayCard(record));
    return frame([top, dayButtons(), practiceButtons(), extraButtons()]);
  }

  function todayCard(record) {
    const phase = phaseOf(record.id);
    if (phase === "done" || phase === "cleared") {
      return [
        reward(false),
        h("p", { class: "lede" }, DAY_PRAISE),
        h("p", null, phase === "cleared"
          ? "You finished " + record.name + ". Your list is cleared. Your star stays."
          : "You finished " + record.name + "."),
        h("button", { class: "quiet-btn", onClick: () => go({ name: "restart", dayId: record.id }) }, restartLabel(record.id)),
      ];
    }
    const label = phase === "new" ? "Start " + record.name : "Continue " + record.name;
    const hint = phase === "partial"
      ? "You are on question " + (firstUnanswered(record.id) + 1) + " of 3."
      : phase === "almost"
        ? "You can finish " + record.name + "."
        : null;
    return [
      hint ? h("p", null, hint) : null,
      h("button", { class: "cta", onClick: () => openDay(record.id) }, label),
    ];
  }

  function viewRest() {
    const date = today();
    const line = appointmentLine(date);
    return frame([
      h("h1", null, "Rest day"),
      h("p", { class: "lede" }, "Sunday is a quiet day. You can rest."),
      h("p", null, "You can practice, or tap a day you want to do."),
      line ? h("p", { class: "appointment" }, line) : null,
      dayButtons(),
      practiceButtons(),
      extraButtons(),
    ]);
  }

  function confessionHeading(date) {
    if (date.getDay() === 6) return "Today at 8 AM is confession.";
    if (inPrepWindow(date)) return "Saturday at 8 AM is confession.";
    return "Saturday is confession day.";
  }

  function viewConfession() {
    const date = today();
    const items = yesItems();
    const list = items.length
      ? h("ol", { class: "tell-list" }, items.map((item) => h("li", null, item)))
      : h("p", { class: "lede" }, "You have no yes answers. You can still go. God loves you.");
    return frame([
      h("h1", null, confessionHeading(date)),
      appointmentLine(date) && date.getDay() === 6 ? h("p", { class: "appointment" }, appointmentLine(date)) : null,
      date.getDay() !== 6 && inPrepWindow(date) ? h("p", { class: "appointment" }, "Saturday, December 19, 2026.") : null,
      h("h2", null, "Your yes answers"),
      items.length ? h("p", null, "Read these to the priest.") : null,
      list,
      h("h2", null, "Act of Contrition"),
      h("p", { class: "prayer" }, ACT_OF_CONTRITION),
      h("h2", null, "Calm steps"),
      h("ol", { class: "step-list" }, [
        h("li", null, "Go in."),
        h("li", null, "Make the Sign of the Cross."),
        h("li", null, "Say “Bless me Father, for I have sinned. This is my first confession.” or “It has been ___ since my last confession.”"),
        h("li", null, "Read your list."),
        h("li", null, "Listen."),
        h("li", null, "Say the Act of Contrition."),
        h("li", null, "Thank the priest."),
      ]),
      h("p", { class: "help" }, "The blank is a time, like one week or one month."),
      dayButtons(),
      practiceButtons(),
      extraButtons(),
    ]);
  }

  function viewQuestion() {
    const day = dayById(screen.dayId);
    const question = day.questions[screen.index];
    return frame([
      h("p", { class: "kicker" }, day.name),
      progressBits(screen.index, day.questions.length),
      h("h1", { class: "question" }, question.ask),
      h("button", { class: "choice", onClick: () => choose(true) }, "Yes"),
      h("button", { class: "choice no", onClick: () => choose(false) }, "No"),
    ]);
  }

  function choose(value) {
    state.days[screen.dayId].answers[screen.index] = value;
    save();
    go({ name: "thanks", dayId: screen.dayId, index: screen.index });
  }

  function viewThanks() {
    const day = dayById(screen.dayId);
    const question = day.questions[screen.index];
    const saidYes = state.days[screen.dayId].answers[screen.index] === true;
    const last = screen.index === day.questions.length - 1;
    return frame([
      h("p", { class: "kicker" }, day.name),
      progressBits(screen.index, day.questions.length),
      h("h1", null, KIND_LINE),
      h("p", { class: "said" }, saidYes ? "You said Yes." : "You said No."),
      h("p", { class: "recall" }, question.ask),
      h("button", { class: "cta", onClick: () => advance() }, last ? "Finish" : "Next"),
      h("button", { class: "quiet-btn", onClick: () => go({ name: "question", dayId: screen.dayId, index: screen.index }) }, "Change answer"),
    ]);
  }

  function advance() {
    const day = dayById(screen.dayId);
    if (screen.index < day.questions.length - 1) {
      go({ name: "question", dayId: screen.dayId, index: screen.index + 1 });
      return;
    }
    state.days[screen.dayId].completed = true;
    save();
    go({ name: "done", dayId: screen.dayId, celebrate: true });
  }

  function restartLabel(dayId) {
    const record = todayRecord(today());
    if (record && record.id === dayId) return "Start over today";
    return "Start this day over";
  }

  function viewDone() {
    const day = dayById(screen.dayId);
    const cleared = phaseOf(day.id) === "cleared";
    return frame([
      reward(!!screen.celebrate),
      h("h1", null, DAY_PRAISE),
      h("p", { class: "lede" }, cleared
        ? "You finished " + day.name + ". Your list is cleared. Your star stays."
        : "You finished " + day.name + "."),
      dayButtons(),
      practiceButtons(),
      h("button", { class: "quiet-btn", onClick: () => go({ name: "restart", dayId: day.id }) }, restartLabel(day.id)),
    ]);
  }

  function viewRestart() {
    const day = dayById(screen.dayId);
    const todayLabel = restartLabel(day.id);
    return frame([
      h("h1", null, todayLabel + "?"),
      h("p", null, "This clears " + day.name + "’s answers. You can earn the star again."),
      h("button", { class: "cta", onClick: () => go({ name: "done", dayId: day.id, celebrate: false }) }, "Keep my answers"),
      h("button", { class: "quiet-btn", onClick: () => confirmRestart() }, todayLabel),
    ]);
  }

  function confirmRestart() {
    state.days[screen.dayId] = { answers: [null, null, null], completed: false };
    save();
    go({ name: "question", dayId: screen.dayId, index: 0 });
  }

  function viewWalk() {
    const step = PRACTICE_STEPS[screen.step];
    const last = screen.step === PRACTICE_STEPS.length - 1;
    return frame([
      h("p", { class: "kicker" }, "Practice"),
      progressBits(screen.step, PRACTICE_STEPS.length),
      h("div", { class: "emoji", "aria-hidden": "true" }, step.emoji),
      h("h1", null, step.title),
      step.help ? h("p", { class: "help" }, step.help) : null,
      step.prayer ? h("p", { class: "prayer" }, ACT_OF_CONTRITION) : null,
      h("button", {
        class: "cta",
        onClick: () => {
          if (last) finishWalk();
          else go({ name: "walk", step: screen.step + 1 });
        },
      }, last ? "Finish" : "Next"),
      screen.step > 0
        ? h("button", { class: "quiet-btn", onClick: () => go({ name: "walk", step: screen.step - 1 }) }, "Back")
        : null,
    ]);
  }

  function finishWalk() {
    state.practice.walkthrough = true;
    save();
    go({ name: "walk-done", celebrate: true });
  }

  function viewWalkDone() {
    return frame([
      reward(!!screen.celebrate),
      h("h1", null, "You walked through every step."),
      h("p", null, "You can put them in order when you want."),
      practiceButtons(),
      dayButtons(),
      h("button", { class: "quiet-btn", onClick: () => go({ name: "walk", step: 0 }) }, "Do it again"),
    ]);
  }

  function viewOrder() {
    const nextNumber = screen.locked.length + 1;
    const wrong = screen.wrongId != null;
    const locked = screen.locked.map((id, index) => h("li", null,
      h("span", { class: "check", "aria-hidden": "true" }, "✓"),
      h("span", { class: "sr-only" }, "Correct. Step " + (index + 1) + " locked in."),
      h("span", null, PRACTICE_STEPS[id].title)
    ));
    const cards = screen.remaining.map((id) => {
      const shaking = wrong && screen.wrongId === id;
      return h("button", {
        class: shaking ? "card-btn shake" : "card-btn",
        onClick: () => tapOrder(id),
      }, PRACTICE_STEPS[id].title);
    });
    return frame([
      h("p", { class: "kicker" }, "Practice"),
      h("h1", null, "Tap the next step"),
      h("p", null, "Start with the first thing you do. A wrong tap is okay."),
      h("p", { class: "progress" }, nextNumber + " of " + PRACTICE_STEPS.length),
      h("p", { class: "feedback", "aria-hidden": "true" }, wrong ? "Try another one" : ""),
      screen.locked.length
        ? h("section", null, h("h2", null, "Your order"), h("ol", { class: "locked-list" }, locked))
        : null,
      h("h2", { class: "sr-only" }, "Steps left"),
      cards,
    ]);
  }

  function tapOrder(id) {
    const expected = screen.locked.length;
    if (id === expected) {
      const locked = screen.locked.concat(id);
      const remaining = screen.remaining.filter((stepId) => stepId !== id);
      announce("Locked in.");
      if (locked.length === PRACTICE_STEPS.length) {
        state.practice.order = true;
        save();
        go({ name: "order-done", celebrate: true });
        return;
      }
      go({ name: "order", remaining, locked, wrongId: null, wrongNonce: 0 });
      return;
    }
    announce("Try another one");
    go({
      name: "order",
      remaining: screen.remaining.slice(),
      locked: screen.locked.slice(),
      wrongId: id,
      wrongNonce: (screen.wrongNonce || 0) + 1,
    });
  }

  function viewOrderDone() {
    return frame([
      reward(!!screen.celebrate),
      h("h1", null, ORDER_PRAISE),
      h("p", null, "Your practice star stays on this phone."),
      dayButtons(),
      practiceButtons(),
      h("button", { class: "quiet-btn", onClick: () => go(newOrderScreen()) }, "Practice again"),
    ]);
  }

  function viewInstall() {
    const standalone = window.navigator.standalone === true
      || window.matchMedia("(display-mode: standalone)").matches;
    if (standalone) {
      return frame([
        h("h1", null, "This is on your Home Screen"),
        h("p", null, "You can open Gentle Confession from your icon."),
        h("p", null, "After it has opened once online, it can work offline."),
      ]);
    }
    const icon = shareIcon();
    return frame([
      h("h1", null, "Add to Home Screen"),
      h("p", null, "On your iPhone, in Safari:"),
      h("div", { class: "share-fig", "aria-hidden": "true" }, icon),
      h("ol", { class: "step-help" }, [
        h("li", null, "Open this page in Safari."),
        h("li", null, "Tap the Share button. It is a square with an arrow pointing up."),
        h("li", null, "Scroll in the share menu and tap Add to Home Screen."),
        h("li", null, "Tap Add."),
      ]),
      h("p", null, "Then open Gentle Confession from the icon. It can work offline after you have opened it once."),
    ]);
  }

  function shareIcon() {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 64 64");
    svg.setAttribute("aria-hidden", "true");
    const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    rect.setAttribute("x", "14");
    rect.setAttribute("y", "26");
    rect.setAttribute("width", "36");
    rect.setAttribute("height", "28");
    rect.setAttribute("rx", "6");
    rect.setAttribute("fill", "none");
    rect.setAttribute("stroke", "currentColor");
    rect.setAttribute("stroke-width", "3");
    const stem = document.createElementNS("http://www.w3.org/2000/svg", "path");
    stem.setAttribute("d", "M32 8 V38");
    stem.setAttribute("fill", "none");
    stem.setAttribute("stroke", "currentColor");
    stem.setAttribute("stroke-width", "3");
    stem.setAttribute("stroke-linecap", "round");
    const head = document.createElementNS("http://www.w3.org/2000/svg", "path");
    head.setAttribute("d", "M21 18 L32 7 L43 18");
    head.setAttribute("fill", "none");
    head.setAttribute("stroke", "currentColor");
    head.setAttribute("stroke-width", "3");
    head.setAttribute("stroke-linecap", "round");
    head.setAttribute("stroke-linejoin", "round");
    svg.append(rect, stem, head);
    return svg;
  }

  function viewClear() {
    return frame([
      h("h1", null, "Clear your list?"),
      h("p", null, "This clears your yes and no answers on this phone. Your stars stay."),
      h("button", { class: "cta", onClick: () => restoreAfterClear() }, "Keep my list"),
      h("button", { class: "quiet-btn", onClick: () => confirmClear() }, "Clear the list"),
    ]);
  }

  function restoreAfterClear() {
    if (screen.backName === "confession") {
      go({ name: "confession", landing: !!screen.backLanding });
      return;
    }
    if (screen.backName === "rest") {
      go({ name: "rest", landing: !!screen.backLanding });
      return;
    }
    goHome();
  }

  function confirmClear() {
    for (const day of DAYS) {
      state.days[day.id].answers = [null, null, null];
    }
    save();
    restoreAfterClear();
  }

  function registerWorker() {
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }

  render();
  registerWorker();
})();
