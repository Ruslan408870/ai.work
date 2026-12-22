// Тренажёрный зал: расписание и запись, КБЖУ, программа тренировок, справочник и спортивный помощник.
// Всё работает в браузере. Записи и параметры хранятся в localStorage.
// Помощник использует нейросеть через сервер (/api/ask), а без сервера или ключа отвечает по встроенным правилам.
"use strict";

/* ===================== 1. Данные ===================== */

const DAYS = ["Понедельник", "Вторник", "Среда", "Четверг", "Пятница", "Суббота", "Воскресенье"];
const SHORT_DAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

const T = { anna: "Анна Миронова", mark: "Марк Соколов", ilya: "Илья Волков", eva: "Ева Лебедева" };
const R = { north: "Зал «Север»", small: "Малая студия", main: "Главный зал" };

// Занятие: id, день (0 = понедельник), время, тип, тренер, зал, мест всего, уже записано
const SESSIONS = [
    [1, 0, "07:30", "Силовая", T.anna, R.north, 12, 5],
    [2, 0, "09:00", "Йога", T.mark, R.small, 10, 10],
    [3, 0, "18:00", "Функциональная", T.ilya, R.main, 15, 8],
    [4, 0, "19:30", "Растяжка", T.eva, R.small, 10, 3],
    [5, 1, "07:30", "Функциональная", T.ilya, R.main, 15, 6],
    [6, 1, "09:00", "Растяжка", T.eva, R.small, 10, 4],
    [7, 1, "18:00", "Силовая", T.anna, R.north, 12, 11],
    [8, 2, "07:30", "Силовая", T.anna, R.north, 12, 2],
    [9, 2, "09:00", "Йога", T.mark, R.small, 10, 7],
    [10, 2, "18:00", "Функциональная", T.ilya, R.main, 15, 15],
    [11, 2, "19:30", "Растяжка", T.eva, R.small, 10, 5],
    [12, 3, "09:00", "Йога", T.mark, R.small, 10, 6],
    [13, 3, "18:00", "Силовая", T.anna, R.north, 12, 9],
    [14, 3, "19:30", "Функциональная", T.ilya, R.main, 15, 4],
    [15, 4, "07:30", "Функциональная", T.ilya, R.main, 15, 7],
    [16, 4, "09:00", "Йога", T.mark, R.small, 10, 3],
    [17, 4, "19:30", "Растяжка", T.eva, R.small, 10, 9],
    [18, 5, "10:00", "Силовая", T.anna, R.north, 12, 4],
    [19, 5, "12:00", "Йога", T.mark, R.small, 10, 8],
    [20, 6, "11:00", "Растяжка", T.eva, R.small, 10, 2],
    [21, 6, "12:30", "Функциональная", T.ilya, R.main, 15, 5],
].map(([id, day, time, type, trainer, room, capacity, booked]) => ({ id, day, time, type, trainer, room, capacity, booked }));

// Группы мышц, инвентарь и уровни
const GROUPS = { legs: "ноги", glutes: "ягодицы", chest: "грудь", back: "спина", shoulders: "плечи", biceps: "бицепс", triceps: "трицепс", core: "пресс и кор" };
const EQUIP_NAMES = { none: "без инвентаря", dumbbells: "гантели", gym: "тренажёрный зал" };
const TIER = { none: 1, dumbbells: 2, gym: 3 }; // чем выше, тем раньше упражнение попадает в программу
const ALL_LEVELS = ["beginner", "intermediate", "advanced"];
const UP_LEVELS = ["intermediate", "advanced"];

