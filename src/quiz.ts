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
Яка столиця Австралії? // What is the capital of Australia? // Какая столица Австралии?
Канберра / Canberra / Канберра; Сідней / Sydney / Сидней; Мельбурн / Melbourne / Мельбурн; Перт / Perth / Перт
Яка столиця Туреччини? // What is the capital of Turkey? // Какая столица Турции?
Анкара / Ankara / Анкара; Стамбул / Istanbul / Стамбул; Ізмір / Izmir / Измир; Анталія / Antalya / Анталья
Яка країна Африки найбільша за площею? // Which African country is the largest by area? // Какая страна Африки самая большая по площади?
Алжир / Algeria / Алжир; Судан / Sudan / Судан; ДР Конго / DR Congo / ДР Конго; Лівія / Libya / Ливия
Яка найвища гора України? // What is the highest mountain in Ukraine? // Какая самая высокая гора Украины?
Говерла / Hoverla / Говерла; Піп Іван / Pip Ivan / Поп Иван; Петрос / Petros / Петрос; Бребенескул / Brebeneskul / Бребенескул
Яка столиця Канади? // What is the capital of Canada? // Какая столица Канады?
Оттава / Ottawa / Оттава; Торонто / Toronto / Торонто; Монреаль / Montreal / Монреаль; Ванкувер / Vancouver / Ванкувер
Яка столиця Бразилії? // What is the capital of Brazil? // Какая столица Бразилии?
Бразиліа / Brasília / Бразилиа; Ріо-де-Жанейро / Rio de Janeiro / Рио-де-Жанейро; Сан-Паулу / São Paulo / Сан-Паулу; Салвадор / Salvador / Салвадор
У якій країні стоїть Мачу-Пікчу? // In which country is Machu Picchu? // В какой стране находится Мачу-Пикчу?
Перу / Peru / Перу; Мексика / Mexico / Мексика; Чилі / Chile / Чили; Болівія / Bolivia / Боливия`, `
Прапор якої країни не прямокутний? // Which country has a non-rectangular flag? // Флаг какой страны не прямоугольный?
Непал / Nepal / Непал; Бутан / Bhutan / Бутан; Шрі-Ланка / Sri Lanka / Шри-Ланка; Мальдіви / Maldives / Мальдивы
У якої країни найбільше часових поясів, якщо рахувати заморські території? // Which country has the most time zones, counting overseas territories? // У какой страны больше всего часовых поясов, если считать заморские территории?
Франція / France / Франция; США / USA / США; Велика Британія / United Kingdom / Великобритания; Китай / China / Китай
Яка столиця М’янми? // What is the capital of Myanmar? // Какая столица Мьянмы?
Нейп’їдо / Naypyidaw / Нейпьидо; Янгон / Yangon / Янгон; Мандалай / Mandalay / Мандалай; В’єнтьян / Vientiane / Вьентьян
Яка протока розділяє Європу й Африку? // Which strait separates Europe and Africa? // Какой пролив разделяет Европу и Африку?
Гібралтарська / Gibraltar / Гибралтарский; Босфор / Bosphorus / Босфор; Ла-Манш / English Channel / Ла-Манш; Дарданелли / Dardanelles / Дарданеллы
Яка столиця Нової Зеландії? // What is the capital of New Zealand? // Какая столица Новой Зеландии?
Веллінгтон / Wellington / Веллингтон; Окленд / Auckland / Окленд; Крайстчерч / Christchurch / Крайстчерч; Гамільтон / Hamilton / Гамильтон`, `
Яка столиця Болівії за конституцією? // What is the constitutional capital of Bolivia? // Какая столица Боливии по конституции?
Сукре / Sucre / Сукре; Ла-Пас / La Paz / Ла-Пас; Санта-Крус / Santa Cruz / Санта-Крус; Кочабамба / Cochabamba / Кочабамба
Яка країна з усіх боків оточена ПАР? // Which country is completely surrounded by South Africa? // Какая страна со всех сторон окружена ЮАР?
Лесото / Lesotho / Лесото; Есватіні / Eswatini / Эсватини; Ботсвана / Botswana / Ботсвана; Зімбабве / Zimbabwe / Зимбабве
Яка столиця Буркіна-Фасо? // What is the capital of Burkina Faso? // Какая столица Буркина-Фасо?
Уагадугу / Ouagadougou / Уагадугу; Бамако / Bamako / Бамако; Ніамей / Niamey / Ниамей; Аккра / Accra / Аккра
Через яку з цих країн екватор не проходить? // Which of these countries does the equator not cross? // Через какую из этих стран экватор не проходит?
Перу / Peru / Перу; Еквадор / Ecuador / Эквадор; Кенія / Kenya / Кения; Індонезія / Indonesia / Индонезия
Яка країна материкової Африки найменша за площею? // Which country in mainland Africa is the smallest by area? // Какая страна материковой Африки самая маленькая по площади?
Гамбія / Gambia / Гамбия; Руанда / Rwanda / Руанда; Джибуті / Djibouti / Джибути; Есватіні / Eswatini / Эсватини`],
  history: [`
У якому році впав Берлінський мур? // In what year did the Berlin Wall fall? // В каком году пала Берлинская стена?
1989; 1991; 1985; 1979
Яке місто знищив Везувій у 79 році? // Which city did Vesuvius destroy in AD 79? // Какой город уничтожил Везувий в 79 году?
Помпеї / Pompeii / Помпеи; Карфаген / Carthage / Карфаген; Троя / Troy / Троя; Спарта / Sparta / Спарта
Де Наполеон зазнав остаточної поразки 1815 року? // Where was Napoleon finally defeated in 1815? // Где Наполеон потерпел окончательное поражение в 1815 году?
Ватерлоо / Waterloo / Ватерлоо; Аустерліц / Austerlitz / Аустерлиц; Лейпциг / Leipzig / Лейпциг; Трафальгар / Trafalgar / Трафальгар
Яка країна подарувала США Статую Свободи? // Which country gave the USA the Statue of Liberty? // Какая страна подарила США Статую Свободы?
Франція / France / Франция; Велика Британія / United Kingdom / Великобритания; Іспанія / Spain / Испания; Італія / Italy / Италия
Хто був першим президентом США? // Who was the first president of the USA? // Кто был первым президентом США?
Джордж Вашингтон / George Washington / Джордж Вашингтон; Авраам Лінкольн / Abraham Lincoln / Авраам Линкольн; Томас Джефферсон / Thomas Jefferson / Томас Джефферсон; Джон Адамс / John Adams / Джон Адамс
У якому році затонув «Титанік»? // In what year did the Titanic sink? // В каком году затонул «Титаник»?
1912; 1905; 1918; 1898`, `
У якому році османи взяли Константинополь? // In what year did the Ottomans take Constantinople? // В каком году османы взяли Константинополь?
1453; 1204; 1492; 1386
Яка династія правила Китаєм останньою? // Which dynasty was the last to rule China? // Какая династия правила Китаем последней?
Цін / Qing / Цин; Мін / Ming / Мин; Хань / Han / Хань; Тан / Tang / Тан
Хто був першим римським імператором? // Who was the first Roman emperor? // Кто был первым римским императором?
Октавіан Август / Augustus / Октавиан Август; Юлій Цезар / Julius Caesar / Юлий Цезарь; Нерон / Nero / Нерон; Траян / Trajan / Траян
Хто започаткував друк рухомими літерами в Європі? // Who introduced movable-type printing to Europe? // Кто начал печать подвижными литерами в Европе?
Йоганн Гутенберг / Johannes Gutenberg / Иоганн Гутенберг; Мартін Лютер / Martin Luther / Мартин Лютер; Еразм Роттердамський / Erasmus / Эразм Роттердамский; Леонардо да Вінчі / Leonardo da Vinci / Леонардо да Винчи
Яке місто було столицею Візантійської імперії? // Which city was the capital of the Byzantine Empire? // Какой город был столицей Византийской империи?
Константинополь / Constantinople / Константинополь; Афіни / Athens / Афины; Антіохія / Antioch / Антиохия; Равенна / Ravenna / Равенна`, `
У якому році в Англії підписали Велику хартію вольностей? // In what year was Magna Carta sealed in England? // В каком году в Англии подписали Великую хартию вольностей?
1215; 1066; 1314; 1348
Який мир завершив Тридцятилітню війну? // Which peace ended the Thirty Years’ War? // Какой мир завершил Тридцатилетнюю войну?
Вестфальський / Westphalia / Вестфальский; Утрехтський / Utrecht / Утрехтский; Аугсбурзький / Augsburg / Аугсбургский; Версальський / Versailles / Версальский
Хто заснував Перську імперію Ахеменідів? // Who founded the Achaemenid Persian Empire? // Кто основал Персидскую империю Ахеменидов?
Кир Великий / Cyrus the Great / Кир Великий; Дарій I / Darius I / Дарий I; Ксеркс I / Xerxes I / Ксеркс I; Камбіс II / Cambyses II / Камбис II
У якій битві 331 року до н. е. Александр остаточно розбив Дарія III? // In which battle of 331 BC did Alexander finally defeat Darius III? // В какой битве 331 года до н. э. Александр окончательно разбил Дария III?
При Гавгамелах / Gaugamela / При Гавгамелах; При Іссі / Issus / При Иссе; При Граніку / Granicus / При Гранике; При Херонеї / Chaeronea / При Херонее
Як називалася столиця ацтеків? // What was the Aztec capital called? // Как называлась столица ацтеков?
Теночтітлан / Tenochtitlan / Теночтитлан; Куско / Cusco / Куско; Чичен-Іца / Chichen Itza / Чичен-Ица; Тікаль / Tikal / Тикаль`],
  physics: [`
