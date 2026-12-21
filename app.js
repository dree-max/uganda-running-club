const STORAGE_KEY = "stride-uganda-runs";

const sampleRuns = [
  { id: "sample-1", name: "Amina N.", distance: 6.4, duration: 38, location: "Kampala", note: "Sunrise miles around Kololo. Best way to start the day.", date: "Today · 6:42 AM", elevation: 86, tone: "orange" },
  { id: "sample-2", name: "Brian K.", distance: 10.2, duration: 56, location: "Entebbe", note: "Lake breeze made every kilometre feel easy.", date: "Today · 6:18 AM", elevation: 42, tone: "blue" },
  { id: "sample-3", name: "Sarah M.", distance: 4.8, duration: 31, location: "Jinja", note: "A quick loop before the day gets going.", date: "Yesterday · 5:55 PM", elevation: 31, tone: "" },
];

const list = document.querySelector("#activity-list");
const filter = document.querySelector("#location-filter");
const dialog = document.querySelector("#run-dialog");
const form = document.querySelector("#run-form");
const formError = document.querySelector("#form-error");

function getRuns() {
  try {
    const savedRuns = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return [...savedRuns, ...sampleRuns];
  } catch {
    return [...sampleRuns];
  }
}

function formatDuration(minutes) {
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return hours ? `${hours}h ${remainder}m` : `${remainder} min`;
}

function renderRuns() {
  const location = filter.value;
  const runs = getRuns().filter((run) => location === "all" || run.location === location);
  list.replaceChildren();

  runs.forEach((run) => {
    const card = document.createElement("article");
    card.className = "activity-card";

    const avatar = document.createElement("span");
    avatar.className = `avatar ${run.tone || ""}`;
    avatar.setAttribute("aria-hidden", "true");
    avatar.textContent = run.name.trim().charAt(0).toUpperCase();

    const details = document.createElement("div");
    const person = document.createElement("p");
    person.className = "activity-person";
    person.textContent = run.name;

    const summary = document.createElement("p");
    summary.className = "activity-detail";
    summary.textContent = `${run.location}  ·  ${formatDuration(run.duration)}  ·  ${run.date}`;

    details.append(person, summary);

    if (run.note) {
      const note = document.createElement("p");
      note.className = "activity-note";
      note.textContent = run.note;
      details.append(note);
    }

    const stats = document.createElement("div");
    stats.className = "activity-stats";
    const distance = document.createElement("p");
    distance.className = "activity-distance";
    distance.textContent = Number(run.distance).toFixed(1);
    const unit = document.createElement("small");
    unit.textContent = "KM";
    distance.append(unit);
    const elevation = document.createElement("span");
    elevation.className = "activity-time";
    elevation.textContent = `${run.elevation || 0} m elevation`;
    stats.append(distance, elevation);

    card.append(avatar, details, stats);
    list.append(card);
  });

  document.querySelector("#feed-count").textContent = String(runs.length).padStart(2, "0");
  document.querySelector("#empty-state").hidden = runs.length !== 0;
}

function updateWeeklyStats() {
  const now = new Date();
  const startOfWeek = new Date(now);
  const day = (now.getDay() + 6) % 7;
  startOfWeek.setHours(0, 0, 0, 0);
  startOfWeek.setDate(now.getDate() - day);

  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(startOfWeek.getDate() + 6);
  const formatDate = (date, options) => date.toLocaleDateString("en-GB", options);
  const startLabel = formatDate(startOfWeek, { day: "numeric", month: "short" });
  const endLabel = formatDate(endOfWeek, { day: "numeric", month: "short" });
  document.querySelector("#date-range").textContent = `· ${startOfWeek.getMonth() === endOfWeek.getMonth() ? `${startOfWeek.getDate()}–${endLabel}` : `${startLabel}–${endLabel}`}`;

  const loggedRuns = getRuns().filter((run) => run.createdAt && new Date(run.createdAt) >= startOfWeek);
  const totalDistance = loggedRuns.reduce((sum, run) => sum + Number(run.distance), 0);
  const totalElevation = loggedRuns.reduce((sum, run) => sum + Number(run.elevation || 0), 0);
  document.querySelector("#weekly-distance").textContent = totalDistance.toFixed(1);
  document.querySelector("#weekly-runs").textContent = String(loggedRuns.length);
  document.querySelector("#weekly-elevation").textContent = String(totalElevation);
}

document.querySelectorAll("[data-open-run]").forEach((button) => {
  button.addEventListener("click", () => {
    formError.hidden = true;
    dialog.showModal();
  });
});

document.querySelector("[data-close-run]").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

filter.addEventListener("change", renderRuns);

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const nameField = document.querySelector("#runner-name");
  nameField.setCustomValidity(nameField.value.trim() ? "" : "Please enter your name.");
  if (!form.reportValidity()) return;

  const data = new FormData(form);
  const run = {
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    name: String(data.get("name")).trim(),
    distance: Number(data.get("distance")),
    duration: Number(data.get("duration")),
    location: String(data.get("location")),
    note: String(data.get("note")).trim(),
    date: "Just now",
    createdAt: new Date().toISOString(),
    elevation: 0,
    tone: "",
  };

  try {
    const savedRuns = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    localStorage.setItem(STORAGE_KEY, JSON.stringify([run, ...savedRuns]));
  } catch {
    formError.hidden = false;
    return;
  }

  filter.value = "all";
  renderRuns();
  updateWeeklyStats();
  form.reset();
  dialog.close();
});

renderRuns();
updateWeeklyStats();