// Справочник упражнений: slug, название, группа, инвентарь, описание, техника, частые ошибки, параметры.
// heavy: работа с большим весом (скрывается для пользователей младше 18 лет), timed: упражнение на время.
const EXERCISES = [
    // Без инвентаря
    ["bodyweight-squat", "Приседание без веса", "legs", "none", "Приседание с использованием веса собственного тела.", "Поставьте стопы примерно на ширине плеч. Отведите таз назад и сгибайте ноги в комфортной амплитуде, сохраняя устойчивую опору всей стопой. Плавно вернитесь в исходное положение.", "Округление спины; колени сводятся внутрь; пятки отрываются от пола."],
    ["wall-push-up", "Отжимание от стены", "chest", "none", "Облегчённый вариант отжимания с опорой руками о стену.", "Встаньте лицом к стене и поставьте ладони на уровне груди. Сгибая руки, приблизьте корпус к стене, затем плавно оттолкнитесь и вернитесь в исходное положение.", "Прогиб в пояснице; локти полностью разведены в стороны; резкое движение.", { levels: ["beginner"] }],
    ["glute-bridge", "Ягодичный мост", "glutes", "none", "Упражнение лёжа для мышц ягодиц и задней поверхности бёдер.", "Лягте на спину, согните ноги и поставьте стопы на пол. Поднимите таз до комфортного положения, сохраняя корпус устойчивым, затем медленно опуститесь.", "Слишком высокий подъём с прогибом в пояснице; толчок вместо плавного движения."],
    ["bird-dog", "Разноимённое вытяжение на четвереньках", "core", "none", "Упражнение на контроль положения корпуса с опорой на руки и колени.", "Встаньте на четвереньки. Медленно вытяните вперёд одну руку и назад противоположную ногу, не поворачивая корпус. Вернитесь и повторите на другую сторону.", "Поворот таза; чрезмерный прогиб в пояснице; резкое движение."],
    ["push-up", "Отжимания от пола", "chest", "none", "Классическое отжимание для груди, плеч и трицепса.", "Обопритесь на ладони чуть шире плеч, тело держите прямой линией. Согните руки, опустите грудь к полу и плавно выжмите себя вверх.", "Провисание таза; локти разведены в стороны; неполная амплитуда.", { levels: UP_LEVELS }],
    ["reverse-lunge", "Выпады назад", "legs", "none", "Упражнение для ног и ягодиц с шагом назад.", "Встаньте прямо, сделайте шаг назад и опустите колено к полу, корпус держите ровно. Оттолкнитесь передней ногой и вернитесь, затем смените ногу.", "Колено уходит внутрь; наклон корпуса вперёд; слишком короткий шаг."],
    ["plank", "Планка", "core", "none", "Статическое упражнение для мышц кора.", "Обопритесь на предплечья и носки, тело держите прямой линией от головы до пяток. Напрягите пресс и ягодицы, дышите ровно.", "Провисание поясницы; поднятый таз; задержка дыхания.", { timed: true }],
    ["superman", "Супермен", "back", "none", "Упражнение лёжа на животе для мышц спины.", "Лягте на живот и вытяните руки вперёд. Плавно поднимите руки и ноги на комфортную высоту, задержитесь на секунду и опуститесь.", "Рывок вверх; запрокидывание головы; чрезмерный прогиб в пояснице."],
    ["single-leg-glute-bridge", "Ягодичный мост на одной ноге", "glutes", "none", "Усложнённый мост для ягодиц и задней поверхности бёдер.", "Лягте на спину, одну ногу согните и поставьте стопу на пол, другую вытяните. Поднимите таз, не заваливая его набок, и медленно опуститесь.", "Перекос таза; прогиб в пояснице; толчок вместо плавного движения.", { levels: UP_LEVELS }],
    ["donkey-kick", "Махи ногой назад на четвереньках", "glutes", "none", "Изолирующее упражнение на ягодицы.", "Встаньте на четвереньки, согните ногу под прямым углом и поднимите её пяткой к потолку, затем медленно вернитесь. Повторите на другую ногу.", "Поворот таза; прогиб в пояснице; взмах за счёт инерции."],
    ["pike-push-up", "Пайк-отжимания", "shoulders", "none", "Отжимания с поднятым тазом для мышц плеч.", "Встаньте в упор и поднимите таз вверх, чтобы тело образовало «домик». Согните руки, опустите голову к полу между ладонями и выжмите себя вверх.", "Опора на макушку; широко разведённые локти; резкое движение.", { levels: UP_LEVELS }],
    ["chair-dips", "Обратные отжимания от стула", "triceps", "none", "Упражнение для задней поверхности рук с опорой на устойчивый стул.", "Обопритесь ладонями на край устойчивого стула, ноги вытяните вперёд. Согните руки, опуская таз вдоль стула, и выпрямите руки.", "Плечи подняты к ушам; таз далеко от опоры; слишком глубокий спуск."],
    // С гантелями
    ["goblet-squat", "Гоблет-присед с гантелью", "legs", "dumbbells", "Присед с гантелью у груди.", "Держите гантель вертикально у груди, стопы на ширине плеч. Присядьте, сохраняя спину ровной, и поднимитесь.", "Округление спины; колени сводятся внутрь; пятки отрываются от пола."],
    ["db-romanian-deadlift", "Румынская тяга с гантелями", "glutes", "dumbbells", "Тяга для задней поверхности бёдер и ягодиц.", "Держите гантели у бёдер, колени слегка согнуты. Отведите таз назад, опуская гантели вдоль ног и сохраняя спину прямой, затем выпрямитесь.", "Округление спины; слишком сильное сгибание коленей; гантели далеко от ног."],
    ["db-floor-press", "Жим гантелей лёжа на полу", "chest", "dumbbells", "Жим гантелей для груди и трицепса.", "Лягте на спину, согните ноги, гантели держите над грудью. Опускайте локти до касания пола и выжимайте гантели вверх.", "Локти разведены под прямым углом; резкое опускание; неравномерное движение рук."],
    ["db-row", "Тяга гантели в наклоне", "back", "dumbbells", "Тяга для мышц спины.", "Обопритесь одной рукой и коленом на опору, спина ровная. Тяните гантель к поясу, сводя лопатку, и плавно опускайте.", "Рывок корпусом; округление спины; тяга к груди вместо пояса."],
    ["db-shoulder-press", "Жим гантелей над головой", "shoulders", "dumbbells", "Жим для мышц плеч.", "Стоя или сидя держите гантели на уровне плеч. Выжмите их вверх без рывка и плавно опустите.", "Прогиб в пояснице; рывок ногами; слишком низкое опускание."],
    ["db-curl", "Сгибание рук с гантелями", "biceps", "dumbbells", "Упражнение для бицепса.", "Встаньте прямо, локти прижмите к корпусу. Согните руки, поднимая гантели к плечам, и медленно опустите.", "Раскачивание корпусом; локти уходят вперёд; резкое опускание."],
    ["db-triceps-extension", "Разгибание руки с гантелью из-за головы", "triceps", "dumbbells", "Упражнение для трицепса.", "Держите гантель двумя руками над головой. Согните руки, опуская гантель за голову, и выпрямите их.", "Локти разводятся в стороны; прогиб в пояснице; слишком тяжёлый вес."],
    ["db-hip-thrust", "Ягодичный мост с гантелью", "glutes", "dumbbells", "Мост с отягощением для ягодиц.", "Лягте на спину, гантель положите на таз, стопы на полу. Поднимите таз до прямой линии от плеч до колен и медленно опуститесь.", "Прогиб в пояснице; слишком высокий подъём; толчок вместо плавного движения."],
    ["db-lunge", "Выпады с гантелями", "legs", "dumbbells", "Выпады для ног и ягодиц с отягощением.", "Гантели держите вдоль корпуса. Сделайте шаг вперёд, опустите заднее колено к полу и оттолкнитесь, вернувшись в исходное положение.", "Колено уходит внутрь; наклон корпуса вперёд; слишком короткий шаг."],
    ["lateral-raise", "Подъём гантелей в стороны", "shoulders", "dumbbells", "Упражнение для средней части плеч.", "Встаньте прямо, гантели вдоль корпуса. Поднимите руки в стороны до уровня плеч и медленно опустите.", "Раскачивание корпусом; подъём выше плеч; слишком тяжёлый вес."],
    // В зале
    ["barbell-squat", "Приседания со штангой", "legs", "gym", "Базовое упражнение для ног и ягодиц.", "Штанга лежит на верхней части спины, стопы на ширине плеч. Отведите таз назад, присядьте с ровной спиной и поднимитесь. Работайте со страховкой.", "Округление спины; колени сводятся внутрь; слишком тяжёлый вес.", { heavy: true, levels: UP_LEVELS }],
    ["leg-press", "Жим ногами в тренажёре", "legs", "gym", "Жим для мышц ног в тренажёре.", "Сядьте в тренажёр, стопы на платформе на ширине плеч. Опускайте платформу до комфортного угла в коленях и выжимайте её, не выпрямляя ноги до конца.", "Отрыв таза от спинки; колени сводятся внутрь; полное выпрямление коленей.", { heavy: true }],
    ["bench-press", "Жим штанги лёжа", "chest", "gym", "Базовое упражнение для груди, плеч и трицепса.", "Лягте на скамью, лопатки сведены, стопы на полу. Опустите штангу к груди и выжмите вверх. Работайте со страховкой.", "Отрыв таза от скамьи; широкие локти; отбив штанги от груди.", { heavy: true }],
    ["lat-pulldown", "Тяга верхнего блока", "back", "gym", "Тяга для широчайших мышц спины.", "Сядьте в тренажёр и возьмитесь за рукоять чуть шире плеч. Тяните её к верхней части груди, сводя лопатки, и плавно возвращайте.", "Раскачивание корпусом; тяга за голову; рывки."],
    ["seated-cable-row", "Тяга нижнего блока сидя", "back", "gym", "Тяга для мышц середины спины.", "Сядьте, спина ровная, колени слегка согнуты. Тяните рукоять к животу, сводя лопатки, и плавно возвращайте.", "Округление спины; откидывание назад; рывок."],
    ["barbell-hip-thrust", "Ягодичный мост со штангой", "glutes", "gym", "Основное упражнение для ягодиц с отягощением.", "Обопритесь лопатками на скамью, штанга лежит на тазу. Поднимите таз до прямой линии от плеч до колен, сожмите ягодицы и опуститесь.", "Прогиб в пояснице; слишком высокий подъём; тяжёлый вес без техники.", { heavy: true, levels: UP_LEVELS }],
    ["barbell-rdl", "Румынская тяга со штангой", "glutes", "gym", "Тяга для задней поверхности бёдер и ягодиц.", "Держите штангу у бёдер, колени слегка согнуты. Отведите таз назад, опуская штангу вдоль ног и сохраняя спину прямой, затем выпрямитесь.", "Округление спины; штанга далеко от ног; слишком тяжёлый вес.", { heavy: true, levels: UP_LEVELS }],
].map(([slug, name, group, equip, description, technique, mistakes, opts = {}]) => ({
    slug, name, group, equip, description, technique, mistakes,
    video: "https://www.youtube.com/results?search_query=" + slug.replace(/-/g, "+") + "+proper+form",
    levels: opts.levels || ALL_LEVELS, heavy: Boolean(opts.heavy), timed: Boolean(opts.timed),
}));

