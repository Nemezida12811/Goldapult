/**
 * Питання класичного режиму: категорія → три рівні складності.
 * Питання займає два рядки: формулювання «укр // eng // рус» і чотири варіанти через «; ».
 * Перший варіант правильний. Варіант «укр / eng / рус», або одне значення, якщо воно однакове всюди.
 */
export type CatId = keyof typeof CATS
export const CATS = {
  geo: ['🌍', 'Географія', 'Geography', 'География'],
  history: ['🏛️', 'Історія', 'History', 'История'],
  physics: ['🔬', 'Фізика', 'Physics', 'Физика'],
  space: ['🚀', 'Космос', 'Space', 'Космос'],
  animals: ['🐾', 'Тварини', 'Animals', 'Животные'],
  nature: ['🌿', 'Природа', 'Nature', 'Природа'],
  cinema: ['🎬', 'Кіно', 'Movies', 'Кино'],
  series: ['📺', 'Серіали', 'TV series', 'Сериалы'],
  games: ['🎮', 'Відеоігри', 'Video games', 'Видеоигры'],
  sport: ['⚽', 'Спорт', 'Sport', 'Спорт'],
  tech: ['💻', 'Технології', 'Technology', 'Технологии'],
  food: ['🍕', 'Їжа та напої', 'Food and drink', 'Еда и напитки'],
  books: ['📚', 'Література', 'Literature', 'Литература'],
  art: ['🎨', 'Мистецтво', 'Art', 'Искусство'],
  logic: ['🧠', 'Логіка', 'Logic', 'Логика'],
  math: ['➗', 'Математика', 'Maths', 'Математика'],
  myth: ['🏺', 'Міфологія', 'Mythology', 'Мифология'],
  chem: ['🧪', 'Хімія', 'Chemistry', 'Химия'],
  bio: ['🧬', 'Біологія', 'Biology', 'Биология'],
  anime: ['🌸', 'Аніме', 'Anime', 'Аниме'],
  ai: ['🤖', 'ШІ', 'AI', 'ИИ'],
} as const

