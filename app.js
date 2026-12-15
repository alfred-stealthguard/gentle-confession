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

  // Simple words, one everyday example, and a "how do I know" hint for every question.
  // Nothing here tells Mathew what to answer. It only helps him understand and decide.
  const HELP = {
    monday: [
      {
        simple: "God should be the most important One in your life. This question asks if something else felt more important than God. It could be a game, a show, your phone, or something you wanted a lot.",
        example: "You always say a prayer before bed. Tonight you kept playing a video game and thought, “I will skip my prayer. The game is more important.”",
        check: "Think about this week. Was there a time when something felt more important than God? If a moment comes to mind, that is a Yes. If nothing comes to mind, that is a No.",
      },
      {
        simple: "God's name is special and holy. We say it with love and respect. This question asks if you used God's name or Jesus' name like a bad word, as a joke, or when you were mad.",
        example: "You bump your toe and shout God's name in a loud, angry way, not as a prayer.",
        check: "Think about this week. Did you say God's name or Jesus' name when you were mad, or just to be funny, and not to pray? If you can remember a time, that is a Yes. If not, that is a No.",
      },
      {
        simple: "Pride means thinking you are better than other people, and showing it. But God loves every person the same.",
        example: "You win a game and say to your friends, “You are so bad. I am way better than all of you.”",
        check: "Think about this week. Did you ever act like you were better than someone, or laugh at them to look big? If a moment comes to mind, that is a Yes. If not, that is a No.",
      },
    ],
    tuesday: [
      {
        simple: "On Sunday we go to Mass to say thank you to God together. “On purpose” means you could have gone, but you chose not to. If you were sick, or had no way to get there, that is different. That is not on purpose.",
        example: "Your family is leaving for Mass. You could go, but you hide in your room and say, “I just don't feel like it.”",
        check: "Think about the last Sundays. Was there a Mass you could have gone to, but you chose to skip? If yes, that is a Yes. If you were sick, or could not go, or you went, that is a No.",
      },
      {
        simple: "Parents and the grown-ups who take care of us help keep us safe. This question asks if you did not listen on purpose, or if you talked to them in a rude way.",
        example: "Mom says, “Please turn off the TV and start your homework.” You say “No!” in a loud, rude voice and keep watching.",
        check: "Think about this week. Did you ever not listen to a parent on purpose, or talk back in a rude way? If a moment comes to mind, that is a Yes. If not, that is a No.",
      },
      {
        simple: "Sloth means being lazy when you know you should do your job, your chores, or your prayers. It is not about being tired or sick. It is about not even wanting to try.",
        example: "It is your turn to wash the dishes. You leave them in the sink and go play, even though you know it is your job.",
        check: "Think about this week. Was there a job, a chore, or a prayer you did not do, just because you did not want to? If yes, that is a Yes. If you were tired or sick, that is different.",
      },
    ],
    wednesday: [
      {
        simple: "This question asks if you hurt someone. You can hurt a body by hitting or pushing. You can also hurt feelings by yelling or saying things that made someone cry.",
        example: "You are mad at your little brother, so you push him down, or you yell at him until he cries.",
        check: "Think about this week. Did you hit, push, or yell at anyone, or say something that hurt them? If a moment comes to mind, that is a Yes. If not, that is a No.",
      },
      {
        simple: "Everyone feels mad sometimes. Feeling mad is okay. It becomes a problem when we stay mad for a long time, or we want to get back at someone.",
        example: "A friend breaks your toy. A week later you are still mad, and you think, “I will break his toy too.”",
        check: "Think about this week. Did you stay mad at someone for a long time, or want to get them back? If yes, that is a Yes. If you got mad and it passed, that is a No.",
      },
      {
        simple: "Our bodies are a good gift from God, and they are private. This question is about touching, or looking at pictures or videos, in a way you already know is not okay. Some touching and looking is only for grown-ups who are married to each other. You do not need to say every detail. A few words are enough, and the priest has heard it all.",
        example: "You watch a picture or video on a screen that you know is not okay for you, and you keep watching anyway. If someone ever touched you in a way that felt wrong, that is not your fault. Please tell a grown-up you trust.",
        check: "Think about this week. Is there something you know was not okay, like something you watched or touched, that you wish you had not done? If yes, that is a Yes. If nothing comes to mind, that is a No. If it feels too private, you can tell the priest in a few short words.",
      },
    ],
    thursday: [
      {
        simple: "This question asks if you took something that belongs to someone else without asking, and did not give it back.",
        example: "You see your cousin's candy on the table. You put it in your pocket without asking.",
        check: "Think about this week. Did you take anything that was not yours, and keep it? If something comes to mind, that is a Yes. If not, that is a No.",
      },
      {
        simple: "Lying means saying something that is not true so someone believes it. Saying mean things about someone means talking badly about them to hurt them, even when they are not there.",
        example: "You break a cup and say, “It was not me.” Or you tell your friends something mean about another kid.",
        check: "Think about this week. Did you say something untrue to trick someone, or say something mean about a person? If a moment comes to mind, that is a Yes. If not, that is a No.",
      },
      {
        simple: "Greed means wanting more and more stuff, and not wanting to share, even when someone needs some.",
        example: "You have a lot of snacks. Your friend has none and is hungry. You hide yours so you do not have to share.",
        check: "Think about this week. Was there a time you wanted too much for yourself, or would not share when you could have? If yes, that is a Yes. If not, that is a No.",
      },
    ],
    friday: [
      {
        simple: "Thoughts pop into our heads that we did not ask for. That is okay, and it is not a sin. This question is only about when you choose to keep a bad thought, on purpose, and you like thinking it.",
        example: "You keep picturing ways to get back at someone, and you enjoy it, and you do not stop.",
        check: "Think about this week. Did a bad thought come, and you chose to keep it instead of letting it go? If yes, that is a Yes. If the thought came and you let it go, that is a No.",
      },
      {
        simple: "Envy means feeling upset because someone else has something you want. You may even wish they did not have it.",
        example: "Your friend gets a new bike. Instead of being happy for him, you feel upset and wish he did not have it.",
        check: "Think about this week. Did you feel upset or unhappy because of what someone else had? If a moment comes to mind, that is a Yes. If not, that is a No.",
      },
      {
        simple: "Gluttony means eating or drinking way too much, until you feel sick, when you know you have had enough. A big meal at a party or on a holiday is fine.",
        example: "There is a cake for everyone. You keep eating it even after your tummy hurts, and you eat everyone's share.",
        check: "Think about this week. Was there a time you ate or drank way too much, even when you knew you had enough? If yes, that is a Yes. If not, that is a No.",
      },
    ],
  };


  // v3 trial: each question is broken into small real-life yes/no questions from Mathew's own week.
  // If he says Yes to any real-life question, the question counts as Yes. No to all means No.
  const REAL = {
    monday: [
      [
        "Did I skip my prayers because I wanted to keep playing, watching, or using my phone?",
        "Did I get upset or angry when someone asked me to stop doing something I liked?",
        "Did I forget to thank God or pray because I was busy with other things?",
        "Is there something I care about more than spending time with God?",
      ],
      [
        "Did I say God's name or Jesus' name as a bad word when I was mad?",
        "Did I say God's name or Jesus' name as a joke, or just to be funny?",
        "Did I hear a friend or someone on a show say God's name in a bad way, and say it too?",
      ],
      [
        "Did I brag or say \"I am the best\" to show I am better than my friends?",
        "Did I laugh at someone who lost a game or made a mistake?",
        "Did I refuse to say sorry because I did not want to look wrong?",
        "Did I not want to listen to help or advice because I thought I knew better?",
      ],
    ],
    tuesday: [
      [
        "Did I skip Mass on Sunday because I wanted to play, watch, or sleep in?",
        "Did my family go to Mass while I chose to stay home, even though I could go?",
        "Did I complain or argue so I would not have to go to Mass?",
      ],
      [
        "Did I say \"No\" or not listen when my parents asked me to do something, like stop playing or start homework?",
        "Did I talk back to my parents in a rude or loud way?",
        "Did I roll my eyes, slam a door, or walk away when my parents talked to me?",
        "Did I keep doing something after my parents asked me to stop?",
      ],
      [
        "Did I skip my chores, like washing dishes or cleaning my room, because I wanted to play instead?",
        "Did I put off my homework or schoolwork and not do it?",
        "Did I skip my morning or bedtime prayers because I was lazy?",
        "Did I leave my things messy and let someone else clean up for me?",
      ],
    ],
    wednesday: [
      [
        "Did I hit, push, or kick my brother, sister, cousin, or friend?",
        "Did I yell at someone in my family or at school?",
        "Did I say something mean that made someone sad or cry?",
        "Did I break someone's toy or things on purpose to hurt them?",
      ],
      [
        "Did I stay mad at someone for a long time, even after the fight was over?",
        "Did I want to get back at someone who made me mad?",
        "Did I stop talking to a friend or family member because I was still mad?",
        "Did I wish something bad would happen to someone I was mad at?",
      ],
      [
        "Did I look at pictures or videos on purpose that I know are not okay for me?",
        "Did I keep looking when I saw something like that, instead of looking away?",
        "Did I look for things like that on a phone, tablet, or computer?",
        "Did I touch myself or someone else in a private way that I know is wrong?",
      ],
    ],
    thursday: [
      [
        "Did I take money, snacks, or something else that was not mine, without asking?",
        "Did I borrow something, like a toy or a pencil, and keep it or not give it back?",
        "Did I take something from a store or a friend's bag without paying or asking?",
        "Did I find something that belonged to someone else and keep it?",
      ],
      [
        "Did I tell a lie so I would not get in trouble?",
        "Did I say \"I didn't do it\" when I really did?",
        "Did I make up a story or an excuse that was not true?",
        "Did I say mean things about someone to my friends, at school, or online?",
      ],
      [
        "Did I want more toys, games, or stuff, even when I already had enough?",
        "Did I refuse to share my snacks, toys, or games with someone?",
        "Did I keep the best or the most for myself?",
        "Did I get upset when I had to give something back or share?",
      ],
    ],
    friday: [
      [
        "Did I keep thinking mean thoughts about someone on purpose?",
        "Did I keep thinking about ways to get back at someone, and enjoy it?",
        "Did I keep thinking about something I know is wrong, instead of letting it go?",
      ],
      [
        "Did I feel upset because a friend got a new toy, phone, or game that I wanted?",
        "Did I wish my friend did not have something good?",
        "Did I feel bad inside when someone else won or did well at school or in a game?",
        "Did I say something unkind about what someone else had?",
      ],
      [
        "Did I keep eating after I was full?",
        "Did I sneak food or eat a lot of snacks in secret?",
        "Did I eat or drink way too much until I felt sick?",
        "Did I eat someone else's share of food or treats?",
      ],
    ],
  };

  const SAFETY_LINE = "If someone ever touched you in a way that felt wrong, that is not your fault. Please tell a grown-up you trust.";
  const WEEK_LINE = "Let\u2019s think about your week.";

  // The talk-it-through helper. It runs fully on this phone: no internet, no accounts, nothing saved.
  const HELPER_HELLO = "Hi Mathew. I am a little helper on this phone. I am not a real person. I will never tell you what to answer. Your answer is yours. I can explain the question, give an example, or help you think. What would help?";
  const HELPER_REPLIES = [
    { id: "meaning", label: "What does that mean?" },
    { id: "example", label: "Give me an example" },
    { id: "check", label: "How do I know if it's a yes?" },
    { id: "unsure", label: "I'm not sure" },
  ];
  const READY_LABEL = "I'm ready to answer";

  const HELPER_TEXT = {
    unsure: "That is okay. Not being sure is a normal feeling. Take one slow breath. Then think about this week, one day at a time. You do not have to be perfect. You can also ask a parent, Sr Arlene, or the priest to help you think. And you can tell the priest, “I am not sure.” That is allowed.",
    decide: "I cannot choose for you, and I will not. Only you know your own week. But I can help you think. Here is a way to do it:",
    feelings: "It is okay to feel that way. Talking about it is brave. God loves you, and the priest is there to help you, not to scold you. Nothing here is a test.",
    safety: "I am sorry. If someone hurt you, or touched you in a way that felt wrong or scary, that is not your fault. Please tell a grown-up you trust today, like a parent, Sr Arlene, or a teacher.",
    ready: "Okay. Tap the green button when you are ready to answer. Or keep talking with me if you want. There is no rush.",
    thanks: "You are welcome. Take your time.",
    hello: "Hi Mathew. I am glad you are here. What would help you?",
    fallback: "I am not sure I understood that. I can explain the question, give an example, or help you think. Tap one of the buttons below, or try a few simple words.",
  };

  // Simple keyword matching. The order matters: the first match wins.
  const HELPER_INTENTS = [
    ["safety", /(touched me|hurt me|someone hurt|hit me|abuse|molest|scared of (him|her|someone)|made me do)/],
    ["decide", /(what should i (say|answer|pick|choose)|should i (say|answer|pick|choose)|tell me (the |what )?(answer|to answer)|just tell me|pick for me|choose for me|you (decide|choose|pick)|is it a (yes|no)\b|was it a (yes|no)\b|answer for me)/],
    ["ready", /(\bready\b|answer now|let me answer|go answer|i know my answer|i('| a)m done)/],
    ["unsure", /(not sure|unsure|don'?t know|dont know|confus|i'?m lost|stuck|can'?t (think|remember)|cannot (think|remember)|forgot|i forget|hard to say)/],
    ["example", /(example|for instance|show me|such as|like what|story)/],
    ["check", /(how (do|can|will|would) i know|how to know|yes or no|a yes|decide|think about|figure|remember)/],
    ["meaning", /(mean|explain|understand|what is|what'?s|what does|simple|easier|why|help)/],
    ["feelings", /(scared|afraid|nervous|worried|embarrass|ashamed|shy|guilty|sad|bad about|upset)/],
    ["thanks", /(thank)/],
    ["hello", /^(hi|hello|hey|good (morning|evening|afternoon))\b/],
  ];

  function matchIntent(text) {
    const clean = String(text || "").toLowerCase().replace(/[^a-z0-9' ]+/g, " ").replace(/\s+/g, " ").trim();
    if (!clean) return "fallback";
    for (const [id, pattern] of HELPER_INTENTS) {
      if (pattern.test(clean)) return id;
    }
    return "fallback";
  }

  function realCheckText(question) {
    if (!question.real) return question.check;
    const list = question.real.map((item, i) => (i + 1) + ") " + item).join(" ");
    return "Here are the small questions about your week: " + list + " If you think Yes to any of them, this question is a Yes. If you think No to all of them, this question is a No.";
  }

  function helperAnswer(intent, question) {
    switch (intent) {
      case "meaning": return ["In simple words: " + question.simple];
      case "example": return ["For example: " + question.example, "Does that help?"];
      case "check": return [realCheckText(question), "You get to decide. Either answer is okay."];
      case "decide": return [HELPER_TEXT.decide, realCheckText(question)];
      case "unsure":
      case "feelings":
      case "safety":
      case "ready":
      case "thanks":
      case "hello":
        return [HELPER_TEXT[intent]];
      default: return [HELPER_TEXT.fallback];
    }
  }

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

  for (const day of DAYS) {
    day.questions.forEach((question, index) => Object.assign(question, HELP[day.id][index]));
  }
  for (const day of DAYS) {
    day.questions.forEach((question, index) => { question.real = REAL[day.id][index]; });
  }

  function isSafetyQuestion(dayId, index) {
    return dayId === "wednesday" && index === 2;
  }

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
        else if (key === "onSubmit") node.addEventListener("submit", value);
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
      days[day.id] = { answers: [null, null, null], completed: false, subs: day.questions.map((question) => question.real.map(() => null)) };
    }
    return { days, practice: { walkthrough: false, order: false } };
  }

  // Real-life sub-answers are kept separately in day.subs[question] = [true/false/null, ...].
  // Old saves have no subs, and that is fine.
  function normalizeSubs(raw, day) {
    return day.questions.map((question, index) => {
      const len = question.real.length;
      const src = Array.isArray(raw) && Array.isArray(raw[index]) ? raw[index] : [];
      const out = [];
      for (let i = 0; i < len; i += 1) out.push(src[i] === true || src[i] === false ? src[i] : null);
      return out;
    });
  }

  function emptySubs(day) {
    return day.questions.map((question) => question.real.map(() => null));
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
        subs: normalizeSubs(src.subs, day),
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
    stopSpeaking();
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
    if (value.name === "real") return "real:" + value.dayId + ":" + value.index + ":" + value.sub;
    if (value.name === "question" || value.name === "thanks" || value.name === "understand" || value.name === "explain" || value.name === "helper") return value.name + ":" + value.dayId + ":" + value.index;
    if (value.name === "done" || value.name === "restart") return value.name + ":" + value.dayId;
    if (value.name === "walk") return "walk:" + value.step;
    return value.name;
  }

  function documentTitle(value) {
    if (value.name === "real") {
      const day = dayById(value.dayId);
      return day.name + ", question " + (value.index + 1) + " of 3, " + (value.sub + 1) + " of " + day.questions[value.index].real.length;
    }
    if (value.name === "question" || value.name === "thanks") {
      const day = dayById(value.dayId);
      return day.name + ", " + (value.index + 1) + " of 3";
    }
    if (value.name === "understand") return "Do you understand this question?";
    if (value.name === "explain") return "Let's make it simple";
    if (value.name === "helper") return "Talk it through";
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
    if (screen.name === "helper" && screen.scrollToReply) {
      const mine = app.querySelectorAll(".bubble.me");
      if (mine.length) {
        mine[mine.length - 1].scrollIntoView({ block: "start" });
        screen.scrollToReply = false;
        lastKey = key;
        return;
      }
    }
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

  // Start a question at its first real-life question. If he left in the middle, pick up where he stopped.
  function startScreen(dayId, index) {
    const subs = state.days[dayId].subs[index];
    const open = subs.findIndex((value) => value == null);
    return { name: "real", dayId, index, sub: open === -1 ? 0 : open };
  }

  function build() {
    switch (screen.name) {
      case "home": return viewHome();
      case "rest": return viewRest();
      case "understand": return viewUnderstand();
      case "explain": return viewExplain();
      case "helper": return viewHelper();
      case "real": return viewReal();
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
    go(startScreen(id, index));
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

  // v3 trial: one small real-life question at a time.
  function viewReal() {
    const day = dayById(screen.dayId);
    const question = day.questions[screen.index];
    const subs = question.real;
    const sub = Math.min(Math.max(screen.sub || 0, 0), subs.length - 1);
    const here = { name: "real", dayId: screen.dayId, index: screen.index, sub };
    const text = subs[sub];
    return frame([
      h("p", { class: "kicker" }, day.name),
      h("p", { class: "q-progress" }, "Question " + (screen.index + 1) + " of " + day.questions.length),
      sub === 0 ? h("p", { class: "week-line" }, WEEK_LINE) : null,
      h("p", { class: "original-small" }, h("span", { class: "original-label" }, "This is about: "), question.ask),
      h("p", { class: "sub-progress" }, (sub + 1) + " of " + subs.length),
      h("h1", { class: "question real-q" }, text),
      isSafetyQuestion(screen.dayId, screen.index) ? h("p", { class: "safety-line" }, SAFETY_LINE) : null,
      h("button", { class: "choice", onClick: () => answerReal(true) }, "Yes"),
      h("button", { class: "choice no", onClick: () => answerReal(false) }, "No"),
      speakButton(text),
      h("button", { class: "quiet-btn", onClick: () => openHelper(here) }, "Talk it through"),
      sub > 0
        ? h("button", { class: "quiet-btn", onClick: () => go({ name: "real", dayId: screen.dayId, index: screen.index, sub: sub - 1 }) }, "Back")
        : null,
    ]);
  }

  function answerReal(value) {
    const day = dayById(screen.dayId);
    const subs = state.days[screen.dayId].subs[screen.index];
    const sub = Math.min(Math.max(screen.sub || 0, 0), subs.length - 1);
    subs[sub] = value;
    if (sub < subs.length - 1) {
      save();
      go({ name: "real", dayId: screen.dayId, index: screen.index, sub: sub + 1 });
      return;
    }
    // Yes to any real-life question means this question counts as Yes. No to all means No.
    state.days[screen.dayId].answers[screen.index] = subs.some((answer) => answer === true);
    save();
    go({ name: "thanks", dayId: screen.dayId, index: screen.index });
  }

  function changeAnswer() {
    state.days[screen.dayId].subs[screen.index] = dayById(screen.dayId).questions[screen.index].real.map(() => null);
    save();
    go({ name: "real", dayId: screen.dayId, index: screen.index, sub: 0 });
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
      h("div", { class: "small-row" },
        h("button", { class: "small-btn", onClick: () => go({ name: "explain", dayId: screen.dayId, index: screen.index }) }, "What does this mean?"),
        h("button", { class: "small-btn", onClick: () => openHelper({ name: "question", dayId: screen.dayId, index: screen.index }) }, "Talk it through")
      ),
    ]);
  }

  function viewUnderstand() {
    const day = dayById(screen.dayId);
    const question = day.questions[screen.index];
    return frame([
      h("p", { class: "kicker" }, day.name),
      progressBits(screen.index, day.questions.length),
      h("p", { class: "recall" }, "Here is the question:"),
      h("h1", { class: "question" }, question.ask),
      h("h2", { class: "ask-line" }, "Do you understand this question?"),
      h("button", { class: "cta", onClick: () => go({ name: "question", dayId: screen.dayId, index: screen.index }) }, "Yes, I understand"),
      h("button", { class: "cta alt", onClick: () => go({ name: "explain", dayId: screen.dayId, index: screen.index }) }, "No, help me"),
      h("button", { class: "quiet-btn", onClick: () => openHelper({ name: "understand", dayId: screen.dayId, index: screen.index }) }, "Talk it through"),
    ]);
  }

  function viewExplain() {
    const day = dayById(screen.dayId);
    const question = day.questions[screen.index];
    return frame([
      h("p", { class: "kicker" }, day.name),
      progressBits(screen.index, day.questions.length),
      h("h1", null, "Let’s make it simple"),
      h("p", { class: "recall" }, question.ask),
      h("section", { class: "explain-card" },
        h("h2", null, "In simple words"),
        h("p", null, question.simple)
      ),
      h("section", { class: "explain-card" },
        h("h2", null, "For example"),
        h("p", null, question.example)
      ),
      h("p", { class: "help" }, "There is no right or wrong feeling here. You decide your own answer."),
      h("button", { class: "cta", onClick: () => go({ name: "question", dayId: screen.dayId, index: screen.index }) }, "Go on to answer"),
      h("button", { class: "quiet-btn", onClick: () => openHelper({ name: "explain", dayId: screen.dayId, index: screen.index }) }, "Talk it through"),
      speakButton(question.ask + ". In simple words. " + question.simple + " For example. " + question.example),
    ]);
  }

  // Read aloud uses the phone's own voice. If the phone has none, the button is not shown.
  function canSpeak() {
    return typeof window !== "undefined"
      && "speechSynthesis" in window
      && typeof window.SpeechSynthesisUtterance === "function";
  }

  function stopSpeaking() {
    try {
      if (canSpeak()) window.speechSynthesis.cancel();
    } catch (err) { /* nothing to stop */ }
  }

  function speak(text) {
    if (!canSpeak()) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new window.SpeechSynthesisUtterance(text);
      utterance.lang = "en-US";
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    } catch (err) { /* reading aloud is optional */ }
  }

  function speakButton(text) {
    if (!canSpeak()) return null;
    return h("button", { class: "quiet-btn read-aloud", onClick: () => speak(text) }, "🔊 Read aloud");
  }

  function openHelper(back) {
    go({
      name: "helper",
      dayId: back.dayId,
      index: back.index,
      back,
      msgs: [{ from: "helper", text: [HELPER_HELLO] }],
      scrollToReply: false,
    });
  }

  function helperSay(label, intent) {
    const day = dayById(screen.dayId);
    const question = day.questions[screen.index];
    const reply = helperAnswer(intent, question);
    screen.msgs.push({ from: "me", text: [label] });
    screen.msgs.push({ from: "helper", text: reply });
    screen.scrollToReply = true;
    stopSpeaking();
    render();
    announce(reply.join(" "));
  }

  function helperType(rawText) {
    const text = String(rawText || "").trim().slice(0, 300);
    if (!text) return;
    helperSay(text, matchIntent(text));
  }

  function lastHelperText() {
    for (let i = screen.msgs.length - 1; i >= 0; i -= 1) {
      if (screen.msgs[i].from === "helper") return screen.msgs[i].text.join(" ");
    }
    return "";
  }

  function viewHelper() {
    const day = dayById(screen.dayId);
    const question = day.questions[screen.index];
    const bubbles = screen.msgs.map((msg) => h("div", { class: "bubble " + (msg.from === "me" ? "me" : "helper") },
      h("span", { class: "sr-only" }, msg.from === "me" ? "You said: " : "Helper says: "),
      msg.text.map((line) => h("p", null, line))
    ));
    const taps = HELPER_REPLIES.map((reply) => h("button", {
      class: "tap-reply",
      onClick: () => helperSay(reply.label, reply.id),
    }, reply.label));
    const input = h("input", {
      type: "text",
      id: "helper-text",
      class: "helper-input",
      maxlength: "300",
      autocomplete: "off",
      autocapitalize: "sentences",
      enterkeyhint: "send",
      placeholder: "Or type here",
      "aria-label": "Type a message to the helper",
    });
    const form = h("form", {
      class: "helper-form",
      onSubmit: (event) => {
        event.preventDefault();
        const field = document.getElementById("helper-text");
        helperType(field ? field.value : "");
      },
    }, input, h("button", { class: "send-btn", type: "submit" }, "Send"));
    return frame([
      h("p", { class: "kicker" }, "Talk it through"),
      h("p", { class: "recall" }, day.name + ", question " + (screen.index + 1) + " of 3"),
      h("h1", { class: "question" }, question.ask),
      question.real ? h("ul", { class: "real-list", "aria-label": "Small questions about your week" }, question.real.map((item) => h("li", null, item))) : null,
      isSafetyQuestion(screen.dayId, screen.index) ? h("p", { class: "safety-line" }, SAFETY_LINE) : null,
      h("div", { class: "chat", role: "log", "aria-label": "Chat with the helper" }, bubbles),
      speakButton(lastHelperText()),
      h("div", { class: "taps" }, taps),
      h("button", { class: "cta", onClick: () => go(screen.back && screen.back.name === "real" ? screen.back : startScreen(screen.dayId, screen.index)) }, READY_LABEL),
      form,
      h("p", { class: "note" }, "What you type here is not saved and never leaves this phone."),
      h("button", { class: "quiet-btn", onClick: () => go(screen.back) }, "Back"),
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
      state.days[screen.dayId].subs[screen.index].some((a) => a === true || a === false)
        ? h("p", { class: "help result-note" }, saidYes
          ? "You said Yes to one or more of the small questions, so this one counts as Yes."
          : "You said No to all of the small questions, so this one counts as No.")
        : null,
      h("p", { class: "recall" }, question.ask),
      isSafetyQuestion(screen.dayId, screen.index) ? h("p", { class: "safety-line" }, SAFETY_LINE) : null,
      h("button", { class: "cta", onClick: () => advance() }, last ? "Finish" : "Next"),
      h("button", { class: "quiet-btn", onClick: () => changeAnswer() }, "Change answer"),
    ]);
  }

  function advance() {
    const day = dayById(screen.dayId);
    if (screen.index < day.questions.length - 1) {
      go(startScreen(screen.dayId, screen.index + 1));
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
    state.days[screen.dayId] = { answers: [null, null, null], completed: false, subs: emptySubs(dayById(screen.dayId)) };
    save();
    go(startScreen(screen.dayId, 0));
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
      state.days[day.id].subs = emptySubs(day);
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
