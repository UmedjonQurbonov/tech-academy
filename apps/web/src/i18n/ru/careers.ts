/** The assessment and the career paths, which the API keeps in English, see `translate`. */
export const careers: Record<string, string> = {
  // Questions
  'Friends teach you a new board game. What do you do first?':
    'Друзья учат вас новой настольной игре. Что вы делаете сначала?',
  'Start playing and pick it up on the way': 'Начинаю играть и разбираюсь по ходу',
  'Work out how the rules fit together': 'Разбираюсь, как связаны правила',
  'Enjoy the company, the game is secondary': 'Радуюсь компании, игра не так важна',
  'Try to think one or two moves ahead': 'Стараюсь думать на ход-два вперёд',
  'The internet at home stops working. What happens next?':
    'Дома пропал интернет. Что происходит дальше?',
  'I check one possible cause after another': 'Проверяю возможные причины одну за другой',
  'I restart everything and see whether it helps': 'Всё перезагружаю и смотрю, помогло ли',
  'I look up what solved it for others': 'Ищу, что помогло другим',
  'I do something else until it comes back': 'Занимаюсь другим, пока он не появится',
  'You explain how to get to your home. What does it sound like?':
    'Вы объясняете, как к вам добраться. Как это звучит?',
  'I send the address, the map does the rest': 'Отправляю адрес, остальное сделает карта',
  'A few places to look out for': 'Называю несколько ориентиров',
  'The main turns, the rest is clear on the spot':
    'Называю главные повороты, остальное понятно на месте',
  'Steps where each one follows from the last': 'Даю шаги, где каждый следует из предыдущего',
  'You need a new phone. How do you choose?': 'Вам нужен новый телефон. Как вы выбираете?',
  'I read reviews and see what they agree on': 'Читаю отзывы и смотрю, в чём они сходятся',
  'I take the one I like': 'Беру тот, который нравится',
  'I compare several models point by point': 'Сравниваю несколько моделей по пунктам',
  'I ask someone I trust': 'Спрашиваю того, кому доверяю',
  'A headline says that people who drink coffee live longer. What is your first thought?':
    'Заголовок гласит: люди, которые пьют кофе, живут дольше. Какая мысль приходит первой?',
  '“Maybe something else explains it.”': '«Может быть, причина в чём-то другом».',
  '“Time for a coffee.”': '«Пора выпить кофе».',
  '“How many people did they ask?”': '«Скольких людей опросили?»',
  '“Interesting, I know who would like this.”': '«Интересно, я знаю, кому это понравится».',
  'The month ends with less money than you expected. What do you do?':
    'К концу месяца денег осталось меньше, чем вы ожидали. Что вы делаете?',
  'I decide to be more careful next month': 'Решаю быть внимательнее в следующем месяце',
  'I look for the few largest payments': 'Ищу несколько самых крупных трат',
  'It happens, I do not look into it': 'Бывает, я в это не вникаю',
  'I group the payments and look for what changed': 'Делю траты на группы и ищу, что изменилось',
  'A friend has a birthday tomorrow and the shops are closed. What do you give?':
    'Завтра у подруги день рождения, а магазины закрыты. Что вы подарите?',
  'A good present a few days later': 'Хороший подарок через несколько дней',
  'Something I invent and make myself': 'То, что придумаю и сделаю своими руками',
  'A promise to go somewhere together': 'Обещание куда-нибудь сходить вместе',
  'An ordinary thing with an unusual idea behind it': 'Обычную вещь с необычной идеей',
  'How do you use a recipe?': 'Как вы пользуетесь рецептом?',
  'As a starting point for my own version': 'Как отправной точкой для своей версии',
  'I like to change an ingredient or two': 'Люблю заменить один-два ингредиента',
  'As written the first time, more freely later': 'В первый раз точно, потом свободнее',
  'As written, because it works': 'Как написано, ведь это работает',
  'You wait half an hour for a bus. Where do your thoughts go?':
    'Вы полчаса ждёте автобус. О чём вы думаете?',
  'To the plans for the rest of the day': 'О планах на остаток дня',
  'To something I read or listen to': 'О том, что читаю или слушаю',
  'To how something around me could be different':
    'О том, как что-то вокруг могло бы быть устроено иначе',
  'To stories I make up about passers-by': 'Придумываю истории о прохожих',
  'There is a spelling mistake on a menu. What happens?': 'В меню есть опечатка. Что происходит?',
  'I notice it and move on': 'Замечаю и читаю дальше',
  'I notice it if someone shows me': 'Замечаю, если мне покажут',
  'I see it at once and it stays with me': 'Вижу сразу, и она не даёт мне покоя',
  'Nothing, I am there for the food': 'Ничего, главное — еда',
  'You have written an important message. What do you do before sending it?':
    'Вы написали важное сообщение. Что вы делаете перед отправкой?',
  'Check it several times, names and dates too': 'Проверяю несколько раз, в том числе имена и даты',
  'Glance at the beginning and the end': 'Смотрю на начало и конец',
  'Read it through once': 'Перечитываю один раз',
  'Nothing, I can always write again': 'Ничего, всегда можно написать ещё раз',
  'Someone has moved a few things in your room. When do you notice?':
    'Кто-то переставил вещи в вашей комнате. Когда вы это заметите?',
  'Probably never': 'Наверное, никогда',
  'When I need one of them': 'Когда понадобится одна из них',
  'When I look around': 'Когда осмотрюсь',
  'As soon as I come in': 'Как только войду',
  'Friends want to go away together, but nobody decides anything. What do you do?':
    'Друзья хотят поехать куда-то вместе, но никто ничего не решает. Что вы делаете?',
  'I take on one part, such as the tickets': 'Беру на себя одну часть, например билеты',
  'I collect everyone’s wishes and suggest a plan': 'Собираю пожелания и предлагаю план',
  'I join once it is decided': 'Присоединяюсь, когда всё решено',
  'I say what I would like': 'Говорю, чего хотелось бы мне',
  'Two people you know misunderstand each other. What do you do?':
    'Двое ваших знакомых не поняли друг друга. Что вы делаете?',
  'I leave it to them': 'Пусть разберутся сами',
  'I listen to both sides': 'Выслушиваю обе стороны',
  'I advise them to talk': 'Советую им поговорить',
  'I help each one see what the other meant': 'Помогаю каждому понять, что имел в виду другой',
  'Someone does not understand a topic that you know well. What do you do?':
    'Кто-то не понимает тему, которую вы хорошо знаете. Что вы делаете?',
  'I try new explanations until it is clear': 'Объясняю по-разному, пока не станет понятно',
  'I recommend a good video': 'Советую хорошее видео',
  'I suggest asking a teacher': 'Предлагаю спросить преподавателя',
  'I show my notes and answer questions': 'Показываю свои записи и отвечаю на вопросы',
  'How would you feel about a day of talking with different people to find out what they need?':
    'Как вам день, в котором нужно говорить с разными людьми и узнавать, что им нужно?',
  'How would you feel about a day of looking for answers in tables and charts?':
    'Как вам день, в котором нужно искать ответы в таблицах и графиках?',
  'How would you feel about a day of finding out how devices and programs work inside?':
    'Как вам день, в котором нужно разбираться, как устройства и программы работают изнутри?',
  'How would you feel about a day of choosing colours, shapes and layouts?':
    'Как вам день, в котором нужно подбирать цвета, формы и композицию?',
  'How would you feel about a day of writing and improving texts?':
    'Как вам день, в котором нужно писать и улучшать тексты?',
  'I would love it': 'Это моя мечта',
  'I would enjoy it': 'Мне бы понравилось',
  'Fine now and then': 'Иногда можно',
  'It is not for me': 'Это не моё',

  // Scales
  'Logical Thinking': 'Логическое мышление',
  'You like to work things out step by step and see how the rules fit together.':
    'Вы любите разбираться шаг за шагом и видеть, как связаны правила.',
  'You would rather learn by doing than work out the rules first.':
    'Вам ближе учиться на практике, чем сначала разбирать правила.',
  'Analytical Thinking': 'Аналитическое мышление',
  'You compare, question and look for what lies behind a result.':
    'Вы сравниваете, задаёте вопросы и ищете, что стоит за результатом.',
  'You decide quickly and trust your impression or people you know.':
    'Вы решаете быстро и доверяете впечатлению или знакомым.',
  Creativity: 'Креативность',
  'You enjoy new ideas and like to give familiar things your own turn.':
    'Вам нравятся новые идеи, и вы любите добавлять своё в привычные вещи.',
  'You value ways that have already proved themselves.': 'Вы цените проверенные способы.',
  'Attention to Detail': 'Внимание к деталям',
  'You notice small things and care that they are right.':
    'Вы замечаете мелочи, и вам важно, чтобы всё было верно.',
  'You look at the whole rather than at small differences.':
    'Вы смотрите на целое, а не на мелкие различия.',
  'Communication & Organization': 'Общение и организация',
  'You bring people together, explain and turn wishes into a plan.':
    'Вы объединяете людей, объясняете и превращаете пожелания в план.',
  'You give others room and prefer to look after your own part.':
    'Вы даёте другим простор и предпочитаете отвечать за свою часть.',
  'Interest in people': 'Интерес к людям',
  'You are curious about what others feel, need and want.':
    'Вам интересно, что чувствуют, в чём нуждаются и чего хотят другие.',
  'A whole day of conversations is not what draws you most.':
    'Целый день разговоров — не то, что привлекает вас больше всего.',
  'Interest in data': 'Интерес к данным',
  'You like numbers that tell you something.': 'Вам нравятся числа, которые о чём-то говорят.',
  'Tables and charts are not what draws you most.':
    'Таблицы и графики — не то, что привлекает вас больше всего.',
  'Interest in systems': 'Интерес к системам',
  'You want to know how things work inside.': 'Вам хочется знать, как всё устроено внутри.',
  'It matters more to you that things work than how.':
    'Вам важнее, чтобы вещи работали, чем как именно они работают.',
  'Interest in visual work': 'Интерес к визуальной работе',
  'You notice how things look, and how they could look.':
    'Вы замечаете, как вещи выглядят и как могли бы выглядеть.',
  'Colours and layouts are not what draws you most.':
    'Цвета и композиция — не то, что привлекает вас больше всего.',
  'Interest in words': 'Интерес к словам',
  'You care about texts and how they sound.': 'Вам важны тексты и то, как они звучат.',
  'Writing is not what draws you most.': 'Писать тексты — не то, что привлекает вас больше всего.',
  // The first version of the assessment
  'Logical thinking': 'Логическое мышление',
  'Analytical approach': 'Аналитический подход',
  'Attention to detail': 'Внимание к деталям',
  Communication: 'Общение',
  'Organising and planning': 'Организация и планирование',

  // Why a path fits
  'An interface is a chain of small, logical decisions.':
    'Интерфейс — это цепочка небольших логичных решений.',
  'Frontend developers care about how a page looks as much as how it works.':
    'Фронтенд-разработчикам важно и то, как страница выглядит, и то, как она работает.',
  'Every page is made of parts that have to work together.':
    'Каждая страница состоит из частей, которые должны работать вместе.',
  'There is rarely one right solution, so inventing one is part of the job.':
    'Единственно верное решение бывает редко, поэтому придумывать его — часть работы.',
  'A server follows rules that somebody thought through.':
    'Сервер следует правилам, которые кто-то продумал.',
  'Backend developers build the part of a product that nobody sees.':
    'Бэкенд-разработчики создают ту часть продукта, которую никто не видит.',
  'Choosing how to store and move data means weighing options.':
    'Выбирать, как хранить и передавать данные, — значит взвешивать варианты.',
  'Layout, colour and type are the everyday tools of a designer.':
    'Композиция, цвет и шрифт — ежедневные инструменты дизайнера.',
  'A good screen is usually the fifth idea, not the first.':
    'Хороший экран — обычно пятая идея, а не первая.',
  'Design starts with watching what people need and where they get stuck.':
    'Дизайн начинается с наблюдения: что людям нужно и где им трудно.',
  'Testers find what others have stopped seeing.':
    'Тестировщики находят то, что другие перестали замечать.',
  'A good test begins with the question what may break.':
    'Хорошая проверка начинается с вопроса, что может сломаться.',
  'A clear report is half of the repair.': 'Понятный отчёт об ошибке — половина её исправления.',
  'Analysts look for answers in numbers every day.': 'Аналитики каждый день ищут ответы в числах.',
  'The work begins with a good question and a doubt about easy answers.':
    'Работа начинается с хорошего вопроса и сомнения в простых ответах.',
  'A small error in a table can turn the answer around.':
    'Маленькая ошибка в таблице может изменить ответ на противоположный.',
  'A project moves when everyone knows what happens next.':
    'Проект движется, когда каждый знает, что будет дальше.',
  'One step depends on another, and somebody has to see the order.':
    'Один шаг зависит от другого, и кто-то должен видеть порядок.',
  'Trouble is easier to fix when it is noticed while it is small.':
    'Проблему легче решить, если заметить её, пока она мала.',
  'Behind every request there is a question to take apart.':
    'За каждой просьбой стоит вопрос, который нужно разобрать.',
  'Business analysts help two sides understand each other.':
    'Бизнес-аналитики помогают двум сторонам понять друг друга.',
  'To improve a process, you first find out how it works.':
    'Чтобы улучшить процесс, сначала выясняют, как он работает.',
  'A requirement has to mean the same to everyone.':
    'Требование должно значить для всех одно и то же.',
  'To look after a system, you first learn how it works.':
    'Чтобы заботиться о системе, сначала узнают, как она работает.',
  'Small differences give away a problem or an intruder.':
    'Мелкие отличия выдают неполадку или чужое вмешательство.',
  'A fault is found by ruling out one cause after another.':
    'Неисправность находят, исключая одну причину за другой.',
  'Every campaign needs an idea that people remember.':
    'Каждой кампании нужна идея, которую люди запомнят.',
  'Numbers show which idea worked, and why.': 'Числа показывают, какая идея сработала и почему.',
  'The right sentence helps the right person notice you.':
    'Точная фраза помогает нужному человеку вас заметить.',
  'Writing and editing are the work itself.': 'Писать и редактировать — это и есть сама работа.',
  'Good instructions follow the order of real steps.':
    'Хорошая инструкция повторяет порядок настоящих шагов.',
  'Readers trust a guide without mistakes.': 'Читатели доверяют руководству без ошибок.',
  'The whole job is about understanding people and teams.':
    'Вся работа — о том, чтобы понимать людей и команды.',
  'Interviews and honest conversations fill most days.':
    'Собеседования и честные разговоры занимают почти каждый день.',
  'A clear message decides whether a person answers.':
    'От ясного сообщения зависит, ответит ли человек.',
  'Everything starts with what users really need.':
    'Всё начинается с того, что на самом деле нужно пользователям.',
  'Choosing what to build means weighing facts and options.':
    'Решать, что создавать, — значит взвешивать факты и варианты.',
  'A product manager explains the reasons to everyone involved.':
    'Менеджер продукта объясняет причины всем участникам.',
  'Some problems need an answer nobody has tried.':
    'Некоторым задачам нужен ответ, который ещё никто не пробовал.',

  // Career paths
  'Frontend Development': 'Фронтенд-разработка',
  'Craft responsive, accessible web interfaces where visual design meets clean interactive code.':
    'Создавайте удобные и доступные веб-интерфейсы на стыке дизайна и аккуратного кода.',
  'Frontend developers build the part of a product that people see and touch: pages, forms, menus and everything that reacts to a click. They work between design and engineering and speak the language of both.\n\nYou might enjoy it if you like to see the result of your work at once, and care about the small things that make a page pleasant to use.':
    'Фронтенд-разработчики создают ту часть продукта, которую люди видят и нажимают: страницы, формы, меню и всё, что отвечает на клик. Они работают между дизайном и разработкой и говорят на языке обоих.\n\nВам может понравиться, если вы любите сразу видеть результат и вам важны мелочи, с которыми страницей приятно пользоваться.',
  'Turn a design into a working page': 'Превращать макет в работающую страницу',
  'Check a page on a phone, with a keyboard and with a screen reader':
    'Проверять страницу на телефоне, с клавиатурой и с программой чтения с экрана',
  'Find out why something looks or behaves unexpectedly':
    'Выяснять, почему что-то выглядит или ведёт себя не так',
  'Review code and discuss solutions with designers':
    'Проверять код и обсуждать решения с дизайнерами',
  'HTML and CSS': 'HTML и CSS',
  JavaScript: 'JavaScript',
  Accessibility: 'Доступность',
  'Version control': 'Контроль версий',
  'An eye for layout': 'Чувство композиции',
  'HTML, CSS and how a web page works': 'HTML, CSS и устройство веб-страницы',
  'JavaScript and interactive pages': 'JavaScript и интерактивные страницы',
  'A small project of your own, published online':
    'Свой небольшой проект, опубликованный в интернете',
  'Backend Development': 'Бэкенд-разработка',
  'Architect APIs, databases, and scalable server logic that power modern applications.':
    'Проектируйте API, базы данных и серверную логику, на которых держатся современные приложения.',
  'Backend developers build what happens after someone presses a button: where the data is kept, who may see it and how the answer gets back quickly. Their work is invisible when it is done well.\n\nYou might enjoy it if you like order, rules and the question of how things work inside, and do not need a picture to feel that something is finished.':
    'Бэкенд-разработчики создают то, что происходит после нажатия кнопки: где хранятся данные, кто может их видеть и как быстро возвращается ответ. Когда работа сделана хорошо, её не видно.\n\nВам может понравиться, если вы любите порядок, правила и вопрос «как это устроено внутри» и вам не нужна картинка, чтобы почувствовать, что дело сделано.',
  'Design how data is stored': 'Продумывать, как хранятся данные',
  'Write the rules an application follows': 'Писать правила, по которым работает приложение',
  'Find the cause of a slow or wrong answer': 'Искать причину медленного или неверного ответа',
  'Write tests and review code': 'Писать тесты и проверять код',
  'A programming language': 'Язык программирования',
  'Databases and SQL': 'Базы данных и SQL',
  'How the web exchanges data': 'Как данные передаются в интернете',
  Testing: 'Тестирование',
  'Security basics': 'Основы безопасности',
  'Programming basics in one language': 'Основы программирования на одном языке',
  'A small API with tests': 'Небольшой API с тестами',
  'UI/UX Design': 'UI/UX-дизайн',
  'Research human behavior and design clear, dignified digital experiences.':
    'Изучайте поведение людей и создавайте понятные цифровые продукты с уважением к человеку.',
  'UX designers study what people need and where they get stuck. UI designers shape how the answer looks and feels. In many teams one person does both.\n\nDrawing talent is not required. Curiosity about people, and the patience to try a fifth version, matter more.':
    'UX-дизайнеры изучают, что людям нужно и где им трудно. UI-дизайнеры определяют, как решение выглядит и ощущается. Во многих командах и то и другое делает один человек.\n\nТалант к рисованию не обязателен. Важнее любопытство к людям и терпение попробовать пятый вариант.',
  'Interview people about how they do things today':
    'Расспрашивать людей, как они делают что-то сейчас',
  'Sketch and compare solutions': 'Набрасывать и сравнивать решения',
  'Build a clickable prototype': 'Собирать кликабельный прототип',
  'Watch someone use it and improve it': 'Наблюдать, как им пользуются, и улучшать его',
  'User research': 'Исследование пользователей',
  'Visual hierarchy': 'Визуальная иерархия',
  Prototyping: 'Прототипирование',
  'Explaining decisions': 'Умение объяснять решения',
  'User research and information architecture':
    'Исследование пользователей и информационная архитектура',
  'Wireframes, typography and layout': 'Вайрфреймы, типографика и композиция',
  'An interactive prototype tested with people': 'Интерактивный прототип, проверенный на людях',
  'Quality Assurance': 'Тестирование и контроль качества',
  'Protect software reliability through structured testing and sharp attention to detail.':
    'Берегите надёжность программ с помощью продуманных проверок и внимания к деталям.',
  'QA specialists look at a product from every angle: the usual way, the unusual way and the way nobody planned for. They protect users and give a team the confidence to release.\n\nAttention to detail and a healthy suspicion are a strong start. It is also a common first step into a technical team.':
    'QA-специалисты смотрят на продукт со всех сторон: как обычно, как необычно и так, как никто не предполагал. Они защищают пользователей и дают команде уверенность перед выпуском.\n\nВнимание к деталям и здоровая подозрительность — хорошее начало. Это ещё и частый первый шаг в техническую команду.',
  'Plan what to check and why': 'Планировать, что проверять и зачем',
  'Explore a new feature': 'Исследовать новую функцию',
  'Describe a problem so it can be repeated':
    'Описывать проблему так, чтобы её можно было повторить',
  'Automate routine checks': 'Автоматизировать рутинные проверки',
  'Test design': 'Проектирование тестов',
  'Clear bug reports': 'Понятные отчёты об ошибках',
  'Basic programming': 'Основы программирования',
  'Empathy for users': 'Эмпатия к пользователям',
  'Testing fundamentals and test cases': 'Основы тестирования и тест-кейсы',
  'Tools for checking websites and APIs': 'Инструменты для проверки сайтов и API',
  'Automated testing basics': 'Основы автоматизации тестирования',
  'Data Analytics': 'Аналитика данных',
  'Uncover meaningful trends in complex datasets and guide evidence-based strategy.':
    'Находите важные закономерности в сложных данных и помогайте принимать решения на основе фактов.',
  'Analysts start with a question, find the data that can answer it and explain what it does and does not show. The explanation is as important as the calculation.\n\nYou might enjoy it if you notice patterns, ask "how do we know that?" and like a tidy table.':
    'Аналитики начинают с вопроса, находят данные, которые могут на него ответить, и объясняют, что они показывают, а что нет. Объяснение так же важно, как расчёт.\n\nВам может понравиться, если вы замечаете закономерности, спрашиваете «откуда мы это знаем?» и любите аккуратные таблицы.',
  'Clarify the question behind a request': 'Прояснять, какой вопрос стоит за просьбой',
  'Collect and clean data': 'Собирать и очищать данные',
  'Build charts and reports': 'Делать графики и отчёты',
  'Present findings and their limits': 'Рассказывать о выводах и их границах',
  Spreadsheets: 'Электронные таблицы',
  SQL: 'SQL',
  'Basic statistics': 'Основы статистики',
  'Data visualisation': 'Визуализация данных',
  Storytelling: 'Умение рассказывать',
  'Spreadsheets and good questions': 'Электронные таблицы и хорошие вопросы',
  'SQL and basic statistics': 'SQL и основы статистики',
  'Charts and a small study of your own': 'Графики и своё небольшое исследование',
  'Project Management': 'Управление проектами',
  'Coordinate timelines, unblock teams, and deliver ambitious initiatives on schedule.':
    'Согласуйте сроки, помогайте командам и доводите большие замыслы до результата вовремя.',
  'Project managers make work visible: who does what, by when, and what is in the way. They notice trouble early and help a team deal with it.\n\nIf friends already ask you to organise the trip, you know part of this job.':
    'Менеджеры проектов делают работу видимой: кто что делает, к какому сроку и что мешает. Они рано замечают трудности и помогают команде с ними справиться.\n\nЕсли друзья уже просят вас организовать поездку, часть этой работы вам знакома.',
  'Agree on goals and scope': 'Согласовывать цели и объём работы',
  'Build and update a plan': 'Составлять и обновлять план',
  'Remove obstacles': 'Устранять препятствия',
  'Keep everyone informed': 'Держать всех в курсе',
  Planning: 'Планирование',
  'Risk management': 'Управление рисками',
  Negotiation: 'Переговоры',
  'Agile basics': 'Основы Agile',
  'Goals, scope and a simple plan': 'Цели, объём работы и простой план',
  'Agile basics and team routines': 'Основы Agile и командные привычки',
  'Leading a small project from start to finish': 'Ведение небольшого проекта от начала до конца',
  'Business Analysis': 'Бизнес-анализ',
  'Translate stakeholder goals into clear technical requirements and process improvements.':
    'Превращайте цели заказчиков в ясные требования и улучшения процессов.',
  'Business analysts stand between the people who need something and the people who build it. They ask questions until a vague wish becomes a clear description that both sides agree on.\n\nYou might enjoy it if you often find yourself explaining one person to another, and like to understand how an organisation really works.':
    'Бизнес-аналитики стоят между теми, кому что-то нужно, и теми, кто это создаёт. Они задают вопросы, пока смутное желание не станет ясным описанием, с которым согласны обе стороны.\n\nВам может понравиться, если вы часто объясняете одного человека другому и любите понимать, как на самом деле работает организация.',
  'Interview people about how they work today': 'Расспрашивать людей, как они работают сейчас',
  'Draw a process and find where it gets stuck': 'Рисовать процесс и находить, где он застревает',
  'Write requirements that cannot be misread':
    'Писать требования, которые нельзя понять неправильно',
  'Check that the result solves the problem': 'Проверять, что результат решает задачу',
  Interviewing: 'Умение проводить интервью',
  'Process mapping': 'Описание процессов',
  'Clear writing': 'Ясное письмо',
  'SQL basics': 'Основы SQL',
  Facilitation: 'Ведение обсуждений',
  'Requirements and user stories': 'Требования и пользовательские истории',
  'SQL and data interpretation': 'SQL и интерпретация данных',
  'Process mapping and work with stakeholders': 'Описание процессов и работа с заказчиками',
  'IT Administration': 'IT-администрирование',
  'Maintain secure cloud infrastructure, networks, and reliable organizational systems.':
    'Поддерживайте безопасные облачные сервисы, сети и надёжные системы организации.',
  'IT administrators keep the systems of an organisation running and safe: accounts, networks, servers and the rules that protect them. Part of the job is technical, and part is helping colleagues calmly when something stops working.\n\nYou might enjoy it if you like to find the cause of a problem, prepare for bad days in advance and be the person others can rely on.':
    'IT-администраторы следят, чтобы системы организации работали и были в безопасности: аккаунты, сети, серверы и правила, которые их защищают. Часть работы техническая, а часть — спокойно помогать коллегам, когда что-то перестаёт работать.\n\nВам может понравиться, если вы любите находить причину проблемы, заранее готовиться к плохим дням и быть человеком, на которого можно положиться.',
  'Set up accounts and access': 'Настраивать аккаунты и доступ',
  'Watch over systems and install updates': 'Следить за системами и ставить обновления',
  'Find and repair the cause of a failure': 'Находить и устранять причину сбоя',
  'Prepare backups and practise restoring them':
    'Делать резервные копии и тренироваться их восстанавливать',
  'Networks and operating systems': 'Сети и операционные системы',
  'Cloud services': 'Облачные сервисы',
  Troubleshooting: 'Поиск неисправностей',
  Documentation: 'Документация',
  'Access, backups and security basics': 'Доступ, резервные копии и основы безопасности',
  'Cloud services and simple automation': 'Облачные сервисы и простая автоматизация',
  'Digital Marketing': 'Цифровой маркетинг',
  'Connect technology products with global audiences through data-informed storytelling.':
    'Знакомьте людей по всему миру с технологиями через истории, основанные на данных.',
  'Digital marketers combine creative ideas with measurement. They write, plan, test and compare, then do more of what works.\n\nIt is a good fit for people who enjoy both words and numbers and are curious about why people choose what they choose.':
    'Специалисты по цифровому маркетингу сочетают творческие идеи с измерениями. Они пишут, планируют, пробуют и сравнивают, а потом делают больше того, что работает.\n\nЭто подходит тем, кто любит и слова, и числа и кому интересно, почему люди выбирают то, что выбирают.',
  'Study an audience': 'Изучать аудиторию',
  'Plan a campaign': 'Планировать кампанию',
  'Create texts and visuals with colleagues': 'Создавать тексты и изображения вместе с коллегами',
  'Compare results and adjust': 'Сравнивать результаты и вносить изменения',
  Copywriting: 'Копирайтинг',
  'Audience research': 'Исследование аудитории',
  'Web analytics': 'Веб-аналитика',
  Experimentation: 'Эксперименты',
  'Audience research and clear texts': 'Исследование аудитории и ясные тексты',
  'Channels, campaigns and planning': 'Каналы, кампании и планирование',
  'Web analytics and experiments': 'Веб-аналитика и эксперименты',
  'Technical Writing': 'Техническое писательство',
  'Turn intricate engineering concepts into clear documentation, guides, and API references.':
    'Превращайте сложные технические идеи в понятную документацию, руководства и справочники.',
  'Technical writers explain how something works to the people who have to use it. They talk with engineers, try the product themselves and write the guide they would have wanted to read.\n\nLanguages, journalism and teaching are all excellent backgrounds. Curiosity about technology matters more than knowing it already.':
    'Технические писатели объясняют, как что-то работает, тем, кому предстоит этим пользоваться. Они говорят с инженерами, сами пробуют продукт и пишут руководство, которое хотели бы прочитать сами.\n\nЯзыки, журналистика и преподавание — отличная подготовка. Любопытство к технологиям важнее, чем готовые знания.',
  'Interview engineers': 'Расспрашивать инженеров',
  'Try a product and write down each step': 'Пробовать продукт и записывать каждый шаг',
  'Write and edit guides and references': 'Писать и редактировать руководства и справочники',
  'Improve the texts in an interface': 'Улучшать тексты в интерфейсе',
  'Writing and editing': 'Письмо и редактирование',
  Structure: 'Структура',
  Research: 'Исследование',
  'Markdown and version control': 'Markdown и контроль версий',
  'Reading simple code': 'Чтение простого кода',
  'Clear writing and structure': 'Ясное письмо и структура',
  'Markdown, version control and API basics': 'Markdown, контроль версий и основы API',
  'A guide to a product you know': 'Руководство к продукту, который вы знаете',
  'IT Recruitment': 'IT-рекрутинг',
  'Identify engineering talent and build thriving, inclusive technology teams.':
    'Находите талантливых специалистов и собирайте сильные команды, открытые для всех.',
  'Recruiters and people partners in technology companies meet candidates, guide managers and improve how a company hires, welcomes and supports its staff.\n\nNo coding is needed, but curiosity about technical work helps you ask good questions.':
    'Рекрутеры и HR-партнёры в технологических компаниях встречаются с кандидатами, помогают руководителям и улучшают то, как компания нанимает, встречает и поддерживает людей.\n\nПрограммировать не нужно, но любопытство к технической работе помогает задавать хорошие вопросы.',
  'Understand what a team really needs': 'Понимать, что на самом деле нужно команде',
  'Interview candidates': 'Проводить собеседования',
  'Make the first weeks of a new colleague easier': 'Облегчать первые недели новых коллег',
  'Collect feedback and act on it': 'Собирать отзывы и что-то менять по ним',
  Listening: 'Умение слушать',
  'Fair assessment': 'Справедливая оценка',
  Organisation: 'Организованность',
  Confidentiality: 'Конфиденциальность',
  'Technology roles and what they do': 'Роли в технологиях и чем они заняты',
  'Searching for people and writing to them': 'Поиск людей и переписка с ними',
  'Fair interviews and feedback': 'Справедливые собеседования и обратная связь',
  'Product Management': 'Управление продуктом',
  'Define product vision, prioritize user needs, and unite design, data, and engineering around meaningful outcomes.':
    'Определяйте, каким будет продукт, выбирайте главное для пользователей и объединяйте дизайн, данные и разработку ради важного результата.',
  'Product managers connect what users need, what a business can support and what a team can build. They rarely give orders. They listen, choose priorities and explain the reasons.\n\nIt suits people who like variety, can live with uncertainty and enjoy helping others do good work.':
    'Менеджеры продукта соединяют то, что нужно пользователям, то, что может поддержать бизнес, и то, что может сделать команда. Они редко отдают приказы. Они слушают, выбирают приоритеты и объясняют причины.\n\nЭто подходит тем, кто любит разнообразие, спокойно переносит неопределённость и с радостью помогает другим хорошо работать.',
  'Talk with users': 'Разговаривать с пользователями',
  'Choose priorities': 'Выбирать приоритеты',
  'Describe a problem and what success looks like': 'Описывать проблему и то, как выглядит успех',
  'Follow results after a release': 'Следить за результатами после выпуска',
  Prioritisation: 'Расстановка приоритетов',
  'Working with data': 'Работа с данными',
  Writing: 'Письмо',
  'User problems and interviews': 'Проблемы пользователей и интервью',
  'Priorities, goals and product metrics': 'Приоритеты, цели и метрики продукта',
  'A product case of your own': 'Свой продуктовый кейс',
};
