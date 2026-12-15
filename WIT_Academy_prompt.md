# ПРОМТ: сверстать платформу WIT Academy (Women in Tech Academy)

## 0. Роль и задача

Ты — senior frontend-разработчик с сильным чувством дизайна. Сверстай по этому описанию 12 экранов образовательной платформы **WIT Academy**: сайт, тест на сильные стороны, AI-ментор, книжный клуб, курсы, кабинет студентки и админ-панель.

Источник дизайна (Figma): https://www.figma.com/design/xEe5IYg4p2rnoz26tVerxl/tech_academy--Community-?node-id=0-1
Если у тебя есть доступ к Figma, сверяйся с ним. Если нет, этого документа достаточно.

**Правила**
1. Тексты интерфейса бери из документа дословно, на английском. Не сокращай, не переводи и не придумывай новые.
2. Цвета, шрифты, размеры, отступы и радиусы бери только из раздела 2.
3. Сделай все 12 экранов целиком. Никаких «TODO», «аналогично» и lorem ipsum.
4. Теней, градиентов и стекла в дизайне нет. Глубину дают рамки 1px и смена фона.
5. Повторяющиеся блоки выноси в компоненты, данные — в отдельные mock-файлы.
6. Если чего-то нет в макете (раздел 7), делай в том же стиле и перечисли такие места в конце работы.

**Обозначения:** «Eyebrow» — маленькая надпись капсом над заголовком. Знак `/` внутри заголовка в кавычках — перенос строки на десктопе. Размеры в px.

---

## 1. Стек (замени, если нужен другой)

- Next.js (App Router), React, TypeScript, Tailwind CSS; токены из раздела 2 — в CSS-переменных и теме Tailwind.
- Шрифты: Playfair Display, Inter, Source Code Pro. Иконки: Material Symbols Outlined.
- Графики (радар, столбцы) — собственный SVG, без тяжёлых библиотек.
- Локализация EN / RU / TJ: все строки в словарях. EN заполнить полностью; для RU и TJ подготовить те же ключи и показывать EN, пока перевода нет.
- Бэкенд не нужен: типизированные mock-данные и слой `services/`, который потом легко заменить на REST API.

### Маршруты

| № | Экран | Маршрут | Figma node | Размер |
|---|---|---|---|---|
| 1 | Home | `/` | 1:2 | 1280×8329 |
| 2 | Discover Yourself — Introduction | `/discover` | 1:770 | 1280×2205 |
| 3 | Discover Yourself — Assessment | `/discover/assessment` | 1:1019 | 1280×1112 |
| 4 | Discover Yourself — Results Dashboard | `/discover/results` | 1:1113 | 1280×2654 |
| 5 | Aira AI Mentor | `/mentor` | 1:1425 | 1280×1377 |
| 6 | The Reading Room — Library | `/reading-room` | 1:1608 | 1280×3420 |
| 7 | The Reading Room — Book Details | `/reading-room/[slug]` | 1:1969 | 1280×2241 |
| 8 | Programs — Course Catalog | `/programs` | 1:2214 | 1280×1594 |
| 9 | Programs — Course Details & Enrollment | `/programs/[slug]` | 1:2488 | 1280×1486 |
| 10 | Programs — Course Learning Interface | `/learn/[course]/[lesson]` | 1:2690 | 1280×1128 |
| 11 | Student Dashboard | `/dashboard` | 1:2831 | 1280×1745 |
| 12 | Admin Dashboard | `/admin` | 1:3146 | 1280, контент до 1647 |

---

## 2. Дизайн-система

**Характер:** спокойный редакционный стиль, похожий на литературный журнал. Кремовый фон, глубокий сливовый цвет, крупная антиква, много воздуха. Не «типичный IT-сайт».

### 2.1 Цвета

| Токен | HEX | Где |
|---|---|---|
| `bg` | `#FAF7F2` | фон страниц, шапка, вложенные блоки, поля ввода |
| `surface` | `#FFFFFF` | карточки |
| `surface-muted` | `#F3F0EB` | дорожки прогресса, нейтральные бейджи, шапка чата |
| `ink` | `#291B35` | основной текст, тёмные секции, футер, тёмные кнопки |
| `ink-raised` | `#392A45` | дорожка плеера, обложка Meditations |
| `muted` | `#645C65` | вторичный текст |
| `placeholder` | `#6B7280` | плейсхолдеры |
| `primary` | `#714B80` | главные кнопки, ссылки, eyebrow, прогресс, активные рамки |
| `primary-deep` | `#442154` | бейджи и активные пункты на тёмном |
| `primary-mid` | `#5D386C` | обложка Invisible Women |
| `lilac` | `#E9DCEB` | бейджи, активный язык, светлая кнопка на тёмном |
| `lilac-text` | `#D4BFE1` | вторичный текст на тёмном |
| `lilac-bright` | `#F8D8FF` | текст бейджей на `#442154` |
| `berry` | `#762B56` | отдельные eyebrow, обложка A Room of One's Own |
| `berry-soft` | `#FFECF2` | текст на `berry` |
| `pink` | `#C46C9A` | точки уведомлений, счётчик в админке |
| `border` | `#E5E2DD` | рамки карточек и разделители |
| `border-strong` | `#CFC3CE` | рамки полей и вторичных кнопок |
| `border-dark` | `#50415D` | разделители на тёмном |
| `border-dark-strong` | `#695876` | рамки карточек и кнопок на тёмном |
| `success` | `#2E6F40` | «Online», пройденные уроки, рост |
| `warning` | `#9A6700` | «Pending review» |
| `danger` | `#BA1A1A` | «Suspend», «Archive» |

Полупрозрачный `lilac` для фонов: 25%, 35%, 40%, 45%, 50%, 60%, 70%, 75% (указано по месту).

### 2.2 Типографика (размер / высота строки / трекинг)

| Стиль | Параметры |
|---|---|
| Display | Playfair Display 600, 56/62, −1px |
| H1 | Playfair Display 600, 44/50, −0.75px |
| H2 | Playfair Display 500, 36/44, −0.5px |
| H3 и крупные цифры | Playfair Display 500, 28/36, −0.25px |
| Логотип «WIT.» | Playfair Display 500, 28/36, −0.7px |
| H4 (заголовок карточки) | Playfair Display 500, 22/30 |
| H5 | Playfair Display 600, 20/28, −0.2px |
| Название книги в мелкой карточке | Playfair Display 600, 16/24 |
| Цитата | Playfair Display Italic, 16/26 или 22/36 |
| Заголовок карточки sans | Inter 600, 20/28, −0.2px |
| Лид | Inter 400, 18/28 |
| Текст | Inter 400, 16/26 |
| Подзаголовок | Inter 600, 16/24 |
| Мелкий текст | Inter 400, 14/22 |
| Кнопки и ссылки | Inter 600, 14/20, +0.1px |
| Подпись, бейдж | Inter 600, 12/16, +0.4px |
| Eyebrow | Inter 600, 12/16, +1.2px, UPPERCASE (в мелких карточках +0.6px) |
| Моно (даты, счётчики, %) | Source Code Pro 500, 13/20; мелкий 600, 12/16, +0.4px |

### 2.3 Сетка и отступы
- Экран 1280, поля 32, контент 1216. Шапка имеет поля 24.
- Шаг 4/8: 4, 8, 16, 24, 32, 48, 64, 96.
- Секции: padding 96/32, снизу граница 1px `border`. Заголовок секции → контент: 48.
- Сетки: 3 колонки по 389 с gap 24; 4 колонки по 292 с gap 16; двухколоночные 689/479 и 584/584 с gap 48; 488/696 с gap 32.
- Карточка: padding 24 (крупная 32, малая 16), рамка 1px `border`.