/* ===================== 2. Общие помощники ===================== */

const $ = (selector) => document.querySelector(selector);

// Создаёт элемент; текст вставляется через textContent, поэтому ввод пользователя безопасен
function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
}

const store = {
    get(key, fallback) {
        try {
            const value = localStorage.getItem(key);
            return value ? JSON.parse(value) : fallback;
        } catch {
            return fallback;
        }
    },
    set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch {
            // хранилище недоступно: приложение продолжает работать без сохранения
        }
    },
};

const freeSeats = (session) => session.capacity - session.booked;
const findSession = (id) => SESSIONS.find((s) => s.id === id);
const normalizeName = (name) => String(name || "").trim().toLowerCase().replace(/\s+/g, " ");
const todayIndex = () => (new Date().getDay() + 6) % 7;

function plural(count) {
    const lastTwo = count % 100;
    const last = count % 10;
    if (lastTwo >= 11 && lastTwo <= 14) return "занятий";
    if (last === 1) return "занятие";
    if (last >= 2 && last <= 4) return "занятия";
    return "занятий";
}

// Занятие прошло: только сегодняшнее, время которого раньше текущего
function isPast(session) {
    if (session.day !== todayIndex()) return false;
    const [hours, minutes] = session.time.split(":").map(Number);
    const now = new Date();
    return hours * 60 + minutes <= now.getHours() * 60 + now.getMinutes();
}

/* ===================== 3. Запись на занятие ===================== */

const ERRORS = {
    EMPTY_NAME: "Введи имя в поле «Как к тебе обращаться».",
    ALREADY_BOOKED: "Ты уже записан на это занятие.",
    FULL: "Мест нет. Выбери другое время или день.",
    PAST: "Это занятие уже прошло. Выбери другое.",
    NOT_FOUND: "Занятие не найдено.",
};

let bookings = store.get("gym.bookings", []); // [{ sessionId, name }]
bookings = bookings.filter((b) => findSession(b.sessionId)); // защита от повреждённых данных
bookings.forEach((b) => { findSession(b.sessionId).booked += 1; }); // вернуть сохранённые записи в счётчики

function book(sessionId, name) {
    const session = findSession(sessionId);
    if (!session) return { ok: false, code: "NOT_FOUND" };
    if (!normalizeName(name)) return { ok: false, code: "EMPTY_NAME" };
    if (isPast(session)) return { ok: false, code: "PAST" };
    const duplicate = bookings.some((b) => b.sessionId === sessionId && normalizeName(b.name) === normalizeName(name));
    if (duplicate) return { ok: false, code: "ALREADY_BOOKED" };
    if (freeSeats(session) <= 0) return { ok: false, code: "FULL" };

    session.booked += 1;
    bookings.push({ sessionId, name: String(name).trim() });
    store.set("gym.bookings", bookings);
    return { ok: true, session };
}