Що вимірюють в омах? // What is measured in ohms? // Что измеряют в омах?
Електричний опір / Electrical resistance / Электрическое сопротивление; Силу струму / Electric current / Силу тока; Напругу / Voltage / Напряжение; Потужність / Power / Мощность
У яких одиницях вимірюють силу? // What unit is force measured in? // В каких единицах измеряют силу?
У ньютонах / Newtons / В ньютонах; У джоулях / Joules / В джоулях; У ватах / Watts / В ваттах; У паскалях / Pascals / В паскалях
Хто сформулював закон всесвітнього тяжіння? // Who formulated the law of universal gravitation? // Кто сформулировал закон всемирного тяготения?
Ісаак Ньютон / Isaac Newton / Исаак Ньютон; Альберт Ейнштейн / Albert Einstein / Альберт Эйнштейн; Галілео Галілей / Galileo Galilei / Галилео Галилей; Нікола Тесла / Nikola Tesla / Никола Тесла
У яких одиницях вимірюють частоту? // What unit is frequency measured in? // В каких единицах измеряют частоту?
У герцах / Hertz / В герцах; У децибелах / Decibels / В децибелах; У люменах / Lumens / В люменах; У вольтах / Volts / В вольтах
Яке явище розкладає біле світло на кольори веселки? // Which effect splits white light into rainbow colours? // Какое явление раскладывает белый свет на цвета радуги?
Дисперсія / Dispersion / Дисперсия; Дифузія / Diffusion / Диффузия; Конденсація / Condensation / Конденсация; Індукція / Induction / Индукция`, `
Яка приблизно швидкість світла у вакуумі? // What is the approximate speed of light in a vacuum? // Какова примерно скорость света в вакууме?
300 000 км/с / 300,000 km/s / 300 000 км/с; 150 000 км/с / 150,000 km/s / 150 000 км/с; 30 000 км/с / 30,000 km/s / 30 000 км/с; 1 000 000 км/с / 1,000,000 km/s / 1 000 000 км/с
Яка частинка переносить електромагнітну взаємодію? // Which particle carries the electromagnetic force? // Какая частица переносит электромагнитное взаимодействие?
Фотон / Photon / Фотон; Глюон / Gluon / Глюон; Нейтрино / Neutrino / Нейтрино; Бозон Хіггса / Higgs boson / Бозон Хиггса
За пояснення чого Ейнштейн отримав Нобелівську премію? // Einstein won the Nobel Prize for explaining what? // За объяснение чего Эйнштейн получил Нобелевскую премию?
Фотоефекту / The photoelectric effect / Фотоэффекта; Гравітації / Gravity / Гравитации; Броунівського руху / Brownian motion / Броуновского движения; Чорних дір / Black holes / Чёрных дыр
Чий закон пов’язує струм, напругу й опір? // Whose law links current, voltage and resistance? // Чей закон связывает ток, напряжение и сопротивление?
Ома / Ohm’s / Ома; Гука / Hooke’s / Гука; Паскаля / Pascal’s / Паскаля; Фарадея / Faraday’s / Фарадея
Яка сила виштовхує тіло з рідини? // Which force pushes a body up out of a liquid? // Какая сила выталкивает тело из жидкости?
Архімедова / Buoyancy / Архимедова; Коріоліса / Coriolis / Кориолиса; Лоренца / Lorentz / Лоренца; Пружності / Elastic / Упругости`, `
З яких кварків складається протон? // Which quarks make up a proton? // Из каких кварков состоит протон?
uud; udd; uds; uuu
Стала Планка пов’язує енергію фотона з його… // Planck’s constant links a photon’s energy to its… // Постоянная Планка связывает энергию фотона с его…
Частотою / Frequency / Частотой; Швидкістю / Speed / Скоростью; Спіном / Spin / Спином; Зарядом / Charge / Зарядом
Скільки градусів Цельсія становить абсолютний нуль? // What is absolute zero in degrees Celsius? // Сколько градусов Цельсия составляет абсолютный ноль?
−273,15 / −273.15 / −273,15; −459,67 / −459.67 / −459,67; −196; −300
Чий принцип не дозволяє двом електронам мати однаковий стан? // Whose principle forbids two electrons from sharing the same state? // Чей принцип не позволяет двум электронам иметь одинаковое состояние?
Паулі / Pauli / Паули; Гейзенберга / Heisenberg / Гейзенберга; Ферма / Fermat / Ферма; Маха / Mach / Маха
Що вимірюють у теслах? // What is measured in teslas? // Что измеряют в теслах?
Магнітну індукцію / Magnetic flux density / Магнитную индукцию; Магнітний потік / Magnetic flux / Магнитный поток; Індуктивність / Inductance / Индуктивность; Електричний заряд / Electric charge / Электрический заряд`],
  space: [`
У якому році людина вперше ступила на Місяць? // In what year did a human first walk on the Moon? // В каком году человек впервые ступил на Луну?
1969; 1961; 1972; 1959
Хто першим із людей полетів у космос? // Who was the first human in space? // Кто первым из людей полетел в космос?
Юрій Гагарін / Yuri Gagarin / Юрий Гагарин; Ніл Армстронг / Neil Armstrong / Нил Армстронг; Джон Гленн / John Glenn / Джон Гленн; Алан Шепард / Alan Shepard / Алан Шепард
Яка планета Сонячної системи найгарячіша? // Which planet in the Solar System is the hottest? // Какая планета Солнечной системы самая горячая?
Венера / Venus / Венера; Меркурій / Mercury / Меркурий; Марс / Mars / Марс; Юпітер / Jupiter / Юпитер
Як називається наша галактика? // What is our galaxy called? // Как называется наша галактика?
Чумацький Шлях / Milky Way / Млечный Путь; Андромеда / Andromeda / Андромеда; Трикутник / Triangulum / Треугольник; Сомбреро / Sombrero / Сомбреро
У якої планети найпомітніші кільця? // Which planet has the most prominent rings? // У какой планеты самые заметные кольца?
Сатурн / Saturn / Сатурн; Юпітер / Jupiter / Юпитер; Нептун / Neptune / Нептун; Марс / Mars / Марс`, `
Яка зоря найближча до Сонця? // Which star is closest to the Sun? // Какая звезда ближе всего к Солнцу?
Проксима Центавра / Proxima Centauri / Проксима Центавра; Сіріус / Sirius / Сириус; Бетельгейзе / Betelgeuse / Бетельгейзе; Вега / Vega / Вега
Який апарат першим вийшов у міжзоряний простір? // Which spacecraft was the first to enter interstellar space? // Какой аппарат первым вышел в межзвёздное пространство?
«Вояджер-1» / Voyager 1 / «Вояджер-1»; «Вояджер-2» / Voyager 2 / «Вояджер-2»; «Піонер-10» / Pioneer 10 / «Пионер-10»; «Нові горизонти» / New Horizons / «Новые горизонты»
Скільки часу світло летить від Сонця до Землі? // How long does light take to travel from the Sun to Earth? // Сколько времени свет летит от Солнца до Земли?
Близько 8 хвилин / About 8 minutes / Около 8 минут; Близько 8 секунд / About 8 seconds / Около 8 секунд; Близько години / About an hour / Около часа; Близько доби / About a day / Около суток
Яка велика галактика найближча до нашої? // Which large galaxy is closest to ours? // Какая большая галактика ближе всего к нашей?
Андромеда / Andromeda / Андромеда; Вир / Whirlpool / Водоворот; Сомбреро / Sombrero / Сомбреро; Веретено / Spindle / Веретено
Як називався перший штучний супутник Землі? // What was the first artificial Earth satellite called? // Как назывался первый искусственный спутник Земли?
«Супутник-1» / Sputnik 1 / «Спутник-1»; «Експлорер-1» / Explorer 1 / «Эксплорер-1»; «Авангард-1» / Vanguard 1 / «Авангард-1»; «Телстар-1» / Telstar 1 / «Телстар-1»`, `
Який супутник найбільший у Сонячній системі? // Which moon is the largest in the Solar System? // Какой спутник самый большой в Солнечной системе?
Ганімед / Ganymede / Ганимед; Титан / Titan / Титан; Каллісто / Callisto / Каллисто; Тритон / Triton / Тритон
Скільки приблизно мас Сонця становить межа Чандрасекара? // Roughly how many solar masses is the Chandrasekhar limit? // Сколько примерно масс Солнца составляет предел Чандрасекара?
1,4 / 1.4 / 1,4; 0,5 / 0.5 / 0,5; 3; 8
Яка планета обертається майже «лежачи на боці»? // Which planet rotates almost on its side? // Какая планета вращается почти «лёжа на боку»?
Уран / Uranus / Уран; Нептун / Neptune / Нептун; Сатурн / Saturn / Сатурн; Венера / Venus / Венера
Який телескоп вивели в космос у грудні 2021 року? // Which telescope was launched in December 2021? // Какой телескоп вывели в космос в декабре 2021 года?
«Джеймс Вебб» / James Webb / «Джеймс Уэбб»; «Габбл» / Hubble / «Хаббл»; «Кеплер» / Kepler / «Кеплер»; «Спітцер» / Spitzer / «Спитцер»
Як називають нейтронну зорю, що шле регулярні імпульси? // What is a neutron star that emits regular pulses called? // Как называют нейтронную звезду, посылающую регулярные импульсы?
Пульсар / Pulsar / Пульсар; Квазар / Quasar / Квазар; Блазар / Blazar / Блазар; Цефеїда / Cepheid / Цефеида`],
  animals: [`
Скільки сердець у восьминога? // How many hearts does an octopus have? // Сколько сердец у осьминога?
Три / Three / Три; Одне / One / Одно; Два / Two / Два; Вісім / Eight / Восемь
Який ссавець відкладає яйця? // Which mammal lays eggs? // Какое млекопитающее откладывает яйца?
Качкодзьоб / Platypus / Утконос; Кажан / Bat / Летучая мышь; Дельфін / Dolphin / Дельфин; Бобер / Beaver / Бобр
Яка тварина найбільша за всю відому історію? // What is the largest animal known to have ever lived? // Какое животное самое большое за всю известную историю?
Синій кит / Blue whale / Синий кит; Африканський слон / African elephant / Африканский слон; Тиранозавр / Tyrannosaurus / Тираннозавр; Мегалодон / Megalodon / Мегалодон
Скільки ніг у павука? // How many legs does a spider have? // Сколько ног у паука?
8; 6; 10; 12
Який птах найбільший у світі? // Which bird is the largest in the world? // Какая птица самая большая в мире?
Страус / Ostrich / Страус; Альбатрос / Albatross / Альбатрос; Ему / Emu / Эму; Кондор / Condor / Кондор`, `
Якого кольору кров у восьминога? // What colour is an octopus’s blood? // Какого цвета кровь у осьминога?
Блакитна / Blue / Голубая; Червона / Red / Красная; Зелена / Green / Зелёная; Чорна / Black / Чёрная
Якої форми послід вомбата? // What shape are wombat droppings? // Какой формы помёт вомбата?
Кубічної / Cubes / Кубической; Круглої / Balls / Круглой; Спіральної / Spirals / Спиральной; Пласкої / Flat discs / Плоской
Скільки камер у шлунку корови? // How many chambers does a cow’s stomach have? // Сколько камер в желудке коровы?
Чотири / Four / Четыре; Дві / Two / Две; Три / Three / Три; Одна / One / Одна
Який самець виношує потомство? // Which male carries the young? // Какой самец вынашивает потомство?
Морський коник / Seahorse / Морской конёк; Восьминіг / Octopus / Осьминог; Скат / Ray / Скат; Краб / Crab / Краб
Яка комаха переносить малярію? // Which insect spreads malaria? // Какое насекомое переносит малярию?
Комар / Mosquito / Комар; Блоха / Flea / Блоха; Муха цеце / Tsetse fly / Муха цеце; Оса / Wasp / Оса`, `
У якої тварини найбільший мозок? // Which animal has the largest brain? // У какого животного самый большой мозг?
Кашалот / Sperm whale / Кашалот; Синій кит / Blue whale / Синий кит; Африканський слон / African elephant / Африканский слон; Косатка / Orca / Косатка
У кого відбитки пальців майже не відрізнити від людських? // Whose fingerprints are almost indistinguishable from a human’s? // Чьи отпечатки пальцев почти не отличить от человеческих?
Коала / Koala / Коала; Панда / Panda / Панда; Лінивець / Sloth / Ленивец; Єнот / Raccoon / Енот
Скільки рук і щупалець разом у кальмара? // How many arms and tentacles does a squid have in total? // Сколько рук и щупалец вместе у кальмара?
10; 8; 6; 12
Який птах уміє літати назад? // Which bird can fly backwards? // Какая птица умеет летать назад?
Колібрі / Hummingbird / Колибри; Стриж / Swift / Стриж; Зимородок / Kingfisher / Зимородок; Сапсан / Peregrine falcon / Сапсан
Хто здатен повертатися з дорослої форми в юну стадію й починати життя заново? // Which animal can revert from adult to juvenile and start life over? // Кто способен возвращаться из взрослой формы в юную стадию и начинать жизнь заново?
Медуза туритопсис / Turritopsis jellyfish / Медуза турритопсис; Аксолотль / Axolotl / Аксолотль; Тихохід / Tardigrade / Тихоходка; Морська зірка / Starfish / Морская звезда`],
  nature: [`