### 2.4 Радиусы
4 — активный сегмент; 8 — кнопки, поля, малые карточки, обложки; 12 — карточки, изображения; 16 — крупные панели; 9999 — бейджи, чипы, прогресс, аватары.

### 2.5 Компоненты
- **Button primary:** фон `primary`, белый текст, радиус 8, padding 14/24 (высота 48). Малая: 10/16 (высота 40). Часто со стрелкой 16px.
- **Button secondary:** белый фон, рамка `border-strong`, текст `ink`.
- **Button dark:** фон `ink`, белый текст. **Button light (на тёмном):** фон `lilac`, текст `ink`. **Button outline (на тёмном):** рамка `#695876`, белый текст.
- **Link action:** Inter 600 14, `primary`, стрелка 16px.
- **Badge:** pill, padding 4/12 или 2/10, фон `lilac`, текст `ink`. Варианты: `ink` + белый; `#442154` + `#F8D8FF`; `surface-muted` + `muted`.
- **Filter chip:** pill, padding 8/14, белый с рамкой, текст `muted`; активный — фон `ink`, белый текст, без рамки.
- **Progress:** высота 8 (в плеере и мини-карточке книги 6), дорожка `#F3F0EB`, заполнение `primary` (выделенное `ink`), pill.
- **Input / Textarea / Select:** фон `bg`, рамка `border-strong`, радиус 8, padding 10/12, Inter 14; label Inter 600 12 `ink`.
- **Avatar:** круг с рамкой `border`: 32, 36, 40, 48, 64, 80.
- **Accordion:** строка padding 16/0, нижняя граница, Inter 600 16, шеврон 24 `primary`.
- **RadarChart:** 5 осей сверху по часовой стрелке: Analytical, Logic, Detail, Comms, Creative. Сетка из пятиугольников, заливка `lilac`, контур `primary`.
- **BookCover:** типографическая обложка без картинки: плашка цвета, сверху категория, по центру название, внизу автор.

### 2.6 Шапка (экраны 1, 2, 4–9, 11)
Высота 81, фон `bg`, нижняя граница, sticky.
- Слева: `WIT.`
- Меню, gap 8, Inter 14: `Home` · `About` · `Explore IT` · `Programs` · `Discover Yourself` · `AI Mentor` · `Book Club` · `Community` · `Career`. Активный пункт: Inter 600, `ink`, нижняя линия `primary`. Остальные `muted`.
- Справа: переключатель языка в белой рамке `EN` / `RU` / `TJ` (активный — фон `lilac`, радиус 4); ссылка `Sign In`; кнопка `Join Academy`.
- Для вошедшей студентки (экран 11) вместо Sign In и Join Academy — кнопка уведомлений: иконка колокольчика и `3`.

Активный пункт: 1 Home; 2, 4 Discover Yourself; 5 AI Mentor; 6, 7 Book Club; 8, 9, 11 Programs.

### 2.7 Футер (экраны 1, 2, 4, 6–9, 11)
Фон `ink`, padding 64/32, сетка: 488 + 176 + 176 + 280, под ней линия `border-dark`.
- Колонка 1: `WIT.` + `WOMEN IN TECH ACADEMY`; `Helping every girl and woman discover her potential, find her own place in technology, gain valuable skills, and build an independent future.`; курсивом `"Your Potential. Your Path. Your Future."`
- `PLATFORM`: Explore IT, Programs, Discover Yourself, Aira AI Mentor
- `COMMUNITY`: The Reading Room, Workshops & Events, Career Center, About Academy
- `CONTACT & LANGUAGE`: `hello@wit-academy.org`; LinkedIn, Instagram, Telegram; языки EN (активный, фон `#442154`, текст `#F8D8FF`), RU, TJ
- Низ: `© 2026 Women in Tech Academy. All rights reserved.` · справа `Privacy Policy`, `Terms of Service`

В макете футер на внутренних страницах слегка урезан (соцсети есть только на главной). Используй один полный футер везде.

---

## 3. Экраны

### ЭКРАН 1. Home `/`

**1.1 Hero** — две колонки 689/479.
- Eyebrow: `WOMEN IN TECHNOLOGY • EDUCATION • COMMUNITY`
- Display: `Your future in / technology starts with / discovering yourself.`
- Лид: `Explore your strengths, discover your path, and build the skills to create your own future in technology.`
- Кнопки: primary `Discover Your Potential` →; secondary `Explore Programs`
- Линия сверху и три показателя (H3 + подпись): `12` Career tracks · `24/7` Aira AI guidance · `EN/RU/TJ` Multilingual access
- Справа белая карточка (padding 8, радиус 12) с фото 461×614 и подписью: слева `Your Potential. Your Path. Your Future.`, справа моно `WIT • 2026`

**1.2 Our Philosophy** — 488/696.
- Eyebrow (`berry`): `OUR PHILOSOPHY`
- H1: `Technology is bigger / than programming.`
- `Not everyone has to become a developer. The world of technology needs designers, analysts, project managers, researchers, creative thinkers, and problem solvers.`
- Курсив: `"Technology has room for everyone."`
- Справа фото 696×392, под ним сетка 2×2, у каждого пункта верхняя линия:
  - **Design & Human Experience** — Shape intuitive digital products through research, empathy, and visual systems.
  - **Data & Strategic Insight** — Translate complex patterns into clear decisions for organizations and teams.
  - **Leadership & Coordination** — Guide multidisciplinary teams from early concept to reliable product launch.
  - **Engineering & Quality** — Build resilient web applications, APIs, and rigorous testing pipelines.

**1.3 Twelve paths**
- Eyebrow `EXPLORE YOUR POSSIBILITIES`; H2 `Twelve paths into the / technology ecosystem.`
- Справа внизу: `Every role requires a distinct blend of curiosity, structure, and communication. Select any direction to inspect skills and learning tracks.`
- Bento-сетка 4 колонки, gap 16. Frontend занимает 2 колонки, Product Management — всю ширину (4). У обычных карточек иконка 22 `primary`, заголовок Inter 600 20, ссылка `Explore Career` ↗ (12px).

| Карточка | Иконка | Текст | Вид |
|---|---|---|---|
| Frontend Development (2 кол.) | `code` в плашке 44 `lilac` | Craft responsive, accessible web interfaces where visual design meets clean interactive code. | белая, заголовок Playfair 22, справа моно `Engineering`, ссылка 14px с → |
| Backend Development | `dns` | Architect APIs, databases, and scalable server logic that power modern applications. | белая |
| UI/UX Design | `design_services` | Research human behavior and design clear, dignified digital experiences. | `lilac` 50%, весь текст `ink` |
| Quality Assurance | `verified` | Protect software reliability through structured testing and sharp attention to detail. | белая |
| Data Analytics | `query_stats` | Uncover meaningful trends in complex datasets and guide evidence-based strategy. | **тёмная `ink`**, текст `lilac-text`, заголовок и ссылка белые |
| Project Management | `view_kanban` | Coordinate timelines, unblock teams, and deliver ambitious initiatives on schedule. | белая |
| Business Analysis | `hub` | Translate stakeholder goals into clear technical requirements and process improvements. | белая |
| IT Administration | `shield_lock` | Maintain secure cloud infrastructure, networks, and reliable organizational systems. | белая |
| Digital Marketing | `campaign` | Connect technology products with global audiences through data-informed storytelling. | белая |
| Technical Writing | `edit_document` | Turn intricate engineering concepts into clear documentation, guides, and API references. | белая |
| IT Recruitment | `groups` | Identify engineering talent and build thriving, inclusive technology teams. | белая |
| Product Management (4 кол.) | `explore` в белой плашке 44 | Define product vision, prioritize user needs, and unite design, data, and engineering around meaningful outcomes. | `lilac` 40%, горизонтальная, заголовок Playfair 22, ссылка справа с → |

