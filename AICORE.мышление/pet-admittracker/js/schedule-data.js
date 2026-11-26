// const scheduleData = [
//   { id: "sun-strength", day: 0, time: "07:30", type: "Силовая", trainer: "Анна Миронова", room: "Зал «Север»", capacity: 12, booked: 5 },
//   { id: "sun-yoga", day: 0, time: "09:00", type: "Йога", trainer: "Марк Соколов", room: "Малая студия", capacity: 10, booked: 7 },
//   { id: "mon-functional", day: 1, time: "18:00", type: "Функциональная", trainer: "Илья Волков", room: "Главный зал", capacity: 14, booked: 9 },
//   { id: "mon-stretching", day: 1, time: "19:30", type: "Растяжка", trainer: "Ева Лебедева", room: "Малая студия", capacity: 10, booked: 4 },
//   { id: "tue-strength", day: 2, time: "07:30", type: "Силовая", trainer: "Анна Миронова", room: "Зал «Север»", capacity: 12, booked: 8 },
//   { id: "tue-yoga", day: 2, time: "09:00", type: "Йога", trainer: "Марк Соколов", room: "Малая студия", capacity: 10, booked: 6 },
//   { id: "wed-functional", day: 3, time: "18:00", type: "Функциональная", trainer: "Илья Волков", room: "Главный зал", capacity: 14, booked: 11 },
//   { id: "wed-stretching", day: 3, time: "19:30", type: "Растяжка", trainer: "Ева Лебедева", room: "Малая студия", capacity: 10, booked: 3 },
//   { id: "thu-strength", day: 4, time: "07:30", type: "Силовая", trainer: "Анна Миронова", room: "Зал «Север»", capacity: 12, booked: 7 },
//   { id: "thu-yoga", day: 4, time: "09:00", type: "Йога", trainer: "Марк Соколов", room: "Малая студия", capacity: 10, booked: 8 },
//   { id: "fri-functional", day: 5, time: "18:00", type: "Функциональная", trainer: "Илья Волков", room: "Главный зал", capacity: 14, booked: 6 },
//   { id: "fri-stretching", day: 5, time: "19:30", type: "Растяжка", trainer: "Ева Лебедева", room: "Малая студия", capacity: 10, booked: 5 },
//   { id: "sat-strength", day: 6, time: "07:30", type: "Силовая", trainer: "Анна Миронова", room: "Зал «Север»", capacity: 12, booked: 9 },
//   { id: "sat-yoga", day: 6, time: "09:00", type: "Йога", trainer: "Марк Соколов", room: "Малая студия", capacity: 10, booked: 2 }
// ];

// function getSessionsByDay(day) {
//   return scheduleData
//     .filter((session) => session.day === day)
//     .sort((first, second) => first.time.localeCompare(second.time));
// }

// 2.1 Данные: занятия по дням недели с лимитом мест.
// Дни: 0 = понедельник, 1 = вторник, ... 6 = воскресенье.

const DAY_NAMES = ["Понедельник", "Вторник", "Среда", "Четверг", "Пятница", "Суббота", "Воскресенье"];

const TRAINERS = {
    anna: "Анна Миронова",
    mark: "Марк Соколов",
    ilya: "Илья Волков",
    eva: "Ева Лебедева",
};

const scheduleData = [
    // Понедельник
    { id: 1, day: 0, time: "07:30", type: "Силовая", trainer: TRAINERS.anna, room: "Зал «Север»", capacity: 12, booked: 5 },
    { id: 2, day: 0, time: "09:00", type: "Йога", trainer: TRAINERS.mark, room: "Малая студия", capacity: 10, booked: 10 },
    { id: 3, day: 0, time: "18:00", type: "Функциональная", trainer: TRAINERS.ilya, room: "Главный зал", capacity: 15, booked: 8 },
    { id: 4, day: 0, time: "19:30", type: "Растяжка", trainer: TRAINERS.eva, room: "Малая студия", capacity: 10, booked: 3 },
    // Вторник
    { id: 5, day: 1, time: "07:30", type: "Функциональная", trainer: TRAINERS.ilya, room: "Главный зал", capacity: 15, booked: 6 },
    { id: 6, day: 1, time: "09:00", type: "Растяжка", trainer: TRAINERS.eva, room: "Малая студия", capacity: 10, booked: 4 },
    { id: 7, day: 1, time: "18:00", type: "Силовая", trainer: TRAINERS.anna, room: "Зал «Север»", capacity: 12, booked: 11 },
    // Среда
    { id: 8, day: 2, time: "07:30", type: "Силовая", trainer: TRAINERS.anna, room: "Зал «Север»", capacity: 12, booked: 2 },
    { id: 9, day: 2, time: "09:00", type: "Йога", trainer: TRAINERS.mark, room: "Малая студия", capacity: 10, booked: 7 },
    { id: 10, day: 2, time: "18:00", type: "Функциональная", trainer: TRAINERS.ilya, room: "Главный зал", capacity: 15, booked: 15 },
    { id: 11, day: 2, time: "19:30", type: "Растяжка", trainer: TRAINERS.eva, room: "Малая студия", capacity: 10, booked: 5 },
    // Четверг
    { id: 12, day: 3, time: "09:00", type: "Йога", trainer: TRAINERS.mark, room: "Малая студия", capacity: 10, booked: 6 },
    { id: 13, day: 3, time: "18:00", type: "Силовая", trainer: TRAINERS.anna, room: "Зал «Север»", capacity: 12, booked: 9 },
    { id: 14, day: 3, time: "19:30", type: "Функциональная", trainer: TRAINERS.ilya, room: "Главный зал", capacity: 15, booked: 4 },
    // Пятница
    { id: 15, day: 4, time: "07:30", type: "Функциональная", trainer: TRAINERS.ilya, room: "Главный зал", capacity: 15, booked: 7 },
    { id: 16, day: 4, time: "09:00", type: "Йога", trainer: TRAINERS.mark, room: "Малая студия", capacity: 10, booked: 3 },
    { id: 17, day: 4, time: "19:30", type: "Растяжка", trainer: TRAINERS.eva, room: "Малая студия", capacity: 10, booked: 9 },
    // Суббота
    { id: 18, day: 5, time: "10:00", type: "Силовая", trainer: TRAINERS.anna, room: "Зал «Север»", capacity: 12, booked: 4 },
    { id: 19, day: 5, time: "12:00", type: "Йога", trainer: TRAINERS.mark, room: "Малая студия", capacity: 10, booked: 8 },
    // Воскресенье
    { id: 20, day: 6, time: "11:00", type: "Растяжка", trainer: TRAINERS.eva, room: "Малая студия", capacity: 10, booked: 2 },
    { id: 21, day: 6, time: "12:30", type: "Функциональная", trainer: TRAINERS.ilya, room: "Главный зал", capacity: 15, booked: 5 },
];

// Занятия выбранного дня (0-6), отсортированные по времени.
function getSessionsByDay(day) {
    return scheduleData
        .filter((session) => session.day === day)
        .sort((a, b) => a.time.localeCompare(b.time));
}

// Сколько мест ещё свободно у занятия.
function getFreeSeats(session) {
    return session.capacity - session.booked;
}