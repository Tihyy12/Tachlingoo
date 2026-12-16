const pages = {
  home: "Dashboard",
  shapes: "Shapes & Angles",
  tenses: "Review Tenses",
  quiz: "Kuis Interaktif",
  vocab: "Vocabulary Cards",
};

function go(id) {
  document.querySelectorAll(".page").forEach((page) => {
    page.classList.toggle("active", page.id === id);
  });

  document.querySelectorAll(".nav-btn").forEach((button) => {
    button.classList.toggle("active", button.dataset.page === id);
  });

  document.getElementById("crumb").textContent = pages[id];
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll(".nav-btn").forEach((button) => {
  button.addEventListener("click", () => go(button.dataset.page));
});

const shapeData = {
  dimensions: `
    <div class="cards">
      <div class="feature">
        <span class="tag">1 DIMENSION</span>
        <h3>One-dimensional shapes</h3>
        <div class="shape-visual">
          <svg viewBox="0 0 160 110">
            <path d="M20 82 L140 25" stroke="#5575f7" stroke-width="5" stroke-linecap="round"/>
            <circle cx="20" cy="82" r="5" fill="#5575f7"/>
            <circle cx="140" cy="25" r="5" fill="#5575f7"/>
          </svg>
        </div>
        <h3>Length / Width</h3>
        <p style="font-size:12px;color:var(--muted)">One measurement. Examples include lines.</p>
      </div>

      <div class="feature">
        <span class="tag">2 DIMENSIONS</span>
        <h3>Two-dimensional shapes</h3>
        <div class="shape-visual">
          <svg viewBox="0 0 160 110">
            <rect x="35" y="18" width="90" height="70" rx="2" fill="#cbd9ff" stroke="#5575f7" stroke-width="3"/>
          </svg>
        </div>
        <h3>Length + Width</h3>
        <p style="font-size:12px;color:var(--muted)">Plane shapes have area and perimeter.</p>
      </div>

      <div class="feature">
        <span class="tag">3 DIMENSIONS</span>
        <h3>Three-dimensional shapes</h3>
        <div class="shape-visual">
          <svg viewBox="0 0 160 110">
            <path d="M80 13L130 40V87L80 105L30 78V31Z" fill="#bdece7" stroke="#168c91" stroke-width="3"/>
            <path d="M30 31L80 58L130 40M80 58V105" fill="none" stroke="#168c91" stroke-width="3"/>
          </svg>
        </div>
        <h3>Length + Width + Height</h3>
        <p style="font-size:12px;color:var(--muted)">Solid shapes have volume and faces.</p>
      </div>
    </div>
  `,

  plane: `
    <div class="lesson-grid">
      ${[
        ["Square", "Persegi", "Has four equal sides and four right angles.", "<rect x='40' y='18' width='70' height='70' fill='#cbd9ff' stroke='#5575f7' stroke-width='3'/>"],
        ["Rectangle", "Persegi panjang", "Opposite sides are equal and parallel.", "<rect x='20' y='28' width='110' height='55' fill='#c9efed' stroke='#168c91' stroke-width='3'/>"],
        ["Triangle", "Segitiga", "Has three sides and three angles.", "<polygon points='75,12 22,92 128,92' fill='#ffe2b7' stroke='#c47a14' stroke-width='3'/>"],
        ["Circle", "Lingkaran", "A curvilinear shape with a curved boundary.", "<circle cx='75' cy='55' r='39' fill='#f1d8ed' stroke='#a34d91' stroke-width='3'/>"],
        ["Rhombus", "Belah ketupat", "A rectilinear shape with straight sides.", "<polygon points='75,10 125,55 75,100 25,55' fill='#d7e6ff' stroke='#5575f7' stroke-width='3'/>"],
        ["Parallelogram", "Jajar genjang", "A rectilinear shape with two pairs of parallel sides.", "<polygon points='48,20 135,20 112,88 25,88' fill='#d4f1ed' stroke='#168c91' stroke-width='3'/>"],
      ].map(([name, indonesian, description, svg]) => `
        <div class="lesson">
          <h3>${name} <span style="color:#8993a8;font-weight:500">· ${indonesian}</span></h3>
          <div class="shape-visual">
            <svg viewBox="0 0 150 110">${svg}</svg>
          </div>
          <p>${description}</p>
        </div>
      `).join("")}
    </div>
  `,

  solid: `
    <div class="cards">
      ${[
        ["Cone", "Kerucut", "A three-dimensional solid shape.", "🔺"],
        ["Cylinder", "Tabung", "A cylinder has three faces.", "🥫"],
        ["Prism", "Prisma", "A three-dimensional solid shape.", "🔷"],
        ["Sphere", "Bola", "A perfectly round solid shape.", "⚽"],
        ["Hemisphere", "Setengah bola", "A half-sphere.", "🌗"],
        ["Pyramid", "Limas", "A solid shape with triangular faces.", "🔺"],
      ].map(([name, indonesian, description, icon]) => `
        <div class="feature">
          <div class="feature-top">
            <div class="feature-icon">${icon}</div>
            <small>3D SHAPE</small>
          </div>
          <h3>${name} <span style="color:#8993a8;font-weight:500">· ${indonesian}</span></h3>
          <p>${description}</p>
        </div>
      `).join("")}
    </div>
  `,

  triangles: `
    <div class="lesson-grid">
      ${[
        ["Equilateral", "All sides are equal and all angles are 60°."],
        ["Isosceles", "Has two equal sides and two equal angles."],
        ["Scalene", "Has no equal sides and no equal angles."],
        ["Right triangle", "Has one right angle measuring 90°."],
        ["Obtuse triangle", "Has one angle greater than 90°."],
        ["Acute triangle", "All angles are less than 90°."],
      ].map(([name, description]) => `
        <div class="lesson">
          <h3>${name}</h3>
          <div class="shape-visual">
            <svg viewBox="0 0 150 110">
              <polygon points="75,12 22,92 128,92" fill="#d7e4ff" stroke="#5575f7" stroke-width="3"/>
            </svg>
          </div>
          <p>${description}</p>
        </div>
      `).join("")}
    </div>
  `,

  angles: `
    <div class="cards">
      ${[
        ["Acute angle", "< 90°", "Sudut lancip"],
        ["Right angle", "90°", "Sudut siku-siku"],
        ["Obtuse angle", "> 90° and < 180°", "Sudut tumpul"],
        ["Reflex angle", "> 180° and < 360°", "Sudut refleks"],
      ].map(([name, measure, indonesian]) => `
        <div class="feature">
          <div class="feature-icon">∠</div>
          <h3>${name}</h3>
          <div style="font:800 27px Manrope;color:#5575f7;margin:12px 0">${measure}</div>
          <p>${indonesian}</p>
        </div>
      `).join("")}
    </div>
  `,
};

function renderShape(key) {
  document.getElementById("shapeContent").innerHTML = shapeData[key];

  document.querySelectorAll("#shapeTabs button").forEach((button) => {
    button.classList.toggle("active", button.dataset.shape === key);
  });
}

document.querySelectorAll("#shapeTabs button").forEach((button) => {
  button.addEventListener("click", () => renderShape(button.dataset.shape));
});

renderShape("dimensions");

const tenses = [
  ["Simple Present", "S + V1(s/es) + O", "Habitual actions or routines.", "every day, usually, always, sometimes", ["He goes to campus every day.", "Water boils at 100°C.", "They study English on Mondays."]],
  ["Present Continuous", "S + am/is/are + V-ing + O", "Actions in progress now.", "now, right now, at the moment, currently", ["The boys are playing now.", "I am reading the instructions at the moment.", "The engineers are testing the machine now."]],
  ["Past Tense", "S + V2 + O", "Actions that happened in the past.", "yesterday, last night, ago", ["I saw a film last night.", "She finished her report yesterday.", "They built a small model last week."]],
  ["Past Continuous", "S + was/were + V-ing", "Actions in progress at a past time.", "when, while, last night", ["I was studying when he called.", "They were discussing the design at 10 a.m.", "She was writing a report while he was taking measurements."]],
  ["Future Tense", "S + will + V1 + O", "Actions that will happen in the future.", "tomorrow, next week, next month", ["I will study English next Monday.", "We will inspect the equipment tomorrow.", "She will present the design next week."]],
  ["Present Perfect", "S + have/has + V3 + O", "Past actions connected to the present.", "since, for, recently, already", ["I have already eaten.", "She has visited the workshop twice.", "They have repaired the machine."]],
  ["Present Perfect Continuous", "S + have/has + been + V-ing", "An action continuing over a period.", "since, for", ["I have been waiting since 4 o’clock.", "He has been working here since 2022.", "They have been studying for two hours."]],
  ["Past Perfect", "S + had + V3 + O", "An action completed before another past action.", "No specific time indicator needed.", ["I had finished my homework.", "They had left before the meeting started.", "She had completed the test by noon."]],
];

function drawTenses(filter = "") {
  const filteredTenses = tenses.filter((tense) =>
    tense.join(" ").toLowerCase().includes(filter.toLowerCase())
  );

  document.getElementById("tenseGrid").innerHTML =
    filteredTenses.map((tense) => `
      <button
        class="lesson tense-card"
        type="button"
        data-tense-index="${tenses.indexOf(tense)}"
        aria-haspopup="dialog"
        aria-controls="tenseDialog"
      >
        <h3>${tense[0]}</h3>
      </button>
    `).join("") || "<p class='muted'>No matching tense found.</p>";
}

drawTenses();

const tenseDialog = document.getElementById("tenseDialog");
const tenseDialogTitle = document.getElementById("tenseDialogTitle");
const tenseDialogNumber = document.getElementById("tenseDialogNumber");
const tenseDialogFormula = document.getElementById("tenseDialogFormula");
const tenseDialogDescription = document.getElementById("tenseDialogDescription");
const tenseDialogIndicators = document.getElementById("tenseDialogIndicators");
const tenseDialogExamples = document.getElementById("tenseDialogExamples");

document.getElementById("tenseGrid").addEventListener("click", (event) => {
  const card = event.target.closest("[data-tense-index]");
  if (!card) return;

  const index = Number(card.dataset.tenseIndex);
  const tense = tenses[index];
  if (!tense) return;

  tenseDialogTitle.textContent = tense[0];
  tenseDialogNumber.textContent = `TENSE ${index + 1}`;
  tenseDialogFormula.textContent = tense[1];
  tenseDialogDescription.textContent = tense[2];
  tenseDialogIndicators.textContent = tense[3];
  tenseDialogExamples.replaceChildren(
    ...tense[4].map((example) => {
      const item = document.createElement("li");
      item.textContent = example;
      return item;
    })
  );
  tenseDialog.showModal();
});

document.getElementById("closeTenseDialog").addEventListener("click", () => {
  tenseDialog.close();
});

tenseDialog.addEventListener("click", (event) => {
  if (event.target === tenseDialog) tenseDialog.close();
});

tenseDialog.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    event.preventDefault();
    tenseDialog.close();
  }
});

