const $ = id => document.getElementById(id);
const storageKey = "malay-review-v1";
const initialWeak = [13, 14, 16, 17, 20, 21];

let store = {};
try {
  store = JSON.parse(localStorage.getItem(storageKey)) || {};
} catch {
  // Exercises remain available if browser storage is blocked.
}

let cat = "v";
let queue = [];
let pos = 0;
let correct = 0;
let current = null;
let dir = "fr";
let locked = false;
let sessionMode = "q";

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(store));
  } catch {
    // Keep progress in memory for the current visit.
  }
}

function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function norm(text) {
  return text.toLowerCase().normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const stat = entry => store[entry.id] || { right: 0, wrong: 0, streak: 0 };
const mastered = entry => stat(entry).streak >= 3;
const prompt = entry => dir === "fr" ? entry.fr : entry.ms[0];
const solutions = entry => dir === "fr" ? entry.ms : [entry.fr];

function stats() {
  const entries = data[cat];
  let right = 0;
  let wrong = 0;
  for (const entry of entries) {
    right += stat(entry).right;
    wrong += stat(entry).wrong;
  }
  $("total").textContent = entries.length;
  $("mastered").textContent = entries.filter(mastered).length;
  $("accuracy").textContent = right + wrong ? Math.round(100 * right / (right + wrong)) + "%" : "–";
  list();
}

function list() {
  const query = norm($("search").value);
  const entries = data[cat].filter(entry => norm(entry.fr + " " + entry.ms.join(" ")).includes(query));
  const listBody = $("list");
  listBody.replaceChildren();
  for (const entry of entries) {
    const row = document.createElement("tr");
    let status = "·";
    if (stat(entry).right + stat(entry).wrong) status = "↻";
    if (mastered(entry)) status = "✓";
    for (const value of [entry.fr, entry.ms.join(" / "), status]) {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.append(cell);
    }
    listBody.append(row);
  }
}

function priority(entry) {
  const progress = stat(entry);
  let score = -progress.streak;
  if (mastered(entry)) score -= 10;
  if (progress.wrong) score += 3;
  if (cat === "v" && initialWeak.includes(Number(entry.id.slice(1))) && progress.streak < 2) {
    score += 5;
  }
  return score;
}

function start() {
  let entries = shuffle(data[cat]);
  const scope = $("scope").value;
  if (scope === "new") entries = entries.filter(entry => !mastered(entry));
  if (scope === "weak") entries.sort((a, b) => priority(b) - priority(a));
  queue = entries.slice(0, Number($("length").value));
  pos = 0;
  correct = 0;
  sessionMode = $("mode").value;
  show();
}

function hide(id, hidden = true) {
  $(id).classList.toggle("hidden", hidden);
}

function showChoices() {
  const expected = solutions(current).map(norm);
  const questionText = norm(prompt(current));
  const other = shuffle(data[cat].filter(entry =>
    norm(prompt(entry)) !== questionText &&
    !solutions(entry).some(answer => expected.includes(norm(answer)))
  ));
  const options = [solutions(current)[0]];
  for (const entry of other) {
    const answer = solutions(entry)[0];
    if (!options.some(option => norm(option) === norm(answer))) options.push(answer);
    if (options.length === 4) break;
  }
  for (const option of shuffle(options)) {
    const button = document.createElement("button");
    button.textContent = option;
    button.onclick = () => grade(norm(option) === expected[0], button);
    $("choices").append(button);
  }
}

function show() {
  locked = false;
  for (const id of ["feedback", "next", "writeform", "cardcontrols", "rating"]) hide(id);
  $("choices").replaceChildren();
  $("answer").value = "";
  $("answer").disabled = false;
  hide("reveal", false);
  $("progress").style.width = (queue.length ? 100 * pos / queue.length : 100) + "%";

  if (pos >= queue.length) {
    current = null;
    $("counter").textContent = "Session terminée";
    $("question").textContent = queue.length ? `${correct} / ${queue.length} bonnes réponses` : "Tout est maîtrisé !";
    $("feedback").textContent = "Lance une nouvelle session pour continuer.";
    hide("feedback", false);
    stats();
    return;
  }

  current = queue[pos];
  dir = $("direction").value;
  if (dir === "mix") dir = Math.random() < 0.5 ? "fr" : "ms";
  $("counter").textContent = `Question ${pos + 1} / ${queue.length} · ${dir === "fr" ? "FR → MS" : "MS → FR"}`;
  $("question").textContent = prompt(current);
  $("question").lang = dir;
  if (sessionMode === "q") showChoices();
  else if (sessionMode === "write") hide("writeform", false);
  else hide("cardcontrols", false);
}

function feedback(message, missed = false) {
  const element = $("feedback");
  element.classList.toggle("bad", missed);
  element.textContent = message + solutions(current).join(" / ") + (current.note ? "\n" + current.note : "");
  hide("feedback", false);
}

function grade(ok, selectedButton) {
  if (locked || !current) return;
  locked = true;
  const progress = stat(current);
  if (ok) {
    progress.right++;
    progress.streak++;
    correct++;
  } else {
    progress.wrong++;
    progress.streak = 0;
  }
  store[current.id] = progress;
  save();

  const expected = norm(solutions(current)[0]);
  for (const button of $("choices").children) {
    button.disabled = true;
    if (norm(button.textContent) === expected) button.classList.add("good");
    else if (button === selectedButton) button.classList.add("bad");
  }
  $("answer").disabled = true;
  hide("rating");
  feedback(ok ? "Correct ! " : "À retenir : ", !ok);
  hide("next", false);
  stats();
}

function advance() {
  if (!locked) return;
  pos++;
  show();
}

$("writeform").onsubmit = event => {
  event.preventDefault();
  if (locked) {
    advance();
    return;
  }
  const answer = norm($("answer").value);
  if (answer) grade(solutions(current).some(solution => norm(solution) === answer));
};

$("skip").onclick = () => grade(false);
$("reveal").onclick = () => {
  if (locked) return;
  feedback("Réponse : ");
  hide("reveal");
  hide("rating", false);
};
$("miss").onclick = () => grade(false);
$("know").onclick = () => grade(true);
$("next").onclick = advance;
$("start").onclick = start;
$("search").oninput = list;
$("mode").onchange = start;
$("direction").onchange = start;

for (const button of $("nav").children) {
  button.onclick = () => {
    cat = button.dataset.cat;
    for (const tab of $("nav").children) tab.classList.toggle("active", tab === button);
    stats();
    start();
  };
}

$("reset").onclick = () => {
  if (confirm("Effacer toute ta progression ?")) {
    store = {};
    save();
    stats();
    start();
  }
};

stats();
start();