Яка пустеля найбільша серед спекотних? // Which hot desert is the largest? // Какая из жарких пустынь самая большая?
Сахара / Sahara / Сахара; Гобі / Gobi / Гоби; Калахарі / Kalahari / Калахари; Атакама / Atacama / Атакама
У якій країні більша частина лісів Амазонії? // Which country holds most of the Amazon rainforest? // В какой стране большая часть лесов Амазонии?
Бразилія / Brazil / Бразилия; Перу / Peru / Перу; Колумбія / Colombia / Колумбия; Болівія / Bolivia / Боливия
Яка з цих рослин росте найшвидше? // Which of these plants grows the fastest? // Какое из этих растений растёт быстрее всех?
Бамбук / Bamboo / Бамбук; Дуб / Oak / Дуб; Кактус / Cactus / Кактус; Ялина / Spruce / Ель
Яка рослина ловить комах? // Which plant catches insects? // Какое растение ловит насекомых?
Росичка / Sundew / Росянка; Кульбаба / Dandelion / Одуванчик; Конвалія / Lily of the valley / Ландыш; Барвінок / Periwinkle / Барвинок
Що оцінюють за шкалою Ріхтера? // What does the Richter scale rate? // Что оценивают по шкале Рихтера?
Землетруси / Earthquakes / Землетрясения; Урагани / Hurricanes / Ураганы; Повені / Floods / Наводнения; Виверження / Eruptions / Извержения`, `
Який вид дерев найвищий у світі? // Which tree species is the tallest in the world? // Какой вид деревьев самый высокий в мире?
Секвоя вічнозелена / Coast redwood / Секвойя вечнозелёная; Баобаб / Baobab / Баобаб; Кедр ліванський / Cedar of Lebanon / Кедр ливанский; Дуб звичайний / English oak / Дуб обыкновенный
Який газ становить більшу частину атмосфери Землі? // Which gas makes up most of Earth’s atmosphere? // Какой газ составляет большую часть атмосферы Земли?
Азот / Nitrogen / Азот; Кисень / Oxygen / Кислород; Вуглекислий газ / Carbon dioxide / Углекислый газ; Аргон / Argon / Аргон
Який шар атмосфери найближчий до поверхні Землі? // Which layer of the atmosphere is closest to the ground? // Какой слой атмосферы ближе всего к поверхности Земли?
Тропосфера / Troposphere / Тропосфера; Стратосфера / Stratosphere / Стратосфера; Мезосфера / Mesosphere / Мезосфера; Термосфера / Thermosphere / Термосфера
Як називається хвиля від підводного землетрусу? // What is a wave caused by an undersea earthquake called? // Как называется волна от подводного землетрясения?
Цунамі / Tsunami / Цунами; Тайфун / Typhoon / Тайфун; Приплив / Tide / Прилив; Бриз / Breeze / Бриз
З якого мінералу зазвичай складаються сталактити? // Which mineral are stalactites usually made of? // Из какого минерала обычно состоят сталактиты?
Кальцит / Calcite / Кальцит; Кварц / Quartz / Кварц; Тальк / Talc / Тальк; Слюда / Mica / Слюда`, `
Що є симбіозом гриба й водорості? // What is a symbiosis of a fungus and an alga? // Что является симбиозом гриба и водоросли?
Лишайник / Lichen / Лишайник; Мох / Moss / Мох; Хвощ / Horsetail / Хвощ; Папороть / Fern / Папоротник
Як називається наука про гриби? // What is the study of fungi called? // Как называется наука о грибах?
Мікологія / Mycology / Микология; Бріологія / Bryology / Бриология; Альгологія / Phycology / Альгология; Дендрологія / Dendrology / Дендрология
До якої родини належить бамбук? // Which plant family does bamboo belong to? // К какому семейству относится бамбук?
Злакові / Grasses / Злаковые; Пальмові / Palms / Пальмовые; Осокові / Sedges / Осоковые; Лілійні / Lilies / Лилейные
Які хмари приносять грозу? // Which clouds bring thunderstorms? // Какие облака приносят грозу?
Купчасто-дощові / Cumulonimbus / Кучево-дождевые; Перисті / Cirrus / Перистые; Шаруваті / Stratus / Слоистые; Перисто-купчасті / Cirrocumulus / Перисто-кучевые
Яка приблизно частка води на Землі прісна? // Roughly what share of Earth’s water is fresh? // Какая примерно доля воды на Земле пресная?
3%; 10%; 20%; 0,1% / 0.1% / 0,1%`],
  cinema: [`
Хто зняв «Кримінальне чтиво»? // Who directed “Pulp Fiction”? // Кто снял «Криминальное чтиво»?
Квентін Тарантіно / Quentin Tarantino / Квентин Тарантино; Стівен Спілберг / Steven Spielberg / Стивен Спилберг; Мартін Скорсезе / Martin Scorsese / Мартин Скорсезе; Гай Річі / Guy Ritchie / Гай Ричи
У якому фільмі Нолана герої проникають у чужі сни? // In which Nolan film do people enter other people’s dreams? // В каком фильме Нолана герои проникают в чужие сны?
«Початок» / Inception / «Начало»; «Інтерстеллар» / Interstellar / «Интерстеллар»; «Престиж» / The Prestige / «Престиж»; «Дюнкерк» / Dunkirk / «Дюнкерк»
Хто зіграв Джека Горобця у «Піратах Карибського моря»? // Who played Jack Sparrow in “Pirates of the Caribbean”? // Кто сыграл Джека Воробья в «Пиратах Карибского моря»?
Джонні Депп / Johnny Depp / Джонни Депп; Орландо Блум / Orlando Bloom / Орландо Блум; Бред Пітт / Brad Pitt / Брэд Питт; Джеффрі Раш / Geoffrey Rush / Джеффри Раш
Яку пігулку обирає Нео в «Матриці»? // Which pill does Neo take in “The Matrix”? // Какую таблетку выбирает Нео в «Матрице»?
Червону / Red / Красную; Синю / Blue / Синюю; Зелену / Green / Зелёную; Білу / White / Белую
Хто зіграв Залізну людину у фільмах Marvel? // Who played Iron Man in the Marvel films? // Кто сыграл Железного человека в фильмах Marvel?
Роберт Дауні-молодший / Robert Downey Jr. / Роберт Дауни-младший; Кріс Еванс / Chris Evans / Крис Эванс; Кріс Гемсворт / Chris Hemsworth / Крис Хемсворт; Марк Раффало / Mark Ruffalo / Марк Руффало`, `
Який фільм першим отримав «Оскар» як найкращий? // Which film won the first Academy Award for best picture? // Какой фильм первым получил «Оскар» как лучший?
«Крила» / Wings / «Крылья»; «Метрополіс» / Metropolis / «Метрополис»; «Співак джазу» / The Jazz Singer / «Певец джаза»; «Вогні великого міста» / City Lights / «Огни большого города»
Хто зняв «2001: Космічна одіссея»? // Who directed “2001: A Space Odyssey”? // Кто снял «2001 год: Космическая одиссея»?
Стенлі Кубрик / Stanley Kubrick / Стэнли Кубрик; Рідлі Скотт / Ridley Scott / Ридли Скотт; Джордж Лукас / George Lucas / Джордж Лукас; Андрій Тарковський / Andrei Tarkovsky / Андрей Тарковский
Який неангломовний фільм першим здобув «Оскар» як найкращий? // Which non-English-language film was the first to win the best picture Oscar? // Какой неанглоязычный фильм первым получил «Оскар» как лучший?
«Паразити» / Parasite / «Паразиты»; «Рома» / Roma / «Рома»; «Амелі» / Amélie / «Амели»; «Життя прекрасне» / Life Is Beautiful / «Жизнь прекрасна»
Хто зняв «Аватар» 2009 року? // Who directed the 2009 film “Avatar”? // Кто снял «Аватар» 2009 года?
Джеймс Кемерон / James Cameron / Джеймс Кэмерон; Пітер Джексон / Peter Jackson / Питер Джексон; Майкл Бей / Michael Bay / Майкл Бэй; Рідлі Скотт / Ridley Scott / Ридли Скотт
Хто зіграв Джокера в «Темному лицарі»? // Who played the Joker in “The Dark Knight”? // Кто сыграл Джокера в «Тёмном рыцаре»?
Гіт Леджер / Heath Ledger / Хит Леджер; Хоакін Фенікс / Joaquin Phoenix / Хоакин Феникс; Джек Ніколсон / Jack Nicholson / Джек Николсон; Джаред Лето / Jared Leto / Джаред Лето`, `
Хто зняв «Сім самураїв»? // Who directed “Seven Samurai”? // Кто снял «Семь самураев»?
Акіра Куросава / Akira Kurosawa / Акира Куросава; Ясудзіро Одзу / Yasujiro Ozu / Ясудзиро Одзу; Кендзі Мідзоґуті / Kenji Mizoguchi / Кэндзи Мидзогути; Такесі Кітано / Takeshi Kitano / Такэси Китано
Хто написав музику до «Зоряних війн»? // Who composed the music for “Star Wars”? // Кто написал музыку к «Звёздным войнам»?
Джон Вільямс / John Williams / Джон Уильямс; Ганс Ціммер / Hans Zimmer / Ханс Циммер; Енніо Морріконе / Ennio Morricone / Эннио Морриконе; Говард Шор / Howard Shore / Говард Шор
Хто зняв німий фільм «Метрополіс» 1927 року? // Who directed the 1927 silent film “Metropolis”? // Кто снял немой фильм «Метрополис» 1927 года?
Фріц Ланґ / Fritz Lang / Фриц Ланг; Фрідріх Мурнау / F. W. Murnau / Фридрих Мурнау; Роберт Віне / Robert Wiene / Роберт Вине; Сергій Ейзенштейн / Sergei Eisenstein / Сергей Эйзенштейн
Як звуть комп’ютер у «2001: Космічна одіссея»? // What is the computer in “2001: A Space Odyssey” called? // Как зовут компьютер в «2001 год: Космическая одиссея»?
HAL 9000; Skynet; WOPR; GERTY
Хто зняв «Солодке життя» 1960 року? // Who directed “La Dolce Vita” (1960)? // Кто снял «Сладкую жизнь» 1960 года?
Федеріко Фелліні / Federico Fellini / Федерико Феллини; Мікеланджело Антоніоні / Michelangelo Antonioni / Микеланджело Антониони; Лукіно Вісконті / Luchino Visconti / Лукино Висконти; Бернардо Бертолуччі / Bernardo Bertolucci / Бернардо Бертолуччи`],
  series: [`