document.getElementById("tenseSearch").addEventListener("input", (event) => {
  drawTenses(event.target.value);
});

const questions = [
  ["How many sides does a triangle have?", ["2 sides", "3 sides", "4 sides"], "b"],
  ["Which shape has four equal sides and four right angles?", ["Rectangle", "Circle", "Square"], "c"],
  ["A right angle is...", ["90°", "Less than 90°", "More than 180°"], "a"],
  ["Choose the correct sentence for a daily habit.", ["He go to campus every day.", "He goes to campus every day.", "He going to campus every day."], "b"],
  ["The boys ___ playing now.", ["are", "was", "have"], "a"],
  ["I ___ a film last night.", ["see", "have seen", "saw"], "c"],
  ["Which formula is Present Perfect?", ["S + had + V3", "S + have/has + V3", "S + will + V1"], "b"],
  ["I ___ waiting since 4 o’clock.", ["have been", "was", "will"], "a"],
];

function buildQuiz() {
  document.getElementById("quizForm").innerHTML = questions.map((question, index) => `
    <div class="question">
      <h4>${index + 1}. ${question[0]}</h4>
      <div class="answers">
        ${question[1].map((answer, answerIndex) => `
          <label class="answer">
            <input type="radio" name="q${index}" value="${"abc"[answerIndex]}">
            ${answer}
          </label>
        `).join("")}
      </div>
    </div>
  `).join("");
}

