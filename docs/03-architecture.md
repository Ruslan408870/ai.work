# 03. Техническая архитектура

Документ описывает текущее состояние репозитория без предложения смены структуры. Связанные документы: [обзор продукта](./01-overview.md), [функциональная карта](./02-functional-map.md), [эксплуатация](./04-onboarding.md), [техдолг и точки роста](./05-tech-debt-and-growth.md).

## Context

```mermaid
graph LR
    Visitor[Посетитель или пользователь] -->|Открывает страницу| WebApp[Веб-прототип Тренажёрный зал]
    WebApp -->|Хранение server state| SQLite[(SQLite gym-trainer.sqlite)]
    WebApp -. Внешние ссылки в seed-данных .-> YouTube[YouTube search URLs]
```

Внешние интеграции на уровне исполняемой бизнес-логики не обнаружены. В справочнике упражнений хранятся ссылки на страницы поиска YouTube, но серверный HTTP-вызов к ним отсутствует.

## Containers

```mermaid
graph TD
    Browser[Браузер] -->|HTTP static assets| Express[Node.js Express]
    Express -->|express.static| Public[public/]
    Browser -->|Открывает корневую или Live Server страницу| RootUI[Корневая index.html и js/]
    RootUI --> Schedule[Browser schedule state]
    Schedule --> Memory[In-memory arrays and booked counters]

    Express -->|Запуск модуля db.js| NodeSQLite[node:sqlite]
    NodeSQLite -->|read/write| Database[(data/gym-trainer.sqlite)]
    DBInit[db.js] -->|schema.sql| Database
    DBInit -->|exercises.sql| Database
```

Express настраивает JSON-парсер, статическую выдачу каталога `public/` и слушает порт `PORT` или `3000`. Корневая HTML-страница напрямую загружает JS-модули из `js/`; сервер отдаёт только `public/`, поэтому она не включается в статическую выдачу Express как единая клиентская точка входа.

## Components

### Клиентское расписание

```mermaid
graph TD
    Main[main.js] --> BookingForm[Краткая форма записи]
    ScheduleUI[schedule-ui.js] --> ScheduleData[schedule-data.js]
    ScheduleUI --> BookingLogic[booking.js]
    BookingLogic --> ScheduleData
    RootHTML[index.html] --> Main
    RootHTML --> ScheduleUI
    RootHTML --> ScheduleData
    RootHTML --> BookingLogic
```

| Компонент | Ответственность | Состояние |
|---|---|---|
| `js/schedule-data.js` | Справочные данные занятий и расчёт свободных мест | Статический массив в памяти |
| `js/booking.js` | Проверка и изменение бронирования | Состояние локального массива |
| `js/schedule-ui.js` | Вкладки дней, рендер карточек, статусные сообщения | Манипуляция DOM |
| `js/main.js` | Обработка отдельной формы с уведомлением | Нет сетевой передачи |

### Серверные компоненты

| Компонент | Ответственность | Реализованные детали |
|---|---|---|
| `server/index.js` | Точка входа сервера | dotenv, Express, JSON, static middleware, listen |
| `server/db.js` | Инициализация БД | Создание каталога, PRAGMA foreign_keys, schema и seed |
| `server/routes/` | Маршруты API | Каталог присутствует; контроллеров нет |
| `server/ai.js` | Интеграция AI | Заглушка |
| `server/validators.js` | Валидация | Заглушка |

## Стек

| Слой | Технология | Подтверждение в проекте |
|---|---|---|
| Frontend | HTML, CSS, браузерный JavaScript | Корневая и public-страницы |
| HTTP-сервер | Node.js, Express | `package.json`, `server/index.js` |
| База данных | SQLite через встроенный `node:sqlite` | Node.js >=22.12, `server/db.js` |
| Конфигурация | dotenv | Загрузка переменных в `server/index.js` |
| Сборка | Отсутствует | Скрипты запуска только Node.js |

[ASSUMPTION] Node.js встроенный SQLite используется как прототип хранилища и не подразумевает производственную подсистему до появления API.