**1.4 Career Assessment** — тёмная секция `ink`, 479/689.
- Badge (`#442154`): `Signature Career Assessment`
- H1 белый: `Maybe your future is / not what you think.`
- Лид: `Discover your strengths, explore your natural interests, and find technology careers that match your skills and personality.`
- `Five exploratory modules across Logical Thinking, Analytical Thinking, Creativity, Attention to Detail, and Communication—designed to open doors, never close them.`
- Button light: `Take the Assessment` →
- Справа белая панель (радиус 16, padding 32):
  - `MODULE 2 OF 5 • ANALYTICAL THINKING`, справа моно `Question 04 / 15`; прогресс 40%
  - `When a team launches a new feature and user engagement drops by 18%, what is your first instinct?`
  - Варианты: `Compare user flow metrics before and after release` (выбран: `lilac` 40%, рамка `primary`, иконка-отметка) · `Interview users to understand where they felt confused` · `Audit edge cases and test for hidden interface bugs`
  - Мини-карточка `Live Strength Profile` с радаром и моно `Top Match: Business Analyst`

**1.5 Educational Programs**
- Eyebrow `EDUCATIONAL PROGRAMS`; H2 `Structured cohorts built / for deep, practical mastery.`; ссылка справа `View Full Curriculum` →
- 6 карточек 3×2: badge + моно-длительность, H4, описание, линия, уровень + `Learn More` →

| Badge | Срок | Название | Описание | Уровень |
|---|---|---|---|---|
| Engineering | 16 Weeks | Frontend Development | Master semantic HTML, modern CSS architecture, JavaScript, and component-driven interfaces with portfolio projects. | Beginner – Intermediate |
| Programming | 14 Weeks | Python Programming | Build problem-solving confidence with Python fundamentals, data structures, APIs, and clean backend scripting. | Beginner Friendly |
| Design | 12 Weeks | UI/UX Design | Learn user research, wireframing, typography, and design systems through weekly mentor critiques. | Beginner Friendly |
| Data | 12 Weeks | Data Analytics | Analyze real business datasets using SQL, spreadsheets, Python, and clear executive dashboards. | Intermediate |
| Quality | 10 Weeks | QA Engineering | Design test plans, write clear bug reports, and automate end-to-end verification for web apps. | Beginner Friendly |
| Leadership | 10 Weeks | Project Management | Lead Agile ceremonies, manage scope and risk, and align technical teams around shared milestones. | All Levels |

**1.6 Aira AI Mentor** — 689/479.
- Слева карточка чата (радиус 16). Шапка `#F3F0EB`: тёмный круг 32 с `auto_awesome`, `Aira AI Mentor`, `Personal Learning & Career Guide`; справа pill с зелёной точкой `Online`
- Пользователь (справа, `lilac`): `I am interested in IT, but I don't know where to start.`
- Aira (слева, `bg` с рамкой): подпись `Aira AI`; `Let's explore what interests you. Do you enjoy solving logical problems, creating visual experiences, analyzing information, or organizing people and projects?`; чипы `Creating visual experiences`, `Analyzing information`
- Справа: eyebrow `AIRA AI MENTOR`; H1 `Never feel lost on your / learning journey.`; `Meet Aira—your thoughtful AI mentor built to answer questions without judgment, compare career paths, and help you map out a realistic study plan.`; button dark `Talk to Aira` с иконкой слева

**1.7 The Reading Room** — фон `lilac` 35%, 584/584.
- Eyebrow (`berry`): `THE READING ROOM • LITERARY COMMUNITY`
- H1: `Beyond technology, / there is a world of ideas.`
- `Great technologists are broad thinkers. Join The Reading Room to explore psychology, philosophy, fiction, science, and design literature with thoughtful peers.`
- Белая карточка: обложка 112×168 `ink` (`December Pick` / `The Design of Everyday Things` / `Don Norman`); badge `Book of the Month`; H4 `The Design of Everyday Things`; `Upcoming Discussion: Thursday, Dec 24 • 18:00 UTC • Online Salon`; primary `Join Book Club`
- Справа фото 584×438 и три карточки: **Invisible Women** — Data & Society; **Thinking, Fast and Slow** — Psychology; **Klara and the Sun** — Literary Fiction

**1.8 Community & Collaboration** — фото 592×333 слева, текст справа.
- Eyebrow `COMMUNITY & COLLABORATION`; H2 `Grow together. Build together.`
- `Learning accelerates when you are surrounded by peers who share your ambition. Collaborate on real student projects, attend live workshops, and build lifelong professional friendships.`
- Плитки (3 колонки): `forum` Student Community · `co_present` Workshops · `diversity_3` Networking · `calendar_month` Events · на 2 колонки: `workspaces` Student Projects — `Cross-functional teams shipping real portfolios`

**1.9 Stories**
- Eyebrow `SAMPLE STUDENT STORIES`; H2 `Where curiosity becomes an independent career.`; справа `Illustrative graduate profiles`
- 3 карточки (текст, линия, аватар 48, имя, роль):
  - `"I thought tech meant writing code all day. Discover Yourself showed me how naturally my analytical habits fit Business Analysis."` — **Amina R.**, Business Analyst • FinTech Internship
  - `"The UI/UX Design cohort and The Reading Room gave me both the craft and the vocabulary to present my work with confidence."` — **Elena K.**, Product Designer • Remote Studio
  - `"Whenever I got stuck on Python algorithms late at night, Aira AI broke down the logic step by step without making me feel behind."` — **Sarah M.**, Junior Frontend Developer • Graduate

**1.10 Events**
- Eyebrow `UPCOMING EVENTS`; H2 `Live workshops & open salons.`
- 3 карточки (моно-дата, badge, H4, место, кнопка secondary на всю ширину):
  - `DEC 19 • 16:00 UTC` · Workshop · **Portfolio Critique: Designing Case Studies That Stand Out** · Online • Interactive Zoom Session · `Register Free`
  - `DEC 24 • 18:00 UTC` · Book Club · **The Reading Room: Don Norman's Design Principles** · Online • Literary Salon · `Reserve Seat`
  - `JAN 08 • 14:00 UTC` · Career Talk · **From Humanities to Product Management** · Hybrid • Dushanbe Hub & Livestream · `Register Free`

**1.11 FAQ** — 384/800.
- Eyebrow `QUESTIONS`; H2 `Frequently asked / questions.`; `Everything you need to know before starting your journey at WIT Academy.`
- Аккордеон, первый пункт открыт:
  1. `Do I need prior coding or technical experience to join?` — `No prior experience is required. Our Discover Yourself assessment helps you identify natural strengths, and our foundational programs guide you from day one.`
  2. `Is the career assessment a psychological test?`
  3. `Can I join The Reading Room without enrolling in a coding course?`
  4. `Which languages are supported on the platform?`
- Ответов на 2–4 в макете нет: вынеси их в данные и пометь как черновик на утверждение.

Затем футер.

---

### ЭКРАН 2. Discover Yourself — Introduction `/discover`