function checkQuiz() {
  let score = 0;
  let answered = 0;

  questions.forEach((question, index) => {
    const answer = document.querySelector(`input[name="q${index}"]:checked`);

    if (answer) {
      answered++;

      if (answer.value === question[2]) {
        score++;
      }
    }
  });

  const feedback = document.getElementById("feedback");
  feedback.style.display = "block";

  if (answered < questions.length) {
    feedback.textContent = `Kamu baru menjawab ${answered} dari ${questions.length} soal. Lengkapi semua jawaban terlebih dahulu.`;
    feedback.style.background = "#fff6df";
    feedback.style.color = "#805b00";
    document.getElementById("score").textContent = "— / 8";
    document.getElementById("progressText").textContent = "Quiz not completed";
    return;
  }

  const percentage = Math.round((score / questions.length) * 100);
  document.getElementById("score").textContent = `${score} / 8`;
  document.getElementById("progressBar").style.width = `${percentage}%`;
  document.getElementById("progressText").textContent =
    `${percentage}% completed correctly`;

  feedback.textContent =
    `${percentage >= 80 ? "Excellent work!" : percentage >= 60 ? "Good effort!" : "Keep practicing!"} ` +
    `Kamu menjawab benar ${score} dari 8 soal (${percentage}%).`;
  feedback.style.background = "#effaf5";
  feedback.style.color = "#16734f";
}