const text: Record<CatId, [string, string, string]> = {
  geo: [`
Який океан найбільший? // Which ocean is the largest? // Какой океан самый большой?
Тихий / Pacific / Тихий; Атлантичний / Atlantic / Атлантический; Індійський / Indian / Индийский; Північний Льодовитий / Arctic / Северный Ледовитый
Яка столиця Японії? // What is the capital of Japan? // Какая столица Японии?
Токіо / Tokyo / Токио; Кіото / Kyoto / Киото; Осака / Osaka / Осака; Сеул / Seoul / Сеул
На прапорі якої країни є червоний кленовий листок? // Which country has a red maple leaf on its flag? // На флаге какой страны есть красный кленовый лист?
Канада / Canada / Канада; Швейцарія / Switzerland / Швейцария; Австрія / Austria / Австрия; Данія / Denmark / Дания
Яка гора найвища над рівнем моря? // Which mountain is the highest above sea level? // Какая гора самая высокая над уровнем моря?
Еверест / Everest / Эверест; К2 / K2 / К2; Кіліманджаро / Kilimanjaro / Килиманджаро; Монблан / Mont Blanc / Монблан
Яка річка тече через Київ? // Which river flows through Kyiv? // Какая река течёт через Киев?
Дніпро / Dnipro / Днепр; Дністер / Dniester / Днестр; Дунай / Danube / Дунай; Південний Буг / Southern Bug / Южный Буг`, `
Яка столиця Австралії? // What is the capital of Australia? // Какая столица Австралии?
Канберра / Canberra / Канберра; Сідней / Sydney / Сидней; Мельбурн / Melbourne / Мельбурн; Перт / Perth / Перт
Яка столиця Туреччини? // What is the capital of Turkey? // Какая столица Турции?
Анкара / Ankara / Анкара; Стамбул / Istanbul / Стамбул; Ізмір / Izmir / Измир; Анталія / Antalya / Анталья
Яка країна Африки найбільша за площею? // Which African country is the largest by area? // Какая страна Африки самая большая по площади?
Алжир / Algeria / Алжир; Судан / Sudan / Судан; ДР Конго / DR Congo / ДР Конго; Лівія / Libya / Ливия
Яка найвища гора України? // What is the highest mountain in Ukraine? // Какая самая высокая гора Украины?
Говерла / Hoverla / Говерла; Піп Іван / Pip Ivan / Поп Иван; Петрос / Petros / Петрос; Бребенескул / Brebeneskul / Бребенескул
Яка столиця Канади? // What is the capital of Canada? // Какая столица Канады?
Оттава / Ottawa / Оттава; Торонто / Toronto / Торонто; Монреаль / Montreal / Монреаль; Ванкувер / Vancouver / Ванкувер`, `
Прапор якої країни не прямокутний? // Which country has a non-rectangular flag? // Флаг какой страны не прямоугольный?
Непал / Nepal / Непал; Бутан / Bhutan / Бутан; Шрі-Ланка / Sri Lanka / Шри-Ланка; Мальдіви / Maldives / Мальдивы
У якої країни найбільше часових поясів, якщо рахувати заморські території? // Which country has the most time zones, counting overseas territories? // У какой страны больше всего часовых поясов, если считать заморские территории?
Франція / France / Франция; США / USA / США; Велика Британія / United Kingdom / Великобритания; Китай / China / Китай
Яка столиця М’янми? // What is the capital of Myanmar? // Какая столица Мьянмы?
Нейп’їдо / Naypyidaw / Нейпьидо; Янгон / Yangon / Янгон; Мандалай / Mandalay / Мандалай; В’єнтьян / Vientiane / Вьентьян`],
  history: [`
У якому році закінчилася Друга світова війна? // In what year did World War II end? // В каком году закончилась Вторая мировая война?
1945; 1944; 1939; 1950
Яка цивілізація збудувала піраміди в Гізі? // Which civilisation built the pyramids of Giza? // Какая цивилизация построила пирамиды в Гизе?
Єгипетська / Egyptian / Египетская; Римська / Roman / Римская; Грецька / Greek / Греческая; Перська / Persian / Персидская
Чия експедиція 1492 року дісталася Америки? // Whose expedition reached the Americas in 1492? // Чья экспедиция в 1492 году достигла Америки?
Христофора Колумба / Christopher Columbus / Христофора Колумба; Васко да Гами / Vasco da Gama / Васко да Гамы; Фернана Магеллана / Ferdinand Magellan / Фернана Магеллана; Джеймса Кука / James Cook / Джеймса Кука`, `
У якому році впав Берлінський мур? // In what year did the Berlin Wall fall? // В каком году пала Берлинская стена?
1989; 1991; 1985; 1979
Яке місто знищив Везувій у 79 році? // Which city did Vesuvius destroy in AD 79? // Какой город уничтожил Везувий в 79 году?
Помпеї / Pompeii / Помпеи; Карфаген / Carthage / Карфаген; Троя / Troy / Троя; Спарта / Sparta / Спарта
Де Наполеон зазнав остаточної поразки 1815 року? // Where was Napoleon finally defeated in 1815? // Где Наполеон потерпел окончательное поражение в 1815 году?
Ватерлоо / Waterloo / Ватерлоо; Аустерліц / Austerlitz / Аустерлиц; Лейпциг / Leipzig / Лейпциг; Трафальгар / Trafalgar / Трафальгар
Яка країна подарувала США Статую Свободи? // Which country gave the USA the Statue of Liberty? // Какая страна подарила США Статую Свободы?
Франція / France / Франция; Велика Британія / United Kingdom / Великобритания; Іспанія / Spain / Испания; Італія / Italy / Италия`, `
У якому році османи взяли Константинополь? // In what year did the Ottomans take Constantinople? // В каком году османы взяли Константинополь?
1453; 1204; 1492; 1386
Яка династія правила Китаєм останньою? // Which dynasty was the last to rule China? // Какая династия правила Китаем последней?
Цін / Qing / Цин; Мін / Ming / Мин; Хань / Han / Хань; Тан / Tang / Тан
Хто був першим римським імператором? // Who was the first Roman emperor? // Кто был первым римским императором?
Октавіан Август / Augustus / Октавиан Август; Юлій Цезар / Julius Caesar / Юлий Цезарь; Нерон / Nero / Нерон; Траян / Trajan / Траян`],
  physics: [`
Що змушує яблуко падати на землю? // What makes an apple fall to the ground? // Что заставляет яблоко падать на землю?
Гравітація / Gravity / Гравитация; Магнетизм / Magnetism / Магнетизм; Тертя / Friction / Трение; Інерція / Inertia / Инерция
За якої температури вода кипить на рівні моря? // At what temperature does water boil at sea level? // При какой температуре вода кипит на уровне моря?
100 °C; 90 °C; 120 °C; 80 °C
Яким приладом вимірюють температуру? // Which device measures temperature? // Каким прибором измеряют температуру?
Термометром / Thermometer / Термометром; Барометром / Barometer / Барометром; Вольтметром / Voltmeter / Вольтметром; Спідометром / Speedometer / Спидометром`, `
Що вимірюють в омах? // What is measured in ohms? // Что измеряют в омах?
Електричний опір / Electrical resistance / Электрическое сопротивление; Силу струму / Electric current / Силу тока; Напругу / Voltage / Напряжение; Потужність / Power / Мощность
У яких одиницях вимірюють силу? // What unit is force measured in? // В каких единицах измеряют силу?
У ньютонах / Newtons / В ньютонах; У джоулях / Joules / В джоулях; У ватах / Watts / В ваттах; У паскалях / Pascals / В паскалях
Хто сформулював закон всесвітнього тяжіння? // Who formulated the law of universal gravitation? // Кто сформулировал закон всемирного тяготения?
Ісаак Ньютон / Isaac Newton / Исаак Ньютон; Альберт Ейнштейн / Albert Einstein / Альберт Эйнштейн; Галілео Галілей / Galileo Galilei / Галилео Галилей; Нікола Тесла / Nikola Tesla / Никола Тесла`, `
Яка приблизно швидкість світла у вакуумі? // What is the approximate speed of light in a vacuum? // Какова примерно скорость света в вакууме?
300 000 км/с / 300,000 km/s / 300 000 км/с; 150 000 км/с / 150,000 km/s / 150 000 км/с; 30 000 км/с / 30,000 km/s / 30 000 км/с; 1 000 000 км/с / 1,000,000 km/s / 1 000 000 км/с
Яка частинка переносить електромагнітну взаємодію? // Which particle carries the electromagnetic force? // Какая частица переносит электромагнитное взаимодействие?
Фотон / Photon / Фотон; Глюон / Gluon / Глюон; Нейтрино / Neutrino / Нейтрино; Бозон Хіггса / Higgs boson / Бозон Хиггса
За пояснення чого Ейнштейн отримав Нобелівську премію? // Einstein won the Nobel Prize for explaining what? // За объяснение чего Эйнштейн получил Нобелевскую премию?
Фотоефекту / The photoelectric effect / Фотоэффекта; Гравітації / Gravity / Гравитации; Броунівського руху / Brownian motion / Броуновского движения; Чорних дір / Black holes / Чёрных дыр`],
  space: [`
Яка планета Сонячної системи найбільша? // Which planet in the Solar System is the largest? // Какая планета Солнечной системы самая большая?
Юпітер / Jupiter / Юпитер; Сатурн / Saturn / Сатурн; Нептун / Neptune / Нептун; Земля / Earth / Земля
Яка планета найближча до Сонця? // Which planet is closest to the Sun? // Какая планета ближе всего к Солнцу?
Меркурій / Mercury / Меркурий; Венера / Venus / Венера; Марс / Mars / Марс; Земля / Earth / Земля
Яку планету називають Червоною? // Which planet is called the Red Planet? // Какую планету называют Красной?
Марс / Mars / Марс; Венеру / Venus / Венеру; Юпітер / Jupiter / Юпитер; Уран / Uranus / Уран`, `
У якому році людина вперше ступила на Місяць? // In what year did a human first walk on the Moon? // В каком году человек впервые ступил на Луну?
1969; 1961; 1972; 1959
Хто першим із людей полетів у космос? // Who was the first human in space? // Кто первым из людей полетел в космос?
Юрій Гагарін / Yuri Gagarin / Юрий Гагарин; Ніл Армстронг / Neil Armstrong / Нил Армстронг; Джон Гленн / John Glenn / Джон Гленн; Алан Шепард / Alan Shepard / Алан Шепард
Яка планета Сонячної системи найгарячіша? // Which planet in the Solar System is the hottest? // Какая планета Солнечной системы самая горячая?
Венера / Venus / Венера; Меркурій / Mercury / Меркурий; Марс / Mars / Марс; Юпітер / Jupiter / Юпитер`, `
Яка зоря найближча до Сонця? // Which star is closest to the Sun? // Какая звезда ближе всего к Солнцу?
Проксима Центавра / Proxima Centauri / Проксима Центавра; Сіріус / Sirius / Сириус; Бетельгейзе / Betelgeuse / Бетельгейзе; Вега / Vega / Вега
Який апарат першим вийшов у міжзоряний простір? // Which spacecraft was the first to enter interstellar space? // Какой аппарат первым вышел в межзвёздное пространство?
«Вояджер-1» / Voyager 1 / «Вояджер-1»; «Вояджер-2» / Voyager 2 / «Вояджер-2»; «Піонер-10» / Pioneer 10 / «Пионер-10»; «Нові горизонти» / New Horizons / «Новые горизонты»
Скільки часу світло летить від Сонця до Землі? // How long does light take to travel from the Sun to Earth? // Сколько времени свет летит от Солнца до Земли?
Близько 8 хвилин / About 8 minutes / Около 8 минут; Близько 8 секунд / About 8 seconds / Около 8 секунд; Близько години / About an hour / Около часа; Близько доби / About a day / Около суток`],
  animals: [`
Яка тварина найшвидша на суші? // Which land animal is the fastest? // Какое животное самое быстрое на суше?
Гепард / Cheetah / Гепард; Лев / Lion / Лев; Антилопа / Antelope / Антилопа; Страус / Ostrich / Страус
Який птах не літає? // Which bird cannot fly? // Какая птица не летает?
Пінгвін / Penguin / Пингвин; Лебідь / Swan / Лебедь; Лелека / Stork / Аист; Сова / Owl / Сова
У якої тварини найдовша шия? // Which animal has the longest neck? // У какого животного самая длинная шея?
Жираф / Giraffe / Жираф; Верблюд / Camel / Верблюд; Страус / Ostrich / Страус; Лама / Llama / Лама`, `
Скільки сердець у восьминога? // How many hearts does an octopus have? // Сколько сердец у осьминога?
Три / Three / Три; Одне / One / Одно; Два / Two / Два; Вісім / Eight / Восемь
Який ссавець відкладає яйця? // Which mammal lays eggs? // Какое млекопитающее откладывает яйца?
Качкодзьоб / Platypus / Утконос; Кажан / Bat / Летучая мышь; Дельфін / Dolphin / Дельфин; Бобер / Beaver / Бобр
Яка тварина найбільша за всю відому історію? // What is the largest animal known to have ever lived? // Какое животное самое большое за всю известную историю?
Синій кит / Blue whale / Синий кит; Африканський слон / African elephant / Африканский слон; Тиранозавр / Tyrannosaurus / Тираннозавр; Мегалодон / Megalodon / Мегалодон`, `
Якого кольору кров у восьминога? // What colour is an octopus’s blood? // Какого цвета кровь у осьминога?
Блакитна / Blue / Голубая; Червона / Red / Красная; Зелена / Green / Зелёная; Чорна / Black / Чёрная
Якої форми послід вомбата? // What shape are wombat droppings? // Какой формы помёт вомбата?
Кубічної / Cubes / Кубической; Круглої / Balls / Круглой; Спіральної / Spirals / Спиральной; Пласкої / Flat discs / Плоской
Скільки камер у шлунку корови? // How many chambers does a cow’s stomach have? // Сколько камер в желудке коровы?
Чотири / Four / Четыре; Дві / Two / Две; Три / Three / Три; Одна / One / Одна`],
  nature: [`
Який газ рослини поглинають під час фотосинтезу? // Which gas do plants absorb during photosynthesis? // Какой газ растения поглощают при фотосинтезе?
Вуглекислий газ / Carbon dioxide / Углекислый газ; Кисень / Oxygen / Кислород; Азот / Nitrogen / Азот; Водень / Hydrogen / Водород
На якому дереві ростуть жолуді? // Which tree grows acorns? // На каком дереве растут жёлуди?
Дуб / Oak / Дуб; Клен / Maple / Клён; Береза / Birch / Берёза; Сосна / Pine / Сосна
Що бджоли збирають із квітів? // What do bees collect from flowers? // Что пчёлы собирают с цветов?
Нектар / Nectar / Нектар; Росу / Dew / Росу; Смолу / Resin / Смолу; Насіння / Seeds / Семена`, `
Яка пустеля найбільша серед спекотних? // Which hot desert is the largest? // Какая из жарких пустынь самая большая?
Сахара / Sahara / Сахара; Гобі / Gobi / Гоби; Калахарі / Kalahari / Калахари; Атакама / Atacama / Атакама
У якій країні більша частина лісів Амазонії? // Which country holds most of the Amazon rainforest? // В какой стране большая часть лесов Амазонии?
Бразилія / Brazil / Бразилия; Перу / Peru / Перу; Колумбія / Colombia / Колумбия; Болівія / Bolivia / Боливия
Яка з цих рослин росте найшвидше? // Which of these plants grows the fastest? // Какое из этих растений растёт быстрее всех?
Бамбук / Bamboo / Бамбук; Дуб / Oak / Дуб; Кактус / Cactus / Кактус; Ялина / Spruce / Ель`, `
Який вид дерев найвищий у світі? // Which tree species is the tallest in the world? // Какой вид деревьев самый высокий в мире?
Секвоя вічнозелена / Coast redwood / Секвойя вечнозелёная; Баобаб / Baobab / Баобаб; Кедр ліванський / Cedar of Lebanon / Кедр ливанский; Дуб звичайний / English oak / Дуб обыкновенный
Який газ становить більшу частину атмосфери Землі? // Which gas makes up most of Earth’s atmosphere? // Какой газ составляет большую часть атмосферы Земли?
Азот / Nitrogen / Азот; Кисень / Oxygen / Кислород; Вуглекислий газ / Carbon dioxide / Углекислый газ; Аргон / Argon / Аргон
Який шар атмосфери найближчий до поверхні Землі? // Which layer of the atmosphere is closest to the ground? // Какой слой атмосферы ближе всего к поверхности Земли?
Тропосфера / Troposphere / Тропосфера; Стратосфера / Stratosphere / Стратосфера; Мезосфера / Mesosphere / Мезосфера; Термосфера / Thermosphere / Термосфера`],
  cinema: [`
Як називається школа чарівників, де вчиться Гаррі Поттер? // What is the name of Harry Potter’s school? // Как называется школа волшебников, где учится Гарри Поттер?
Гоґвортс / Hogwarts / Хогвартс; Дурмстренґ / Durmstrang / Дурмстранг; Шармбатон / Beauxbatons / Шармбатон; Нарнія / Narnia / Нарния
Як звуть левеня, головного героя «Короля Лева»? // What is the name of the main cub in “The Lion King”? // Как зовут львёнка, главного героя «Короля Льва»?
Сімба / Simba / Симба; Муфаса / Mufasa / Муфаса; Шрам / Scar / Шрам; Тімон / Timon / Тимон
Який корабель тоне у фільмі Джеймса Кемерона 1997 року? // Which ship sinks in James Cameron’s 1997 film? // Какой корабль тонет в фильме Джеймса Кэмерона 1997 года?
«Титанік» / Titanic / «Титаник»; «Лузітанія» / Lusitania / «Лузитания»; «Британнік» / Britannic / «Британник»; «Олімпік» / Olympic / «Олимпик»`, `
Хто зняв «Кримінальне чтиво»? // Who directed “Pulp Fiction”? // Кто снял «Криминальное чтиво»?
Квентін Тарантіно / Quentin Tarantino / Квентин Тарантино; Стівен Спілберг / Steven Spielberg / Стивен Спилберг; Мартін Скорсезе / Martin Scorsese / Мартин Скорсезе; Гай Річі / Guy Ritchie / Гай Ричи
У якому фільмі Нолана герої проникають у чужі сни? // In which Nolan film do people enter other people’s dreams? // В каком фильме Нолана герои проникают в чужие сны?
«Початок» / Inception / «Начало»; «Інтерстеллар» / Interstellar / «Интерстеллар»; «Престиж» / The Prestige / «Престиж»; «Дюнкерк» / Dunkirk / «Дюнкерк»
Хто зіграв Джека Горобця у «Піратах Карибського моря»? // Who played Jack Sparrow in “Pirates of the Caribbean”? // Кто сыграл Джека Воробья в «Пиратах Карибского моря»?
Джонні Депп / Johnny Depp / Джонни Депп; Орландо Блум / Orlando Bloom / Орландо Блум; Бред Пітт / Brad Pitt / Брэд Питт; Джеффрі Раш / Geoffrey Rush / Джеффри Раш`, `
Який фільм першим отримав «Оскар» як найкращий? // Which film won the first Academy Award for best picture? // Какой фильм первым получил «Оскар» как лучший?
«Крила» / Wings / «Крылья»; «Метрополіс» / Metropolis / «Метрополис»; «Співак джазу» / The Jazz Singer / «Певец джаза»; «Вогні великого міста» / City Lights / «Огни большого города»
Хто зняв «2001: Космічна одіссея»? // Who directed “2001: A Space Odyssey”? // Кто снял «2001 год: Космическая одиссея»?
Стенлі Кубрик / Stanley Kubrick / Стэнли Кубрик; Рідлі Скотт / Ridley Scott / Ридли Скотт; Джордж Лукас / George Lucas / Джордж Лукас; Андрій Тарковський / Andrei Tarkovsky / Андрей Тарковский
Який неангломовний фільм першим здобув «Оскар» як найкращий? // Which non-English-language film was the first to win the best picture Oscar? // Какой неанглоязычный фильм первым получил «Оскар» как лучший?
«Паразити» / Parasite / «Паразиты»; «Рома» / Roma / «Рома»; «Амелі» / Amélie / «Амели»; «Життя прекрасне» / Life Is Beautiful / «Жизнь прекрасна»`],
  series: [`
У якому серіалі борються за Залізний трон? // In which series do they fight for the Iron Throne? // В каком сериале борются за Железный трон?
«Гра престолів» / Game of Thrones / «Игра престолов»; «Вікінги» / Vikings / «Викинги»; «Відьмак» / The Witcher / «Ведьмак»; «Корона» / The Crown / «Корона»
Якого кольору шкіра в Сімпсонів? // What colour is the Simpsons’ skin? // Какого цвета кожа у Симпсонов?
Жовтого / Yellow / Жёлтого; Синього / Blue / Синего; Зеленого / Green / Зелёного; Рожевого / Pink / Розового
У якому серіалі в дитячі ігри грають на життя? // In which series are children’s games played to the death? // В каком сериале в детские игры играют на жизнь?
«Гра в кальмара» / Squid Game / «Игра в кальмара»; «Чорне дзеркало» / Black Mirror / «Чёрное зеркало»; «Загублені» / Lost / «Остаться в живых»; «Паперовий будинок» / Money Heist / «Бумажный дом»`, `
Ким працював Волтер Вайт на початку «Пуститися берега»? // What was Walter White’s job at the start of “Breaking Bad”? // Кем работал Уолтер Уайт в начале «Во все тяжкие»?
Учителем хімії / Chemistry teacher / Учителем химии; Лікарем / Doctor / Врачом; Фармацевтом / Pharmacist / Фармацевтом; Поліцейським / Police officer / Полицейским
Як називається кав’ярня в серіалі «Друзі»? // What is the coffee shop in “Friends” called? // Как называется кофейня в сериале «Друзья»?
Central Perk; MacLaren’s; Monk’s Café; Cheers
У якому містечку відбуваються події «Дивних див»? // In which town is “Stranger Things” set? // В каком городке происходят события «Очень странных дел»?
Гокінс / Hawkins / Хокинс; Рівердейл / Riverdale / Ривердейл; Спрінгфілд / Springfield / Спрингфилд; Твін Пікс / Twin Peaks / Твин Пикс`, `
Якого дракона Дейнеріс назвала на честь кхала Дрого? // Which dragon did Daenerys name after Khal Drogo? // Какого дракона Дейенерис назвала в честь кхала Дрого?
Дроґон / Drogon / Дрогон; Рейґаль / Rhaegal / Рейегаль; Візеріон / Viserion / Визерион; Балеріон / Balerion / Балерион
Який серіал є приквелом «Пуститися берега»? // Which series is a prequel to “Breaking Bad”? // Какой сериал является приквелом «Во все тяжкие»?
«Краще подзвоніть Солу» / Better Call Saul / «Лучше звоните Солу»; «Озарк» / Ozark / «Озарк»; «Наркос» / Narcos / «Нарко»; «Фарґо» / Fargo / «Фарго»
Хто створив серіал «Чорне дзеркало»? // Who created “Black Mirror”? // Кто создал сериал «Чёрное зеркало»?
Чарлі Брукер / Charlie Brooker / Чарли Брукер; Вінс Ґілліґан / Vince Gilligan / Винс Гиллиган; Девід Лінч / David Lynch / Дэвид Линч; Стівен Моффат / Steven Moffat / Стивен Моффат`],
  games: [`
Як звуть сантехніка в червоному кашкеті від Nintendo? // What is the name of Nintendo’s plumber in a red cap? // Как зовут водопроводчика в красной кепке от Nintendo?
Маріо / Mario / Марио; Луїджі / Luigi / Луиджи; Сонік / Sonic / Соник; Лінк / Link / Линк
У якій грі живуть кріпери? // In which game do creepers live? // В какой игре живут криперы?
Minecraft; Roblox; Terraria; Fortnite
У якій грі треба складати падаючі фігури в ряди? // In which game do you fit falling blocks into rows? // В какой игре нужно складывать падающие фигуры в ряды?
Тетріс / Tetris / Тетрис; Pac-Man; Змійка / Snake / Змейка; Арканоїд / Arkanoid / Арканоид`, `
Яка студія створила «Відьмак 3»? // Which studio made “The Witcher 3”? // Какая студия создала «Ведьмак 3»?
CD Projekt Red; Ubisoft; BioWare; Bethesda
Як звуть героя, за якого грають у The Legend of Zelda? // What is the name of the hero in “The Legend of Zelda”? // Как зовут героя, за которого играют в The Legend of Zelda?
Лінк / Link / Линк; Зельда / Zelda / Зельда; Ґанон / Ganon / Ганон; Епона / Epona / Эпона
Яка компанія створила Half-Life і Portal? // Which company made Half-Life and Portal? // Какая компания создала Half-Life и Portal?
Valve; Blizzard; id Software; Epic Games`, `
Хто придумав «Тетріс»? // Who invented Tetris? // Кто придумал «Тетрис»?
Олексій Пажитнов / Alexey Pajitnov / Алексей Пажитнов; Сіґеру Міямото / Shigeru Miyamoto / Сигэру Миямото; Джон Кармак / John Carmack / Джон Кармак; Сід Меєр / Sid Meier / Сид Мейер
У якому році вийшла перша Doom? // In what year was the first Doom released? // В каком году вышла первая Doom?
1993; 1990; 1996; 1998
Хто створив серію Metal Gear? // Who created the Metal Gear series? // Кто создал серию Metal Gear?
Хідео Кодзіма / Hideo Kojima / Хидэо Кодзима; Сіґеру Міямото / Shigeru Miyamoto / Сигэру Миямото; Хідетака Міядзакі / Hidetaka Miyazaki / Хидэтака Миядзаки; Тору Іватані / Toru Iwatani / Тору Иватани`],
  sport: [`
Скільки гравців однієї команди виходить на поле у футболі? // How many players does a football (soccer) team field? // Сколько игроков одной команды выходит на поле в футболе?
11; 10; 9; 12
Скільки кілець на олімпійському прапорі? // How many rings are on the Olympic flag? // Сколько колец на олимпийском флаге?
5; 4; 6; 7
У якій грі м’яч закидають у кошик? // In which game is the ball thrown into a basket? // В какой игре мяч забрасывают в корзину?
Баскетбол / Basketball / Баскетбол; Волейбол / Volleyball / Волейбол; Теніс / Tennis / Теннис; Гандбол / Handball / Гандбол`, `
Скільки очок дають за кидок з-за дуги в баскетболі? // How many points is a shot from beyond the arc worth in basketball? // Сколько очков дают за бросок из-за дуги в баскетболе?
Три / Three / Три; Два / Two / Два; Чотири / Four / Четыре; Одне / One / Одно
Яка довжина марафону? // How long is a marathon? // Какова длина марафона?
42,195 км / 42.195 km / 42,195 км; 40 км / 40 km / 40 км; 21,1 км / 21.1 km / 21,1 км; 50 км / 50 km / 50 км
У якому виді спорту проводять Вімблдон? // Which sport is played at Wimbledon? // В каком виде спорта проводят Уимблдон?
Теніс / Tennis / Теннис; Гольф / Golf / Гольф; Крикет / Cricket / Крикет; Бадмінтон / Badminton / Бадминтон`, `
Де 1896 року відбулися перші сучасні Олімпійські ігри? // Where were the first modern Olympic Games held in 1896? // Где в 1896 году прошли первые современные Олимпийские игры?
Афіни / Athens / Афины; Париж / Paris / Париж; Лондон / London / Лондон; Рим / Rome / Рим
Хто виграв перший чемпіонат світу з футболу 1930 року? // Who won the first football World Cup in 1930? // Кто выиграл первый чемпионат мира по футболу в 1930 году?
Уругвай / Uruguay / Уругвай; Аргентина / Argentina / Аргентина; Бразилія / Brazil / Бразилия; Італія / Italy / Италия
Яка найбільша кількість очок за одну гру в боулінг (10 кеглів)? // What is the highest score in one game of ten-pin bowling? // Какое наибольшее число очков за одну игру в боулинг (10 кеглей)?
300; 200; 250; 360`],
  tech: [`
Скільки бітів у одному байті? // How many bits are in one byte? // Сколько битов в одном байте?
8; 4; 16; 10
Яка компанія випускає iPhone? // Which company makes the iPhone? // Какая компания выпускает iPhone?
Apple; Samsung; Google; Nokia
Що з цього є пристроєм введення? // Which of these is an input device? // Что из этого является устройством ввода?
Клавіатура / Keyboard / Клавиатура; Монітор / Monitor / Монитор; Принтер / Printer / Принтер; Колонки / Speakers / Колонки`, `
Яка мова програмування названа на честь комедійного шоу? // Which programming language is named after a comedy show? // Какой язык программирования назван в честь комедийного шоу?
Python; Java; Ruby; Pascal
Хто створив ядро Linux? // Who created the Linux kernel? // Кто создал ядро Linux?
Лінус Торвальдс / Linus Torvalds / Линус Торвальдс; Білл Ґейтс / Bill Gates / Билл Гейтс; Стів Джобс / Steve Jobs / Стив Джобс; Денніс Рітчі / Dennis Ritchie / Деннис Ритчи
Який порт за замовчуванням використовує HTTPS? // Which port does HTTPS use by default? // Какой порт по умолчанию использует HTTPS?
443; 80; 22; 8080`, `
Хто винайшов Всесвітню павутину (WWW)? // Who invented the World Wide Web? // Кто изобрёл Всемирную паутину (WWW)?
Тім Бернерс-Лі / Tim Berners-Lee / Тим Бернерс-Ли; Вінт Серф / Vint Cerf / Винт Серф; Марк Андріссен / Marc Andreessen / Марк Андриссен; Ларрі Пейдж / Larry Page / Ларри Пейдж
Яка складність двійкового пошуку? // What is the time complexity of binary search? // Какова сложность двоичного поиска?
O(log n); O(n); O(n²); O(1)
Що означає жартівливий код HTTP 418? // What does the joke HTTP code 418 mean? // Что означает шуточный код HTTP 418?
Я чайник / I’m a teapot / Я чайник; Не знайдено / Not found / Не найдено; Заборонено / Forbidden / Запрещено; Забагато запитів / Too many requests / Слишком много запросов`],
  food: [`
Який інгредієнт основний у гуакамоле? // What is the main ingredient of guacamole? // Какой основной ингредиент гуакамоле?
Авокадо / Avocado / Авокадо; Огірок / Cucumber / Огурец; Горошок / Peas / Горошек; Шпинат / Spinach / Шпинат
З якої країни походить піца «Маргарита»? // Which country does pizza Margherita come from? // Из какой страны родом пицца «Маргарита»?
Італія / Italy / Италия; Франція / France / Франция; Іспанія / Spain / Испания; Греція / Greece / Греция
З чого роблять сир чедер? // What is cheddar cheese made from? // Из чего делают сыр чеддер?
З молока / Milk / Из молока; З борошна / Flour / Из муки; З яєць / Eggs / Из яиц; З рису / Rice / Из риса`, `
Що є основою хумусу? // What is hummus based on? // Что является основой хумуса?
Нут / Chickpeas / Нут; Сочевиця / Lentils / Чечевица; Квасоля / Beans / Фасоль; Картопля / Potato / Картофель
Яка країна є батьківщиною сиру фета? // Which country does feta cheese come from? // Какая страна является родиной сыра фета?
Греція / Greece / Греция; Італія / Italy / Италия; Франція / France / Франция; Швейцарія / Switzerland / Швейцария
Як називається корейська страва з квашеної капусти? // What is the Korean dish of fermented cabbage called? // Как называется корейское блюдо из квашеной капусты?
Кімчі / Kimchi / Кимчи; Місо / Miso / Мисо; Том-ям / Tom yum / Том-ям; Рамен / Ramen / Рамен`, `
Який сир традиційно кладуть у тірамісу? // Which cheese traditionally goes into tiramisu? // Какой сыр традиционно кладут в тирамису?
Маскарпоне / Mascarpone / Маскарпоне; Рикота / Ricotta / Рикотта; Моцарела / Mozzarella / Моцарелла; Пармезан / Parmesan / Пармезан
Яка країна вирощує найбільше кави? // Which country grows the most coffee? // Какая страна выращивает больше всего кофе?
Бразилія / Brazil / Бразилия; Колумбія / Colombia / Колумбия; В’єтнам / Vietnam / Вьетнам; Ефіопія / Ethiopia / Эфиопия
Які прянощі найдорожчі за вагою? // Which spice is the most expensive by weight? // Какая пряность самая дорогая по весу?
Шафран / Saffron / Шафран; Ваніль / Vanilla / Ваниль; Кардамон / Cardamom / Кардамон; Кориця / Cinnamon / Корица`],
  books: [`
Хто написав «Кобзар»? // Who wrote “Kobzar”? // Кто написал «Кобзаря»?
Тарас Шевченко / Taras Shevchenko / Тарас Шевченко; Іван Франко / Ivan Franko / Иван Франко; Леся Українка / Lesya Ukrainka / Леся Украинка; Григорій Сковорода / Hryhorii Skovoroda / Григорий Сковорода
Хто написав «Ромео і Джульєтту»? // Who wrote “Romeo and Juliet”? // Кто написал «Ромео и Джульетту»?
Вільям Шекспір / William Shakespeare / Уильям Шекспир; Чарльз Діккенс / Charles Dickens / Чарльз Диккенс; Джейн Остін / Jane Austen / Джейн Остин; Оскар Вайлд / Oscar Wilde / Оскар Уайльд
Хто живе на Бейкер-стріт, 221Б? // Who lives at 221B Baker Street? // Кто живёт на Бейкер-стрит, 221Б?
Шерлок Голмс / Sherlock Holmes / Шерлок Холмс; Еркюль Пуаро / Hercule Poirot / Эркюль Пуаро; Міс Марпл / Miss Marple / Мисс Марпл; Комісар Мегре / Inspector Maigret / Комиссар Мегрэ`, `
Хто написав роман «1984»? // Who wrote the novel “1984”? // Кто написал роман «1984»?
Джордж Орвелл / George Orwell / Джордж Оруэлл; Олдос Гакслі / Aldous Huxley / Олдос Хаксли; Рей Бредбері / Ray Bradbury / Рэй Брэдбери; Герберт Веллс / H. G. Wells / Герберт Уэллс
Хто автор «Володаря перснів»? // Who wrote “The Lord of the Rings”? // Кто автор «Властелина колец»?
Дж. Р. Р. Толкін / J. R. R. Tolkien / Дж. Р. Р. Толкин; К. С. Льюїс / C. S. Lewis / К. С. Льюис; Дж. К. Ролінґ / J. K. Rowling / Дж. К. Роулинг; Террі Пратчетт / Terry Pratchett / Терри Пратчетт
Хто написав «Лісову пісню»? // Who wrote “The Forest Song”? // Кто написал «Лесную песню»?
Леся Українка / Lesya Ukrainka / Леся Украинка; Ольга Кобилянська / Olha Kobylianska / Ольга Кобылянская; Ліна Костенко / Lina Kostenko / Лина Костенко; Марко Вовчок / Marko Vovchok / Марко Вовчок`, `
У якому творі Ґреґор Замза прокидається комахою? // In which story does Gregor Samsa wake up as an insect? // В каком произведении Грегор Замза просыпается насекомым?
«Перевтілення» / The Metamorphosis / «Превращение»; «Процес» / The Trial / «Процесс»; «Замок» / The Castle / «Замок»; «Чума» / The Plague / «Чума»
Хто написав «Сто років самотності»? // Who wrote “One Hundred Years of Solitude”? // Кто написал «Сто лет одиночества»?
Ґабрієль Ґарсія Маркес / Gabriel García Márquez / Габриэль Гарсиа Маркес; Хорхе Луїс Борхес / Jorge Luis Borges / Хорхе Луис Борхес; Хуліо Кортасар / Julio Cortázar / Хулио Кортасар; Пабло Неруда / Pablo Neruda / Пабло Неруда
Хто автор «Божественної комедії»? // Who wrote the “Divine Comedy”? // Кто автор «Божественной комедии»?
Данте / Dante / Данте; Петрарка / Petrarch / Петрарка; Боккаччо / Boccaccio / Боккаччо; Мак’явеллі / Machiavelli / Макиавелли`],
  art: [`
Хто намалював «Мону Лізу»? // Who painted the “Mona Lisa”? // Кто написал «Мону Лизу»?
Леонардо да Вінчі / Leonardo da Vinci / Леонардо да Винчи; Мікеланджело / Michelangelo / Микеланджело; Рафаель / Raphael / Рафаэль; Рембрандт / Rembrandt / Рембрандт
У якому місті стоїть Колізей? // In which city is the Colosseum? // В каком городе стоит Колизей?
Рим / Rome / Рим; Афіни / Athens / Афины; Мадрид / Madrid / Мадрид; Стамбул / Istanbul / Стамбул
Хто намалював «Зоряну ніч»? // Who painted “The Starry Night”? // Кто написал «Звёздную ночь»?
Вінсент ван Гог / Vincent van Gogh / Винсент ван Гог; Пабло Пікассо / Pablo Picasso / Пабло Пикассо; Клод Моне / Claude Monet / Клод Моне; Сальвадор Далі / Salvador Dalí / Сальвадор Дали`, `
Хто намалював м’які годинники, що стікають? // Who painted soft, melting clocks? // Кто нарисовал мягкие стекающие часы?
Сальвадор Далі / Salvador Dalí / Сальвадор Дали; Рене Маґрітт / René Magritte / Рене Магритт; Жоан Міро / Joan Miró / Жоан Миро; Пабло Пікассо / Pablo Picasso / Пабло Пикассо
Хто спроєктував храм Саграда-Фамілія? // Who designed the Sagrada Família? // Кто спроектировал храм Саграда-Фамилия?
Антоніо Ґауді / Antoni Gaudí / Антонио Гауди; Ле Корбюзьє / Le Corbusier / Ле Корбюзье; Заха Хадід / Zaha Hadid / Заха Хадид; Ґюстав Ейфель / Gustave Eiffel / Гюстав Эйфель
У якому музеї висить «Мона Ліза»? // Which museum holds the “Mona Lisa”? // В каком музее висит «Мона Лиза»?
Лувр / Louvre / Лувр; Прадо / Prado / Прадо; Британський музей / British Museum / Британский музей; Уффіці / Uffizi / Уффици
Скільки струн у класичної скрипки? // How many strings does a classical violin have? // Сколько струн у классической скрипки?
Чотири / Four / Четыре; П’ять / Five / Пять; Шість / Six / Шесть; Три / Three / Три`, `
Хто намалював «Дівчину з перлиною»? // Who painted “Girl with a Pearl Earring”? // Кто написал «Девушку с жемчужной серёжкой»?
Ян Вермер / Johannes Vermeer / Ян Вермеер; Рембрандт / Rembrandt / Рембрандт; Пітер Рубенс / Peter Rubens / Питер Рубенс; Ян ван Ейк / Jan van Eyck / Ян ван Эйк
Який напрям започаткували Пікассо і Брак? // Which movement did Picasso and Braque start? // Какое направление основали Пикассо и Брак?
Кубізм / Cubism / Кубизм; Сюрреалізм / Surrealism / Сюрреализм; Імпресіонізм / Impressionism / Импрессионизм; Поп-арт / Pop art / Поп-арт
Хто автор «Чорного квадрата»? // Who painted “Black Square”? // Кто автор «Чёрного квадрата»?
Казимир Малевич / Kazimir Malevich / Казимир Малевич; Василь Кандинський / Wassily Kandinsky / Василий Кандинский; Піт Мондріан / Piet Mondrian / Пит Мондриан; Марк Ротко / Mark Rothko / Марк Ротко`],
  logic: [`
Яке число наступне: 2, 4, 6, 8, …? // What comes next: 2, 4, 6, 8, …? // Какое число следующее: 2, 4, 6, 8, …?
10; 9; 12; 16
Що важче: кілограм пір’я чи кілограм заліза? // Which is heavier: a kilogram of feathers or of iron? // Что тяжелее: килограмм перьев или килограмм железа?
Однаково / They weigh the same / Одинаково; Залізо / Iron / Железо; Пір’я / Feathers / Перья; Залежить від об’єму / Depends on volume / Зависит от объёма
У батька Марії три доньки: Анна, Ольга і… Як звуть третю? // Maria’s father has three daughters: Anna, Olha and… Who is the third? // У отца Марии три дочери: Анна, Ольга и… Как зовут третью?
Марія / Maria / Мария; Ірина / Iryna / Ирина; Софія / Sofia / София; Олена / Olena / Елена`, `
У скількох місяцях є 28 днів? // How many months have 28 days? // В скольких месяцах есть 28 дней?
У всіх дванадцяти / All twelve / Во всех двенадцати; В одному / One / В одном; У чотирьох / Four / В четырёх; У жодному / None / Ни в одном
Яке число наступне: 1, 1, 2, 3, 5, 8, …? // What comes next: 1, 1, 2, 3, 5, 8, …? // Какое число следующее: 1, 1, 2, 3, 5, 8, …?
13; 11; 12; 16
Ти обігнав бігуна, який був другим. Яке в тебе місце? // You overtake the runner in second place. What place are you in? // Ты обогнал бегуна, который был вторым. Какое у тебя место?
Друге / Second / Второе; Перше / First / Первое; Третє / Third / Третье; Останнє / Last / Последнее`, `
Ракетка й м’яч разом коштують 110 монет, ракетка на 100 дорожча за м’яч. Скільки коштує м’яч? // A racket and a ball cost 110 coins, and the racket costs 100 more than the ball. How much is the ball? // Ракетка и мяч вместе стоят 110 монет, ракетка на 100 дороже мяча. Сколько стоит мяч?
5; 10; 1; 15
5 машин за 5 хвилин роблять 5 деталей. За скільки хвилин 100 машин зроблять 100 деталей? // 5 machines make 5 parts in 5 minutes. How many minutes do 100 machines need for 100 parts? // 5 машин за 5 минут делают 5 деталей. За сколько минут 100 машин сделают 100 деталей?
5; 100; 20; 1
Латаття щодня подвоюється і вкриває озеро за 48 днів. На який день вкрито половину? // A lily patch doubles every day and covers the lake in 48 days. On which day is half covered? // Кувшинки каждый день удваиваются и покрывают озеро за 48 дней. На какой день покрыта половина?
47; 24; 46; 36`],
  math: [`
Скільки буде 7 × 8? // What is 7 × 8? // Сколько будет 7 × 8?
56; 54; 48; 64
Скільки градусів у прямому куті? // How many degrees are in a right angle? // Сколько градусов в прямом угле?
90; 180; 45; 60
Скільки клітинок на шахівниці? // How many squares are on a chessboard? // Сколько клеток на шахматной доске?
64; 100; 81; 49`, `
Скільки буде 2 у десятому степені? // What is 2 to the power of 10? // Сколько будет 2 в десятой степени?
1024; 512; 2048; 1000
Яка сума кутів трикутника на площині? // What is the sum of a triangle’s angles on a plane? // Какова сумма углов треугольника на плоскости?
180°; 360°; 90°; 270°
Скільки хвилин у добі? // How many minutes are in a day? // Сколько минут в сутках?
1440; 1240; 1640; 2400`, `
Яке з цих чисел просте? // Which of these numbers is prime? // Какое из этих чисел простое?
97; 91; 87; 51
Чому дорівнює 5! (факторіал)? // What is 5! (factorial)? // Чему равно 5! (факториал)?
120; 25; 60; 720
Яка похідна від x²? // What is the derivative of x²? // Какова производная от x²?
2x; x; x³/3; 2`],
  myth: [`
Хто головний серед богів Олімпу? // Who rules the gods of Olympus? // Кто главный среди богов Олимпа?
Зевс / Zeus / Зевс; Посейдон / Poseidon / Посейдон; Арес / Ares / Арес; Аполлон / Apollo / Аполлон
Якому богові належить молот Мйольнір? // Which god owns the hammer Mjölnir? // Какому богу принадлежит молот Мьёльнир?
Тор / Thor / Тор; Одін / Odin / Один; Локі / Loki / Локи; Фрейр / Freyr / Фрейр
Що в Медузи Горгони замість волосся? // What does Medusa have instead of hair? // Что у Медузы Горгоны вместо волос?
Змії / Snakes / Змеи; Полум’я / Flames / Пламя; Водорості / Seaweed / Водоросли; Пір’я / Feathers / Перья`, `
Хто викрав вогонь у богів для людей? // Who stole fire from the gods for humans? // Кто похитил огонь у богов для людей?
Прометей / Prometheus / Прометей; Геракл / Heracles / Геракл; Персей / Perseus / Персей; Атлант / Atlas / Атлант
Голову якої тварини має Анубіс? // Which animal’s head does Anubis have? // Голову какого животного имеет Анубис?
Шакала / Jackal / Шакала; Сокола / Falcon / Сокола; Крокодила / Crocodile / Крокодила; Барана / Ram / Барана
Скільки подвигів здійснив Геракл? // How many labours did Heracles perform? // Сколько подвигов совершил Геракл?
12; 10; 7; 9`, `
Як звуть восьминогого коня Одіна? // What is the name of Odin’s eight-legged horse? // Как зовут восьминогого коня Одина?
Слейпнір / Sleipnir / Слейпнир; Фенрір / Fenrir / Фенрир; Пегас / Pegasus / Пегас; Рататоск / Ratatoskr / Рататоск
Хто перевозить душі померлих у царство Аїда? // Who ferries the souls of the dead to Hades? // Кто перевозит души умерших в царство Аида?
Харон / Charon / Харон; Гіпнос / Hypnos / Гипнос; Цербер / Cerberus / Цербер; Мінос / Minos / Минос
Як скандинави називали загибель богів і світу? // What did the Norse call the doom of the gods and the world? // Как скандинавы называли гибель богов и мира?
Раґнарок / Ragnarök / Рагнарёк; Вальгалла / Valhalla / Вальхалла; Асґард / Asgard / Асгард; Іґґдрасиль / Yggdrasil / Иггдрасиль`],
  chem: [`
Який хімічний символ золота? // What is the chemical symbol for gold? // Какой химический символ у золота?
Au; Ag; Go; Gd
Яка формула води? // What is the formula of water? // Какая формула воды?
H₂O; CO₂; O₂; H₂O₂
Який газ з повітря потрібен людині для дихання? // Which gas from the air do humans need to breathe? // Какой газ из воздуха нужен человеку для дыхания?
Кисень / Oxygen / Кислород; Азот / Nitrogen / Азот; Гелій / Helium / Гелий; Аргон / Argon / Аргон`, `
Який метал рідкий за кімнатної температури? // Which metal is liquid at room temperature? // Какой металл жидкий при комнатной температуре?
Ртуть / Mercury / Ртуть; Свинець / Lead / Свинец; Олово / Tin / Олово; Цинк / Zinc / Цинк
З якого елемента складається алмаз? // Which element is a diamond made of? // Из какого элемента состоит алмаз?
Вуглець / Carbon / Углерод; Кремній / Silicon / Кремний; Кальцій / Calcium / Кальций; Алюміній / Aluminium / Алюминий
Який елемент перший у таблиці Менделєєва? // Which element is first in the periodic table? // Какой элемент первый в таблице Менделеева?
Водень / Hydrogen / Водород; Гелій / Helium / Гелий; Кисень / Oxygen / Кислород; Літій / Lithium / Литий`, `
Який pH чистої води за 25 °C? // What is the pH of pure water at 25 °C? // Какой pH чистой воды при 25 °C?
7; 0; 14; 5
Який елемент назвали на честь Польщі? // Which element is named after Poland? // Какой элемент назвали в честь Польши?
Полоній / Polonium / Полоний; Радій / Radium / Радий; Францій / Francium / Франций; Паладій / Palladium / Палладий
Який метал найкраще проводить струм? // Which metal conducts electricity best? // Какой металл лучше всего проводит ток?
Срібло / Silver / Серебро; Мідь / Copper / Медь; Золото / Gold / Золото; Алюміній / Aluminium / Алюминий`],
  bio: [`
Який орган перекачує кров? // Which organ pumps blood? // Какой орган перекачивает кровь?
Серце / Heart / Сердце; Легені / Lungs / Лёгкие; Печінка / Liver / Печень; Нирки / Kidneys / Почки
Що надає листю зеленого кольору? // What makes leaves green? // Что придаёт листьям зелёный цвет?
Хлорофіл / Chlorophyll / Хлорофилл; Каротин / Carotene / Каротин; Меланін / Melanin / Меланин; Гемоглобін / Haemoglobin / Гемоглобин
Скільки постійних зубів у дорослої людини разом із зубами мудрості? // How many permanent teeth does an adult have, including wisdom teeth? // Сколько постоянных зубов у взрослого человека вместе с зубами мудрости?
32; 28; 36; 24`, `
Скільки кісток у тілі дорослої людини? // How many bones are in an adult human body? // Сколько костей в теле взрослого человека?
206; 186; 256; 306
Який орган людини найбільший? // What is the largest human organ? // Какой орган человека самый большой?
Шкіра / Skin / Кожа; Печінка / Liver / Печень; Легені / Lungs / Лёгкие; Мозок / Brain / Мозг
Яка молекула зберігає спадкову інформацію? // Which molecule stores genetic information? // Какая молекула хранит наследственную информацию?
ДНК / DNA / ДНК; АТФ / ATP / АТФ; Гемоглобін / Haemoglobin / Гемоглобин; Інсулін / Insulin / Инсулин`, `
Яку органелу називають електростанцією клітини? // Which organelle is called the powerhouse of the cell? // Какую органеллу называют электростанцией клетки?
Мітохондрію / Mitochondrion / Митохондрию; Рибосому / Ribosome / Рибосому; Ядро / Nucleus / Ядро; Лізосому / Lysosome / Лизосому
Скільки хромосом у звичайній клітині тіла людини? // How many chromosomes are in a typical human body cell? // Сколько хромосом в обычной клетке тела человека?
46; 48; 44; 23
Чиї еритроцити підходять майже всім: яка це група крові? // Which blood type’s red cells suit almost everyone? // Чьи эритроциты подходят почти всем: какая это группа крови?
O−; AB+; A+; B−`],
  anime: [`
Хто мріє стати Хокаґе? // Who dreams of becoming Hokage? // Кто мечтает стать Хокагэ?
Наруто / Naruto / Наруто; Луффі / Luffy / Луффи; Ґоку / Goku / Гоку; Ічіґо / Ichigo / Ичиго
Який покемон є напарником Еша? // Which Pokémon is Ash’s partner? // Какой покемон напарник Эша?
Пікачу / Pikachu / Пикачу; Міавт / Meowth / Мяут; М’юту / Mewtwo / Мьюту; Снорлакс / Snorlax / Снорлакс
Що носить на голові Луффі? // What does Luffy wear on his head? // Что носит на голове Луффи?
Солом’яний капелюх / A straw hat / Соломенную шляпу; Корону / A crown / Корону; Пов’язку / A headband / Повязку; Шолом / A helmet / Шлем`, `
Хто зняв «Віднесених привидами»? // Who directed “Spirited Away”? // Кто снял «Унесённых призраками»?
Хаяо Міядзакі / Hayao Miyazaki / Хаяо Миядзаки; Макото Сінкай / Makoto Shinkai / Макото Синкай; Сатосі Кон / Satoshi Kon / Сатоси Кон; Мамору Хосода / Mamoru Hosoda / Мамору Хосода
Скільки перлин треба зібрати в Dragon Ball? // How many balls must be collected in Dragon Ball? // Сколько жемчужин нужно собрать в Dragon Ball?
7; 5; 9; 12
Хто знаходить Зошит смерті? // Who finds the Death Note? // Кто находит Тетрадь смерти?
Лайт Яґамі / Light Yagami / Лайт Ягами; Ерен Єґер / Eren Yeager / Эрен Йегер; Едвард Елрік / Edward Elric / Эдвард Элрик; Спайк Шпіґель / Spike Spiegel / Спайк Шпигель`, `
Хто автор манґи One Piece? // Who is the author of the One Piece manga? // Кто автор манги One Piece?
Ейітіро Ода / Eiichiro Oda / Эйитиро Ода; Акіра Торіяма / Akira Toriyama / Акира Торияма; Масасі Кісімото / Masashi Kishimoto / Масаси Кисимото; Хадзіме Ісаяма / Hajime Isayama / Хадзимэ Исаяма
Хто режисер фільму «Твоє ім’я»? // Who directed “Your Name”? // Кто режиссёр фильма «Твоё имя»?
Макото Сінкай / Makoto Shinkai / Макото Синкай; Хаяо Міядзакі / Hayao Miyazaki / Хаяо Миядзаки; Ісао Такахата / Isao Takahata / Исао Такахата; Хідеакі Анно / Hideaki Anno / Хидэаки Анно
Яка студія створила «Євангеліон» 1995 року? // Which studio made the 1995 “Evangelion”? // Какая студия создала «Евангелион» 1995 года?
Gainax; Madhouse; Bones; Studio Ghibli`],
  ai: [`
Яка компанія створила ChatGPT? // Which company created ChatGPT? // Какая компания создала ChatGPT?
OpenAI; Google; Meta; Apple
Як називають текстовий запит до ШІ? // What is a text request to an AI called? // Как называют текстовый запрос к ИИ?
Промпт / Prompt / Промпт; Піксель / Pixel / Пиксель; Кеш / Cache / Кэш; Драйвер / Driver / Драйвер
У якій грі 1997 року Deep Blue переміг Каспарова? // In which game did Deep Blue beat Kasparov in 1997? // В какой игре в 1997 году Deep Blue победил Каспарова?
Шахи / Chess / Шахматы; Го / Go / Го; Шашки / Checkers / Шашки; Покер / Poker / Покер`, `
Як називають упевнено вигадані ШІ факти? // What do we call facts an AI confidently makes up? // Как называют уверенно выдуманные ИИ факты?
Галюцинації / Hallucinations / Галлюцинации; Ітерації / Iterations / Итерации; Ембединги / Embeddings / Эмбеддинги; Токени / Tokens / Токены
Хто запропонував «гру в імітацію» для перевірки мислення машин? // Who proposed the “imitation game” to test machine thinking? // Кто предложил «игру в имитацию» для проверки мышления машин?
Алан Тюрінг / Alan Turing / Алан Тьюринг; Джон фон Нейман / John von Neumann / Джон фон Нейман; Ада Лавлейс / Ada Lovelace / Ада Лавлейс; Клод Шеннон / Claude Shannon / Клод Шеннон
Яка компанія створила модель Claude? // Which company created the Claude model? // Какая компания создала модель Claude?
Anthropic; OpenAI; Microsoft; Google`, `
Яку архітектуру описала стаття Attention Is All You Need? // Which architecture did “Attention Is All You Need” introduce? // Какую архитектуру описала статья Attention Is All You Need?
Трансформер / Transformer / Трансформер; Перцептрон / Perceptron / Перцептрон; Згорткову мережу / Convolutional network / Свёрточную сеть; Дерево рішень / Decision tree / Дерево решений
Яка програма 2016 року перемогла Лі Седоля в го? // Which program beat Lee Sedol at Go in 2016? // Какая программа в 2016 году победила Ли Седоля в го?
AlphaGo; Deep Blue; Watson; Stockfish
Як називають надмірну підгонку моделі під навчальні дані? // What is it called when a model fits its training data too closely? // Как называют чрезмерную подгонку модели под обучающие данные?
Перенавчання / Overfitting / Переобучение; Квантування / Quantisation / Квантование; Токенізація / Tokenisation / Токенизация; Дистиляція / Distillation / Дистилляция`],
}

export interface QuizItem {cat: CatId; level: number; rows: [string[], string[], string[]]} // uk, en, ru

const three = (s: string, by: string): [string, string, string] => {
  const p = s.split(by).map(x => x.trim())
  if (p.length === 1) return [p[0], p[0], p[0]]
  if (p.length !== 3) throw new Error(`Очікували три мови: ${s}`)
  return p as [string, string, string]
}

export const quiz: QuizItem[] = (Object.keys(text) as CatId[]).flatMap(cat => text[cat].flatMap((block, l) => {
  const lines = block.trim().split('\n')
  return Array.from({length: lines.length / 2}, (_, i): QuizItem => {
    const parts = [three(lines[i * 2], ' // '), ...lines[i * 2 + 1].split('; ').map(o => three(o, ' / '))]
    if (parts.length !== 5) throw new Error(`Треба чотири варіанти: ${lines[i * 2]}`)
    return {cat, level: l + 1, rows: [0, 1, 2].map(k => parts.map(p => p[k])) as QuizItem['rows']}
  })
}))