**2.1 Hero** — 689/479.
- Eyebrow `DISCOVER YOURSELF • CAREER EXPLORATION`; Display `Discover Your Strengths`
- `Every person has a unique combination of abilities. Let's explore yours.`
- Полоса между двумя линиями, 3 факта с иконками: `schedule` **~12 Minutes** / Estimated time · `grid_on` **6 Sections** / 5 modules + interests · `explore` **Top 3 Paths** / Tailored career matches
- Кнопки: primary `Start Assessment` →; secondary `Preview Sample Results`
- Справа тёмная карточка (радиус 16, padding 32, рамка `#695876`): `WHAT YOU WILL RECEIVE`, моно `5 Dimensions`; радар на тёмном; линия; **Personalized Career Roadmap** — `Receive your 5-axis skill radar, top three recommended IT directions, and curated WIT Academy courses.`

**2.2 Assessment Structure**
- Eyebrow `ASSESSMENT STRUCTURE`; H2 `Five core dimensions and / your personal interests.`
- `Each section uses realistic scenarios, visual patterns, and everyday problem-solving—no prior technical knowledge required.`
- 6 карточек 3×2 (моно-номер слева, иконка справа, H4, текст):
  - Module 01 · `account_tree` · **Logical Thinking** — Explores how you recognize sequences, deduce rules, and connect cause and effect in unfamiliar situations.
  - Module 02 · `analytics` · **Analytical Thinking** — Measures how you interpret data tables, compare evidence, and break large questions into clear parts.
  - Module 03 · `palette` · **Creativity** — Looks at how you frame user experiences, generate fresh alternatives, and imagine intuitive solutions.
  - Module 04 · `fact_check` · **Attention to Detail** — Checks your eye for subtle discrepancies, edge cases, and precision in written or visual specifications.
  - Module 05 · `forum` · **Communication & Organization** — Explores how you align teams, clarify priorities, and navigate real-world collaboration scenarios.
  - Section 06 · `favorite` · **Interests Questionnaire** — Captures the daily environments, topics, and creative rhythms that genuinely energize you. *(фон `lilac` 45%, текст `ink`)*

**2.3 Плашка** (белая, padding 32): иконка `info`; **An exploratory guide, never a limitation** — `This assessment is designed for career exploration—it is not a psychological diagnosis or a definitive measure of intelligence. There are no wrong answers, and no result ever closes a door in technology.` Справа primary `Start Assessment` →

Футер.

---

### ЭКРАН 3. Assessment `/discover/assessment`
Режим фокуса: без основной шапки и футера. Колонка контента 816 по центру.

- **Мини-шапка** (81): `←` `Overview` · по центру `WIT.` | `DISCOVER YOURSELF` · справа `Save & Exit`
- Badge `Module 1 of 6 • Logical Thinking`, справа моно `Question 01 / 06`; прогресс около 17%
- 6 табов по 133: `01. Logic` (активный: `lilac` 40%, рамка `primary`) · `02. Analysis` · `03. Creativity` · `04. Detail` · `05. Comms` · `06. Interests`
- **Карточка вопроса** (белая, радиус 16, padding 48):
  - Eyebrow `LOGICAL SEQUENCE`; H3 `Look at the progression of numbers below. / Which value naturally completes the sequence?`
  - Панель `bg` с плитками моно 20: `2` `6` `12` `20` `30` `?` (последняя — `lilac` с рамкой `primary`)
  - Радио-варианты (высота 60, padding 16/24, радиус 12): `38`, `40`, `42` (выбран: `lilac` 35%, рамка `primary`, `radio_button_checked`), `44`
  - Линия; secondary `← Back`; primary `Continue →`
- Под карточкой по центру: `Take your time. This assessment explores your natural problem-solving style—there are no penalties for changing an answer.`

**Поведение:** 6 разделов, вперёд и назад, ответы можно менять, прогресс сохраняется локально, `Continue` неактивна без ответа, после последнего вопроса — `/discover/results`. Для остальных вопросов создай mock-данные той же структуры и пометь их как черновик.

---

### ЭКРАН 4. Results `/discover/results`

**4.1 Тёмный hero** (padding 64/32): badge `Assessment Complete • Exploratory Profile`; H1 `Welcome to your / strengths profile, Amina.`; `You pair sharp attention to detail with structured analytical curiosity and thoughtful communication—a combination that thrives in quality engineering, product design, and business analysis.` Справа: outline `Retake Assessment` (`restart_alt`), light `Download Report` (`download`)

**4.2 Навыки** — 488/696.
- Белая карточка (радиус 16): H4 `Skill Dimensions`, моно `5-Axis Radar`; радар с 4 кольцами, осями и точками `ink`. Подписи: `Analytical (86%)`, `Logic (78%)`, `Detail (91%)`, `Comms (84%)`, `Creative (82%)`
- Eyebrow `INDIVIDUAL SKILL BREAKDOWN`; H3 `Where your natural strengths shine.` 5 карточек с прогрессом:
  - **Attention to Detail** `91 / 100` (заполнение `ink`) — Strong instinct for spotting edge cases, inconsistencies, and quality gaps early.
  - **Analytical Thinking** `86 / 100` — Comfortable interpreting structured data and connecting metrics to real outcomes.
  - **Communication & Organization** `84 / 100` — Clear mediator who brings structure to collaborative team decisions.
  - **Creativity** `82 / 100` — Thoughtful sense of user empathy and calm visual framing.
  - **Logical Thinking** `78 / 100` — Solid foundation in pattern recognition and step-by-step reasoning.

**4.3 Рекомендации** — eyebrow `TOP 3 CAREER RECOMMENDATIONS`; H2 `Directions aligned with your profile.` 3 карточки одинаковой высоты: badge + иконка, H3, текст, линия, `SUGGESTED LEARNING PATH` со списком, линия, курс, кнопка на всю ширину.

1. Badge `ink` **Top Match • 94%** · рамка карточки `primary` · **QA Engineer** — `Your 91% score in Attention to Detail combined with strong analytical habits makes Quality Assurance a natural fit. You protect product reliability by catching subtle issues before users ever see them.`
   Путь: `1. Software Testing Fundamentals & Test Cases` · `2. Web & API Verification Tools` · `3. Automated Testing Basics`
   `Recommended Course: QA Engineering (10 Weeks)` · primary `Explore QA Engineering` →
2. Badge `lilac` **Strong Match • 89%** · **UI/UX Designer** — `Your blend of Creativity (82%) and Communication (84%) equips you to understand user hesitation, synthesize research, and craft calm, accessible interfaces.`
   Путь: `1. User Research & Information Architecture` · `2. Wireframing & Typography Systems` · `3. Interactive Prototyping & Critiques`
   `Recommended Course: UI/UX Design (12 Weeks)` · secondary `Explore UI/UX Design` →
3. Badge `lilac` **Strong Match • 86%** · **Business Analyst** — `Your Analytical Thinking (86%) and Communication strengths bridge stakeholder goals and engineering teams, turning ambiguity into clear requirements.`
   Путь: `1. Requirements Gathering & User Stories` · `2. SQL & Data Interpretation` · `3. Stakeholder Alignment & Process Mapping`
   `Recommended Course: Data Analytics (12 Weeks)` · secondary `Explore Data Analytics` →

**4.4 CTA** (`lilac` 45%, радиус 16): H4 `Want to discuss these results with Aira AI?`; `Remember: this assessment is an exploratory starting point, never a psychological diagnosis or a ceiling on what you can learn. Ask Aira AI to compare these roles or build your weekly study plan.` · dark `Talk to Aira`

Футер.

---

