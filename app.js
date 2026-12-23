const $ = (q) => document.querySelector(q),
  esc = (s) =>
    String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll('"', "&quot;");
function date(n = 0) {
  let d = new Date();
  d.setDate(d.getDate() + n);
  return d.toLocaleDateString("sv-SE");
}
const state = JSON.parse(localStorage.orbit || "null") || {
  tasks: [
    "Review physics notes",
    "Solve 10 calculus problems",
    "Read for 20 minutes",
    "Plan tomorrow",
  ].map((title, i) => ({
    title,
    type: i < 2 ? "Study" : "Personal",
    day: date(),
    priority: i === 0,
  })),
  cards: [],
  logs: {},
  mode: 0,
  left: 1500,
  end: 0,
  goal: 100,
};
const save = () => (localStorage.orbit = JSON.stringify(state));
initWorkspace();
let page = 0,
  day = date(),
  journalDay = day;
function log() {
  return (state.logs[day] ??= { mins: 0, switches: 0 });
}
const pages = ["Today", "Tasks", "Focus", "Study", "Journal", "Progress", "Workspace"];
const icons = [
  "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  "M21 11v9H3V3h12 M8 10l4 4L22 3",
  "M12 5a8 8 0 1 0 .01 0 M10 2h4 M12 9v5l3 1",
  "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
  "M6 3h14v18H6z M3 7h5 M3 12h5 M3 17h5 M11 8h5",
  "M4 20v-6 M11 20V4 M18 20V9",
  "M4 9a9 9 0 1 1 0 7 M4 3v6h6",
  "M5 4l15 8-15 8z",
  "M12 4v16 M4 12h16",
  "M4 12l5 5L20 6",
  "M8 4v16 M16 4v16",
  "M12 2q1 9 10 10-9 1-10 10-1-9-10-10 9-1 10-10Z",
];
const icon = (i) =>
  `<svg viewBox="0 0 24 24" fill="${i == 7 ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[i]}"/></svg>`;
const btn = (label, action, cls = "", title = "") =>
  `<button type=button class="${cls}" onclick="${action}" title="${title}">${label}</button>`;
function go(i) {
  page = i;
  render();
  scrollTo(0, 0);
}
const durations = [25, 5, 15];
function reset(i = state.mode) {
  if (
    (state.end || state.left !== durations[state.mode] * 60) &&
    !confirm("Reset this session?")
  )
    return;
  Object.assign(state, { mode: i, left: durations[i] * 60, end: 0, focusSessionId:null });
  render();
}
function start() {
  if (state.end) {
    state.left = remaining();
    state.end = 0;
  } else { state.end = Date.now() + state.left * 1000; if(!state.mode) state.focusSessionId ??= OrbitCore.id(); }
  render();
}
const remaining = () =>
  state.end
    ? Math.max(0, Math.ceil((state.end - Date.now()) / 1000))
    : state.left;
function tick() {
  if (day !== date()) {
    day = date();
    render();
  }
  let t = remaining();
  if (!t) {
    if (!state.mode) { log().mins += durations[0]; recordFocusCompletion(); }
    state.end = 0;
    state.left = durations[state.mode] * 60;
    render();
    $("#notice").textContent = state.mode
      ? "Break complete. Ready to focus?"
      : "Focus complete. Take a short break.";
    return;
  }
  let value = [Math.floor(t / 60), t % 60]
    .map((x) => String(x).padStart(2, "0"))
    .join(":");
  if ($("#clock")) $("#clock").textContent = value;
  document.title = state.end ? value + " · Orbit" : "Orbit · " + pages[page];
}
setInterval(tick, 300);
document.onvisibilitychange = () => {
  if (document.hidden && state.end && !state.mode) {
    log().switches++;
    save();
  } else if ($("#switches")) $("#switches").textContent = log().switches;
};
function timer() {
  return `<div class=hero><canvas></canvas><div class=tabs>${["Focus", "Short break", "Long break"].map((x, i) => btn(x, "reset(" + i + ")", state.mode === i ? "on" : "")).join("")}</div><div id=clock></div><div class=flex>${btn(icon(state.end ? 10 : 7) + (state.end ? "Pause" : state.left !== durations[state.mode] * 60 ? "Resume" : state.mode ? "Start break" : "Start focus"), "start()", "primary") + btn(icon(6), "reset()", "round", "Reset timer")}</div></div>`;
}
function tasks() {
  let list = state.tasks
    .map((t, i) => ({ ...t, i }))
    .filter((t) => page === 1 || t.day === day || (!t.done && t.day < day))
    .sort(
      (a, b) =>
        !!a.done - !!b.done ||
        !!b.priority - !!a.priority ||
        a.day.localeCompare(b.day),
    );
  return `<section><h2>${icon(1)} ${page ? "All tasks" : "Today's tasks"} <small>${list.filter((t) => t.done).length}/${list.length}</small>${page ? "" : btn("View all →", "go(1)", "link")}</h2>${list.map((t) => `<div class="task ${t.done ? "done" : ""}">${btn(t.done ? icon(9) : "", "toggle(" + t.i + ")", "check", "Toggle completion")}${btn(`<span>${esc(t.title)} ${t.priority ? '<span style="color:#ffbd80">★</span>' : ""}${page || t.day < day ? "<br><small>" + esc(t.day) + "</small>" : ""}</span>`, "edit(" + t.i + ")")}<span class="tag ${t.type}">${t.type}</span>${btn("•••", "edit(" + t.i + ")", "", "Edit task")}</div>`).join("") || "<p>No tasks here yet.</p>"}</section>`;
}
function toggle(i) {
  let t = state.tasks[i];
  t.done = !t.done;
  if (t.done && t.day < day) t.day = day;
  render();
}
const dialog = $("dialog");
function modal(title, body, submit, extra = "") {
  let form = $("form");
  form.innerHTML = `<h2>${title}${btn("✕", "dialog.close()", "link", "Close")}</h2>${body}<div class=flex><button class=primary>Save</button>${extra}</div>`;
  form.onsubmit = (e) => {
    e.preventDefault();
    submit(Object.fromEntries(new FormData(form)));
    dialog.close();
    render();
  };
  dialog.showModal();
}
const field = (label, name, value = "", type = "text") =>
  `<label>${label}<input required name="${name}" type="${type}" value="${esc(value)}" ${type === "number" ? "min=1 max=1440" : type === "text" ? 'pattern=".*\\S.*"' : ""}></label>`;