function cancelBooking(index) {
    const booking = bookings[index];
    if (!booking) return;
    findSession(booking.sessionId).booked -= 1;
    bookings.splice(index, 1);
    store.set("gym.bookings", bookings);
}

/* ===================== 4. Интерфейс расписания ===================== */

let selectedDay = todayIndex();

function renderTabs() {
    $("#day-tabs").replaceChildren(...SHORT_DAYS.map((label, day) => {
        const tab = el("button", "day-tab" + (day === selectedDay ? " is-active" : ""), label);
        tab.type = "button";
        tab.setAttribute("aria-pressed", String(day === selectedDay));
        tab.addEventListener("click", () => {
            selectedDay = day;
            $("#schedule-message").textContent = "";
            renderTabs();
            renderSessions();
        });
        return tab;
    }));
}

function sessionRow(session) {
    const free = freeSeats(session);
    const row = el("article", "session");
    row.setAttribute("role", "listitem");

    const time = el("time", "session-time", session.time);
    time.dateTime = session.time;

    const info = el("div", "session-info");
    info.append(
        el("h4", null, session.type),
        el("p", null, session.room + ", " + session.trainer),
        el("p", "seats" + (free <= 0 ? " is-full" : ""), free > 0 ? "Свободно " + free + " из " + session.capacity : "Мест нет"),
    );

    const unavailable = free <= 0 || isPast(session);
    const button = el("button", "book-button" + (unavailable ? " is-unavailable" : ""), "Записаться");
    button.type = "button";
    button.setAttribute("aria-disabled", String(unavailable));
    button.addEventListener("click", () => onBookClick(session.id));

    row.append(time, info, button);
    return row;
}

function renderSessions() {
    const sessions = SESSIONS.filter((s) => s.day === selectedDay).sort((a, b) => a.time.localeCompare(b.time));
    $("#schedule-list").replaceChildren(...sessions.map(sessionRow));
    $("#schedule-count").textContent = sessions.length + " " + plural(sessions.length);
}

function renderBookings() {
    const list = $("#my-bookings");
    if (bookings.length === 0) {
        list.replaceChildren(el("li", "empty", "Записей пока нет. Выбери занятие и нажми «Записаться»."));
        return;
    }
    list.replaceChildren(...bookings.map((b, index) => {
        const s = findSession(b.sessionId);
        const item = el("li");
        item.append(el("span", null, s.type + ", " + DAYS[s.day] + " " + s.time + " (" + b.name + ")"));
        const cancel = el("button", "link-button", "Отменить");
        cancel.type = "button";
        cancel.addEventListener("click", () => {
            cancelBooking(index);
            $("#schedule-message").classList.remove("is-error");
            $("#schedule-message").textContent = "Запись отменена.";
            renderSessions();
            renderBookings();
        });
        item.append(cancel);
        return item;
    }));
}

function onBookClick(sessionId) {
    const name = $("#client-name").value;
    const result = book(sessionId, name);
    const message = $("#schedule-message");
    message.classList.toggle("is-error", !result.ok);

    if (!result.ok) {
        message.textContent = ERRORS[result.code] || "Не удалось записаться на это занятие.";
        return;
    }
    const s = result.session;
    message.textContent = name.trim() + ", ты записан: " + s.type + ", " + DAYS[s.day] + ", " + s.time +
        ". Осталось мест: " + freeSeats(s) + ".";
    renderSessions();
    renderBookings();
}

/* ===================== 5. Профиль, КБЖУ и программа ===================== */

const LEVEL_SETS = { beginner: 2, intermediate: 3, advanced: 4 };
const GOAL_RULES = {
    maintain: { reps: "10–12", rest: "60–75 секунд", note: "" },
    lose_weight: { reps: "12–15", rest: "45–60 секунд", note: "Кроме силовых добавь 2–3 прогулки или лёгкого кардио по 20–30 минут." },
    gain_muscle: { reps: "8–12", rest: "90 секунд", note: "Когда все подходы даются легко, добавляй повторение или немного веса." },
};
// В какие дни недели тренироваться при 1-7 занятиях в неделю (0 = понедельник)
const WORKOUT_DAYS = { 1: [0], 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 3, 4], 6: [0, 1, 2, 3, 4, 5], 7: [0, 1, 2, 3, 4, 5, 6] };

// Шаблоны дней: для парней упор на все группы мышц, для девушек больше ягодиц и ног.
// Каждый шаблон: [название дня, [[группа мышц, сколько упражнений], ...]]
const SLOTS = {
    male: {
        fullbody: [["Всё тело", [["legs", 1], ["chest", 1], ["back", 1], ["shoulders", 1], ["core", 1]]]],
        upperlower: [
            ["Верх тела", [["chest", 1], ["back", 1], ["shoulders", 1], ["biceps", 1], ["triceps", 1]]],
            ["Низ тела", [["legs", 2], ["glutes", 1], ["core", 1]]],
        ],
        split: [
            ["Грудь, плечи, трицепс", [["chest", 2], ["shoulders", 1], ["triceps", 1]]],
            ["Спина и бицепс", [["back", 2], ["biceps", 1], ["core", 1]]],
            ["Ноги", [["legs", 2], ["glutes", 1], ["core", 1]]],
        ],
    },
    female: {
        fullbody: [["Всё тело", [["glutes", 2], ["legs", 1], ["back", 1], ["chest", 1], ["core", 1]]]],
        upperlower: [
            ["Верх тела", [["back", 1], ["chest", 1], ["shoulders", 1], ["triceps", 1], ["core", 1]]],
            ["Ягодицы и ноги", [["glutes", 2], ["legs", 2], ["core", 1]]],
        ],
        split: [
            ["Ягодицы (акцент)", [["glutes", 3], ["legs", 1], ["core", 1]]],
            ["Верх тела", [["back", 2], ["chest", 1], ["shoulders", 1]]],
            ["Ноги и ягодицы", [["legs", 2], ["glutes", 2], ["core", 1]]],
        ],
    },
};