### ЭКРАН 5. Aira AI Mentor `/mentor`
Основная шапка, без футера. Сайдбар 320 + чат 960.

**Сайдбар** (`bg`, padding 24):
- Primary на всю ширину `+ New Conversation`
- `TODAY`: `Starting in IT & Career Path` (активный: `lilac` 60%, рамка `primary` 30%, Inter 500) · `Frontend vs. Backend Explained`
- `EARLIER THIS WEEK`: `12-Week QA Learning Roadmap` · `Preparing for My First Interview`
- Внизу карточка профиля: `Linked Profile`, моно `94% Match`; **Amina R.**; `Top directions: QA Engineer, UI/UX Designer, Business Analyst`; `View Strengths Report →`

**Шапка чата:** тёмный круг 40 с `auto_awesome`; H4 `Aira AI` + badge `Mentor`; `Calm, structured guidance across careers, code, and learning`. Справа сегменты `Welcome` / `Active Chat` (активен) / `Loading`. Это переключатель состояний для демонстрации: реализуй все три состояния, а сам переключатель показывай только в dev-режиме.

**Сообщения** (ширина 832; пользователь справа на `lilac`, Aira слева на `bg` с рамкой, радиус 12):
1. `You • 10:14 AM` — `Where should I start in IT? I finished the Discover Yourself assessment, and my top matches were QA Engineer and Business Analyst, but I have never worked in tech before.`
2. `Aira AI • 10:14 AM` — `That is a wonderful place to begin. Both QA Engineering and Business Analysis reward curiosity, careful observation, and clear communication—none of which require years of prior coding.` (часть фразы выделена полужирным: названия двух ролей)
   Две белые карточки: **If you enjoy testing details** — Start with QA Engineering: learn how web apps work, write test cases, and spot edge cases. · **If you enjoy aligning people** — Start with Business Analysis: practice translating user needs into clear requirements.
   `Would you like me to map out a gentle 4-week starter plan for QA Engineering, or compare a typical day in both roles?`
   Чипы: `Build a 4-week QA starter plan` · `Compare a typical day in both`
3. `You • 10:16 AM` — `Explain the difference between frontend and backend so I understand what QA engineers test.`
4. `Aira AI • 10:16 AM` — `Think of a digital product like a library:`
   - **Frontend** is the reading room you see—typography, buttons, forms, and responsive layouts in the browser.
   - **Backend** is the catalog and archive behind the desk—databases, security checks, and APIs that fetch and save information.

   `As a QA Engineer, you test both: making sure the interface feels clear on every screen size, and verifying that the backend stores and returns accurate data.`

**Панель ввода** (прижата к низу): прокручиваемые чипы `Help me create a learning roadmap.` · `How do I prepare for my first interview?` · `What career matches my interests?`; поле `Ask Aira AI about careers or study plans...`; primary `Send` →

**Поведение:** Enter отправляет, Shift+Enter переносит строку, чип подставляет текст, ответ — mock с состоянием загрузки, автопрокрутка вниз.

---

### ЭКРАН 6. The Reading Room `/reading-room`

**6.1 Hero** — 584/584.
- Eyebrow (`berry`): `THE READING ROOM • ISSUE 04 • DECEMBER 2026`
- Display: `Beyond technology, / there is a / world of ideas.`
- `An independent literary salon inside WIT Academy where women in technology read broadly across psychology, philosophy, classics, science, and design.`
- Primary `Join Book Club`; secondary `Browse Library`
- Справа белая карточка с фото 566×425 (в макете картинка не загрузилась: «Curated hardcover books on warm linen in morning light»); подпись курсивом `Curated monthly salons, slow reading, and thoughtful dialogue.`, моно `1,420 Members`

**6.2 Книга месяца и активность** — 699/493.
- Тёмная карточка: обложка 144×216 `bg` (`DECEMBER PICK` / `The Design of Everyday Things` / `Don Norman`); badge `Book of the Month`; H3 `The Design of Everyday Things`; `A foundational exploration of human-centered design, mental models, and why clarity in everyday objects—and software—depends on empathy.`; линия; light `Open Book & Discussion` →
- Белая карточка: `READING CHALLENGE`, моно `3 / 4 Books`; H4 `Winter Intellectual Salon`; `Complete four cross-disciplinary books this season to unlock the Literary Fellow badge.`; прогресс 75%
- `lilac` 45%: моно `THU, DEC 24 • 18:00 UTC`; H4 `Upcoming Salon: Chapters 4–7`; `Hosted by Elena K. & Amina R. • 48 members attending`; `Reserve Discussion Seat` →

**6.3 Библиотека**
- Eyebrow `CURATED BOOK LIBRARY`; H2 `Explore by intellectual tradition.`; справа моно `Showing 8 titles`
- Чипы: `All` (активен), `Psychology`, `Fiction`, `Classics`, `Philosophy`, `Science`, `Technology`, `Adventure`, `Personal Development`
- Сетка 4×2. Карточка: обложка 236×315, H5 название, `Автор • Категория`, описание, `Read & Discuss →`

| Книга | Автор | Категория | Описание | Обложка (фон / категория / название / автор) |
|---|---|---|---|---|
| The Design of Everyday Things | Don Norman | Technology | Why usability and human psychology sit at the heart of every great product. | `#291B35` / `#D4BFE1` / белый / `#D4BFE1` |
| Thinking, Fast and Slow | Daniel Kahneman | Psychology | How intuitive and analytical systems shape every decision we make. | `#E9DCEB` / `#714B80` / `#291B35` / `#291B35` |
| Klara and the Sun | Kazuo Ishiguro | Fiction | A quiet literary meditation on artificial intelligence, devotion, and humanity. | `#F3F0EB` + рамка `#CFC3CE` / `#762B56` / `#291B35` / `#645C65` |
| Invisible Women | Caroline Criado Perez | Science | Exposing the gender data gap and why inclusive research transforms design. | `#5D386C` / `#D4BFE1` / белый / `#D4BFE1` |
| Meditations | Marcus Aurelius | Philosophy | Timeless reflections on clarity, focus, and steady leadership under pressure. | `#392A45` / `#D4BFE1` / белый / `#D4BFE1` |
| A Room of One's Own | Virginia Woolf | Classics | An enduring essay on creative independence, education, and intellectual space. | `#762B56` / `#FFECF2` / белый / `#FFECF2` |
| West with the Night | Beryl Markham | Adventure | A pioneering aviator's lyrical memoir of courage, navigation, and solitude. | `#E9DCEB` / `#714B80` / `#291B35` / `#291B35` |
| Deep Work | Cal Newport | Personal Development | Practical habits for focused learning and mastering complex technical skills. | `#291B35` / `#D4BFE1` / белый / `#D4BFE1` |

**6.4 Membership** (белая карточка): eyebrow `MEMBERSHIP EXPERIENCE`; H3 `Included with every WIT Academy profile.`; `Track your reading progress, curate personal reading lists, save favorite quotes, and join live monthly literary salons with peers across the academy.` Справа: **Monthly Salons** — Live guided discussions · **Reading Lists** — Curated by mentors

**Поведение:** чипы фильтруют книги, счётчик `Showing N titles` обновляется. Футер.

---

### ЭКРАН 7. Book Details `/reading-room/the-design-of-everyday-things`

- Ссылка `← Back to The Reading Room`