Ким працював Волтер Вайт на початку «Пуститися берега»? // What was Walter White’s job at the start of “Breaking Bad”? // Кем работал Уолтер Уайт в начале «Во все тяжкие»?
Учителем хімії / Chemistry teacher / Учителем химии; Лікарем / Doctor / Врачом; Фармацевтом / Pharmacist / Фармацевтом; Поліцейським / Police officer / Полицейским
Як називається кав’ярня в серіалі «Друзі»? // What is the coffee shop in “Friends” called? // Как называется кофейня в сериале «Друзья»?
Central Perk; MacLaren’s; Monk’s Café; Cheers
У якому містечку відбуваються події «Дивних див»? // In which town is “Stranger Things” set? // В каком городке происходят события «Очень странных дел»?
Гокінс / Hawkins / Хокинс; Рівердейл / Riverdale / Ривердейл; Спрінгфілд / Springfield / Спрингфилд; Твін Пікс / Twin Peaks / Твин Пикс
Як звуть сина Гомера Сімпсона? // What is Homer Simpson’s son called? // Как зовут сына Гомера Симпсона?
Барт / Bart / Барт; Мілгаус / Milhouse / Милхаус; Нельсон / Nelson / Нельсон; Мо / Moe / Мо
Як звуть головного героя «Відьмака»? // What is the main hero of “The Witcher” called? // Как зовут главного героя «Ведьмака»?
Ґеральт / Geralt / Геральт; Весемир / Vesemir / Весемир; Любисток / Jaskier / Лютик; Ламберт / Lambert / Ламберт`, `
Якого дракона Дейнеріс назвала на честь кхала Дрого? // Which dragon did Daenerys name after Khal Drogo? // Какого дракона Дейенерис назвала в честь кхала Дрого?
Дроґон / Drogon / Дрогон; Рейґаль / Rhaegal / Рейегаль; Візеріон / Viserion / Визерион; Балеріон / Balerion / Балерион
Який серіал є приквелом «Пуститися берега»? // Which series is a prequel to “Breaking Bad”? // Какой сериал является приквелом «Во все тяжкие»?
«Краще подзвоніть Солу» / Better Call Saul / «Лучше звоните Солу»; «Озарк» / Ozark / «Озарк»; «Наркос» / Narcos / «Нарко»; «Фарґо» / Fargo / «Фарго»
Хто створив серіал «Чорне дзеркало»? // Who created “Black Mirror”? // Кто создал сериал «Чёрное зеркало»?
Чарлі Брукер / Charlie Brooker / Чарли Брукер; Вінс Ґілліґан / Vince Gilligan / Винс Гиллиган; Девід Лінч / David Lynch / Дэвид Линч; Стівен Моффат / Steven Moffat / Стивен Моффат
У якому серіалі грабують Монетний двір Іспанії? // In which series is the Royal Mint of Spain robbed? // В каком сериале грабят Монетный двор Испании?
«Паперовий будинок» / Money Heist / «Бумажный дом»; «Еліта» / Elite / «Элита»; «Наркос» / Narcos / «Нарко»; «Люпен» / Lupin / «Люпен»
Ким працює Декстер Морґан у поліції Маямі? // What is Dexter Morgan’s job in the Miami police? // Кем работает Декстер Морган в полиции Майами?
Експертом зі слідів крові / Blood spatter analyst / Экспертом по следам крови; Детективом / Detective / Детективом; Патологоанатомом / Coroner / Патологоанатомом; Психологом / Psychologist / Психологом`, `
Яке справжнє ім’я Одинадцятої з «Дивних див»? // What is Eleven’s real name in “Stranger Things”? // Как на самом деле зовут Одиннадцатую из «Очень странных дел»?
Джейн / Jane / Джейн; Ненсі / Nancy / Нэнси; Максін / Maxine / Максин; Террі / Terry / Терри
Як називається паперова компанія в американському «Офісі»? // What is the paper company in the US “The Office” called? // Как называется бумажная компания в американском «Офисе»?
Dunder Mifflin; Initech; Sabre; Wernham Hogg
Хто створив «Твін Пікс» разом із Марком Фростом? // Who created “Twin Peaks” together with Mark Frost? // Кто создал «Твин Пикс» вместе с Марком Фростом?
Девід Лінч / David Lynch / Дэвид Линч; Кріс Картер / Chris Carter / Крис Картер; Девід Фінчер / David Fincher / Дэвид Финчер; Девід Чейз / David Chase / Дэвид Чейз
Який номер рейсу компанії Oceanic розбився в серіалі Lost? // Which Oceanic flight crashed in “Lost”? // Какой рейс компании Oceanic разбился в сериале Lost?
815; 714; 417; 228
Як називається компанія із серіалу «Розділення»? // What is the company in “Severance” called? // Как называется компания из сериала «Разделение»?
Lumon; Umbrella; Massive Dynamic; Hooli`],
  games: [`
Яка студія створила «Відьмак 3»? // Which studio made “The Witcher 3”? // Какая студия создала «Ведьмак 3»?
CD Projekt Red; Ubisoft; BioWare; Bethesda
Як звуть героя, за якого грають у The Legend of Zelda? // What is the name of the hero in “The Legend of Zelda”? // Как зовут героя, за которого играют в The Legend of Zelda?
Лінк / Link / Линк; Зельда / Zelda / Зельда; Ґанон / Ganon / Ганон; Епона / Epona / Эпона
Яка компанія створила Half-Life і Portal? // Which company made Half-Life and Portal? // Какая компания создала Half-Life и Portal?
Valve; Blizzard; id Software; Epic Games
Як звуть синього їжака Sega? // What is Sega’s blue hedgehog called? // Как зовут синего ежа Sega?
Сонік / Sonic / Соник; Тейлз / Tails / Тейлз; Креш / Crash / Крэш; Спайро / Spyro / Спайро
У якій королівській битві гравці швидко будують стіни? // In which battle royale do players quickly build walls? // В какой королевской битве игроки быстро строят стены?
Fortnite; PUBG; Apex Legends; Warzone`, `
Хто придумав «Тетріс»? // Who invented Tetris? // Кто придумал «Тетрис»?
Олексій Пажитнов / Alexey Pajitnov / Алексей Пажитнов; Сіґеру Міямото / Shigeru Miyamoto / Сигэру Миямото; Джон Кармак / John Carmack / Джон Кармак; Сід Меєр / Sid Meier / Сид Мейер
У якому році вийшла перша Doom? // In what year was the first Doom released? // В каком году вышла первая Doom?
1993; 1990; 1996; 1998
Хто створив серію Metal Gear? // Who created the Metal Gear series? // Кто создал серию Metal Gear?
Хідео Кодзіма / Hideo Kojima / Хидэо Кодзима; Сіґеру Міямото / Shigeru Miyamoto / Сигэру Миямото; Хідетака Міядзакі / Hidetaka Miyazaki / Хидэтака Миядзаки; Тору Іватані / Toru Iwatani / Тору Иватани
У якому місті відбуваються події GTA V? // In which city is GTA V set? // В каком городе происходят события GTA V?
Лос-Сантос / Los Santos / Лос-Сантос; Вайс-Сіті / Vice City / Вайс-Сити; Ліберті-Сіті / Liberty City / Либерти-Сити; Сан-Фієрро / San Fierro / Сан-Фиерро
Яка студія створила Dark Souls? // Which studio made Dark Souls? // Какая студия создала Dark Souls?
FromSoftware; Capcom; Konami; Square Enix`, `
У якій грі вперше з’явився Маріо? // In which game did Mario first appear? // В какой игре впервые появился Марио?
Donkey Kong; Super Mario Bros.; Mario Bros.; Wrecking Crew
Яка студія створила Disco Elysium? // Which studio made Disco Elysium? // Какая студия создала Disco Elysium?
ZA/UM; Larian Studios; Obsidian; inXile
Яка домашня ігрова консоль вийшла першою? // Which home game console was released first? // Какая домашняя игровая консоль вышла первой?
Magnavox Odyssey; Atari 2600; ColecoVision; Intellivision
Як звуть штучний інтелект, що випробовує гравця в Portal? // What is the AI that tests you in Portal called? // Как зовут ИИ, который испытывает игрока в Portal?
GLaDOS; SHODAN; Cortana; EDI
Скільки покемонів було в першому поколінні? // How many Pokémon were in the first generation? // Сколько покемонов было в первом поколении?
151; 150; 251; 100`],
  sport: [`
Скільки очок дають за кидок з-за дуги в баскетболі? // How many points is a shot from beyond the arc worth in basketball? // Сколько очков дают за бросок из-за дуги в баскетболе?
Три / Three / Три; Два / Two / Два; Чотири / Four / Четыре; Одне / One / Одно
Яка довжина марафону? // How long is a marathon? // Какова длина марафона?
42,195 км / 42.195 km / 42,195 км; 40 км / 40 km / 40 км; 21,1 км / 21.1 km / 21,1 км; 50 км / 50 km / 50 км
У якому виді спорту проводять Вімблдон? // Which sport is played at Wimbledon? // В каком виде спорта проводят Уимблдон?
Теніс / Tennis / Теннис; Гольф / Golf / Гольф; Крикет / Cricket / Крикет; Бадмінтон / Badminton / Бадминтон
Скільки хвилин триває футбольний матч без доданого часу? // How many minutes is a football (soccer) match without added time? // Сколько минут длится футбольный матч без добавленного времени?
90; 80; 100; 60
На якій дистанції світовий рекорд Усейна Болта 9,58 секунди? // Over which distance is Usain Bolt’s 9.58-second world record? // На какой дистанции мировой рекорд Усэйна Болта 9,58 секунды?
100 м / 100 m / 100 м; 200 м / 200 m / 200 м; 60 м / 60 m / 60 м; 400 м / 400 m / 400 м`, `
Де 1896 року відбулися перші сучасні Олімпійські ігри? // Where were the first modern Olympic Games held in 1896? // Где в 1896 году прошли первые современные Олимпийские игры?
Афіни / Athens / Афины; Париж / Paris / Париж; Лондон / London / Лондон; Рим / Rome / Рим
Хто виграв перший чемпіонат світу з футболу 1930 року? // Who won the first football World Cup in 1930? // Кто выиграл первый чемпионат мира по футболу в 1930 году?
Уругвай / Uruguay / Уругвай; Аргентина / Argentina / Аргентина; Бразилія / Brazil / Бразилия; Італія / Italy / Италия
Яка найбільша кількість очок за одну гру в боулінг (10 кеглів)? // What is the highest score in one game of ten-pin bowling? // Какое наибольшее число очков за одну игру в боулинг (10 кеглей)?
300; 200; 250; 360
Скільки лунок на повному полі для гольфу? // How many holes does a full golf course have? // Сколько лунок на полном поле для гольфа?
18; 9; 12; 24
Скільки періодів у хокейному матчі? // How many periods are in an ice hockey game? // Сколько периодов в хоккейном матче?
3; 2; 4; 5`, `
Хто першим пробіг милю швидше ніж за 4 хвилини? // Who was the first to run a mile in under 4 minutes? // Кто первым пробежал милю быстрее 4 минут?
Роджер Баністер / Roger Bannister / Роджер Баннистер; Пааво Нурмі / Paavo Nurmi / Пааво Нурми; Еміль Затопек / Emil Zátopek / Эмиль Затопек; Джессі Оуенс / Jesse Owens / Джесси Оуэнс
На якій висоті висить баскетбольне кільце? // How high is a basketball hoop? // На какой высоте висит баскетбольное кольцо?
3,05 м / 3.05 m / 3,05 м; 2,95 м / 2.95 m / 2,95 м; 3,15 м / 3.15 m / 3,15 м; 3,25 м / 3.25 m / 3,25 м
Скільки дисциплін у сучасному п’ятиборстві та гептатлоні разом? // How many events are in modern pentathlon and heptathlon combined? // Сколько дисциплин в современном пятиборье и гептатлоне вместе?
12; 10; 11; 14
Де відбулася літня Олімпіада 1992 року? // Where were the 1992 Summer Olympics held? // Где прошла летняя Олимпиада 1992 года?
Барселона / Barcelona / Барселона; Сеул / Seoul / Сеул; Атланта / Atlanta / Атланта; Лос-Анджелес / Los Angeles / Лос-Анджелес
Хто 1988 року виграв усі турніри «Великого шолома» й Олімпіаду? // Who won all four Grand Slams and Olympic gold in 1988? // Кто в 1988 году выиграл все турниры «Большого шлема» и Олимпиаду?
Штеффі Граф / Steffi Graf / Штеффи Граф; Мартіна Навратілова / Martina Navratilova / Мартина Навратилова; Кріс Еверт / Chris Evert / Крис Эверт; Габріела Сабатіні / Gabriela Sabatini / Габриэла Сабатини`],
  tech: [`
