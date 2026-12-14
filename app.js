const STORAGE_KEY = "mi_dia_activities_v1";
const COMPLETED_KEY = "mi_dia_completed_today_v1";
const TRIGGERED_KEY = "mi_dia_triggered_alerts_v1";

const DAY_NAMES = [
  "Domingo",
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado"
];

const DEFAULT_ACTIVITIES = [
  {
    id: "act-1",
    title: "Ejercicio de mañana",
    goal: "Empezar el día con energía",
    startTime: "07:00",
    endTime: "08:00",
    days: [1, 2, 3, 4, 5, 6, 0]
  },
  {
    id: "act-2",
    title: "Planificar mi jornada",
    goal: "Organizar mis prioridades",
    startTime: "09:00",
    endTime: "09:30",
    days: [1, 2, 3, 4, 5, 6, 0]
  },
  {
    id: "act-3",
    title: "Leer 20 minutos",
    goal: "Aprender algo nuevo",
    startTime: "13:00",
    endTime: "13:30",
    days: [1, 2, 3, 4, 5, 6, 0]
  },
  {
    id: "act-4",
    title: "Preparar mañana",
    goal: "Cerrar el día con calma",
    startTime: "20:00",
    endTime: "20:20",
    days: [1, 2, 3, 4, 5, 6, 0]
  }
];

let activeReminderActivityId = null;

function getTodayDateString() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function loadActivities() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_ACTIVITIES));
    return [...DEFAULT_ACTIVITIES];
  }
  return JSON.parse(saved);
}

function saveActivities(activities) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(activities));
}

function loadCompletedToday() {
  const today = getTodayDateString();
  const raw = JSON.parse(localStorage.getItem(COMPLETED_KEY) || "{}");
  if (raw.date !== today) {
    const fresh = { date: today, ids: ["act-1", "act-2"] };
    localStorage.setItem(COMPLETED_KEY, JSON.stringify(fresh));
    return fresh.ids;
  }
  return raw.ids || [];
}

function saveCompletedToday(ids) {
  localStorage.setItem(
    COMPLETED_KEY,
    JSON.stringify({ date: getTodayDateString(), ids })
  );
}

function showScreen(screenId) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
  document.getElementById(screenId).classList.add("active");
}

function renderHome() {
  const now = new Date();
  const todayDayIndex = now.getDay();
  document.getElementById("current-day-name").textContent = DAY_NAMES[todayDayIndex];

  const allActivities = loadActivities();
  const todayActivities = allActivities
    .filter((act) => act.days.includes(todayDayIndex))
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const completedIds = loadCompletedToday();
  const completedCount = todayActivities.filter((a) => completedIds.includes(a.id)).length;
  const totalCount = todayActivities.length;

  document.getElementById("progress-badge").textContent = `${completedCount} de ${totalCount}`;
  document.getElementById("total-count").textContent = `${totalCount} EN TOTAL`;

  const percentage = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);
  document.getElementById("progress-fill").style.width = `${percentage}%`;

  const listContainer = document.getElementById("activities-list");
  listContainer.innerHTML = "";

  if (todayActivities.length === 0) {
    listContainer.innerHTML = `<p class="empty-state">No tienes actividades programadas para hoy. Toca "Agregar actividad" para crear una.</p>`;
    return;
  }

  todayActivities.forEach((act) => {
    const isDone = completedIds.includes(act.id);
    const card = document.createElement("article");
    card.className = `activity-card ${isDone ? "completed" : ""}`;

    card.innerHTML = `
      <div class="time-pill">${act.startTime}</div>
      <div class="activity-info">
        <div class="activity-title">${escapeHtml(act.title)}</div>
        <div class="activity-goal">${escapeHtml(act.goal)}</div>
        <div class="preview-actions">
          <button type="button" class="mini-btn" data-preview-start="${act.id}">▶ Inicio</button>
          <button type="button" class="mini-btn" data-preview-end="${act.id}">✓ Cierre</button>
        </div>
      </div>
      <button type="button" class="checkbox-btn ${isDone ? "checked" : ""}" data-toggle-id="${act.id}" aria-label="Marcar actividad">
        ${isDone ? "✓" : ""}
      </button>
    `;

    listContainer.appendChild(card);
  });
}