**7.1 Верх** — 373/795.
- Большая обложка 373×560 `ink`: `BOOK OF THE MONTH`, моно `1988 / Rev.`; Playfair 600 28/34 `The Design of Everyday Things`; `Revised & Expanded Edition`; внизу курсивом `Don Norman`
- Badge `Technology & Design`, моно `368 Pages • 7 Chapters`; H1 `The Design of Everyday Things`
- `Don Norman reveals why good design is actually a lot harder to notice than poor design—and how affordances, signifiers, constraints, and feedback shape every digital and physical interaction.`
- Карточка `ABOUT THE AUTHOR`: `Don Norman is a cognitive scientist, usability engineer, and co-founder of the Nielsen Norman Group who coined the term "user experience."` (имя полужирным)
- Карточка `Your Reading Progress`, моно `58% • Ch. 4/7`, прогресс 58%, `Current focus: Knowing What to Do (Constraints & Signifiers)`
- Карточка `lilac` 45%: моно `DEC 24 • 18:00 UTC`; `Live Salon Discussion`; `Online Reading Room • Chapters 4–7`; primary `Join Discussion`

**7.2 Обсуждение** — 795/373.
- H3 `Reader Reflections & Discussion`, моно `14 Notes`, нижняя линия
- Форма: `Share a reflection or question from Chapter 4`; textarea `What stood out to you about signifiers or everyday errors?`; primary `Post Reflection`
- Комментарий 1: **Elena K.** · `UI/UX Design Cohort • 2 hours ago` · badge `Chapter 3` · `Norman's distinction between affordances (what actions are possible) and signifiers (where the action should take place) completely changed how I audit forms. Most "user errors" are actually missing signifiers.` (ключевые термины выделены) · лайки `18` · `3 Replies`
  - Ответ (фон `bg`, левая линия `primary`): **Amina R.** — `I noticed the exact same thing while writing QA test cases—when a button label is vague, users hesitate twice.`
- Комментарий 2: **Sarah M.** · `Frontend Cohort • Yesterday` · badge `Chapter 2` · `The concept of the "Gulf of Evaluation" helped me understand why loading states and confirmation messages matter so much in web apps—users need immediate feedback to feel in control.` · лайки `12`

**Сайдбар:**
- Тёмная карточка `FAVORITE QUOTES`: курсив 22/36 `"Good design is actually a lot harder to notice than poor design, in part because good designs fit our needs so well that the design is invisible."` · `— Don Norman, Chapter 1`
- `RELATED READING LISTS`: **Human-Centered Thinking** — 5 Books • Curated for Designers · **Systems & Clarity** — 4 Books • Curated for Analysts (справа иконка-стрелка)

**Поведение:** лайк переключается, новая заметка появляется сверху, счётчик растёт. Футер.

---

### ЭКРАН 8. Course Catalog `/programs`

- Eyebrow `EDUCATIONAL PROGRAMS`; H1 `Structured cohorts built / for deep, practical mastery.`
- `Every program pairs live mentor critiques, real portfolio projects, and Aira AI support—available in English, Russian, and Tajik.`
- Справа secondary `Not sure? Take Assessment` → `/discover`
- Чипы: `All Programs` (активен), `Engineering`, `Programming`, `Design`, `Data`, `Quality`, `Leadership`
- Справа поиск 256×44 с иконкой `search`: `Search courses...`; моно `6 courses`
- Сетка 3×2. Карточка как в 1.5 плюс строка преподавателя с аватаром 32:

| Badge | Срок | Название | Описание | Преподаватель | Уровень | Ссылка |
|---|---|---|---|---|---|---|
| Engineering | 16 Weeks | Frontend Development | Master semantic HTML, responsive CSS systems, modern JavaScript, and accessibility through real-world web builds. | Lead Instructor: Sarah M. | Beginner – Intermediate | Learn More |
| Programming | 14 Weeks | Python Programming | Build confidence in problem solving, data structures, clean functions, and automated backend scripting. | Lead Instructor: Nigina T. | Beginner Friendly | Learn More |
| **Design • Next Cohort** (`ink`, рамка карточки `primary`) | 12 Weeks | UI/UX Design Foundations | Learn user research, information architecture, typography, and design systems through weekly mentor critiques. | Lead Instructor: Elena K. | Beginner Friendly | **View Syllabus** |
| Data | 12 Weeks | Data Analytics | Analyze real business datasets using SQL, spreadsheets, Python, and clear executive storytelling. | Lead Instructor: Amina R. | Intermediate | Learn More |
| Quality | 10 Weeks | QA Engineering | Design structured test plans, write clear bug reports, and automate end-to-end verification for web apps. | Lead Instructor: Zarina S. | Beginner Friendly | Learn More |
| Leadership | 10 Weeks | Project Management | Lead Agile sprints, manage scope and risk, and align multidisciplinary product teams around clear milestones. | Lead Instructor: Madina B. | All Levels | Learn More |

**Поведение:** фильтр и поиск работают вместе, счётчик обновляется, есть пустое состояние. Футер.

---

### ЭКРАН 9. Course Details `/programs/ui-ux-design-foundations`

- Ссылка `← Back to All Programs`. Колонки 689/479.

**Слева**
- Badge `Design`, моно `12 Weeks • 4 Modules • 24 Lessons`; H1 `UI/UX Design Foundations`
- `Master human-centered research, information architecture, editorial typography, and interactive design systems through live studio critiques and two portfolio case studies.`
- Линия и 3 факта: **12 Weeks** / 6–8 hrs / week · **Beginner Friendly** / No prior tools needed · **Next Cohort** / Jan 12, 2027
- H3 `Course Curriculum`, аккордеон, первый открыт:
  - **Module 1: Human-Centered Research & Empathy (Weeks 1–3)** — `1.1 Understanding User Needs & Interviewing (45m)` · `1.2 Synthesizing Insights & Journey Mapping (50m)` · `1.3 Problem Framing & Information Architecture (60m)`
  - **Module 2: Layout, Grids & Editorial Typography (Weeks 4–6)**
  - **Module 3: Component Systems & Prototyping (Weeks 7–9)**
  - **Module 4: Portfolio Case Study & Critiques (Weeks 10–12)**
- Карточка преподавателя: аватар 80; `LEAD INSTRUCTOR`; H4 `Elena K.`; `Senior Product Designer • 8+ Years in EdTech & Design Systems`; `"Great design starts with listening carefully. My goal is to help you build the confidence to explain every layout decision clearly."`

**Справа — форма** (белая, padding 32, sticky):
- `COHORT ENROLLMENT`; H3 `Reserve your seat`; `Includes live critiques, Aira AI mentorship, and Reading Room access.`
- `Full Name` — Amina Rahimi · `Email Address` — amina@wit-academy.org · `Preferred Cohort Language` — select, `English (EN)` · `What excites you about this track?` — textarea, плейсхолдер `I want to build my first UI/UX portfolio...`
- Primary на всю ширину `Enroll in Cohort`; линия; `Already enrolled?` + `Go to Classroom →`

**Поведение:** валидация имени и email, состояния загрузки, успеха и ошибки. Футер.

---

### ЭКРАН 10. Learning Interface `/learn/ui-ux-design-foundations/2-1`
Без основной шапки и футера.

- **Шапка** (65): `← Course Overview` | Playfair 600 20 `UI/UX Design Foundations`; справа моно `42% Complete` + прогресс 112×8; малая dark `Ask Aira AI` с иконкой `auto_awesome`
- **Сайдбар 320** (`bg`): `CURRICULUM`, моно `5 / 12 Lessons`
  - **Module 1: Research & Empathy** — `1.1 User Interviews` ✓ · `1.2 Journey Mapping` ✓ · `1.3 Information Architecture` ✓ (зелёные `check_circle`)
  - **Module 2: Grids & Typography** — `2.1 Swiss Grid Systems` (активен: `lilac` 60%, рамка `primary` 30%, `play_circle`) · `2.2 Editorial Type Pairing` `40m` · `2.3 Accessible Contrast` `55m`