Яка мова програмування названа на честь комедійного шоу? // Which programming language is named after a comedy show? // Какой язык программирования назван в честь комедийного шоу?
Python; Java; Ruby; Pascal
Хто створив ядро Linux? // Who created the Linux kernel? // Кто создал ядро Linux?
Лінус Торвальдс / Linus Torvalds / Линус Торвальдс; Білл Ґейтс / Bill Gates / Билл Гейтс; Стів Джобс / Steve Jobs / Стив Джобс; Денніс Рітчі / Dennis Ritchie / Деннис Ритчи
Який порт за замовчуванням використовує HTTPS? // Which port does HTTPS use by default? // Какой порт по умолчанию использует HTTPS?
443; 80; 22; 8080
Що означає абревіатура CPU? // What does CPU stand for? // Что означает аббревиатура CPU?
Центральний процесор / Central processing unit / Центральный процессор; Відеокарта / Graphics card / Видеокарта; Оперативна пам’ять / Main memory / Оперативная память; Блок живлення / Power supply / Блок питания
Яка компанія розробляє Windows? // Which company develops Windows? // Какая компания разрабатывает Windows?
Microsoft; Apple; IBM; Oracle`, `
Хто винайшов Всесвітню павутину (WWW)? // Who invented the World Wide Web? // Кто изобрёл Всемирную паутину (WWW)?
Тім Бернерс-Лі / Tim Berners-Lee / Тим Бернерс-Ли; Вінт Серф / Vint Cerf / Винт Серф; Марк Андріссен / Marc Andreessen / Марк Андриссен; Ларрі Пейдж / Larry Page / Ларри Пейдж
Яка складність двійкового пошуку? // What is the time complexity of binary search? // Какова сложность двоичного поиска?
O(log n); O(n); O(n²); O(1)
Що означає жартівливий код HTTP 418? // What does the joke HTTP code 418 mean? // Что означает шуточный код HTTP 418?
Я чайник / I’m a teapot / Я чайник; Не знайдено / Not found / Не найдено; Заборонено / Forbidden / Запрещено; Забагато запитів / Too many requests / Слишком много запросов
Якою мовою пишуть запити до реляційних баз даних? // Which language is used to query relational databases? // На каком языке пишут запросы к реляционным базам данных?
SQL; HTML; CSS; YAML
Що робить команда git clone? // What does the git clone command do? // Что делает команда git clone?
Копіює репозиторій / Copies a repository / Копирует репозиторий; Створює гілку / Creates a branch / Создаёт ветку; Зливає зміни / Merges changes / Сливает изменения; Скасовує коміт / Reverts a commit / Отменяет коммит`, `
Що означає літера A в ACID для баз даних? // What does the A in database ACID stand for? // Что означает буква A в ACID для баз данных?
Атомарність / Atomicity / Атомарность; Асинхронність / Asynchrony / Асинхронность; Автономність / Autonomy / Автономность; Доступність / Availability / Доступность
Скільки бітів в адресі IPv6? // How many bits are in an IPv6 address? // Сколько битов в адресе IPv6?
128; 32; 64; 256
Яка компанія випустила мікропроцесор 4004? // Which company released the 4004 microprocessor? // Какая компания выпустила микропроцессор 4004?
Intel; Motorola; Texas Instruments; IBM
Скільки рівнів у моделі OSI? // How many layers are in the OSI model? // Сколько уровней в модели OSI?
7; 5; 4; 6
Чий алгоритм шукає найкоротші шляхи в графі від однієї вершини? // Whose algorithm finds shortest paths from one vertex in a graph? // Чей алгоритм ищет кратчайшие пути в графе от одной вершины?
Дейкстри / Dijkstra / Дейкстры; Краскала / Kruskal / Краскала; Прима / Prim / Прима; Гаффмана / Huffman / Хаффмана`],
  food: [`
Що є основою хумусу? // What is hummus based on? // Что является основой хумуса?
Нут / Chickpeas / Нут; Сочевиця / Lentils / Чечевица; Квасоля / Beans / Фасоль; Картопля / Potato / Картофель
Яка країна є батьківщиною сиру фета? // Which country does feta cheese come from? // Какая страна является родиной сыра фета?
Греція / Greece / Греция; Італія / Italy / Италия; Франція / France / Франция; Швейцарія / Switzerland / Швейцария
Як називається корейська страва з квашеної капусти? // What is the Korean dish of fermented cabbage called? // Как называется корейское блюдо из квашеной капусты?
Кімчі / Kimchi / Кимчи; Місо / Miso / Мисо; Том-ям / Tom yum / Том-ям; Рамен / Ramen / Рамен
Що надає борщу червоного кольору? // What gives borscht its red colour? // Что придаёт борщу красный цвет?
Буряк / Beetroot / Свёкла; Морква / Carrot / Морковь; Паприка / Paprika / Паприка; Червона капуста / Red cabbage / Красная капуста
Яка країна є батьківщиною рамену в сучасному вигляді? // Which country gave us modern ramen? // Какая страна является родиной современного рамена?
Японія / Japan / Япония; Таїланд / Thailand / Таиланд; В’єтнам / Vietnam / Вьетнам; Індія / India / Индия`, `
Який сир традиційно кладуть у тірамісу? // Which cheese traditionally goes into tiramisu? // Какой сыр традиционно кладут в тирамису?
Маскарпоне / Mascarpone / Маскарпоне; Рикота / Ricotta / Рикотта; Моцарела / Mozzarella / Моцарелла; Пармезан / Parmesan / Пармезан
Яка країна вирощує найбільше кави? // Which country grows the most coffee? // Какая страна выращивает больше всего кофе?
Бразилія / Brazil / Бразилия; Колумбія / Colombia / Колумбия; В’єтнам / Vietnam / Вьетнам; Ефіопія / Ethiopia / Эфиопия
Які прянощі найдорожчі за вагою? // Which spice is the most expensive by weight? // Какая пряность самая дорогая по весу?
Шафран / Saffron / Шафран; Ваніль / Vanilla / Ваниль; Кардамон / Cardamom / Кардамон; Кориця / Cinnamon / Корица
З чого роблять тофу? // What is tofu made from? // Из чего делают тофу?
Із сої / Soybeans / Из сои; З рису / Rice / Из риса; З молока / Milk / Из молока; З пшениці / Wheat / Из пшеницы
Як називається ферментований напій із чайного гриба? // What is the fermented tea drink called? // Как называется ферментированный напиток из чайного гриба?
Комбуча / Kombucha / Комбуча; Матча / Matcha / Матча; Кефір / Kefir / Кефир; Мате / Mate / Мате`, `
Якою шкалою вимірюють гостроту перцю? // Which scale measures how hot a pepper is? // Какой шкалой измеряют остроту перца?
Сковілла / Scoville / Сковилла; Мооса / Mohs / Мооса; Брікса / Brix / Брикса; Бофорта / Beaufort / Бофорта
З якої рослини роблять текілу? // Which plant is tequila made from? // Из какого растения делают текилу?
Агава / Agave / Агава; Кактус / Cactus / Кактус; Алое / Aloe / Алоэ; Цукрова тростина / Sugar cane / Сахарный тростник
Солі якої кислоти дають смак умамі? // Salts of which acid give the umami taste? // Соли какой кислоты дают вкус умами?
Глутамінової / Glutamic / Глутаминовой; Лимонної / Citric / Лимонной; Молочної / Lactic / Молочной; Винної / Tartaric / Винной
Який французький сир роблять з овечого молока з блакитною пліснявою? // Which French blue cheese is made from sheep’s milk? // Какой французский сыр делают из овечьего молока с голубой плесенью?
Рокфор / Roquefort / Рокфор; Горгонзола / Gorgonzola / Горгонзола; Камамбер / Camembert / Камамбер; Стилтон / Stilton / Стилтон
До яких рослин належить ваніль? // What kind of plant is vanilla? // К каким растениям относится ваниль?
Орхідеї / Orchid / Орхидеи; Бобові / Legume / Бобовые; Пальми / Palm / Пальмы; Лілійні / Lily / Лилейные`],
  books: [`
Хто написав роман «1984»? // Who wrote the novel “1984”? // Кто написал роман «1984»?
Джордж Орвелл / George Orwell / Джордж Оруэлл; Олдос Гакслі / Aldous Huxley / Олдос Хаксли; Рей Бредбері / Ray Bradbury / Рэй Брэдбери; Герберт Веллс / H. G. Wells / Герберт Уэллс
Хто автор «Володаря перснів»? // Who wrote “The Lord of the Rings”? // Кто автор «Властелина колец»?
Дж. Р. Р. Толкін / J. R. R. Tolkien / Дж. Р. Р. Толкин; К. С. Льюїс / C. S. Lewis / К. С. Льюис; Дж. К. Ролінґ / J. K. Rowling / Дж. К. Роулинг; Террі Пратчетт / Terry Pratchett / Терри Пратчетт
Хто написав «Лісову пісню»? // Who wrote “The Forest Song”? // Кто написал «Лесную песню»?
Леся Українка / Lesya Ukrainka / Леся Украинка; Ольга Кобилянська / Olha Kobylianska / Ольга Кобылянская; Ліна Костенко / Lina Kostenko / Лина Костенко; Марко Вовчок / Marko Vovchok / Марко Вовчок
Хто написав «Маленького принца»? // Who wrote “The Little Prince”? // Кто написал «Маленького принца»?
Антуан де Сент-Екзюпері / Antoine de Saint-Exupéry / Антуан де Сент-Экзюпери; Жуль Верн / Jules Verne / Жюль Верн; Віктор Гюґо / Victor Hugo / Виктор Гюго; Александр Дюма / Alexandre Dumas / Александр Дюма
Хто написав «Тіні забутих предків»? // Who wrote “Shadows of Forgotten Ancestors”? // Кто написал «Тени забытых предков»?
Михайло Коцюбинський / Mykhailo Kotsiubynsky / Михаил Коцюбинский; Іван Франко / Ivan Franko / Иван Франко; Василь Стефаник / Vasyl Stefanyk / Василий Стефаник; Панас Мирний / Panas Myrny / Панас Мирный`, `
У якому творі Ґреґор Замза прокидається комахою? // In which story does Gregor Samsa wake up as an insect? // В каком произведении Грегор Замза просыпается насекомым?
«Перевтілення» / The Metamorphosis / «Превращение»; «Процес» / The Trial / «Процесс»; «Замок» / The Castle / «Замок»; «Чума» / The Plague / «Чума»
Хто написав «Сто років самотності»? // Who wrote “One Hundred Years of Solitude”? // Кто написал «Сто лет одиночества»?
Ґабрієль Ґарсія Маркес / Gabriel García Márquez / Габриэль Гарсиа Маркес; Хорхе Луїс Борхес / Jorge Luis Borges / Хорхе Луис Борхес; Хуліо Кортасар / Julio Cortázar / Хулио Кортасар; Пабло Неруда / Pablo Neruda / Пабло Неруда
Хто автор «Божественної комедії»? // Who wrote the “Divine Comedy”? // Кто автор «Божественной комедии»?
Данте / Dante / Данте; Петрарка / Petrarch / Петрарка; Боккаччо / Boccaccio / Боккаччо; Мак’явеллі / Machiavelli / Макиавелли
Хто написав «Портрет Доріана Ґрея»? // Who wrote “The Picture of Dorian Gray”? // Кто написал «Портрет Дориана Грея»?
Оскар Вайлд / Oscar Wilde / Оскар Уайльд; Брем Стокер / Bram Stoker / Брэм Стокер; Роберт Стівенсон / Robert Louis Stevenson / Роберт Стивенсон; Бернард Шоу / Bernard Shaw / Бернард Шоу
Хто написав «Франкенштейна»? // Who wrote “Frankenstein”? // Кто написал «Франкенштейна»?
Мері Шеллі / Mary Shelley / Мэри Шелли; Емілі Бронте / Emily Brontë / Эмили Бронте; Едгар По / Edgar Allan Poe / Эдгар По; Агата Крісті / Agatha Christie / Агата Кристи`, `
Хто написав роман «Улісс»? // Who wrote the novel “Ulysses”? // Кто написал роман «Улисс»?
Джеймс Джойс / James Joyce / Джеймс Джойс; Семюел Беккет / Samuel Beckett / Сэмюэл Беккет; Вірджинія Вулф / Virginia Woolf / Вирджиния Вулф; Томас Еліот / T. S. Eliot / Томас Элиот
Як називався корабель капітана Ахава? // What was Captain Ahab’s ship called? // Как назывался корабль капитана Ахава?
«Пекод» / Pequod / «Пекод»; «Наутілус» / Nautilus / «Наутилус»; «Іспаньйола» / Hispaniola / «Испаньола»; «Дункан» / Duncan / «Дункан»
Хто першим отримав Нобелівську премію з літератури? // Who won the first Nobel Prize in Literature? // Кто первым получил Нобелевскую премию по литературе?
Сюллі-Прюдом / Sully Prudhomme / Сюлли-Прюдом; Лев Толстой / Leo Tolstoy / Лев Толстой; Редьярд Кіплінг / Rudyard Kipling / Редьярд Киплинг; Генрик Сенкевич / Henryk Sienkiewicz / Генрик Сенкевич
Хто написав «Гру в бісер»? // Who wrote “The Glass Bead Game”? // Кто написал «Игру в бисер»?
Герман Гессе / Hermann Hesse / Герман Гессе; Томас Манн / Thomas Mann / Томас Манн; Стефан Цвейг / Stefan Zweig / Стефан Цвейг; Ґюнтер Ґрасс / Günter Grass / Гюнтер Грасс
Хто написав «Дюну»? // Who wrote “Dune”? // Кто написал «Дюну»?
Френк Герберт / Frank Herbert / Фрэнк Герберт; Айзек Азімов / Isaac Asimov / Айзек Азимов; Артур Кларк / Arthur C. Clarke / Артур Кларк; Філіп Дік / Philip K. Dick / Филип Дик`],
  art: [`