const METHODS = {
    fullbody: ["Фулбади", "На каждой тренировке прорабатывается всё тело. Подходит новичкам и тем, кто тренируется 2–3 раза в неделю."],
    upperlower: ["Верх / низ", "Тренировки чередуют верх и низ тела. Хорошо работает при 4 тренировках в неделю."],
    split: ["Сплит", "Каждый день своя группа мышц, больше объёма на каждую. Лучше при 5–6 тренировках в неделю."],
};

let profile = store.get("gym.profile", null);

// Правила те же, что в data/schema.sql (CHECK и триггер для несовершеннолетних)
function validateProfile(p) {
    if (!(p.age >= 1 && p.age <= 120)) return "Возраст должен быть от 1 до 120.";
    if (!(p.heightCm >= 50 && p.heightCm <= 250)) return "Рост должен быть от 50 до 250 см.";
    if (!(p.weightKg >= 10 && p.weightKg <= 500)) return "Вес должен быть от 10 до 500 кг.";
    if (!["female", "male", "other"].includes(p.gender)) return "Выбери пол.";
    if (!GOAL_RULES[p.goal]) return "Выбери цель.";
    if (!LEVEL_SETS[p.trainingLevel]) return "Выбери уровень.";
    if (!(p.workoutsPerWeek >= 1 && p.workoutsPerWeek <= 7)) return "Тренировок в неделю должно быть от 1 до 7.";
    if (!["home", "dumbbells", "gym"].includes(p.place)) return "Выбери, где ты тренируешься.";
    if (!["auto", "fullbody", "upperlower", "split"].includes(p.method)) return "Выбери методику.";
    if (p.age < 18 && p.goal !== "maintain") return "Пользователям младше 18 лет доступна только цель поддержания.";
    return "";
}

// КБЖУ: формула Миффлина и Сан-Жеора, коэффициент активности по числу тренировок, поправка на цель
function calcNutrition(p) {
    const sexShift = p.gender === "male" ? 5 : p.gender === "female" ? -161 : -78;
    const bmr = 10 * p.weightKg + 6.25 * p.heightCm - 5 * p.age + sexShift;
    let kcal = bmr * (1.2 + 0.075 * p.workoutsPerWeek);
    if (p.goal === "lose_weight") kcal *= 0.85;
    if (p.goal === "gain_muscle") kcal *= 1.1;
    kcal = Math.max(kcal, p.gender === "male" ? 1500 : 1200); // нижняя граница

    const protein = p.weightKg * (p.goal === "maintain" ? 1.4 : 1.8);
    const fat = (kcal * 0.25) / 9;
    const carbs = (kcal - protein * 4 - fat * 9) / 4;
    return { kcal: Math.round(kcal), protein: Math.round(protein), fat: Math.round(fat), carbs: Math.max(0, Math.round(carbs)) };
}

// Выбирает упражнения группы; offset меняет выбор от тренировки к тренировке, used не даёт повторов в один день
function pickExercises(pool, group, count, offset, used) {
    const substitute = { shoulders: "chest", biceps: "back", triceps: "chest" }; // если в группе нет подходящих
    let list = pool.filter((e) => e.group === group);
    if (list.length === 0 && substitute[group]) list = pool.filter((e) => e.group === substitute[group]);
    list = list.slice().sort((a, b) => TIER[b.equip] - TIER[a.equip]);

    const picked = [];
    for (let i = 0; i < list.length && picked.length < count; i += 1) {
        const exercise = list[(offset + i) % list.length];
        if (!used.has(exercise.slug)) {
            used.add(exercise.slug);
            picked.push(exercise);
        }
    }
    return picked;
}

// Программа: только упражнения из справочника, учитываются пол, цель, уровень, инвентарь и возраст
function buildPlan(p) {
    const gender = p.gender === "female" ? "female" : "male"; // для варианта «Другой» берётся универсальная программа
    const minor = p.age < 18;
    const allowed = p.place === "gym" ? ["none", "dumbbells", "gym"] : p.place === "dumbbells" ? ["none", "dumbbells"] : ["none"];
    const pool = EXERCISES.filter((e) => allowed.includes(e.equip) && e.levels.includes(p.trainingLevel) && !(minor && e.heavy));

    const method = p.method === "auto" ? (p.workoutsPerWeek <= 3 ? "fullbody" : p.workoutsPerWeek === 4 ? "upperlower" : "split") : p.method;
    const cycle = SLOTS[gender][method];
    const rules = GOAL_RULES[p.goal];
    const sets = minor ? Math.min(LEVEL_SETS[p.trainingLevel], 3) : LEVEL_SETS[p.trainingLevel];

    const days = WORKOUT_DAYS[p.workoutsPerWeek].map((day, i) => {
        const [title, slots] = cycle[i % cycle.length];
        const offset = Math.floor(i / cycle.length);
        const used = new Set();
        const items = [];
        slots.forEach(([group, count]) => {
            pickExercises(pool, group, count, offset, used).forEach((exercise) => {
                items.push({ exercise, sets, reps: exercise.timed ? "30–45 сек" : rules.reps });
            });
        });
        return { day, title, items };
    });

    const audience = p.gender === "female" ? "В программе больше упражнений на ягодицы и ноги."
        : p.gender === "male" ? "В программе есть упражнения на все группы мышц."
            : "Универсальная программа на все группы мышц.";
    const notes = ["Отдых между подходами: " + rules.rest + "."];
    if (rules.note) notes.push(rules.note);
    if (minor) notes.push("Без максимальных весов: работай в комфортной технике и не доводи до отказа.");

    return { method, methodTitle: METHODS[method][0], methodText: METHODS[method][1] + " " + audience, days, notes, sets };
}