function resetQuiz() {
  buildQuiz();
  document.getElementById("feedback").style.display = "none";
  document.getElementById("score").textContent = "— / 8";
  document.getElementById("progressBar").style.width = "0";
  document.getElementById("progressText").textContent = "Ready when you are.";
}

buildQuiz();

const words = [
  ["Triangle", "Segitiga"],
  ["Square", "Persegi"],
  ["Rectangle", "Persegi panjang"],
  ["Circle", "Lingkaran"],
  ["Polygon", "Segi banyak"],
  ["Rhombus", "Belah ketupat"],
  ["Parallelogram", "Jajar genjang"],
  ["Semicircle", "Setengah lingkaran"],
  ["Ellipse", "Elips"],
  ["Sphere", "Bola"],
  ["Cone", "Kerucut"],
  ["Cylinder", "Tabung"],
];

let wordIndex = 0;
let flipped = false;

function showWord() {
  const cardWord = document.getElementById("flashWord");
  const cardHint = document.getElementById("flashHint");
  const cardIndex = document.getElementById("cardIndex");

  cardWord.textContent = flipped ? words[wordIndex][1] : words[wordIndex][0];
  cardHint.textContent = flipped
    ? "Tap to see the English word"
    : "Tap the card to see the meaning";
  cardIndex.textContent = `Card ${wordIndex + 1} of ${words.length}`;
}

function flipCard() {
  flipped = !flipped;
  showWord();
}

function nextCard() {
  wordIndex = (wordIndex + 1) % words.length;
  flipped = false;
  showWord();
}

function prevCard() {
  wordIndex = (wordIndex - 1 + words.length) % words.length;
  flipped = false;
  showWord();
}

showWord();