- **Контент** (белый фон, padding 32):
  - Плеер 895×503 `ink`, радиус 12: badge `Lesson 2.1 • HD Video`, моно `14:22 / 45:00`; круг 64 `lilac` с `play_arrow`; H4 `Swiss Grid Systems & Spatial Rhythm`; `Instructor: Elena K. • Subtitles: EN / RU / TJ`; шкала 6px, заполнена на треть
  - `MODULE 2 • LESSON 1`; H3 `Swiss Grid Systems & Spatial Rhythm`; справа primary `✓ Mark as Completed`; линия
  - Карточка `Learning Materials` (359): `8px Spatial Scale Guide` `PDF` (`article`) · `12-Column Editorial Template` `FIG` (`grid_view`)
  - Карточка `Practical Assignment` (512), badge `Due Dec 22`: `Design an asymmetric 12-column editorial hero section using a 4px/8px spacing scale, ensuring clear contrast and readable line lengths (45–75 characters).`; поле `Paste your Figma link or reflection notes...`; `Not submitted yet`; dark `Submit Assignment`
  - Линия; `← Previous: Information Architecture` · `Next: Editorial Type Pairing →`

**Поведение:** отметка урока меняет прогресс и иконку в сайдбаре; отправка задания меняет статус.

---

### ЭКРАН 11. Student Dashboard `/dashboard`

**11.1 Приветствие** (белая карточка, padding 32): аватар 64; `STUDENT DASHBOARD • WINTER COHORT`; H3 `Welcome back, Amina Rahimi.`; `Focus Track: UI/UX Design & QA Engineering • Dushanbe / Online`. Справа за вертикальной линией 4 показателя: `2` Active Courses · `55%` Avg. Progress · `3` Saved Books · `14d` Study Rhythm (последняя цифра `primary`)

**11.2 Левая колонка 800**
- H4 `Enrolled Courses`, `Browse Catalog →`. Две карточки:
  - Badge `Design`, `42%` · H5 **UI/UX Design Foundations** · `Next: Lesson 2.1 — Swiss Grid Systems & Spatial Rhythm` · прогресс `primary` · `5 / 12 Lessons` · `Continue Lesson` →
  - Badge `Quality`, `68%` · H5 **QA Engineering** · `Next: Lesson 4.2 — Writing Automated Verification Suites` · прогресс `ink` · `7 / 10 Lessons` · `Continue Lesson` →
- Карточка `Upcoming Live Lessons`, моно `This Week`:
  - `THU 16:00` (`lilac`) — **Design Critique: Grid & Hierarchy** — Instructor: Elena K. • UI/UX Design Foundations — `Join Room →`
  - `SAT 11:00` (`surface-muted`) — **API Edge Case Workshop** — Instructor: Zarina S. • QA Engineering — `View Brief →`
- H4 `Saved Books • The Reading Room`, `Open Library →`. Три карточки:
  - `Reading • 58%` — **The Design of Everyday Things** — Don Norman — прогресс 58%, высота 6
  - `Saved` — **Invisible Women** — Caroline Criado Perez — `Start Reading →`
  - `Completed ✓` — **Thinking, Fast and Slow** — Daniel Kahneman — `View Notes →`
- Карточка `Recent Activity`: `Completed Lesson 1.3: Information Architecture` `2h ago` · `Posted a reflection in The Reading Room (Ch. 3)` `Yesterday` · `Completed Discover Yourself Assessment` `Dec 12` (объект действия полужирным)

**11.3 Правая колонка 384**
- Тёмная карточка: круг 36 `#442154` с иконкой; H4 `Aira AI Mentor`; `Ready to help`; `Need help structuring your grid assignment or preparing for your QA workshop?`; light на всю ширину `Talk to Aira` →
- `Career Matches`, `Full Report →`: `1. QA Engineer` `94%` (`lilac` 45%) · `2. UI/UX Designer` `89%` · `3. Business Analyst` `86%`
- `Notifications`, `Mark all read` (фон `lilac` 35%, розовая точка 8): `Elena K. left feedback on your Lesson 1.3 submission.` · `December Reading Salon starts Dec 24 at 18:00 UTC.` · `New internship openings added in Career Center.`
- `Registered Events` (левая линия у каждого): `DEC 19 • 16:00 UTC` **Portfolio Critique Workshop** (`primary`) · `DEC 24 • 18:00 UTC` **The Reading Room: Don Norman** (`border-strong`)

**Поведение:** `Mark all read` убирает точки и счётчик в шапке. Футер.

---

### ЭКРАН 12. Admin Dashboard `/admin`
Сайдбар 288 + контент 992. Без основной шапки и футера. Сайдбар закреплён на всю высоту экрана, прокручивается только контент на фоне `bg`.

**Сайдбар** (`ink`, padding 24): `WIT.` + badge `ADMIN`; справа `open_in_new` (на сайт); линия. Меню (иконка 16, padding 10/12, радиус 8):
`dashboard` **Overview & Stats** (активен: `#442154`, текст `#F8D8FF`) · `group` Users & Students · `menu_book` Courses & Lessons · `assignment` Applications с розовым счётчиком `38` · `psychology` Assessments & Careers · `auto_awesome` Aira AI Settings · `local_library` Book Club & Events · `edit_note` Website Content
Внизу за линией: аватар 36, **Elena K.**, `Academic Director`

**Верхняя панель** (64, белая): H4 `Operations Overview`; primary `+ Add Record`

**12.1 Показатели** (4 колонки, gap 16; последняя карточка на 2 колонки):

| Подпись | Значение | Моно-строка |
|---|---|---|
| Total Users | 3,842 | +12% this month (`success`) |
| Active Students | 1,290 | 6 live cohorts (`primary`) |
| Applications | 38 | Pending review (`warning`) |
| Assessments Done | 2,150 | 84% completion (`success`) |
| Book Club Members | 1,420 | The Reading Room (`muted`) |
| Active Courses | 6 | EN / RU / TJ (`muted`) |
| Upcoming Events (2 кол.) | 4 Scheduled | Next: Dec 19 Portfolio Critique (`primary`) |

**12.2 Графики** — 531/373.
- **Monthly Enrollment & Assessments**, `Q3–Q4 2026 Platform Activity`, моно `Jul – Dec`. Парные столбцы шириной 20, пунктирная сетка, высоты (светлый `lilac` / тёмный `primary`): Jul 51/69 · Aug 57/79 · Sep 70/91 · Oct 76/97 · Nov 87/107 · Dec 100/117 (у Dec тёмный столбец `ink`, подпись полужирная). Легенды и чисел в макете нет: добавь легенду и подсказки, а точные значения считай условными.
- **Cohort Seat Utilization**: UI/UX Design 92% (`ink`) · QA Engineering 86% · Frontend Development 81% · Data Analytics 74%

**12.3 User & Student Directory** — `Manage learners, mentors, and academy staff`; поиск `Search name or email...`; select `All Roles`

| Name | Role | Cohort / Track | Status | Actions |
|---|---|---|---|---|
| Amina Rahimi, amina@wit-academy.org | Student | UI/UX & QA | Active (`lilac`) | Suspend |
| Elena K., elena@wit-academy.org | Mentor | UI/UX Design | Active (`lilac`) | Suspend |
| Sarah M., sarah@wit-academy.org | Student | Frontend Dev | Alumni (`surface-muted`) | Archive |