function renderResults() {
    const box = $("#results");
    if (!profile) {
        box.replaceChildren(el("p", "empty-note", "Заполни возраст, рост, вес и выбери пол: КБЖУ и программа появятся сами."));
        return;
    }
    const n = calcNutrition(profile);
    const nutrition = el("dl", "nutrition");
    [["Калории", n.kcal + " ккал"], ["Белки", n.protein + " г"], ["Жиры", n.fat + " г"], ["Углеводы", n.carbs + " г"]].forEach(([title, value]) => {
        const cell = el("div");
        cell.append(el("dt", null, title), el("dd", null, value));
        nutrition.append(cell);
    });

    const plan = buildPlan(profile);
    const head = el("div", "plan-head");
    head.append(
        el("h3", null, "Программа: " + plan.methodTitle + ", " + profile.workoutsPerWeek + " в неделю"),
        el("p", "muted", plan.methodText),
    );

    const grid = el("div", "plan");
    plan.days.forEach((day) => {
        const block = el("section", "plan-day");
        const list = el("ul");
        day.items.forEach((item) => {
            list.append(el("li", null, item.exercise.name + ": " + item.sets + " × " + item.reps + " (" + GROUPS[item.exercise.group] + ")"));
        });
        block.append(el("h4", null, DAYS[day.day]), el("p", "muted", day.title), list);
        grid.append(block);
    });

    const notes = el("ul", "notes");
    plan.notes.forEach((text) => notes.append(el("li", null, text)));

    const note = profile.age < 18
        ? "Для пользователей младше 18 лет: только поддержание, без дефицита калорий."
        : "КБЖУ рассчитаны по формуле Миффлина и Сан-Жеора с поправкой на цель.";
    box.replaceChildren(nutrition, head, grid, notes,
        el("p", "warning", note + " Это не медицинская рекомендация. При болях и заболеваниях обратитесь к врачу."));
}

function initProfileForm() {
    const form = $("#profile-form");
    const message = $("#profile-message");
    const radios = (name) => [...form.querySelectorAll('input[name="' + name + '"]')];

    // Вернуть сохранённые значения в форму
    if (profile) {
        ["age", "heightCm", "weightKg"].forEach((key) => { form.elements[key].value = profile[key]; });
        ["gender", "goal", "trainingLevel", "workoutsPerWeek", "place", "method"].forEach((key) => {
            radios(key).forEach((r) => { r.checked = r.value === String(profile[key]); });
        });
    }

    function readProfile() {
        const data = new FormData(form);
        return {
            age: Number(data.get("age")), heightCm: Number(data.get("heightCm")), weightKg: Number(data.get("weightKg")),
            gender: data.get("gender") || "", goal: data.get("goal") || "", trainingLevel: data.get("trainingLevel") || "",
            workoutsPerWeek: Number(data.get("workoutsPerWeek")), place: data.get("place") || "", method: data.get("method") || "",
        };
    }

    // Для возраста младше 18 лет доступна только цель «Поддержание»: остальные кнопки отключаются
    function lockGoalsForMinors() {
        const age = Number(form.elements.age.value);
        const minor = age > 0 && age < 18;
        radios("goal").forEach((r) => { if (r.value !== "maintain") r.disabled = minor; });
        if (minor) radios("goal").forEach((r) => { r.checked = r.value === "maintain"; });
        $("#minor-note").hidden = !minor;
    }

    // Пересчёт при каждом выборе: если данные полные и верные, КБЖУ и программа обновляются сами
    function update(showErrors) {
        const next = readProfile();
        const error = validateProfile(next);
        message.classList.toggle("is-error", Boolean(error) && showErrors);
        if (error) {
            message.textContent = showErrors ? error : "";
            return;
        }
        profile = next;
        store.set("gym.profile", profile);
        message.textContent = "КБЖУ и программа обновлены.";
        renderResults();
    }

    form.addEventListener("change", (event) => {
        if (event.target.name === "age") lockGoalsForMinors();
        update(false);
    });
    form.addEventListener("submit", (event) => {
        event.preventDefault();
        lockGoalsForMinors();
        update(true);
    });
    lockGoalsForMinors();
}

/* ===================== 6. Справочник упражнений ===================== */

function renderCatalog() {
    $("#exercise-list").replaceChildren(...EXERCISES.map((e) => {
        const details = el("details");
        const summary = el("summary", null, e.name + " ");
        summary.append(el("small", null, "(" + GROUPS[e.group] + ", " + EQUIP_NAMES[e.equip] + ")"));
        const link = el("a", null, "Смотреть видео");
        link.href = e.video;
        link.target = "_blank";
        link.rel = "noopener";
        const linkLine = el("p");
        linkLine.append(link);
        details.append(
            summary,
            el("p", null, e.description),
            el("p", null, "Техника: " + e.technique),
            el("p", null, "Частые ошибки: " + e.mistakes),
            linkLine,
        );
        return details;
    }));
}

/* ===================== 7. Спортивный помощник ===================== */

const HELP_TEXT = "Я спортивный помощник. Могу рассказать про технику упражнений, тренировки, восстановление и питание для спорта, показать твои КБЖУ и программу или найти свободные занятия на сегодня.";
const OFF_TOPIC = "Я отвечаю только на вопросы о спорте: тренировки, упражнения, восстановление, питание для спорта. Спроси, например: «как восстанавливаться после тренировки?»";

// Слова, которые не должны считаться названием упражнения
const STOP_STEMS = new Set(["ганте", "штанг", "трена", "сторо", "блока", "нижне", "верхн", "голов", "одной", "ногой", "лёжа", "сидя"]);

// Ищет упражнение по словам из вопроса (по началу слов, чтобы подходили «приседания», «приседаний»)
function findExercise(q) {
    let best = null;
    let bestScore = 0;
    EXERCISES.forEach((e) => {
        const stems = e.name.toLowerCase().replace(/[^а-яё ]/g, " ").split(/\s+/)
            .filter((w) => w.length >= 5).map((w) => w.slice(0, 5)).filter((s) => !STOP_STEMS.has(s));
        const score = stems.filter((s) => q.includes(s)).length;
        if (score > bestScore) { best = e; bestScore = score; }
    });
    return best ? { exercise: best, score: bestScore } : null;
}

