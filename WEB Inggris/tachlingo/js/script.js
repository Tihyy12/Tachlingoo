const $ = (selector) => document.querySelector(selector);
const app = $("#app");

function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback;
  } catch (error) {
    return fallback;
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    // Storage can be unavailable in some browser modes.
  }
}

function esc(value) {
  return String(value).replace(/[&<>"]/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
  })[character]);
}

function norm(value) {
  return value
    .toLowerCase()
    .replace(/’/g, "'")
    .replace(/won't/g, "will not")
    .replace(/can't/g, "can not")
    .replace(/n't/g, " not")
    .replace(/'m/g, " am")
    .replace(/'ll/g, " will")
    .replace(/'ve/g, " have")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function shuffle(array) {
  return [...array].sort(() => Math.random() - 0.5);
}

function pick(array) {
  return array[Math.floor(Math.random() * array.length)];
}

function art(noun) {
  return (/^[aeiou]/i.test(noun) ? "an " : "a ") + noun;
}

function cap(value) {
  return value[0].toUpperCase() + value.slice(1);
}

function pl(count, word) {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}

const PI = Math.PI;

function sub(items) {
  return `
    <div class="sub">
      ${items
        .map(([label, handler]) => `<button onclick="${handler}">${label}</button>`)
        .join("")}
    </div>
  `;
}

// Quiz engine
function quiz(name, items, back) {
  let index = 0;
  let score = 0;

  function step() {
    if (index >= items.length) {
      const scores = load("scores", []);
      scores.push({
        d: new Date().toLocaleString(),
        n: name,
        s: score,
        t: items.length,
      });
      save("scores", scores);

      const percentage = Math.round((100 * score) / items.length);
      let message =
        "Keep studying – you can do better next time!";

      if (percentage >= 90) {
        message = "Excellent! Your English is very good.";
      } else if (percentage >= 70) {
        message = "Good job! Keep practicing.";
      } else if (percentage >= 50) {
        message = "Not bad. Review the material and try again.";
      }

      app.innerHTML = `
        <h2>${name}</h2>
        <div class="card res">
          <div class="ring" style="--p:${percentage}">
            <b>${percentage}%</b>
          </div>
          <div class="big">${score} / ${items.length}</div>
          <p>${message}</p>
        </div>
        <button class="pri" onclick="go('${back}')">Back</button>
        <button onclick="go('scores')">Scoreboard</button>
      `;
      return;
    }

    const item = items[index];
    app.innerHTML = `
      <h2>${name}</h2>
      <div class="bar">
        <i style="width:${(100 * index) / items.length}%"></i>
      </div>
      <p class="muted">Question ${index + 1} / ${items.length}</p>
      <p class="q">${item.q}</p>
      <div id="a"></div>
      <p id="fb"></p>
    `;

    const answerContainer = $("#a");
    const feedback = $("#fb");

    function done(correct) {
      if (correct) {
        score++;
      }

      feedback.innerHTML = correct
        ? '<span class="ok">✓ Correct!</span>'
        : `<span class="bad">✗ Answer: <b>${esc(item.show)}</b></span>`;
      feedback.innerHTML += "<br><br>";

      if (item.opts) {
        answerContainer.children[item.ans].classList.add("right");
      }

      answerContainer
        .querySelectorAll("button,input")
        .forEach((element) => (element.disabled = true));

      const nextButton = document.createElement("button");
      nextButton.className = "pri";
      nextButton.textContent =
        index + 1 >= items.length ? "Finish" : "Next";
      nextButton.onclick = () => {
        index++;
        step();
      };
      feedback.appendChild(nextButton);
      nextButton.focus();
    }

    if (item.opts) {
      answerContainer.className = "opts";

      item.opts.forEach((option, optionIndex) => {
        const button = document.createElement("button");
        button.textContent = option;
        button.onclick = () => {
          const correct = optionIndex === item.ans;
          button.classList.add(correct ? "right" : "wrong");
          done(correct);
        };
        answerContainer.appendChild(button);
      });
    } else {
      answerContainer.innerHTML = `
        <input id="in" placeholder="Your answer" autocomplete="off">
        <button class="pri" id="ck">Check</button>
      `;

      const checkAnswer = () =>
        done(
          item.alt
            .split("|")
            .some((answer) => norm(answer) === norm($("#in").value))
        );

      $("#ck").onclick = checkAnswer;
      $("#in").onkeydown = (event) => {
        if (event.key === "Enter" && !$("#in").disabled) {
          checkAnswer();
        }
      };
      $("#in").focus();
    }
  }

  step();
}

// Tense reference data
const REF = [
  ["SIMPLE PRESENT", "S + V(s/es) + O · auxiliary: do, does", "Habits. every day, usually, always, sometimes", "He goes to campus every day."],
  ["PRESENT CONTINUOUS", "S + am/is/are + V-ing + O", "Actions in progress. now, right now, at the moment", "The boys are playing after school now."],
  ["PAST TENSE", "S + V2 + O · auxiliary: did", "yesterday, last night, … ago", "Last night I got nightmares. They did not come last night."],
  ["PAST CONTINUOUS", "S + was/were + V-ing + O", "Like past tense; with when / while", "I was studying English when he called me."],
  ["FUTURE TENSE", "S + will + V1 + O or S + to be going to + V1 + O", "tomorrow, next week/month", "I will study English next Monday."],
  ["PRESENT PERFECT", "S + have/has + V3 + O", "since, for, recently, already", "I have lived in Jakarta since I was born."],
  ["PRESENT PERFECT CONTINUOUS", "S + has/have + been + V-ing + O", "since, for (still going on)", "I have been waiting since 4 o’clock."],
  ["PAST PERFECT", "S + had + V3 + O", "No time indicator needed", "I had finished my homework."],
];

const MCQ = [
  ["Who ___ food in your family when your Mom is away?", ["cooks", "is cooking", "has been cooking", "cooked"], 0],
  ["Where is John? He ___ his car in the garage.", ["repairs", "is repairing", "has repaired", "repaired"], 1],
  ["I love this film. I ___ it four or five times already.", ["see", "have seen", "had seen"], 1],
  ["Have you visited any European countries? Yes, I ___ Spain and Italy two years ago.", ["visited", "have visited", "had visited"], 0],
  ["She ___ the living room when she heard a strange noise in the kitchen.", ["has cleaned", "has been cleaning", "was cleaning"], 2],
  ["I envy you. At five tomorrow you ___ some tan on the beach.", ["will get", "are going to get", "are getting"], 0],
  ["By the time you leave next Sunday, you ___ nine days here.", ["spend", "have spent", "are spending", "will have spent"], 3],
  ["Where is he? I ___ for him since three o’clock!", ["am waiting", "have been waiting", "was waiting", "had been waiting"], 1],
  ["I went to Belgium last month. I ___ there before.", ["have never been", "had never been", "never was", "never been"], 1],
  ["He said his mother would be upset when she ___ that he had lost his job.", ["learns", "learned", "had learned", "would learn"], 1],
  ["I can’t leave now. I ___ for an important telephone call.", ["wait", "am waiting", "had been waiting", "was waiting"], 1],
  ["What does she do? She ___ the piano in a local orchestra.", ["plays", "played", "has played", "is playing"], 0],
  ["He must be hungry. He ___ anything in three days.", ["didn’t eat", "hasn’t eaten", "hadn’t eaten", "wasn’t eating"], 1],
  ["First he ___ as a salesman, then as a night clerk, and then became a writer.", ["worked", "has worked", "had worked", "had been working"], 0],
  ["I usually ___ to work by bus.", ["go", "am going", "have gone", "have been going"], 0],
  ["My daughter flew for the first time yesterday. She ___ in an airplane before.", ["has never flown", "was never flying", "had never flown"], 2],
  ["Are you going to Lena’s party? No, I ___ home tonight.", ["stay", "am staying", "stayed", "have stayed"], 1],
  ["She probably ___ her keys while she was walking in the park.", ["lost", "has lost", "had lost"], 0],
  ["Will the rain ever stop? It ___ all day.", ["had been raining", "has been raining", "is raining", "was raining"], 1],
  ["I ___ writing my report in an hour or so.", ["finish", "finished", "have finished", "will finish"], 3],
].map(([question, options, answer]) => ({
  q: question,
  opts: options,
  ans: answer,
  show: options[answer],
}));

const FILL = [
  ["They ___ in Chicago for 20 years. (be)", "have been"],
  ["I ___ a wonderful film last night. (see)", "saw"],
  ["The sun ___ at 6:38 yesterday morning. (rise)", "rose"],
  ["The sun ___ when the climber reached Everest. (shine)", "was shining"],
  ["I promise that I ___ this secret to anyone. (not tell)", "will not tell"],
  ["They ___ to the movies only once in a while. (go)", "go"],
  ["I was tired because I ___ well the night before. (not sleep)", "had not slept"],
  ["Sh! Someone ___ to our conversation! (listen)", "is listening"],
  ["I ___ my watch because it is being fixed. (not wear)", "am not wearing"],
  ["This ___ an easy quiz so far. (be)", "has been"],
  ["Everyone ___ when the earthquake hit. (sleep)", "was sleeping"],
  ["She ___ by herself since her divorce. (live)", "has been living|has lived"],
  ["I was angry that I ___ such a stupid mistake. (make)", "had made"],
  ["Our daughter ___ from the university yet. (graduate)", "has not graduated"],
  ["They ___ any Christmas cards last year. (not send)", "did not send"],
  ["She ___ to a doctor once a year. (go)", "goes"],
  ["They ___ about me when I interrupted. (talk)", "were talking"],
  ["My parents ___ in New York two weeks from today. (be)", "will be"],
].map(([question, answer]) => ({
  q: question,
  alt: answer,
  show: answer.split("|")[0],
}));

// Shape data
const SH = [
  ["square", 2, "rectilinear", "square", 4, "It has 4 equal sides. All 4 angles are right angles (90 degrees). The opposite sides are equal and parallel."],
  ["rectangle", 2, "rectilinear", "rectangular", 4, "It has 2 lengths and 2 widths. Only the opposite sides are equal and parallel. It has 4 right angles."],
  ["triangle", 2, "rectilinear", "triangular", 3, "It does not have parallel sides. Kinds: equilateral, isosceles, scalene, right, obtuse and acute."],
  ["rhombus", 2, "rectilinear", "", 4, "It has 4 equal sides. The opposite sides are parallel."],
  ["parallelogram", 2, "rectilinear", "", 4, "The opposite sides are equal and parallel."],
  ["trapezium", 2, "rectilinear", "", 4, "In British English it has one pair of parallel sides."],
  ["pentagon", 2, "rectilinear", "", 5, "It is a polygon (more than 4 sides)."],
  ["circle", 2, "curvilinear", "circular", 1, "It does not have parallel sides."],
  ["ellipse", 2, "curvilinear", "", 1, "It looks like a stretched circle."],
  ["cube", 3, "solid", "", 6, "All 6 faces are equal squares."],
  ["cylinder", 3, "solid", "cylindrical", 3, "It has 2 flat circular faces and 1 curved face."],
  ["cone", 3, "solid", "conical", 2, "It has 1 flat circular face and 1 curved face."],
  ["sphere", 3, "solid", "spherical", 1, "It has 1 curved face."],
  ["hemisphere", 3, "solid", "", 2, "It is half of a sphere."],
  ["square pyramid", 3, "solid", "", 5, "It has 1 square base and 4 triangular faces."],
  ["triangular prism", 3, "solid", "", 5, "It has 2 triangular faces and 3 rectangular faces."],
].map(([name, dim, kind, adj, count, extra]) => ({
  name,
  dim,
  kind,
  adj,
  n: count,
  x: extra,
}));

function describe(shape) {
  const name = cap(art(shape.name));

  if (shape.dim === 2) {
    return `${name} is a two dimensional shape (a plane shape). ` +
      `It is a ${shape.kind} shape. It is made from 2 measurements: ` +
      `length and width. It has ${pl(shape.n, "side")}${shape.kind === "rectilinear" ? " and " + pl(shape.n, "angle") : ""}. ` +
      `${shape.x} It has ${shape.kind === "rectilinear" ? "straight sides" : "a curved side"}.`;
  }

  return `${name} is a three dimensional shape (a solid shape). ` +
    "It is made from 3 measurements: length, width and height. " +
    `It has volume. It has ${pl(shape.n, "face")}. ${shape.x}`;
}

const CALC = {
  Square: [
    ["side"],
    (side) => [
      ["Area", side * side],
      ["Perimeter", 4 * side],
    ],
  ],
  Rectangle: [
    ["length", "width"],
    (length, width) => [
      ["Area", length * width],
      ["Perimeter", 2 * (length + width)],
    ],
  ],
  "Triangle (3 sides)": [
    ["side a", "side b", "side c"],
    (a, b, c) => {
      if (a + b <= c || a + c <= b || b + c <= a) {
        return null;
      }

      const p = (a + b + c) / 2;
      return [
        ["Area", Math.sqrt(p * (p - a) * (p - b) * (p - c))],
        ["Perimeter", a + b + c],
      ];
    },
  ],
  Circle: [
    ["radius"],
    (radius) => [
      ["Area", PI * radius * radius],
      ["Circumference", 2 * PI * radius],
    ],
  ],
  Cube: [
    ["edge"],
    (side) => [
      ["Volume", side ** 3],
      ["Surface area", 6 * side * side],
    ],
  ],
  "Rectangular prism": [
    ["length", "width", "height"],
    (length, width, height) => [
      ["Volume", length * width * height],
      ["Surface area", 2 * (length * width + length * height + width * height)],
    ],
  ],
  Cylinder: [
    ["radius", "height"],
    (radius, height) => [
      ["Volume", PI * radius * radius * height],
      ["Surface area", 2 * PI * radius * (radius + height)],
    ],
  ],
  Cone: [
    ["radius", "height"],
    (radius, height) => [
      ["Volume", (PI * radius * radius * height) / 3],
      ["Surface area", PI * radius * (radius + Math.hypot(radius, height))],
    ],
  ],
  Sphere: [
    ["radius"],
    (radius) => [
      ["Volume", (4 / 3) * PI * radius ** 3],
      ["Surface area", 4 * PI * radius * radius],
    ],
  ],
  Hemisphere: [
    ["radius"],
    (radius) => [
      ["Volume", (2 / 3) * PI * radius ** 3],
      ["Surface area", 3 * PI * radius * radius],
    ],
  ],
};

// Navigation and views
const V = {};
const NAV = [
  ["home", "🏠 Home"],
  ["tenses", "📘 Tenses"],
  ["shapes", "📐 Shapes"],
  ["angles", "📏 Angles"],
  ["scores", "🏆 Scores"],
];

function toggleTheme() {
  const root = document.documentElement;
  const darkByDefault = matchMedia("(prefers-color-scheme: dark)").matches;
  const isDark = root.dataset.theme
    ? root.dataset.theme === "dark"
    : darkByDefault;

  root.dataset.theme = isDark ? "light" : "dark";
}

const DRAW = {
  square: '<rect x="28" y="12" width="52" height="52"/>',
  rectangle: '<rect x="10" y="20" width="80" height="44"/>',
  triangle: '<polygon points="50,10 92,68 8,68"/>',
  rhombus: '<polygon points="50,6 92,40 50,74 8,40"/>',
  parallelogram: '<polygon points="30,16 94,16 70,64 6,64"/>',
  trapezium: '<polygon points="32,16 68,16 94,64 6,64"/>',
  pentagon: '<polygon points="50,6 94,38 77,72 23,72 6,38"/>',
  circle: '<circle cx="50" cy="40" r="33"/>',
  ellipse: '<ellipse cx="50" cy="40" rx="44" ry="25"/>',
  cube:
    '<polygon points="50,6 90,26 50,46 10,26"/>' +
    '<polygon points="10,26 50,46 50,76 10,56"/>' +
    '<polygon points="50,46 90,26 90,56 50,76"/>',
  cylinder:
    '<path d="M20 18V62A30 10 0 0 0 80 62V18"/>' +
    '<ellipse cx="50" cy="18" rx="30" ry="10"/>',
  cone: '<path d="M50 6L82 60A32 10 0 0 1 18 60Z"/>',
  sphere:
    '<circle cx="50" cy="40" r="33"/>' +
    '<ellipse cx="50" cy="40" rx="33" ry="10" fill="none" stroke-dasharray="4 3"/>',
  hemisphere:
    '<path d="M14 50A36 36 0 0 1 86 50Z"/>' +
    '<ellipse cx="50" cy="50" rx="36" ry="10"/>',
  "square pyramid":
    '<polygon points="50,6 10,56 50,74"/>' +
    '<polygon points="50,6 90,56 50,74"/>',
  "triangular prism":
    '<polygon points="10,66 40,26 70,66"/>' +
    '<polygon points="40,26 66,10 94,50 70,66"/>',
};

let currentView = "home";

function go(view) {
  currentView = view;

  $("#nav").innerHTML =
    NAV.map(
      ([key, label]) =>
        `<button class="${key === view ? "on" : ""}" onclick="go('${key}')">${label}</button>`
    ).join("") +
    '<button onclick="toggleTheme()" title="Light / dark" aria-label="Toggle theme">🌓</button>';

  V[view]();
  scrollTo(0, 0);
}

V.home = () => {
  const scores = load("scores", []);
  const count = scores.length;
  const percentage = (result) => (100 * result.s) / result.t;
  const average = count
    ? Math.round(scores.reduce((total, result) => total + percentage(result), 0) / count)
    : 0;
  const best = count
    ? Math.round(Math.max(...scores.map(percentage)))
    : 0;

  const tips = [
    "Use <b>since</b> with a starting point (since 4 o’clock) and <b>for</b> with a duration (for two hours).",
    "A cylinder has <b>3 faces</b>; a cube has <b>6</b>.",
    "An angle of more than 180° and less than 360° is a <b>reflex</b> angle.",
    "Noun → adjective: sphere → <b>spherical</b>, cone → <b>conical</b>, circle → <b>circular</b>.",
    "Past perfect (<b>had + V3</b>) shows the earlier of two past actions.",
    "Equilateral triangles have <b>3 lines of symmetry</b>; isosceles triangles have <b>1</b>.",
  ];

  const modules = [
    ["tenses", "📘", "Review Tenses", "Formulas, time indicators and practice questions with instant feedback.", ["8 tenses", "Quiz", "Writing"], "#2563eb"],
    ["shapes", "📐", "Shapes", "1D, 2D and 3D shapes, English descriptions and a calculator.", ["Describe", "Calculator", "Quiz"], "#0d9488"],
    ["angles", "📏", "Angles & Triangles", "Classify angles, analyze triangles and learn polygons.", ["Triangle analyzer", "Polygons", "Quiz"], "#d97706"],
  ];

  app.innerHTML = `
    <section class="hero">
      <svg class="deco" viewBox="0 0 220 180" fill="none" stroke="#fff" stroke-width="3" aria-hidden="true">
        <circle cx="150" cy="50" r="34"/>
        <path d="M20 160 L80 70 L120 160 Z"/>
        <rect x="140" y="105" width="54" height="54" rx="3"/>
        <path d="M30 40 H80 M30 40 L62 18"/>
        <path d="M50 40 A20 20 0 0 0 44 26"/>
      </svg>
      <p class="eyebrow">Technical English</p>
      <h1>English for Engineering Tutor</h1>
      <p>Master tenses and learn to describe shapes and angles in technical English.</p>
      <button class="cta" onclick="quizMcq()">▶ Start a quick quiz</button>
    </section>

    <div class="stats">
      <div><b>${count}</b><span>Quizzes taken</span></div>
      <div><b>${count ? average + "%" : "–"}</b><span>Average score</span></div>
      <div><b>${count ? best + "%" : "–"}</b><span>Best score</span></div>
    </div>

    <h2 class="sec">Choose a module</h2>
    <div class="grid">
      ${modules.map(([key, icon, title, description, tags, color]) => `
        <div class="mod"
             style="--c:${color}"
             onclick="go('${key}')"
             role="button"
             tabindex="0"
             onkeydown="if(event.key=='Enter')go('${key}')">
          <div class="ico">${icon}</div>
          <h2>${title}</h2>
          <p class="muted">${description}</p>
          <p>${tags.map((tag) => `<span class="chip">${tag}</span>`).join("")}</p>
        </div>
      `).join("")}
    </div>

    <div class="card tip">
      <b>💡 Tip of the day</b>
      <p>${pick(tips)}</p>
    </div>
  `;
};

// Tenses
V.tenses = () => T("ref");

function T(section) {
  const bar = sub([
    ["Reference", "T('ref')"],
    ["Multiple choice", "quizMcq()"],
    ["Fill in the blank", "quizFill()"],
    ["Writing", "T('write')"],
  ]);

  let html = `<h1>Review Tenses</h1>${bar}`;

  if (section === "ref") {
    html += REF.map((tense, index) => `
      <div class="card">
        <h2>${index + 1}. ${tense[0]}</h2>
        <p><b>Formula:</b> <code>${tense[1]}</code></p>
        <p><b>Time indicators:</b> ${tense[2]}</p>
        <p><b>Example:</b> <i>${tense[3]}</i></p>
      </div>
    `).join("");

    html += `
      <p class="muted">
        Auxiliary verbs — to be: am, is, are ·
        to do: do, does, did ·
        to have: has, have, had.
      </p>
    `;
  }

  if (section === "write") {
    html += `
      <div class="card">
        <p>
          Describe your favorite activity that you do every day in your spare time
          and when you started it in the past. Also mention favorite activities
          you are going to do in the future. <b>(30–50 words)</b>
        </p>
        <textarea id="w"></textarea>
        <p><button class="pri" onclick="chkW()">Check</button></p>
        <div id="r"></div>
      </div>
    `;
  }

  app.innerHTML = html;
}

function quizMcq() {
  quiz("Tenses · Multiple choice", shuffle(MCQ).slice(0, 10), "tenses");
}

function quizFill() {
  quiz("Tenses · Fill in the blank", shuffle(FILL).slice(0, 10), "tenses");
}

function chkW() {
  const raw = $("#w").value;
  const wordCount = raw.trim().split(/\s+/).filter(Boolean).length;
  const text = ` ${norm(raw)} `;

  const check = (label, passed) =>
    `<li>${passed ? "✅" : "⬜"} ${label}</li>`;

  $("#r").innerHTML = `
    <p>
      Word count:
      <b class="${wordCount >= 30 && wordCount <= 50 ? "ok" : "bad"}">
        ${wordCount}
      </b>
      (target 30–50)
    </p>
    <ul style="list-style:none;padding:0">
      ${check("Simple Present (every day, usually…)", / (every|usually|always|often) /.test(text))}
      ${check("Past (… ago, when I was, started)", / (ago|was|were|started|began) /.test(text))}
      ${check("Future (will / going to)", / (will|going to) /.test(text))}
      ${check("Present Perfect (since / for) – bonus", / (have|has|since|for) /.test(text))}
    </ul>
    <p class="muted">
      This is only a keyword check. Ask your lecturer to review your grammar.
    </p>
  `;
}

// Shapes
V.shapes = () => S("kinds");

function S(section) {
  let html =
    `<h1>Shapes in Engineering</h1>` +
    sub([
      ["Kinds", "S('kinds')"],
      ["Describe", "S('desc')"],
      ["Calculator", "S('calc')"],
      ["Quiz", "quizShapes()"],
    ]);

  if (section === "kinds") {
    html += `
      <div class="card">
        <p><b>Dimension = measurement.</b></p>
        <ol>
          <li><b>One dimensional</b> – one measurement (length or width) → <i>line</i>.</li>
          <li>
            <b>Two dimensional</b> (plane shapes) – length and width → <i>area</i>, <i>side</i>.
            <br>Rectilinear = straight sides · Curvilinear = curved sides.
          </li>
          <li>
            <b>Three dimensional</b> (solid shapes) – length, width and height
            → <i>volume</i>, <i>face</i>.
          </li>
        </ol>
      </div>
    `;

    html += [2, 3].map((dimension) => `
      <div class="card">
        <h2>${dimension === 2 ? "Two" : "Three"} dimensional</h2>
        <p>
          ${SH
            .filter((shape) => shape.dim === dimension)
            .map((shape) => `<code>${shape.name}</code>`)
            .join(" ")}
        </p>
      </div>
    `).join("");
  }

  if (section === "desc") {
    html += `
      <div class="card">
        <p>
          Shape:
          <select id="ss" onchange="showDesc()">
            ${SH.map((shape, index) =>
              `<option value="${index}">${shape.name}</option>`
            ).join("")}
          </select>
          Object:
          <input id="ob" value="window" size="12" oninput="showDesc()">
        </p>
        <div id="ds"></div>
      </div>
    `;
  }

  if (section === "calc") {
    html += `
      <div class="card">
        <p>
          Shape:
          <select id="cs" onchange="calcUI()">
            ${Object.keys(CALC).map((name) => `<option>${name}</option>`).join("")}
          </select>
        </p>
        <div id="cf"></div>
        <div id="cr"></div>
      </div>
    `;
  }

  app.innerHTML = html;

  if (section === "desc") {
    showDesc();
  }

  if (section === "calc") {
    calcUI();
  }
}

function showDesc() {
  const shape = SH[$("#ss").value];
  const objectName = esc($("#ob").value || "object");

  $("#ds").innerHTML = `
    <svg class="shp" viewBox="0 0 100 80" aria-hidden="true">
      ${DRAW[shape.name] || ""}
    </svg>
    <p>${describe(shape)}</p>
    <p class="muted">What shape is the ${objectName}?</p>
    <p>
      A) The ${objectName} is shaped like ${art(shape.name)}. <i>(noun)</i><br>
      B) ${shape.adj
        ? `The ${objectName} is ${shape.adj} in shape. <i>(adjective)</i>`
        : '<span class="muted">(no adjective for this shape in the course slides)</span>'}
    </p>
  `;
}

function calcUI() {
  const [fields] = CALC[$("#cs").value];

  $("#cf").innerHTML =
    fields.map((label, index) => `
      <p>
        <label>
          ${label}: <input type="number" min="0" step="any" id="c${index}">
        </label>
      </p>
    `).join("") +
    '<button class="pri" onclick="calc()">Calculate</button>';
  $("#cr").innerHTML = "";
}

function calc() {
  const [fields, calculate] = CALC[$("#cs").value];
  const values = fields.map((_, index) => +$(`#c${index}`).value);

  if (values.some((value) => !(value > 0))) {
    $("#cr").innerHTML =
      '<p class="bad">Please enter positive numbers.</p>';
    return;
  }

  const result = calculate(...values);

  $("#cr").innerHTML = result
    ? "<p>" +
      result
        .map(([label, value]) => `${label} = <b>${value.toFixed(2)}</b>`)
        .join("<br>") +
      "</p>"
    : '<p class="bad">These sides cannot form a triangle.</p>';
}

function quizShapes() {
  const words = ["zero", "one", "two", "three", "four", "five", "six"];
  const questions = shuffle(SH).slice(0, 10).map((shape) =>
    shape.adj && Math.random() < 0.4
      ? {
          q: `What is the adjective of the noun “${shape.name}”? (A coin is circular in shape.)`,
          alt: shape.adj,
          show: shape.adj,
        }
      : {
          q: `How many ${shape.dim === 3 ? "faces" : "sides"} does ${art(shape.name)} have?`,
          alt: `${shape.n}|${words[shape.n]}`,
          show: String(shape.n),
        }
  );

  quiz("Shapes · Quiz", questions, "shapes");
}

// Angles and polygons
function kindOf(degrees) {
  if (degrees < 90) return "acute";
  if (degrees === 90) return "right";
  if (degrees < 180) return "obtuse";
  if (degrees === 180) return "straight";
  if (degrees < 360) return "reflex";
  return "full rotation";
}

const RULE = {
  acute: "less than 90 degrees",
  right: "exactly 90 degrees",
  obtuse: "more than 90 and less than 180 degrees",
  straight: "exactly 180 degrees",
  reflex: "more than 180 and less than 360 degrees",
  "full rotation": "360 degrees",
};

V.angles = () => A("ang");

function A(section) {
  let html =
    `<h1>Angles, Triangles &amp; Polygons</h1>` +
    sub([
      ["Angle", "A('ang')"],
      ["Triangle", "A('tri')"],
      ["Polygons", "A('poly')"],
      ["Quiz", "quizAngles()"],
    ]);

  if (section === "ang") {
    html += `
      <div class="card">
        <p>
          Angle in degrees (0–360):
          <input type="number" id="ag" min="0" max="360" step="any" oninput="angOut()">
        </p>
        <div id="ao" class="q muted">Type a number…</div>
      </div>
      <div class="card">
        <p>
          <b>Right</b>: 90° · <b>Acute</b>: less than 90° ·
          <b>Obtuse</b>: more than 90° and less than 180° ·
          <b>Reflex</b>: more than 180° and less than 360°.
        </p>
      </div>
    `;
  }

  if (section === "tri") {
    html += `
      <div class="card">
        <p>Enter the three sides:</p>
        <p>
          <input type="number" id="ta" placeholder="a" step="any" min="0">
          <input type="number" id="tb" placeholder="b" step="any" min="0">
          <input type="number" id="tc" placeholder="c" step="any" min="0">
        </p>
        <button class="pri" onclick="tri()">Analyze</button>
        <div id="tr"></div>
      </div>
      <div class="card">
        <p>
          <b>Equilateral</b>: 3 equal sides, all angles 60°.
          <b>Isosceles</b>: 2 equal sides.
          <b>Scalene</b>: no equal sides or angles.
          <b>Right</b>: one 90° angle.
          <b>Obtuse</b>: one angle over 90°.
          <b>Acute</b>: all angles under 90°.
        </p>
      </div>
    `;
  }

  if (section === "poly") {
    const names = [
      "triangle",
      "quadrilateral",
      "pentagon",
      "hexagon",
      "heptagon",
      "octagon",
      "nonagon",
      "decagon",
      "hendecagon",
      "dodecagon",
    ];

    html += `
      <div class="card tbl">
        <p>A polygon is a shape with many sides (more than 4).</p>
        <table>
          <tr>
            <th>Sides</th>
            <th>Name</th>
            <th>Sum of angles</th>
            <th>Each angle (regular)</th>
          </tr>
          ${names.map((name, index) => {
            const sides = index + 3;
            const sum = (index + 1) * 180;
            return `
              <tr>
                <td>${sides}</td>
                <td>${name}</td>
                <td>${sum}°</td>
                <td>${(sum / sides).toFixed(1)}°</td>
              </tr>
            `;
          }).join("")}
        </table>
      </div>
      <div class="card">
        <b>Trapezium vs trapezoid:</b>
        in British English a trapezium has one pair of parallel sides and a trapezoid has none.
        In American English the meanings are swapped.
      </div>
    `;
  }

  app.innerHTML = html;
}

function angOut() {
  const input = $("#ag").value;

  if (input === "") {
    $("#ao").textContent = "Type a number…";
    return;
  }

  const degrees = +input;

  if (!(degrees >= 0 && degrees <= 360)) {
    $("#ao").textContent = "Please enter 0–360.";
    return;
  }

  const kind = kindOf(degrees);
  $("#ao").innerHTML =
    `${degrees}° is ${art(kind)} angle.<br>` +
    `<span class="muted" style="font-weight:400">${cap(art(kind))} angle is ${RULE[kind]}.</span>`;
}

function tri() {
  const [a, b, c] = ["ta", "tb", "tc"].map(
    (id) => +$("#" + id).value
  );
  const output = $("#tr");

  if (!(a > 0 && b > 0 && c > 0)) {
    output.innerHTML = '<p class="bad">Enter three positive numbers.</p>';
    return;
  }

  if (a + b <= c || a + c <= b || b + c <= a) {
    output.innerHTML =
      '<p class="bad">These sides cannot form a triangle (two sides together must be longer than the third).</p>';
    return;
  }

  function getAngle(x, y, z) {
    return (
      Math.acos((y * y + z * z - x * x) / (2 * y * z)) * 180 / PI
    );
  }

  const [angleA, angleB, angleC] = [
    getAngle(a, b, c),
    getAngle(b, a, c),
    getAngle(c, a, b),
  ];

  const equal = (x, y) => Math.abs(x - y) < 1e-9;
  const sideKind =
    equal(a, b) && equal(b, c)
      ? "equilateral"
      : equal(a, b) || equal(b, c) || equal(a, c)
        ? "isosceles"
        : "scalene";
  const largest = Math.max(angleA, angleB, angleC);
  const angleKind =
    Math.abs(largest - 90) < 1e-4
      ? "right"
      : largest > 90
        ? "obtuse"
        : "acute";

  const symmetry =
    sideKind === "equilateral" ? 3 : sideKind === "isosceles" ? 1 : 0;

  output.innerHTML =
    `<p>Angles: <b>${angleA.toFixed(2)}°, ${angleB.toFixed(2)}°, ${angleC.toFixed(2)}°</b></p>` +
    `<p>This is ${art(sideKind)} triangle and ${art(angleKind)}-angled triangle. ` +
    `It is a two dimensional, rectilinear shape with 3 sides and 3 angles. ` +
    `Lines of symmetry: ${symmetry}.</p>`;
}

function quizAngles() {
  const options = ["acute", "right", "obtuse", "straight", "reflex"];
  const questions = Array.from({ length: 8 }, () => {
    const degrees =
      Math.random() < 0.2
        ? pick([90, 180])
        : 1 + Math.floor(Math.random() * 359);
    const kind = kindOf(degrees);

    return {
      q: `What kind of angle is ${degrees}°?`,
      opts: options,
      ans: options.indexOf(kind),
      show: kind,
    };
  });

  quiz("Angles · Quiz", questions, "angles");
}

// Scores
V.scores = () => {
  const recentScores = load("scores", []).slice().reverse();

  app.innerHTML =
    "<h1>Scoreboard</h1>" +
    (recentScores.length
      ? `
        <div class="card tbl">
          <table>
            <tr>
              <th>Date</th>
              <th>Quiz</th>
              <th>Score</th>
            </tr>
            ${recentScores
              .map(
                (result) => `
                  <tr>
                    <td>${esc(result.d)}</td>
                    <td>${esc(result.n)}</td>
                    <td>${result.s}/${result.t}</td>
                  </tr>
                `
              )
              .join("")}
          </table>
        </div>
        <button onclick="save('scores',[]);go('scores')">Clear scores</button>
      `
      : '<p class="muted">No scores yet. Take a quiz first!</p>');
};

go("home");
