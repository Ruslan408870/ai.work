// 2.3 Интерфейс: выбор дня, список занятий и подтверждение записи.
// Зависит от schedule-data.js и booking.js.

const SHORT_DAY_NAMES = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

// Тексты ошибок записи по коду (заполним в подзадаче 2.4).
const ERROR_TEXTS = {
    EMPTY_NAME: "Введите имя в поле «Как к тебе обращаться».",
    ALREADY_BOOKED: "Вы уже записаны на это занятие.",
    FULL: "Мест нет. Выберите другое время или день.",
    PAST: "Это занятие уже прошло. Выберите другое.",
    NOT_FOUND: "Занятие не найдено.",
};

const scheduleList = document.querySelector(".schedule-list");
const scheduleCount = document.querySelector(".schedule-count");
const clientNameInput = document.querySelector("#client-name");

const dayTabs = document.createElement("div");
const scheduleMessage = document.createElement("p");

// 0 = понедельник; по умолчанию открывается сегодняшний день.
let selectedDay = (new Date().getDay() + 6) % 7;

function pluralizeSessions(count) {
    const lastTwo = count % 100;
    const last = count % 10;
    if (lastTwo >= 11 && lastTwo <= 14) return "занятий";
    if (last === 1) return "занятие";
    if (last >= 2 && last <= 4) return "занятия";
    return "занятий";
}

function renderDayTabs() {
    dayTabs.replaceChildren();
    SHORT_DAY_NAMES.forEach((label, day) => {
        const tab = document.createElement("button");
        tab.type = "button";
        tab.className = "day-tab" + (day === selectedDay ? " is-active" : "");
        tab.textContent = label;
        tab.setAttribute("aria-pressed", String(day === selectedDay));
        tab.addEventListener("click", () => {
            selectedDay = day;
            scheduleMessage.textContent = "";
            renderDayTabs();
            renderSessions();
        });
        dayTabs.append(tab);
    });
}

function createSessionRow(session) {
    const freeSeats = getFreeSeats(session);

    const row = document.createElement("article");
    row.className = "session session--bookable";
    row.setAttribute("role", "listitem");

    const time = document.createElement("time");
    time.className = "session-time";
    time.dateTime = session.time;
    time.textContent = session.time;

    const info = document.createElement("div");
    info.className = "session-info";
    const title = document.createElement("h3");
    title.textContent = session.type;
    const place = document.createElement("p");
    place.textContent = session.room + " · " + session.trainer;
    const seats = document.createElement("p");
    seats.className = "seats" + (freeSeats <= 0 ? " is-full" : "");
    seats.textContent = freeSeats > 0 ? "Свободно " + freeSeats + " из " + session.capacity : "Мест нет";
    info.append(title, place, seats);

    const button = document.createElement("button");
    button.type = "button";
    button.className = "book-button";
    button.textContent = "Записаться";
    button.classList.toggle("is-unavailable", freeSeats <= 0 || isSessionPast(session));
    button.addEventListener("click", () => handleBookClick(session.id));

    row.append(time, info, button);
    return row;
}

function renderSessions() {
    const sessions = getSessionsByDay(selectedDay);
    scheduleList.replaceChildren(...sessions.map(createSessionRow));
    scheduleCount.textContent =
        String(sessions.length).padStart(2, "0") + " " + pluralizeSessions(sessions.length).toUpperCase();
}

function handleBookClick(sessionId) {
    const clientName = clientNameInput ? clientNameInput.value : "";
    const result = bookSession(sessionId, clientName);

    scheduleMessage.classList.toggle("is-error", !result.ok);
    if (!result.ok) {
        scheduleMessage.textContent = ERROR_TEXTS[result.code] || "Не удалось записаться на это занятие.";
        return;
    }

    const s = result.session;
    scheduleMessage.textContent =
        clientName.trim() + ", вы записаны: " + s.type + ", " + DAY_NAMES[s.day] + ", " + s.time +
        ". Осталось мест: " + result.freeSeats + ".";
    renderSessions();
}

function initializeScheduleUi() {
    if (!scheduleList || !scheduleCount) return;

    dayTabs.className = "day-tabs";
    dayTabs.setAttribute("role", "group");
    dayTabs.setAttribute("aria-label", "Дни недели");

    scheduleMessage.className = "schedule-message";
    scheduleMessage.setAttribute("role", "status");
    scheduleMessage.setAttribute("aria-live", "polite");

    scheduleList.before(dayTabs);
    scheduleList.after(scheduleMessage);

    renderDayTabs();
    renderSessions();
}

initializeScheduleUi();