function techniqueAnswer(e) {
    return e.name + " (" + GROUPS[e.group] + ", " + EQUIP_NAMES[e.equip] + ")\nТехника: " + e.technique + "\nЧастые ошибки: " + e.mistakes;
}

// Встроенные ответы на частые спортивные вопросы (работают без нейросети)
const KNOWLEDGE = [
    [/креатин/, "Креатин изучен лучше большинства добавок и может немного помогать в силовых тренировках, но он не обязателен. Перед приёмом посоветуйся с врачом, особенно при болезнях почек. Несовершеннолетним принимать его не стоит."],
    [/протеин|белок|белк/, "Белок нужен для восстановления мышц. Ориентир для тренирующихся людей: около 1,4–2 г на килограмм массы тела в день, лучше из обычной еды (мясо, рыба, яйца, творог, бобовые). Протеиновый коктейль удобен, но не обязателен."],
    [/кбжу|калор|макро/, "КБЖУ — это калории, белки, жиры и углеводы. Норма зависит от роста, веса, возраста, активности и цели. Свою норму можно рассчитать в разделе «Параметры»."],
    [/сон|спать|восстан|отдых|перетрен/, "Мышцы растут во время восстановления. Старайся спать 7–9 часов, делай хотя бы 1–2 дня отдыха в неделю и не нагружай одни и те же мышцы два дня подряд. Постоянная усталость и падение результатов — сигнал снизить нагрузку."],
    [/разминк/, "Разминка занимает 5–10 минут: лёгкое кардио, круговые движения суставов и 1–2 лёгких подхода первого упражнения. Растяжку лучше оставить на конец тренировки."],
    [/растяжк|гибкост|шпагат/, "Лёгкую растяжку делай после тренировки: по 20–30 секунд на мышцу, без боли и рывков. Гибкость растёт за недели регулярной практики."],
    [/кардио|бег|ходьб|выносливост|пульс/, "Для здоровья полезно около 150 минут умеренной нагрузки в неделю: быстрая ходьба, велосипед, плавание. Бег начинай с чередования бега и ходьбы и увеличивай нагрузку постепенно."],
    [/сколько раз|как часто|частот/, "Новичку обычно хватает 2–3 тренировок в неделю на всё тело. С опытом можно 4–5 тренировок с делением на верх и низ или сплит."],
    [/похуд|сжечь жир|сбросить вес|сушк/, "Вес снижается при умеренном дефиците калорий (питание и ходьба) и силовых тренировках 2–3 раза в неделю, чтобы сохранить мышцы. Жёсткие диеты вредны. Если тебе меньше 18 лет, дефицит калорий не нужен: выбирай цель «Поддержание»."],
    [/набрат.*(масс|мышц)|нарастит|мышечн.*масс/, "Для роста мышц нужны силовые тренировки с постепенным ростом нагрузки, достаточно белка, небольшой избыток калорий и сон. Результат заметен через месяцы, поэтому важна регулярность."],
    [/вода|воды|пить|гидрат/, "Пей воду в течение дня и небольшими порциями во время тренировки. Хороший ориентир: светло-жёлтый цвет мочи."],
    [/плато|не растёт|не растут|застой/, "Если прогресс остановился, проверь сон и питание, добавь повторение или немного веса, смени упражнения раз в 6–8 недель и сделай лёгкую разгрузочную неделю."],
    [/пресс|кубик/, "Кубики видны при невысоком проценте жира, а не только от упражнений. Для пресса подходят планка и скручивания 2–3 раза в неделю, а жир уходит благодаря общему питанию и активности."],
    [/подтягиван|турник/, "Если подтянуться пока не получается, начни с тяги верхнего блока или резинки, медленных негативных подтягиваний (только вниз) и висов на турнике. Добавляй по одному повторению."],
    [/дыхани/, "Выдыхай на усилии, вдыхай при расслаблении и не задерживай дыхание надолго."],
    [/новичок|с чего начать|начать трениров|начинающ/, "Начни с 2–3 тренировок в неделю на всё тело (фулбади), простых упражнений и лёгкого веса. Следи за техникой, а нагрузку добавляй через 4–6 недель."],
    [/ягодиц|попу|попа|попы/, "Для ягодиц подходят ягодичный мост, румынская тяга, выпады и приседания 2–3 раза в неделю. Если выбрать женский пол в «Параметрах», программа будет с акцентом на ягодицы и ноги."],
    [/фулбади|full ?body/, "Фулбади — тренировка на всё тело за одно занятие. Подходит новичкам и при 2–3 тренировках в неделю."],
    [/сплит/, "Сплит — деление по дням: например, грудь и плечи, спина, ноги. Подходит при 5–6 тренировках в неделю и опыте."],
    [/верх.{0,3}низ/, "Схема «верх / низ» чередует тренировки верха и низа тела. Удобно при 4 тренировках в неделю."],
];

const SPORT_WORDS = /спорт|трениров|упражнен|мышц|качат|зал|фитнес|йог|футбол|баскетбол|волейбол|теннис|бокс|борьб|плаван|велосипед|гантел|штанг|присед|жим|отжим|ягодиц|пресс|спин|грудь|плеч|бицепс|трицепс|питани|диет|добавк|прогресс|осанк|сустав|тренер|подход|повторен|вес тела|форма/;