function edit(i) {
  let t = state.tasks[i] || {};
  modal(
    t.title ? "Edit task" : "Add task",
    field("Task", "title", t.title) +
      field("Date", "day", t.day || day, "date") +
      `<label>Category<select name=type>${["Study", "Personal", "Work"].map((x) => `<option ${x === t.type ? "selected" : ""}>${x}</option>`).join("")}</select></label><label><input style="width:auto" type=checkbox name=priority ${t.priority ? "checked" : ""}> Top priority</label>`,
    (data) =>
      (state.tasks[i ?? state.tasks.length] = { ...t, ...data, id:t.id||OrbitCore.id(), done: t.done }),
    t.title ? btn("Delete", "removeItem(state.tasks," + i + ")", "link") : "",
  );
}
function removeItem(list, i) {
  if (confirm("Delete this item?")) {
    list.splice(i, 1);
    dialog.close();
    render();
  }
}
function goal() {
  modal(
    "Daily goal",
    field("Focus minutes", "goal", state.goal, "number"),
    (x) => (state.goal = +x.goal),
  );
}
function progress() {
  let pct = Math.min(100, Math.floor((log().mins / state.goal) * 100));
  return `<section><h2>${icon(5)}Daily goal${btn("Edit", "goal()", "link")}</h2><div class=flex style="gap:20px"><div class=ring style="background:conic-gradient(#b49bff ${pct}%,#302e45 0)"><b>${pct}%</b></div><div><h2 style="margin-bottom:5px">${log().mins} / ${state.goal} min</h2><p>Focus time today</p></div></div></section>`;
}
function study() {
  return `<section><h2>${icon(3)}Active recall</h2><p>Answer from memory before checking. Missed cards stay due. Remembered cards return after 1, 3, 7, then 14 days.</p>${state.cards.map((c, i) => `<article><h3>${esc(c.q)}</h3>${c.due > day ? "<small>Next review " + c.due + "</small>" : `<details><summary>Reveal answer</summary><p>${esc(c.a)}</p><div class=flex>${btn("Again", "grade(" + i + ",false)") + btn("Remembered", "grade(" + i + ",true)", "primary")}</div></details>`}${btn("Delete card", "removeItem(state.cards," + i + ")", "link")}</article>`).join("")}</section>`;
}
function grade(i, yes) {
  let c = state.cards[i];
  c.due = yes ? date([1, 3, 7, 14][c.level]) : day;
  c.level = yes ? Math.min(3, c.level + 1) : 0;
  state.cards.push(...state.cards.splice(i, 1));
  render();
}
function card() {
  modal(
    "New flashcard",
    field("Question", "q") + field("Answer", "a"),
    (data) => state.cards.push({ ...data, due: day, level: 0 }),
  );
}
function journal() {
  return `<section><h2>Daily reflection</h2><input aria-label="Journal date" type=date value="${journalDay}" onchange="if(this.value){journalDay=this.value;render()}">${["What went well?", "What got in the way?", "If I get distracted tomorrow, I will…"].map((x, i) => `<label>${x}<textarea oninput="note(${i},this.value)">${esc(state.logs[journalDay]?.notes?.[i] || "")}</textarea></label>`).join("")}<small>Saved automatically on this device.</small></section>`;
}
function note(i, v) {
  let entry = (state.logs[journalDay] ??= { mins: 0, switches: 0 });
  (entry.notes ??= [])[i] = v;
  save();
}
function render() {
  $("nav").innerHTML = pages
    .map((x, i) => btn(icon(i===6?3:i) + x, "go(" + i + ")", page === i ? "on" : ""))
    .join("");
  $("main").innerHTML =
    `<header><div><h1>${pages[page]}</h1><p>${new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</p></div>${page < 2 ? btn(icon(8) + "Add task", "edit()", "primary") : page === 3 ? btn("+ New card", "card()", "primary") : ""}</header><p role=status id=notice></p>` +
    [
      () =>
        timer() + dashboardWorkspace() + (ws().mode==="minimal"?tasks():`<div class=grid>${tasks()}<div>${progress()}<section class=tip><h2>${icon(11)}Study tip</h2><p>Close your notes and write down three things you remember. Check what you missed.</p>${btn("Practice active recall →", "go(3)", "link")}</section></div></div>`),
      tasks,
      () =>
        timer() + focusContext() +
        `<section><h2>Attention check</h2><p>Times Orbit went into the background during focus today: <b id=switches>${log().switches}</b>. This includes screen locks. Silence alerts before you start.</p></section>`,
      study,
      journal,
      () =>
        progress() +
        `<section class=tip><h2>Last seven days</h2>${Array.from({ length: 7 }, (_, i) => `<div class=task>${date(-i)} <b style="margin-left:auto">${state.logs[date(-i)]?.mins || 0} min</b></div>`).join("")}</section>`,
      workspace,
    ][page]();
  if ($("canvas")) sky($("canvas"));
  save();
  tick();
}
render();
if ("serviceWorker" in navigator && location.protocol !== "file:")
  navigator.serviceWorker.register("./sw.js");