Хто намалював м’які годинники, що стікають? // Who painted soft, melting clocks? // Кто нарисовал мягкие стекающие часы?
Сальвадор Далі / Salvador Dalí / Сальвадор Дали; Рене Маґрітт / René Magritte / Рене Магритт; Жоан Міро / Joan Miró / Жоан Миро; Пабло Пікассо / Pablo Picasso / Пабло Пикассо
Хто спроєктував храм Саграда-Фамілія? // Who designed the Sagrada Família? // Кто спроектировал храм Саграда-Фамилия?
Антоніо Ґауді / Antoni Gaudí / Антонио Гауди; Ле Корбюзьє / Le Corbusier / Ле Корбюзье; Заха Хадід / Zaha Hadid / Заха Хадид; Ґюстав Ейфель / Gustave Eiffel / Гюстав Эйфель
У якому музеї висить «Мона Ліза»? // Which museum holds the “Mona Lisa”? // В каком музее висит «Мона Лиза»?
Лувр / Louvre / Лувр; Прадо / Prado / Прадо; Британський музей / British Museum / Британский музей; Уффіці / Uffizi / Уффици
Скільки струн у класичної скрипки? // How many strings does a classical violin have? // Сколько струн у классической скрипки?
Чотири / Four / Четыре; П’ять / Five / Пять; Шість / Six / Шесть; Три / Three / Три
Хто намалював «Крик»? // Who painted “The Scream”? // Кто написал «Крик»?
Едвард Мунк / Edvard Munch / Эдвард Мунк; Ґустав Клімт / Gustav Klimt / Густав Климт; Анрі Матісс / Henri Matisse / Анри Матисс; Поль Сезанн / Paul Cézanne / Поль Сезанн
Хто створив статую Давида, що стоїть у Флоренції в Академії? // Who carved the David in Florence’s Accademia? // Кто создал статую Давида, стоящую во Флоренции в Академии?
Мікеланджело / Michelangelo / Микеланджело; Донателло / Donatello / Донателло; Берніні / Bernini / Бернини; Роден / Rodin / Роден`, `
Хто намалював «Дівчину з перлиною»? // Who painted “Girl with a Pearl Earring”? // Кто написал «Девушку с жемчужной серёжкой»?
Ян Вермер / Johannes Vermeer / Ян Вермеер; Рембрандт / Rembrandt / Рембрандт; Пітер Рубенс / Peter Rubens / Питер Рубенс; Ян ван Ейк / Jan van Eyck / Ян ван Эйк
Який напрям започаткували Пікассо і Брак? // Which movement did Picasso and Braque start? // Какое направление основали Пикассо и Брак?
Кубізм / Cubism / Кубизм; Сюрреалізм / Surrealism / Сюрреализм; Імпресіонізм / Impressionism / Импрессионизм; Поп-арт / Pop art / Поп-арт
Хто автор «Чорного квадрата»? // Who painted “Black Square”? // Кто автор «Чёрного квадрата»?
Казимир Малевич / Kazimir Malevich / Казимир Малевич; Василь Кандинський / Wassily Kandinsky / Василий Кандинский; Піт Мондріан / Piet Mondrian / Пит Мондриан; Марк Ротко / Mark Rothko / Марк Ротко
Хто намалював «Герніку»? // Who painted “Guernica”? // Кто написал «Гернику»?
Пабло Пікассо / Pablo Picasso / Пабло Пикассо; Франсіско Ґойя / Francisco Goya / Франсиско Гойя; Сальвадор Далі / Salvador Dalí / Сальвадор Дали; Дієґо Рівера / Diego Rivera / Диего Ривера
Хто намалював золотий «Поцілунок»? // Who painted the golden “The Kiss”? // Кто написал золотой «Поцелуй»?
Ґустав Клімт / Gustav Klimt / Густав Климт; Еґон Шіле / Egon Schiele / Эгон Шиле; Альфонс Муха / Alphonse Mucha / Альфонс Муха; Марк Шаґал / Marc Chagall / Марк Шагал`, `
Хто намалював «Сад земних насолод»? // Who painted “The Garden of Earthly Delights”? // Кто написал «Сад земных наслаждений»?
Ієронім Босх / Hieronymus Bosch / Иероним Босх; Пітер Брейгель / Pieter Bruegel / Питер Брейгель; Альбрехт Дюрер / Albrecht Dürer / Альбрехт Дюрер; Ель Греко / El Greco / Эль Греко
Як називається техніка м’яких димчастих переходів Леонардо? // What is Leonardo’s technique of soft, smoky transitions called? // Как называется техника мягких дымчатых переходов Леонардо?
Сфумато / Sfumato / Сфумато; Імпасто / Impasto / Импасто; Гризайль / Grisaille / Гризайль; Тенебризм / Tenebrism / Тенебризм
Хто спроєктував музей Ґуґґенгайма в Більбао? // Who designed the Guggenheim Museum in Bilbao? // Кто спроектировал музей Гуггенхайма в Бильбао?
Френк Ґері / Frank Gehry / Фрэнк Гери; Норман Фостер / Norman Foster / Норман Фостер; Ренцо П’яно / Renzo Piano / Ренцо Пьяно; Заха Хадід / Zaha Hadid / Заха Хадид
Хто намалював «Нічну варту»? // Who painted “The Night Watch”? // Кто написал «Ночной дозор»?
Рембрандт / Rembrandt / Рембрандт; Франс Гальс / Frans Hals / Франс Халс; Ян Вермер / Johannes Vermeer / Ян Вермеер; Ян Стен / Jan Steen / Ян Стен
У якому стилі збудовано собор Нотр-Дам у Парижі? // In which style was Notre-Dame de Paris built? // В каком стиле построен собор Нотр-Дам в Париже?
Готика / Gothic / Готика; Романський / Romanesque / Романский; Бароко / Baroque / Барокко; Ренесанс / Renaissance / Ренессанс`],
  logic: [`
У скількох місяцях є 28 днів? // How many months have 28 days? // В скольких месяцах есть 28 дней?
У всіх дванадцяти / All twelve / Во всех двенадцати; В одному / One / В одном; У чотирьох / Four / В четырёх; У жодному / None / Ни в одном
Яке число наступне: 1, 1, 2, 3, 5, 8, …? // What comes next: 1, 1, 2, 3, 5, 8, …? // Какое число следующее: 1, 1, 2, 3, 5, 8, …?
13; 11; 12; 16
Ти обігнав бігуна, який був другим. Яке в тебе місце? // You overtake the runner in second place. What place are you in? // Ты обогнал бегуна, который был вторым. Какое у тебя место?
Друге / Second / Второе; Перше / First / Первое; Третє / Third / Третье; Останнє / Last / Последнее
Яке число наступне: 3, 6, 12, 24, …? // What comes next: 3, 6, 12, 24, …? // Какое число следующее: 3, 6, 12, 24, …?
48; 36; 30; 42
Учора була п’ятниця. Який день буде завтра? // Yesterday was Friday. What day is tomorrow? // Вчера была пятница. Какой день будет завтра?
Неділя / Sunday / Воскресенье; Субота / Saturday / Суббота; Понеділок / Monday / Понедельник; Четвер / Thursday / Четверг`, `
Ракетка й м’яч разом коштують 110 монет, ракетка на 100 дорожча за м’яч. Скільки коштує м’яч? // A racket and a ball cost 110 coins, and the racket costs 100 more than the ball. How much is the ball? // Ракетка и мяч вместе стоят 110 монет, ракетка на 100 дороже мяча. Сколько стоит мяч?
5; 10; 1; 15
5 машин за 5 хвилин роблять 5 деталей. За скільки хвилин 100 машин зроблять 100 деталей? // 5 machines make 5 parts in 5 minutes. How many minutes do 100 machines need for 100 parts? // 5 машин за 5 минут делают 5 деталей. За сколько минут 100 машин сделают 100 деталей?
5; 100; 20; 1
Латаття щодня подвоюється і вкриває озеро за 48 днів. На який день вкрито половину? // A lily patch doubles every day and covers the lake in 48 days. On which day is half covered? // Кувшинки каждый день удваиваются и покрывают озеро за 48 дней. На какой день покрыта половина?
47; 24; 46; 36
Два батьки й два сини з’їли рівно три яйця, кожен по одному. Скільки було людей? // Two fathers and two sons ate exactly three eggs, one each. How many people were there? // Два отца и два сына съели ровно три яйца, каждый по одному. Сколько было людей?
3; 4; 2; 5
Яке число наступне: 1, 2, 6, 24, 120, …? // What comes next: 1, 2, 6, 24, 120, …? // Какое число следующее: 1, 2, 6, 24, 120, …?
720; 600; 240; 480`, `
Яке число наступне: 1, 11, 21, 1211, 111221, …? // What comes next: 1, 11, 21, 1211, 111221, …? // Какое число следующее: 1, 11, 21, 1211, 111221, …?
312211; 122112; 1112221; 212211
Скільки людей досить, щоб шанс збігу днів народження перевищив 50%? // How many people are enough for a shared birthday to be over 50% likely? // Скольких людей достаточно, чтобы шанс совпадения дней рождения превысил 50%?
23; 50; 183; 92
Три двері, за однією приз. Ведучий відкрив порожню. Який шанс виграти, якщо змінити вибір? // Three doors, one prize. The host opens an empty one. What is your chance if you switch? // Три двери, за одной приз. Ведущий открыл пустую. Какой шанс выиграть, если сменить выбор?
2/3; 1/2; 1/3; 3/4
Скільки разів за добу збігаються годинна й хвилинна стрілки? // How many times a day do the hour and minute hands overlap? // Сколько раз за сутки совпадают часовая и минутная стрелки?
22; 24; 12; 23
Лицарі кажуть правду, брехуни брешуть. А каже: «Ми з Б обидва брехуни». Хто вони? // Knights tell the truth, knaves lie. A says: “B and I are both knaves.” Who are they? // Рыцари говорят правду, лжецы лгут. А говорит: «Мы с Б оба лжецы». Кто они?
А брехун, Б лицар / A knave, B knight / А лжец, Б рыцарь; Обидва брехуни / Both knaves / Оба лжецы; Обидва лицарі / Both knights / Оба рыцари; А лицар, Б брехун / A knight, B knave / А рыцарь, Б лжец`],
  math: [`
Скільки буде 2 у десятому степені? // What is 2 to the power of 10? // Сколько будет 2 в десятой степени?
1024; 512; 2048; 1000
Яка сума кутів трикутника на площині? // What is the sum of a triangle’s angles on a plane? // Какова сумма углов треугольника на плоскости?
180°; 360°; 90°; 270°
Скільки хвилин у добі? // How many minutes are in a day? // Сколько минут в сутках?
1440; 1240; 1640; 2400
Скільки буде √144? // What is √144? // Сколько будет √144?
12; 14; 11; 16
Скільки становить 25% від 80? // What is 25% of 80? // Сколько составляет 25% от 80?
20; 25; 16; 40`, `
Яке з цих чисел просте? // Which of these numbers is prime? // Какое из этих чисел простое?
97; 91; 87; 51
Чому дорівнює 5! (факторіал)? // What is 5! (factorial)? // Чему равно 5! (факториал)?
120; 25; 60; 720
Яка похідна від x²? // What is the derivative of x²? // Какова производная от x²?
2x; x; x³/3; 2
Скільки ребер у куба? // How many edges does a cube have? // Сколько рёбер у куба?
12; 8; 6; 10
Чому дорівнює sin 30°? // What is sin 30°? // Чему равен sin 30°?
0,5 / 0.5 / 0,5; 1; 0; 0,87 / 0.87 / 0,87`, `
Чому дорівнює сума чисел від 1 до 100? // What is the sum of the numbers from 1 to 100? // Чему равна сумма чисел от 1 до 100?
5050; 5000; 4950; 10100
Скількома нулями закінчується 25! (факторіал)? // How many zeros does 25! (factorial) end with? // Сколькими нулями заканчивается 25! (факториал)?
6; 5; 4; 7
Чому дорівнює визначник матриці [[3, 2], [4, 5]]? // What is the determinant of the matrix [[3, 2], [4, 5]]? // Чему равен определитель матрицы [[3, 2], [4, 5]]?
7; 23; 14; −7
Скільки вершин у ікосаедра? // How many vertices does an icosahedron have? // Сколько вершин у икосаэдра?
12; 20; 30; 10
Який невизначений інтеграл від 1/x? // What is the indefinite integral of 1/x? // Каков неопределённый интеграл от 1/x?
ln|x| + C; −1/x² + C; x² + C; eˣ + C`],
  myth: [`