function localAnswer(question) {
    const q = question.toLowerCase();

    if (/^(привет|здравствуй|добрый|хай|hi|hello)/.test(q)) return "Привет! " + HELP_TEXT;

    // Обычная мышечная боль после тренировки: проверяем раньше общего правила про боль
    if (/крепатур|болят мышцы|болит после трен|мышцы болят/.test(q)) {
        return "Лёгкая крепатура через 1–2 дня после непривычной нагрузки нормальна. Помогают лёгкая активность, сон и вода. Резкая боль в суставе, отёк или боль дольше недели — повод обратиться к врачу.";
    }
    if (/бол(ь|и|ит|ят)|травм|врач|диагноз|давлени|беремен/.test(q)) {
        return "Я не даю медицинских советов. При боли, травме, болезни или беременности обратись к врачу и согласуй с ним нагрузку.";
    }

    // Вопросы про данные пользователя и приложение
    if (/(кбжу|калор)/.test(q) && /мо[йяеи]|мне|мой/.test(q)) {
        if (!profile) return "Сначала заполни раздел «Параметры»: КБЖУ появятся автоматически.";
        const n = calcNutrition(profile);
        return "Твоя норма: " + n.kcal + " ккал, белки " + n.protein + " г, жиры " + n.fat + " г, углеводы " + n.carbs + " г. Это не медицинская рекомендация.";
    }
    if (/мо[йяе]\s+(план|программ)|какой у меня план|мой план|мою программ/.test(q)) {
        if (!profile) return "Сначала заполни раздел «Параметры»: по ним я составлю программу.";
        const plan = buildPlan(profile);
        return "Твоя программа: " + plan.methodTitle + ". Тренировки: " + plan.days.map((d) => DAYS[d.day]).join(", ") +
            ". Подходов на упражнение: " + plan.sets + ". Подробности в разделе «Мой план».";
    }
    if (/занят|запис|расписан|свободн/.test(q)) {
        const today = SESSIONS.filter((s) => s.day === todayIndex() && !isPast(s) && freeSeats(s) > 0)
            .sort((a, b) => a.time.localeCompare(b.time));
        if (today.length === 0) return "На сегодня свободных занятий нет. Посмотри другие дни в расписании.";
        return "Сегодня ещё можно записаться:\n" + today.map((s) => s.time + " " + s.type + ", свободно " + freeSeats(s)).join("\n");
    }

    // Техника упражнений: явный вопрос про технику или точное название упражнения
    const found = findExercise(q);
    const asksTechnique = /техник|как (делать|выполнять|правильно)|ошибк|выполня/.test(q);
    if (found && (asksTechnique || found.score >= 2)) return techniqueAnswer(found.exercise);

    // Общие спортивные темы
    const topic = KNOWLEDGE.find(([pattern]) => pattern.test(q));
    if (topic) return topic[1];

    // Упоминание упражнения без явного вопроса про технику
    if (found) return techniqueAnswer(found.exercise);

    if (/упражнен|техник/.test(q)) {
        return "В справочнике " + EXERCISES.length + " упражнений. Назови любое, например «как делать ягодичный мост?», и я расскажу технику.";
    }
    if (SPORT_WORDS.test(q)) {
        return "На этот вопрос у меня нет готового ответа. Когда подключена нейросеть (ключ в файле .env, запуск через npm start), я отвечаю на любые вопросы о спорте. Пока спроси про технику упражнений, питание, восстановление или разминку.";
    }
    return OFF_TOPIC;
}

let chatHistory = [];
let aiAvailable = null; // null: ещё не проверяли, true: нейросеть работает, false: используем встроенные ответы

// Запрос к серверу: ключ нейросети хранится только на сервере
async function askServer() {
    const body = { messages: chatHistory.slice(-10) };
    if (profile) {
        body.profile = { age: profile.age, gender: profile.gender, goal: profile.goal, trainingLevel: profile.trainingLevel, workoutsPerWeek: profile.workoutsPerWeek };
    }
    const response = await fetch("/api/ask", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (!response.ok) {
        const error = new Error("HTTP " + response.status);
        error.status = response.status;
        throw error;
    }
    const data = await response.json();
    if (!data.reply) throw new Error("Пустой ответ");
    return data.reply;
}

function setChatMode() {
    const text = aiAvailable === true
        ? "Режим: нейросеть. Отвечаю на любые вопросы о спорте."
        : aiAvailable === false
            ? "Режим: встроенные ответы на частые вопросы. Для ответов на любые вопросы подключи нейросеть: ключ в файле .env и запуск через npm start."
            : "Режим определится после первого вопроса.";
    $("#chat-mode").textContent = text;
}

function addMessage(role, text) {
    const log = $("#chat-log");
    const node = el("div", "msg msg--" + role, text);
    log.append(node);
    log.scrollTop = log.scrollHeight;
    return node;
}

async function ask(question) {
    const text = question.trim();
    if (!text) return;
    $("#chat-send").disabled = true;
    addMessage("user", text);
    chatHistory.push({ role: "user", content: text });
    const pending = addMessage("bot", "Думаю…");

    let reply;
    if (aiAvailable !== false) {
        try {
            reply = await askServer();
            aiAvailable = true;
        } catch (error) {
            // нет сервера или ключа: переходим на встроенные ответы; временные сбои (502, 429) не отключают нейросеть
            if (!error.status || error.status === 404 || error.status === 503) aiAvailable = false;
        }
        setChatMode();
    }
    if (reply === undefined) reply = localAnswer(text);

    pending.textContent = reply;
    chatHistory.push({ role: "assistant", content: reply });
    $("#chat-send").disabled = false;
    $("#chat-log").scrollTop = $("#chat-log").scrollHeight;
}

function initAssistant() {
    addMessage("bot", "Привет! " + HELP_TEXT);
    setChatMode();

    $("#chat-chips").replaceChildren(...["Как делать приседания?", "Мои КБЖУ", "Как восстанавливаться после тренировки?", "Свободные занятия сегодня"].map((label) => {
        const chip = el("button", null, label);
        chip.type = "button";
        chip.addEventListener("click", () => ask(label));
        return chip;
    }));

    $("#chat-form").addEventListener("submit", (event) => {
        event.preventDefault();
        const input = $("#chat-input");
        const text = input.value;
        input.value = "";
        ask(text);
    });
}

/* ===================== 8. Запуск ===================== */

$("#booking-form").addEventListener("submit", (event) => event.preventDefault()); // Enter не перезагружает страницу
renderTabs();
renderSessions();
renderBookings();
initProfileForm();
renderResults();
renderCatalog();
initAssistant();