Действия — `danger`. Низ: `Showing 1–3 of 3,842 users`; `Prev` `1` (активна, `ink`) `2` `Next`

**12.4 Две карточки**
- **Cohort Applications**, badge `38 Pending`: **Madina T. — QA Engineering** / Assessment: 92% Detail • Applied Dec 15 / `Approve` · **Laylo N. — UI/UX Design** / Assessment: 88% Creativity • Applied Dec 14 / `Approve`
- **Aira AI Mentor Settings**, моно `Guardrails Active` (`success`): чекбоксы (включены) `Multilingual Replies (EN / RU / TJ)` · `Exploratory Tone Guardrail (Non-Diagnostic)`; `Knowledge Base: 42 Curriculum Docs`; dark `Save AI Config`

**12.5 Courses, Assessments, Book Club & Content** — 3 карточки `bg`:
- `Assessment Bank` — **75 Active Questions** — 5 Modules + Interests • 12 Career Profiles
- `The Reading Room` — **Dec: The Design of Everyday Things** — 14 Active Discussion Threads • 0 Flagged
- `Website Content` — **Homepage & FAQ Published** — Last updated Dec 15 • EN / RU / TJ synced

**Поведение:** поиск и фильтр ролей, подтверждение перед Suspend и Archive, Approve убирает заявку и уменьшает оба счётчика, тост после Save AI Config.

---

## 4. Изображения

| Где | Figma node | Размер | Описание |
|---|---|---|---|
| Home hero | 1:77 | 461×614 | Young woman working thoughtfully in a sunlit modern creative technology studio |
| Home, Philosophy | 1:95 | 696×392 | Diverse women collaborating around UI wireframes and laptops in a bright studio |
| Home, Reading Room | 1:530 | 584×438 | Hardcover books stacked on warm linen beside a ceramic cup in morning light |
| Home, Community | 1:546 | 592×333 | Women participating in a modern technology and design workshop |
| Home, отзыв | 1:597 | 48×48 | Portrait of Amina R. |
| Reading Room hero | 1:1665 | 566×425 | Curated hardcover books on warm linen in morning light — **в макете пусто** |

Аватары Elena K., Sarah M., преподавателей, Amina Rahimi и администратора в макете **пустые**: используй круг `lilac` с инициалами. Фото экспортируй из Figma; если доступа нет, поставь нейтральные заглушки точного размера. Описания используй как `alt`. Стиль фото: тёплый утренний свет, естественные цвета.

---

## 5. Иконки
Material Symbols Outlined, weight 600, размеры 16 / 20 / 22 / 24 / 28. Часть иконок в Figma — векторы без названий, поэтому для них названия подобраны по виду или по смыслу. Для мест, где иконка не названа: назад `arrow_back`, вперёд `arrow_forward`, внешняя `arrow_outward`, аккордеон `expand_more` / `expand_less`, чаты в истории `chat_bubble`, лайк `favorite`, ответы `chat_bubble`, колокольчик `notifications`, карточки профессий — `verified` (QA), `design_services` (UI/UX), `hub` (BA).

---

## 6. Адаптив, состояния, доступность

В макете только десктоп 1280. Остальное спроектируй в том же стиле:
- **≥1280:** контейнер 1216 по центру. **768–1279:** сетки 4→2 и 3→2, двухколоночные секции в одну, если тесно. **<768:** одна колонка, поля 16, секции 64, Display 40/46, H1 34/40, H2 28/36.
- Меню до 1100px сворачивается в бургер с полноэкранной панелью: языки, Sign In, Join Academy.
- Сайдбары чата, урока и админки на мобильном — выдвижные панели. Таблица — карточки или горизонтальная прокрутка. Чипы прокручиваются в строку. Табы теста прокручиваются.
- Горизонтальной прокрутки страницы быть не должно при 360, 768, 1024, 1280, 1440.
- **Состояния:** hover, focus-visible (контур 2px `primary` с отступом 2px), active, disabled, loading (скелетоны), empty, error, success.
- **Анимации:** 150–200 мс, мягкие, с учётом `prefers-reduced-motion`.
- **Доступность:** WCAG AA, семантические теги, один `h1` на страницу, реальные `label`, управление с клавиатуры, ARIA для аккордеона, табов и радио, текстовая альтернатива для графиков, зоны касания от 44px на мобильном.
- Метаданные и Open Graph для публичных страниц.

---

## 7. Чего в макете нет и что в нём расходится

**Нет экранов:** Sign In / Join Academy, About, Explore IT и страница профессии, Community, Career Center, события, внутренние разделы админки, Privacy, Terms. Сделай для них рабочие маршруты с короткой страницей-заглушкой в общем стиле, без выдуманного контента. Для Sign In и Join Academy — простые формы.

**Расхождения в тексте. Сохрани как в макете и перечисли в отчёте:**
- На главной тест показан как `MODULE 2 OF 5`, `Question 04 / 15`, а на экране теста `Module 1 of 6`, `Question 01 / 06`.
- Курс UI/UX: `24 Lessons` на странице курса и `5 / 12 Lessons` в обучении и кабинете.
- QA Engineering: `68%` при `7 / 10 Lessons`.
- Названия модулей и уроков на странице курса и в плеере отличаются.
- Курс называется `UI/UX Design` на главной и `UI/UX Design Foundations` в каталоге.
- Elena K. — выпускница, преподаватель, участница потока и Academic Director; Sarah M. — выпускница и преподаватель; Amina R. — студентка и преподаватель Data Analytics.

**Ошибки вёрстки в Figma, не повторяй:**
- Контент админки выходит за фрейм 1024: фон должен идти на всю высоту.
- В селекте `All Roles` стрелка налезает на текст.
- В маленьком радаре обрезана подпись `Creative`.
- На экранах 2, 4 и 6 нижняя плашка прилипает к линии секции: сделай нормальный отступ.

---

## 8. Структура и порядок работы

```
src/
  app/            маршруты из раздела 1
  components/ui/  Button, Badge, Chip, Card, Input, Select, Textarea, Progress, Avatar, Accordion, Tabs, Toast
  components/     Header, Footer, RadarChart, BarChart, CourseCard, CareerCard, BookCover, BookCard, EventCard, ChatMessage
  data/           courses, careers, books, events, faq, assessment, user, admin
  services/       функции доступа к данным
  i18n/           en, ru, tj
  styles/         токены
```

1. Токены, шрифты, базовые компоненты.
2. Header, Footer, макеты страниц.
3. Экраны 1–12 по порядку.
4. Интерактив и состояния.
5. Адаптив и доступность.
6. Проверка: сборка, типы и линтер без ошибок; скриншоты каждого экрана на 1280 и 390 сверены с описанием.

## 9. Критерии приёмки
- [ ] Все 12 экранов открываются по своим маршрутам, все секции на месте и в нужном порядке.
- [ ] Тексты совпадают с документом дословно.
- [ ] Используются только цвета, шрифты и радиусы из раздела 2; теней и градиентов нет.
- [ ] Работают меню, фильтры, поиск, аккордеоны, тест, чат, формы, уведомления, действия в админке.
- [ ] Нет горизонтальной прокрутки от 360 до 1440.
- [ ] Всё доступно с клавиатуры, контраст не ниже AA.
- [ ] В конце — короткий отчёт: что сделано, что добавлено сверх макета, какие тексты ждут утверждения.

Начни с шага 1 и доведи работу до конца, не спрашивая подтверждения после каждого экрана.