Хто викрав вогонь у богів для людей? // Who stole fire from the gods for humans? // Кто похитил огонь у богов для людей?
Прометей / Prometheus / Прометей; Геракл / Heracles / Геракл; Персей / Perseus / Персей; Атлант / Atlas / Атлант
Голову якої тварини має Анубіс? // Which animal’s head does Anubis have? // Голову какого животного имеет Анубис?
Шакала / Jackal / Шакала; Сокола / Falcon / Сокола; Крокодила / Crocodile / Крокодила; Барана / Ram / Барана
Скільки подвигів здійснив Геракл? // How many labours did Heracles perform? // Сколько подвигов совершил Геракл?
12; 10; 7; 9
Хто бог морів у давніх греків? // Who is the Greek god of the sea? // Кто бог морей у древних греков?
Посейдон / Poseidon / Посейдон; Аїд / Hades / Аид; Гермес / Hermes / Гермес; Діоніс / Dionysus / Дионис
Хто вигодував Ромула й Рема? // Which animal nursed Romulus and Remus? // Кто выкормил Ромула и Рема?
Вовчиця / A she-wolf / Волчица; Ведмедиця / A bear / Медведица; Левиця / A lioness / Львица; Коза / A goat / Коза`, `
Як звуть восьминогого коня Одіна? // What is the name of Odin’s eight-legged horse? // Как зовут восьминогого коня Одина?
Слейпнір / Sleipnir / Слейпнир; Фенрір / Fenrir / Фенрир; Пегас / Pegasus / Пегас; Рататоск / Ratatoskr / Рататоск
Хто перевозить душі померлих у царство Аїда? // Who ferries the souls of the dead to Hades? // Кто перевозит души умерших в царство Аида?
Харон / Charon / Харон; Гіпнос / Hypnos / Гипнос; Цербер / Cerberus / Цербер; Мінос / Minos / Минос
Як скандинави називали загибель богів і світу? // What did the Norse call the doom of the gods and the world? // Как скандинавы называли гибель богов и мира?
Раґнарок / Ragnarök / Рагнарёк; Вальгалла / Valhalla / Вальхалла; Асґард / Asgard / Асгард; Іґґдрасиль / Yggdrasil / Иггдрасиль
Яке місце на тілі Ахілла було вразливим? // Which part of Achilles was vulnerable? // Какое место на теле Ахилла было уязвимым?
П’ята / Heel / Пята; Коліно / Knee / Колено; Плече / Shoulder / Плечо; Шия / Neck / Шея
Хто був богом грому в давніх слов’ян? // Who was the thunder god of the ancient Slavs? // Кто был богом грома у древних славян?
Перун / Perun / Перун; Велес / Veles / Велес; Ярило / Yarilo / Ярило; Мокоша / Mokosh / Мокошь`, `
Хто збудував лабіринт для Мінотавра? // Who built the labyrinth for the Minotaur? // Кто построил лабиринт для Минотавра?
Дедал / Daedalus / Дедал; Гефест / Hephaestus / Гефест; Тесей / Theseus / Тесей; Мінос / Minos / Минос
З чим у Єгипті зважували серце померлого? // What was the heart of the dead weighed against in Egypt? // С чем в Египте взвешивали сердце умершего?
З пером Маат / The feather of Maat / С пером Маат; З анхом / An ankh / С анхом; Зі скарабеєм / A scarab / Со скарабеем; З оком Гора / The eye of Horus / С глазом Гора
Чим пожертвував Одін, щоб напитися з джерела Міміра? // What did Odin give up to drink from Mímir’s well? // Чем пожертвовал Один, чтобы испить из источника Мимира?
Оком / An eye / Глазом; Рукою / A hand / Рукой; Списом / His spear / Копьём; Голосом / His voice / Голосом
Як звуть пернатого змія ацтеків? // What is the Aztec feathered serpent called? // Как зовут пернатого змея ацтеков?
Кецалькоатль / Quetzalcoatl / Кецалькоатль; Тлалок / Tlaloc / Тлалок; Тескатліпока / Tezcatlipoca / Тескатлипока; Віракоча / Viracocha / Виракоча
Який індуїстський бог має голову слона? // Which Hindu god has an elephant’s head? // Какой индуистский бог имеет голову слона?
Ґанеша / Ganesha / Ганеша; Хануман / Hanuman / Хануман; Індра / Indra / Индра; Аґні / Agni / Агни`],
  chem: [`
Який метал рідкий за кімнатної температури? // Which metal is liquid at room temperature? // Какой металл жидкий при комнатной температуре?
Ртуть / Mercury / Ртуть; Свинець / Lead / Свинец; Олово / Tin / Олово; Цинк / Zinc / Цинк
З якого елемента складається алмаз? // Which element is a diamond made of? // Из какого элемента состоит алмаз?
Вуглець / Carbon / Углерод; Кремній / Silicon / Кремний; Кальцій / Calcium / Кальций; Алюміній / Aluminium / Алюминий
Який елемент перший у таблиці Менделєєва? // Which element is first in the periodic table? // Какой элемент первый в таблице Менделеева?
Водень / Hydrogen / Водород; Гелій / Helium / Гелий; Кисень / Oxygen / Кислород; Літій / Lithium / Литий
Який хімічний символ срібла? // What is the chemical symbol for silver? // Какой химический символ у серебра?
Ag; Au; Si; Sr
Яка формула кухонної солі? // What is the formula of table salt? // Какая формула поваренной соли?
NaCl; KCl; NaOH; CaCO₃`, `
Який pH чистої води за 25 °C? // What is the pH of pure water at 25 °C? // Какой pH чистой воды при 25 °C?
7; 0; 14; 5
Який елемент назвали на честь Польщі? // Which element is named after Poland? // Какой элемент назвали в честь Польши?
Полоній / Polonium / Полоний; Радій / Radium / Радий; Францій / Francium / Франций; Паладій / Palladium / Палладий
Який метал найкраще проводить струм? // Which metal conducts electricity best? // Какой металл лучше всего проводит ток?
Срібло / Silver / Серебро; Мідь / Copper / Медь; Золото / Gold / Золото; Алюміній / Aluminium / Алюминий
Який газ легший за повітря й безпечний для кульок? // Which gas is lighter than air and safe for balloons? // Какой газ легче воздуха и безопасен для шариков?
Гелій / Helium / Гелий; Аргон / Argon / Аргон; Криптон / Krypton / Криптон; Ксенон / Xenon / Ксенон
Який хімічний символ заліза? // What is the chemical symbol for iron? // Какой химический символ у железа?
Fe; Ir; Fr; Zn`, `
Який елемент має символ W? // Which element has the symbol W? // Какой элемент имеет символ W?
Вольфрам / Tungsten / Вольфрам; Ванадій / Vanadium / Ванадий; Вісмут / Bismuth / Висмут; Осмій / Osmium / Осмий
Скільки приблизно частинок в одному молі? // Roughly how many particles are in one mole? // Сколько примерно частиц в одном моле?
6,02·10²³ / 6.02·10²³ / 6,02·10²³; 6,02·10²² / 6.02·10²² / 6,02·10²²; 3,14·10²³ / 3.14·10²³ / 3,14·10²³; 1,38·10²³ / 1.38·10²³ / 1,38·10²³
Який елемент має найвищу електронегативність? // Which element has the highest electronegativity? // Какой элемент имеет самую высокую электроотрицательность?
Фтор / Fluorine / Фтор; Кисень / Oxygen / Кислород; Хлор / Chlorine / Хлор; Азот / Nitrogen / Азот
Який тип зв’язку в кристалі NaCl? // What type of bond holds a NaCl crystal together? // Какой тип связи в кристалле NaCl?
Йонний / Ionic / Ионный; Ковалентний / Covalent / Ковалентный; Металічний / Metallic / Металлический; Водневий / Hydrogen / Водородный
Який метал найтугоплавкіший? // Which metal has the highest melting point of all? // Какой металл самый тугоплавкий?
Вольфрам / Tungsten / Вольфрам; Реній / Rhenium / Рений; Осмій / Osmium / Осмий; Платина / Platinum / Платина`],
  bio: [`
Скільки кісток у тілі дорослої людини? // How many bones are in an adult human body? // Сколько костей в теле взрослого человека?
206; 186; 256; 306
Який орган людини найбільший? // What is the largest human organ? // Какой орган человека самый большой?
Шкіра / Skin / Кожа; Печінка / Liver / Печень; Легені / Lungs / Лёгкие; Мозок / Brain / Мозг
Яка молекула зберігає спадкову інформацію? // Which molecule stores genetic information? // Какая молекула хранит наследственную информацию?
ДНК / DNA / ДНК; АТФ / ATP / АТФ; Гемоглобін / Haemoglobin / Гемоглобин; Інсулін / Insulin / Инсулин
Скільки камер у серці людини? // How many chambers does the human heart have? // Сколько камер в сердце человека?
4; 2; 3; 5
До якої групи тварин належать кити? // Which group of animals do whales belong to? // К какой группе животных относятся киты?
Ссавці / Mammals / Млекопитающие; Риби / Fish / Рыбы; Земноводні / Amphibians / Земноводные; Плазуни / Reptiles / Пресмыкающиеся`, `
Яку органелу називають електростанцією клітини? // Which organelle is called the powerhouse of the cell? // Какую органеллу называют электростанцией клетки?
Мітохондрію / Mitochondrion / Митохондрию; Рибосому / Ribosome / Рибосому; Ядро / Nucleus / Ядро; Лізосому / Lysosome / Лизосому
Скільки хромосом у звичайній клітині тіла людини? // How many chromosomes are in a typical human body cell? // Сколько хромосом в обычной клетке тела человека?
46; 48; 44; 23
Чиї еритроцити підходять майже всім: яка це група крові? // Which blood type’s red cells suit almost everyone? // Чьи эритроциты подходят почти всем: какая это группа крови?
O−; AB+; A+; B−
Які клітини крові переносять кисень? // Which blood cells carry oxygen? // Какие клетки крови переносят кислород?
Еритроцити / Red blood cells / Эритроциты; Лейкоцити / White blood cells / Лейкоциты; Тромбоцити / Platelets / Тромбоциты; Лімфоцити / Lymphocytes / Лимфоциты
Який вітамін утворюється в шкірі на сонці? // Which vitamin does skin make in sunlight? // Какой витамин образуется в коже на солнце?
D; C; A; B12`, `
Яка кістка в тілі людини найменша? // What is the smallest bone in the human body? // Какая кость в теле человека самая маленькая?
Стремінце / Stapes / Стремечко; Молоточок / Malleus / Молоточек; Коваделко / Incus / Наковальня; Горохоподібна / Pisiform / Гороховидная
Скільки пар черепних нервів у людини? // How many pairs of cranial nerves do humans have? // Сколько пар черепных нервов у человека?
12; 10; 8; 31
Яка залоза виробляє інсулін? // Which gland produces insulin? // Какая железа вырабатывает инсулин?
Підшлункова / Pancreas / Поджелудочная; Щитоподібна / Thyroid / Щитовидная; Надниркова / Adrenal / Надпочечник; Гіпофіз / Pituitary / Гипофиз
Де в клітині синтезуються білки? // Where in the cell are proteins made? // Где в клетке синтезируются белки?
У рибосомах / Ribosomes / В рибосомах; У лізосомах / Lysosomes / В лизосомах; У вакуолях / Vacuoles / В вакуолях; У центріолях / Centrioles / В центриолях
Яка основа є в РНК, але зазвичай не в ДНК? // Which base is found in RNA but not normally in DNA? // Какое основание есть в РНК, но обычно не в ДНК?
Урацил / Uracil / Урацил; Тимін / Thymine / Тимин; Гуанін / Guanine / Гуанин; Цитозин / Cytosine / Цитозин`],
  anime: [`