function toggleActivityCompletion(id) {
  const completed = loadCompletedToday();
  const exists = completed.includes(id);
  const updated = exists ? completed.filter((item) => item !== id) : [...completed, id];
  saveCompletedToday(updated);
  renderHome();
}

function openStartReminder(activity) {
  activeReminderActivityId = activity.id;
  document.getElementById("start-reminder-title").textContent = activity.title;
  document.getElementById("start-reminder-goal").textContent = activity.goal;
  showScreen("screen-start-reminder");
}

function openEndReminder(activity) {
  activeReminderActivityId = activity.id;
  document.getElementById("end-reminder-title").textContent = activity.title;
  document.getElementById("end-reminder-goal").textContent = activity.goal;
  showScreen("screen-end-reminder");
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// Revisar cada 20 segundos si llegó la hora de inicio o fin
function checkScheduledReminders() {
  const now = new Date();
  const currentHHMM = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  const todayDayIndex = now.getDay();
  const todayDate = getTodayDateString();

  const triggered = JSON.parse(localStorage.getItem(TRIGGERED_KEY) || "{}");
  if (triggered.date !== todayDate) {
    triggered.date = todayDate;
    triggered.events = [];
  }

  const activities = loadActivities().filter((a) => a.days.includes(todayDayIndex));

  activities.forEach((act) => {
    const startKey = `${act.id}-start-${currentHHMM}`;
    const endKey = `${act.id}-end-${currentHHMM}`;

    if (act.startTime === currentHHMM && !triggered.events.includes(startKey)) {
      triggered.events.push(startKey);
      localStorage.setItem(TRIGGERED_KEY, JSON.stringify(triggered));
      openStartReminder(act);
    } else if (act.endTime === currentHHMM && !triggered.events.includes(endKey)) {
      triggered.events.push(endKey);
      localStorage.setItem(TRIGGERED_KEY, JSON.stringify(triggered));
      openEndReminder(act);
    }
  });
}

// Eventos de navegación y formulario
document.getElementById("btn-open-new").addEventListener("click", () => {
  showScreen("screen-new");
});

document.getElementById("btn-back-home").addEventListener("click", () => {
  showScreen("screen-home");
});

document.querySelectorAll(".day-pill").forEach((pill) => {
  pill.addEventListener("click", () => {
    pill.classList.toggle("active");
  });
});

document.getElementById("activity-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const title = document.getElementById("input-title").value.trim();
  const goal = document.getElementById("input-goal").value.trim();
  const startTime = document.getElementById("input-start").value;
  const endTime = document.getElementById("input-end").value;

  const selectedDays = Array.from(document.querySelectorAll(".day-pill.active")).map((btn) =>
    Number(btn.dataset.day)
  );

  if (selectedDays.length === 0) {
    alert("Selecciona al menos un día de la semana.");
    return;
  }

  const activities = loadActivities();
  activities.push({
    id: `act-${Date.now()}`,
    title,
    goal,
    startTime,
    endTime,
    days: selectedDays
  });

  saveActivities(activities);
  e.target.reset();
  renderHome();
  showScreen("screen-home");
});

document.getElementById("activities-list").addEventListener("click", (e) => {
  const toggleBtn = e.target.closest("[data-toggle-id]");
  if (toggleBtn) {
    toggleActivityCompletion(toggleBtn.dataset.toggleId);
    return;
  }

  const startBtn = e.target.closest("[data-preview-start]");
  if (startBtn) {
    const act = loadActivities().find((a) => a.id === startBtn.dataset.previewStart);
    if (act) openStartReminder(act);
    return;
  }

  const endBtn = e.target.closest("[data-preview-end]");
  if (endBtn) {
    const act = loadActivities().find((a) => a.id === endBtn.dataset.previewEnd);
    if (act) openEndReminder(act);
  }
});

document.querySelectorAll("[data-close-reminder]").forEach((btn) => {
  btn.addEventListener("click", () => {
    showScreen("screen-home");
  });
});

document.getElementById("btn-complete-activity").addEventListener("click", () => {
  if (activeReminderActivityId) {
    const completed = loadCompletedToday();
    if (!completed.includes(activeReminderActivityId)) {
      saveCompletedToday([...completed, activeReminderActivityId]);
    }
  }
  renderHome();
  showScreen("screen-home");
});

// Registrar Service Worker para instalación en celular (PWA)
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

renderHome();
setInterval(checkScheduledReminders, 20000);
