// 2.2 Логика: запись на занятие и счётчик свободных мест.
// Зависит от schedule-data.js (scheduleData, getFreeSeats).

// Список записей: { sessionId, clientName }
const bookings = [];

// Имя для сравнения: без лишних пробелов и регистра.
function normalizeName(name) {
    return String(name || "").trim().toLowerCase().replace(/\s+/g, " ");
}

// Записан ли уже этот клиент на это занятие.
function isAlreadyBooked(sessionId, clientName) {
    const name = normalizeName(clientName);
    return bookings.some(
        (b) => b.sessionId === sessionId && normalizeName(b.clientName) === name
    );
}

// Записать клиента на занятие.
// Возвращает { ok: true, session, freeSeats } при успехе
// или { ok: false, code } при ошибке (тексты ошибок сделаем в 2.4).
function bookSession(sessionId, clientName) {
    const session = scheduleData.find((s) => s.id === sessionId);
    if (!session) {
        return { ok: false, code: "NOT_FOUND" };
    }
    if (!normalizeName(clientName)) {
        return { ok: false, code: "EMPTY_NAME" };
    }
    if (isSessionPast(session)) {
        return { ok: false, code: "PAST" };
    }
    if (isAlreadyBooked(sessionId, clientName)) {
        return { ok: false, code: "ALREADY_BOOKED" };
    }
    if (getFreeSeats(session) <= 0) {
        return { ok: false, code: "FULL" };
    }

    session.booked += 1;
    bookings.push({ sessionId: sessionId, clientName: String(clientName).trim() });
    return { ok: true, session: session, freeSeats: getFreeSeats(session) };
}
// Занятие уже прошло: только сегодняшние занятия, время которых раньше текущего.
// Занятия других дней недели считаются ближайшими предстоящими.
function isSessionPast(session) {
    const now = new Date();
    const today = (now.getDay() + 6) % 7;
    if (session.day !== today) return false;
    const parts = session.time.split(":").map(Number);
    return parts[0] * 60 + parts[1] <= now.getHours() * 60 + now.getMinutes();
}