Хто зняв «Віднесених привидами»? // Who directed “Spirited Away”? // Кто снял «Унесённых призраками»?
Хаяо Міядзакі / Hayao Miyazaki / Хаяо Миядзаки; Макото Сінкай / Makoto Shinkai / Макото Синкай; Сатосі Кон / Satoshi Kon / Сатоси Кон; Мамору Хосода / Mamoru Hosoda / Мамору Хосода
Скільки перлин треба зібрати в Dragon Ball? // How many balls must be collected in Dragon Ball? // Сколько жемчужин нужно собрать в Dragon Ball?
7; 5; 9; 12
Хто знаходить Зошит смерті? // Who finds the Death Note? // Кто находит Тетрадь смерти?
Лайт Яґамі / Light Yagami / Лайт Ягами; Ерен Єґер / Eren Yeager / Эрен Йегер; Едвард Елрік / Edward Elric / Эдвард Элрик; Спайк Шпіґель / Spike Spiegel / Спайк Шпигель
Як звуть великого пухнастого лісового духа з фільму Міядзакі? // What is the big furry forest spirit in Miyazaki’s film called? // Как зовут большого пушистого лесного духа из фильма Миядзаки?
Тоторо / Totoro / Тоторо; Кальцифер / Calcifer / Кальцифер; Безликий / No-Face / Безликий; Дзідзі / Jiji / Дзидзи
За чим ховаються люди в «Атаці титанів»? // What do people hide behind in “Attack on Titan”? // За чем прячутся люди в «Атаке титанов»?
За стінами / Walls / За стенами; За морем / A sea / За морем; Під куполом / A dome / Под куполом; За горами / Mountains / За горами`, `
Хто автор манґи One Piece? // Who is the author of the One Piece manga? // Кто автор манги One Piece?
Ейітіро Ода / Eiichiro Oda / Эйитиро Ода; Акіра Торіяма / Akira Toriyama / Акира Торияма; Масасі Кісімото / Masashi Kishimoto / Масаси Кисимото; Хадзіме Ісаяма / Hajime Isayama / Хадзимэ Исаяма
Хто режисер фільму «Твоє ім’я»? // Who directed “Your Name”? // Кто режиссёр фильма «Твоё имя»?
Макото Сінкай / Makoto Shinkai / Макото Синкай; Хаяо Міядзакі / Hayao Miyazaki / Хаяо Миядзаки; Ісао Такахата / Isao Takahata / Исао Такахата; Хідеакі Анно / Hideaki Anno / Хидэаки Анно
Яка студія створила «Євангеліон» 1995 року? // Which studio made the 1995 “Evangelion”? // Какая студия создала «Евангелион» 1995 года?
Gainax; Madhouse; Bones; Studio Ghibli
Яку здібність дав Луффі диявольський фрукт? // What power did the Devil Fruit give Luffy? // Какую способность дал Луффи дьявольский фрукт?
Тягнеться, мов гума / Stretches like rubber / Тянется, как резина; Керує вогнем / Controls fire / Управляет огнём; Стає невидимим / Turns invisible / Становится невидимым; Читає думки / Reads minds / Читает мысли
Хто носить сестру-демона в коробі за спиною? // Who carries his demon sister in a box on his back? // Кто носит сестру-демона в коробе за спиной?
Тандзіро / Tanjiro / Тандзиро; Дзеніцу / Zenitsu / Дзэницу; Іноске / Inosuke / Иноскэ; Ґію / Giyu / Гию`, `
Хто зняв «Акіру» 1988 року? // Who directed the 1988 film “Akira”? // Кто снял «Акиру» 1988 года?
Кацухіро Отомо / Katsuhiro Otomo / Кацухиро Отомо; Мамору Осії / Mamoru Oshii / Мамору Осии; Сатосі Кон / Satoshi Kon / Сатоси Кон; Ісао Такахата / Isao Takahata / Исао Такахата
У якому аніме діє закон рівноцінного обміну? // Which anime has the law of equivalent exchange? // В каком аниме действует закон равноценного обмена?
«Сталевий алхімік» / Fullmetal Alchemist / «Стальной алхимик»; Hunter × Hunter; Bleach; Code Geass
Хто автор манґи «Берсерк»? // Who is the author of the “Berserk” manga? // Кто автор манги «Берсерк»?
Кентаро Міура / Kentaro Miura / Кэнтаро Миура; Макото Юкімура / Makoto Yukimura / Макото Юкимура; Такехіко Іноуе / Takehiko Inoue / Такэхико Иноуэ; Наокі Урасава / Naoki Urasawa / Наоки Урасава
Хто автор манґи «Химерні пригоди ДжоДжо»? // Who is the author of “JoJo’s Bizarre Adventure”? // Кто автор манги «Невероятные приключения ДжоДжо»?
Хірохіко Аракі / Hirohiko Araki / Хирохико Араки; Йосіхіро Тоґасі / Yoshihiro Togashi / Ёсихиро Тогаси; Осаму Тедзука / Osamu Tezuka / Осаму Тэдзука; Хіро Масіма / Hiro Mashima / Хиро Масима
Хто зняв «Привида в обладунках» 1995 року? // Who directed the 1995 film “Ghost in the Shell”? // Кто снял «Призрака в доспехах» 1995 года?
Мамору Осії / Mamoru Oshii / Мамору Осии; Кацухіро Отомо / Katsuhiro Otomo / Кацухиро Отомо; Хідеакі Анно / Hideaki Anno / Хидэаки Анно; Сін’їтіро Ватанабе / Shinichiro Watanabe / Синъитиро Ватанабэ`],
  ai: [`
Як називають упевнено вигадані ШІ факти? // What do we call facts an AI confidently makes up? // Как называют уверенно выдуманные ИИ факты?
Галюцинації / Hallucinations / Галлюцинации; Ітерації / Iterations / Итерации; Ембединги / Embeddings / Эмбеддинги; Токени / Tokens / Токены
Хто запропонував «гру в імітацію» для перевірки мислення машин? // Who proposed the “imitation game” to test machine thinking? // Кто предложил «игру в имитацию» для проверки мышления машин?
Алан Тюрінг / Alan Turing / Алан Тьюринг; Джон фон Нейман / John von Neumann / Джон фон Нейман; Ада Лавлейс / Ada Lovelace / Ада Лавлейс; Клод Шеннон / Claude Shannon / Клод Шеннон
Яка компанія створила модель Claude? // Which company created the Claude model? // Какая компания создала модель Claude?
Anthropic; OpenAI; Microsoft; Google
Як називають відео, де ШІ підмінив обличчя? // What is a video with an AI-swapped face called? // Как называют видео, где ИИ подменил лицо?
Дипфейк / Deepfake / Дипфейк; Фішинг / Phishing / Фишинг; Спам / Spam / Спам; Стрим / Stream / Стрим
Що з цього генерує зображення за описом? // Which of these generates images from text? // Что из этого генерирует изображения по описанию?
Midjourney; Stockfish; Shazam; Wolfram Alpha`, `
Яку архітектуру описала стаття Attention Is All You Need? // Which architecture did “Attention Is All You Need” introduce? // Какую архитектуру описала статья Attention Is All You Need?
Трансформер / Transformer / Трансформер; Перцептрон / Perceptron / Перцептрон; Згорткову мережу / Convolutional network / Свёрточную сеть; Дерево рішень / Decision tree / Дерево решений
Яка програма 2016 року перемогла Лі Седоля в го? // Which program beat Lee Sedol at Go in 2016? // Какая программа в 2016 году победила Ли Седоля в го?
AlphaGo; Deep Blue; Watson; Stockfish
Як називають надмірну підгонку моделі під навчальні дані? // What is it called when a model fits its training data too closely? // Как называют чрезмерную подгонку модели под обучающие данные?
Перенавчання / Overfitting / Переобучение; Квантування / Quantisation / Квантование; Токенізація / Tokenisation / Токенизация; Дистиляція / Distillation / Дистилляция
Що передбачає AlphaFold? // What does AlphaFold predict? // Что предсказывает AlphaFold?
Структуру білків / Protein structures / Структуру белков; Погоду / Weather / Погоду; Ходи в шахах / Chess moves / Ходы в шахматах; Землетруси / Earthquakes / Землетрясения
Що означає літера G у GPT? // What does the G in GPT stand for? // Что означает буква G в GPT?
Generative; General; Global; Graph`, `
Хто запропонував термін «штучний інтелект»? // Who coined the term “artificial intelligence”? // Кто предложил термин «искусственный интеллект»?
Джон Маккарті / John McCarthy / Джон Маккарти; Марвін Мінскі / Marvin Minsky / Марвин Минский; Алан Тюрінг / Alan Turing / Алан Тьюринг; Норберт Вінер / Norbert Wiener / Норберт Винер
Яка функція активації дорівнює max(0, x)? // Which activation function equals max(0, x)? // Какая функция активации равна max(0, x)?
ReLU; Sigmoid; Tanh; Softmax
Яка мережа перемогла в конкурсі ImageNet 2012 року? // Which network won the ImageNet challenge in 2012? // Какая сеть победила в конкурсе ImageNet в 2012 году?
AlexNet; ResNet; VGG; LeNet
Як називається навчання через винагороди та штрафи? // What is learning through rewards and penalties called? // Как называется обучение через награды и штрафы?
З підкріпленням / Reinforcement learning / С подкреплением; З учителем / Supervised learning / С учителем; Без учителя / Unsupervised learning / Без учителя; Перенесенням / Transfer learning / Переносом
Середнім гармонійним чого є F1-міра? // F1 score is the harmonic mean of what? // Средним гармоническим чего является F1-мера?
Влучності й повноти / Precision and recall / Точности и полноты; Чутливості й специфічності / Sensitivity and specificity / Чувствительности и специфичности; Зсуву й дисперсії / Bias and variance / Смещения и дисперсии; Помилок двох класів / Errors of two classes / Ошибок двух классов`],
}

export interface QuizItem {cat: CatId; level: number; rows: [string[], string[], string[]]} // uk, en, ru

const three = (s: string, by: string): [string, string, string] => {
  const p = s.split(by).map(x => x.trim())
  if (p.length === 1) return [p[0], p[0], p[0]]
  if (p.length !== 3) throw new Error(`Очікували три мови: ${s}`)
  return p as [string, string, string]
}

/** Розбирає блок тексту на питання трьома мовами: uk, en, ru. */
export function rowsOf(block: string): QuizItem['rows'][] {
  const lines = block.trim().split('\n')
  return Array.from({length: lines.length / 2}, (_, i) => {
    const parts = [three(lines[i * 2], ' // '), ...lines[i * 2 + 1].split('; ').map(o => three(o, ' / '))]
    if (parts.length !== 5) throw new Error(`Треба чотири варіанти: ${lines[i * 2]}`)
    return [0, 1, 2].map(k => parts.map(p => p[k])) as QuizItem['rows']
  })
}

export const quiz: QuizItem[] = (Object.keys(text) as CatId[]).flatMap(cat =>
  text[cat].flatMap((block, l) => rowsOf(block).map(rows => ({cat, level: l + 1, rows}))))
