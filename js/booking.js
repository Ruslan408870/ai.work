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