## Модель данных

```mermaid
erDiagram
    USERS ||--o| USER_PROFILES : has
    USERS ||--o{ TRAINING_PLANS : owns

    USERS {
        integer id PK
        text email UK
        text password_hash
        text created_at
    }

    USER_PROFILES {
        integer user_id PK,FK
        integer age
        text gender
        real height_cm
        real weight_kg
        text goal
        text training_level
        integer workouts_per_week
        text equipment_json
    }

    EXERCISES {
        integer id PK
        text slug UK
        text name
        text description
        text technique
        text common_mistakes
        text video_url
        text equipment_json
    }

    TRAINING_PLANS {
        integer id PK
        integer user_id FK
        text week_start
        text plan_json
        text nutrition_json
        text created_at
    }
```

Ключевые ограничения:

- `users.email` уникален и сравнивается без учёта регистра.
- `user_profiles.user_id` является внешним ключом и первичным ключом.
- Профиль удаляется каскадно вместе с пользователем.
- Планы удаляются каскадно вместе с пользователем.
- Для профиля настроены диапазоны возраста, роста, веса и числа тренировок.
- Пол, цель и уровень подготовки ограничены перечисляемыми значениями.
- Trigger запрещает несовершеннолетним цели кроме `maintain`.
- Упражнение и профильное оборудование используют JSON в текстовом поле.

Отношение БД к бронированию занятий отсутствует: сущности занятия и записи не представлены в SQLite-схеме.

## API-контракты as-is

| Метод | Путь | Реализация | Формат |
|---|---|---|---|
| Любой HTTP-запрос к `public/*` | express.static | Реализовано | Статические файлы |
| Маршруты пользователей и профилей | Нет | Не реализовано | Нет контракта |
| Маршруты расписания | Нет | Не реализовано | Нет контракта |
| Маршруты бронирования | Нет | Не реализовано | Нет контракта |
| Маршруты упражнений | Нет | Не реализовано | Нет контракта |
| Маршруты AI-плана | Нет | Заглушка в `server/ai.js` | Нет контракта |

Версионирование API не обнаружено. Единых кодов ошибок сервера нет, поскольку REST-контроллеры отсутствуют.

## Интеграции

- SQLite используется локально на сервере.
- dotenv читает переменные окружения для порта; конкретный набор переменных проекта не описан.
- Ссылки YouTube являются статическими данными, а не runtime-интеграцией.
- AI-интеграция не реализована.

## Окружения

```mermaid
graph LR
    Developer[Developer] -->|npm run dev| Watch[Node watch process]
    Developer -->|Live Server| StaticRoot[Корневой index.html]
    Watch --> Express[Express :PORT or 3000]
    Express --> Public[public/]
    Express --> SQLite[(Локальный SQLite)]
```

[ASSUMPTION] В репозитории есть только локальная среда разработчика. Staging и production не подтверждены.

## Наблюдения по связанности

- Главная логика расписания сосредоточена в нескольких browser-компонентах и глобальных переменных.
- Серверная БД и browser-bронирование не связаны общим API или общей моделью состояния.
- Корневая и публичная HTML-страницы описывают разные наборы функций.
- Модель БД уже содержит пользователей и профили, но нет обнаруженных HTTP-маршрутов для этих сущностей.

## Допущения

- [ASSUMPTION] Express-сервер используется для нового персонального интерфейса в `public/`.
- [ASSUMPTION] Корневой интерфейс запускается отдельно через Live Server.
- [ASSUMPTION] SQLite-файл является локальным runtime-состоянием и может быть изменяемым приложением.
- [ТРЕБУЕТ ПРОВЕРКИ] Какой deploy target и набор портов используется.
- [ТРЕБУЕТ ПРОВЕРКИ] Какие переменные окружения кроме `PORT` предполагаются.
- [ТРЕБУЕТ ПРОВЕРКИ] Должны ли корневой интерфейс и `public/index.html` объединяться в одну точку входа.
