import {rowsOf} from './quiz'

/**
 * Питання «Ймовірності» за трьома рівнями. Формат як у quiz.ts, але варіанти йдуть за місцями:
 * від найправильнішого до найменш правильного. Варіанти добираємо близькі, без очевидного фаворита,
 * але так, щоб перші два місця не залежали від джерела чи року.
 */
const text = [`
Де живе найбільше людей? // Where do the most people live? // Где живёт больше всего людей?
Бангладеш / Bangladesh / Бангладеш; Росія / Russia / Россия; Мексика / Mexico / Мексика; Японія / Japan / Япония
Населення якої країни найбільше? // Which country has the largest population? // Население какой страны самое большое?
Нідерланди / Netherlands / Нидерланды; Бельгія / Belgium / Бельгия; Швеція / Sweden / Швеция; Австрія / Austria / Австрия
Хто з цих котячих найважчий? // Which of these big cats is the heaviest? // Кто из этих кошачьих самый тяжёлый?
Тигр / Tiger / Тигр; Лев / Lion / Лев; Ягуар / Jaguar / Ягуар; Пума / Cougar / Пума
Хто з них важить найбільше? // Which of them weighs the most? // Кто из них весит больше всех?
Африканський слон / African elephant / Африканский слон; Азійський слон / Asian elephant / Азиатский слон; Білий носоріг / White rhino / Белый носорог; Бегемот / Hippo / Бегемот
У якій грі найбільше гравців однієї команди на полі? // Which game has the most players per team on the field? // В какой игре больше всего игроков одной команды на поле?
Футбол / Football (soccer) / Футбол; Бейсбол / Baseball / Бейсбол; Гандбол / Handball / Гандбол; Волейбол / Volleyball / Волейбол
Який м’яч найбільший? // Which ball is the largest? // Какой мяч самый большой?
Баскетбольний / Basketball / Баскетбольный; Футбольний / Football (soccer) / Футбольный; Волейбольний / Volleyball / Волейбольный; Гандбольний / Handball / Гандбольный
Що запустили найраніше? // Which was launched first? // Что запустили раньше всего?
Wikipedia; Facebook; YouTube; Twitter
Що збудували найраніше? // Which was built first? // Что построили раньше всего?
Парфенон / Parthenon / Парфенон; Колізей / Colosseum / Колизей; Собор Святої Софії в Стамбулі / Hagia Sophia in Istanbul / Собор Святой Софии в Стамбуле; Нотр-Дам / Notre-Dame / Нотр-Дам
Який мультфільм Disney вийшов найраніше? // Which Disney film came out first? // Какой мультфильм Disney вышел раньше всего?
«Білосніжка» / Snow White / «Белоснежка»; «Бембі» / Bambi / «Бэмби»; «Попелюшка» / Cinderella / «Золушка»; «Русалонька» / The Little Mermaid / «Русалочка»
Яка консоль вийшла найраніше? // Which console came out first? // Какая консоль вышла раньше всех?
PlayStation; Nintendo 64; PlayStation 2; Xbox
Яке місто найдалі від Києва? // Which city is farthest from Kyiv? // Какой город дальше всего от Киева?
Лісабон / Lisbon / Лиссабон; Мадрид / Madrid / Мадрид; Париж / Paris / Париж; Рим / Rome / Рим
У якому фрукті найбільше цукру на 100 грамів? // Which fruit has the most sugar per 100 grams? // В каком фрукте больше всего сахара на 100 граммов?
Виноград / Grapes / Виноград; Банан / Banana / Банан; Яблуко / Apple / Яблоко; Полуниця / Strawberry / Клубника
Яка планета найбільша за діаметром? // Which planet has the largest diameter? // Какая планета самая большая по диаметру?
Уран / Uranus / Уран; Нептун / Neptune / Нептун; Земля / Earth / Земля; Венера / Venus / Венера
Що сталося найраніше? // Which happened first? // Что произошло раньше всего?
Запуск першого супутника / First satellite launched / Запуск первого спутника; Перша людина в космосі / First human in space / Первый человек в космосе; Висадка на Місяць / Moon landing / Высадка на Луну; Перший політ шатла / First shuttle flight / Первый полёт шаттла
Що запатентували чи випробували найраніше? // Which was patented or first tested earliest? // Что запатентовали или испытали раньше всего?
Телефон Белла / Bell’s telephone / Телефон Белла; Лампа Едісона / Edison’s light bulb / Лампа Эдисона; Кінескоп Едісона / Edison’s Kinetoscope / Кинетоскоп Эдисона; Літак братів Райт / The Wright brothers’ plane / Самолёт братьев Райт
Яка країна найбільша за площею? // Which country is the largest by area? // Какая страна самая большая по площади?
Іспанія / Spain / Испания; Швеція / Sweden / Швеция; Німеччина / Germany / Германия; Італія / Italy / Италия
Яка з цих країн займає найбільшу площу? // Which of these countries covers the largest area? // Какая из этих стран занимает наибольшую площадь?
Бразилія / Brazil / Бразилия; Австралія / Australia / Австралия; Індія / India / Индия; Аргентина / Argentina / Аргентина
Яка з цих країн Африки найнаселеніша? // Which of these African countries is the most populous? // Какая из этих стран Африки самая населённая?
Ефіопія / Ethiopia / Эфиопия; Єгипет / Egypt / Египет; Танзанія / Tanzania / Танзания; Кенія / Kenya / Кения
Який застосунок для спілкування з’явився найраніше? // Which messaging app appeared first? // Какое приложение для общения появилось раньше всех?
Skype; WhatsApp; Viber; Telegram
Яке місто найпівнічніше? // Which city is the northernmost? // Какой город самый северный?
Київ / Kyiv / Киев; Париж / Paris / Париж; Рим / Rome / Рим; Афіни / Athens / Афины
Який мультфільм вийшов найраніше? // Which animated film came out first? // Какой мультфильм вышел раньше всех?
«Шрек» / Shrek / «Шрек»; «У пошуках Немо» / Finding Nemo / «В поисках Немо»; «Рататуй» / Ratatouille / «Рататуй»; «Угору» / Up / «Вверх»
Яка з цих ігор вийшла найраніше? // Which of these games was released first? // Какая из этих игр вышла раньше всех?
Minecraft; Fortnite; Among Us; Elden Ring
Який птах найважчий? // Which bird is the heaviest? // Какая птица самая тяжёлая?
Страус / Ostrich / Страус; Ему / Emu / Эму; Лебідь-шипун / Mute swan / Лебедь-шипун; Білоголовий орлан / Bald eagle / Белоголовый орлан
Де найбільша частка води? // Which has the highest water content? // Где самая большая доля воды?
Огірок / Cucumber / Огурец; Кавун / Watermelon / Арбуз; Апельсин / Orange / Апельсин; Банан / Banana / Банан
Який інструмент звучить найнижче? // Which instrument sounds the lowest? // Какой инструмент звучит ниже всех?
Контрабас / Double bass / Контрабас; Віолончель / Cello / Виолончель; Альт / Viola / Альт; Скрипка / Violin / Скрипка
Що винайшли найраніше? // Which was invented first? // Что изобрели раньше всего?
Паровоз / Steam locomotive / Паровоз; Дрезина Дреза, предок велосипеда / Draisine, the first bicycle / Дрезина Дреза, предок велосипеда; Автомобіль Бенца / Benz’s car / Автомобиль Бенца; Літак / Aeroplane / Самолёт
Яка планета обертається навколо Сонця найдовше? // Which planet takes the longest to orbit the Sun? // Какая планета дольше всех обращается вокруг Солнца?
Уран / Uranus / Уран; Сатурн / Saturn / Сатурн; Юпітер / Jupiter / Юпитер; Марс / Mars / Марс`, `
Яка гора найвища? // Which mountain is the highest? // Какая гора самая высокая?
Аконкагуа / Aconcagua / Аконкагуа; Деналі / Denali / Денали; Кіліманджаро / Kilimanjaro / Килиманджаро; Ельбрус / Elbrus / Эльбрус
У якому місті живе найбільше людей у міських межах, без передмість? // Which city has the most people within city limits, without suburbs? // В каком городе живёт больше всего людей в городской черте, без пригородов?
Берлін / Berlin / Берлин; Мадрид / Madrid / Мадрид; Рим / Rome / Рим; Париж / Paris / Париж
Де звук поширюється найшвидше? // Where does sound travel the fastest? // Где звук распространяется быстрее всего?
У сталі / In steel / В стали; У воді / In water / В воде; У гелії / In helium / В гелии; У повітрі / In air / В воздухе
Яка мова рідна для найбільшої кількості людей? // Which language has the most native speakers? // Какой язык родной для наибольшего числа людей?
Іспанська / Spanish / Испанский; Англійська / English / Английский; Гінді / Hindi / Хинди; Португальська / Portuguese / Португальский
Який острів найбільший? // Which island is the largest? // Какой остров самый большой?
Суматра / Sumatra / Суматра; Хонсю / Honshu / Хонсю; Південний острів Нової Зеландії / South Island, New Zealand / Южный остров Новой Зеландии; Куба / Cuba / Куба
Яка європейська річка найдовша? // Which European river is the longest? // Какая европейская река самая длинная?
Волга / Volga / Волга; Дунай / Danube / Дунай; Дніпро / Dnipro / Днепр; Рейн / Rhine / Рейн
Який водоспад найвищий? // Which waterfall is the tallest? // Какой водопад самый высокий?
Вікторія / Victoria Falls / Виктория; Ігуасу / Iguazu / Игуасу; Ніагара / Niagara / Ниагара; Рейнський / Rhine Falls / Рейнский
Де найбільше білка на 100 грамів? // Which has the most protein per 100 grams? // Где больше всего белка на 100 граммов?
Арахіс / Peanuts / Арахис; Мигдаль / Almonds / Миндаль; Фундук / Hazelnuts / Фундук; Пекан / Pecans / Пекан
Хто виношує дитинча найдовше? // Which carries its young the longest? // Кто дольше всех вынашивает детёныша?
Слон / Elephant / Слон; Жираф / Giraffe / Жираф; Кінь / Horse / Лошадь; Горила / Gorilla / Горилла
Який фільм вийшов найраніше? // Which film came out first? // Какой фильм вышел раньше всего?
«Щелепи» / Jaws / «Челюсти»; «Зоряні війни» / Star Wars / «Звёздные войны»; «Чужий» / Alien / «Чужой»; «Термінатор» / The Terminator / «Терминатор»
Яка гра вийшла найраніше? // Which game came out first? // Какая игра вышла раньше всего?
Half-Life; GTA III; World of Warcraft; Portal
Хто з композиторів народився найраніше? // Which composer was born first? // Кто из композиторов родился раньше всех?
Бах / Bach / Бах; Моцарт / Mozart / Моцарт; Бетховен / Beethoven / Бетховен; Шопен / Chopin / Шопен
Який метал має найбільшу густину? // Which metal is the densest? // Какой металл имеет наибольшую плотность?
Золото / Gold / Золото; Ртуть / Mercury / Ртуть; Свинець / Lead / Свинец; Мідь / Copper / Медь
З якою кількістю країн межує: де сусідів найбільше? // Which country borders the most other countries? // У какой страны больше всего соседей?
Німеччина / Germany / Германия; Австрія / Austria / Австрия; Україна / Ukraine / Украина; Чехія / Czechia / Чехия
На якій планеті один оберт навколо осі найдовший? // Which planet takes the longest to rotate once? // На какой планете один оборот вокруг оси самый долгий?
Венера / Venus / Венера; Меркурій / Mercury / Меркурий; Марс / Mars / Марс; Юпітер / Jupiter / Юпитер
Що відкрили найраніше? // Which was opened first? // Что открыли раньше всего?
Статуя Свободи / Statue of Liberty / Статуя Свободы; Ейфелева вежа / Eiffel Tower / Эйфелева башня; Тауерський міст / Tower Bridge / Тауэрский мост; Міст Золоті Ворота / Golden Gate Bridge / Мост Золотые Ворота
Яка пустеля найбільша? // Which desert is the largest? // Какая пустыня самая большая?
Аравійська / Arabian / Аравийская; Гобі / Gobi / Гоби; Калахарі / Kalahari / Калахари; Атакама / Atacama / Атакама
Якого елемента в тілі людини найбільше за масою? // Which element makes up most of the human body by mass? // Какого элемента в теле человека больше всего по массе?
Кисень / Oxygen / Кислород; Вуглець / Carbon / Углерод; Водень / Hydrogen / Водород; Азот / Nitrogen / Азот
Яка альпійська вершина найвища? // Which Alpine peak is the highest? // Какая альпийская вершина самая высокая?
Монблан / Mont Blanc / Монблан; Маттергорн / Matterhorn / Маттерхорн; Ґросґлокнер / Grossglockner / Гросглокнер; Цугшпітце / Zugspitze / Цугшпитце
Яке море найсолоніше? // Which sea is the saltiest? // Какое море самое солёное?
Червоне / Red Sea / Красное; Середземне / Mediterranean / Средиземное; Чорне / Black Sea / Чёрное; Балтійське / Baltic Sea / Балтийское
На якій планеті найсильніше тяжіння? // Which planet has the strongest gravity? // На какой планете самое сильное притяжение?
Юпітер / Jupiter / Юпитер; Нептун / Neptune / Нептун; Земля / Earth / Земля; Марс / Mars / Марс
У якому штаті США найбільше жителів? // Which US state has the most residents? // В каком штате США больше всего жителей?
Каліфорнія / California / Калифорния; Техас / Texas / Техас; Флорида / Florida / Флорида; Нью-Йорк / New York / Нью-Йорк
Хто з художників народився найраніше? // Which artist was born first? // Кто из художников родился раньше всех?
Леонардо да Вінчі / Leonardo da Vinci / Леонардо да Винчи; Рембрандт / Rembrandt / Рембрандт; Ван Гог / Van Gogh / Ван Гог; Пікассо / Picasso / Пикассо
Хто з учених народився найраніше? // Which scientist was born first? // Кто из учёных родился раньше всех?
Коперник / Copernicus / Коперник; Галілей / Galileo / Галилей; Ньютон / Newton / Ньютон; Дарвін / Darwin / Дарвин
Де найбільше вітаміну C на 100 грамів? // Which has the most vitamin C per 100 grams? // Где больше всего витамина C на 100 граммов?
Червоний солодкий перець / Red bell pepper / Красный сладкий перец; Ківі / Kiwi / Киви; Лимон / Lemon / Лимон; Яблуко / Apple / Яблоко
Який гурт заснували найраніше? // Which band was formed first? // Какую группу основали раньше всех?
The Beatles; Queen; Nirvana; Linkin Park
Який браузер з’явився найраніше? // Which browser appeared first? // Какой браузер появился раньше всех?
Internet Explorer; Safari; Firefox; Chrome
У кого найбільше постійних зубів? // Which has the most permanent teeth? // У кого больше всего постоянных зубов?
Собака / Dog / Собака; Людина / Human / Человек; Кішка / Cat / Кошка; Миша / Mouse / Мышь
Якого елемента в земній корі найбільше за масою? // Which element makes up most of Earth’s crust by mass? // Какого элемента в земной коре больше всего по массе?
Кисень / Oxygen / Кислород; Кремній / Silicon / Кремний; Алюміній / Aluminium / Алюминий; Залізо / Iron / Железо`, `
Яка вершина найвища? // Which peak is the highest? // Какая вершина самая высокая?
К2 / K2 / К2; Канченджанга / Kangchenjunga / Канченджанга; Лхоцзе / Lhotse / Лхоцзе; Макалу / Makalu / Макалу
Яка держава має найбільшу територію? // Which state has the largest territory? // Какое государство имеет самую большую территорию?
Казахстан / Kazakhstan / Казахстан; Алжир / Algeria / Алжир; ДР Конго / DR Congo / ДР Конго; Саудівська Аравія / Saudi Arabia / Саудовская Аравия
Який із цих островів має найбільшу площу? // Which of these islands has the largest area? // Какой из этих островов имеет наибольшую площадь?
Нова Гвінея / New Guinea / Новая Гвинея; Борнео / Borneo / Борнео; Мадагаскар / Madagascar / Мадагаскар; Баффінова Земля / Baffin Island / Баффинова Земля
Який супутник найбільший за діаметром? // Which moon has the largest diameter? // Какой спутник самый большой по диаметру?
Ганімед / Ganymede / Ганимед; Титан / Titan / Титан; Каллісто / Callisto / Каллисто; Іо / Io / Ио
Який метал плавиться за найвищої температури? // Which metal has the highest melting point? // Какой металл плавится при самой высокой температуре?
Залізо / Iron / Железо; Мідь / Copper / Медь; Золото / Gold / Золото; Срібло / Silver / Серебро
Яка кістка людини найдовша? // Which human bone is the longest? // Какая кость человека самая длинная?
Стегнова / Femur / Бедренная; Великогомілкова / Tibia / Большеберцовая; Малогомілкова / Fibula / Малоберцовая; Плечова / Humerus / Плечевая
Яка столиця найпівнічніша? // Which capital is the northernmost? // Какая столица самая северная?
Рейк’явік / Reykjavik / Рейкьявик; Гельсінкі / Helsinki / Хельсинки; Осло / Oslo / Осло; Таллінн / Tallinn / Таллин
Який університет найстаріший? // Which university is the oldest? // Какой университет самый старый?
Болонський / Bologna / Болонский; Оксфордський / Oxford / Оксфордский; Кембриджський / Cambridge / Кембриджский; Карлів у Празі / Charles in Prague / Карлов в Праге
Яка мова програмування з’явилася найраніше? // Which programming language appeared first? // Какой язык программирования появился раньше всех?
C; C++; Python; Java
Яку компанію заснували найраніше? // Which company was founded first? // Какую компанию основали раньше всех?
Nintendo; LEGO; Samsung; Microsoft
Який аніме-серіал почали показувати найраніше? // Which anime series started airing first? // Какой аниме-сериал начали показывать раньше всех?
Dragon Ball; «Покемон» / Pokémon / «Покемон»; One Piece; «Наруто» / Naruto / «Наруто»
Який роман видали найраніше? // Which novel was published first? // Какой роман издали раньше всех?
«Три мушкетери» / The Three Musketeers / «Три мушкетёра»; «Мобі Дік» / Moby-Dick / «Моби Дик»; «Аліса в Країні Див» / Alice in Wonderland / «Алиса в Стране чудес»; «Дракула» / Dracula / «Дракула»
Який хмарочос найвищий? // Which skyscraper is the tallest? // Какой небоскрёб самый высокий?
Шанхайська вежа / Shanghai Tower / Шанхайская башня; Абрадж аль-Бейт у Мецці / Abraj Al-Bait in Mecca / Абрадж аль-Бейт в Мекке; One World Trade Center; Тайбей 101 / Taipei 101 / Тайбэй 101
Яке озеро найбільше за площею? // Which lake is the largest by area? // Какое озеро самое большое по площади?
Верхнє / Superior / Верхнее; Вікторія / Victoria / Виктория; Байкал / Baikal / Байкал; Онтаріо / Ontario / Онтарио
Яка зоря найяскравіша на нічному небі? // Which star is the brightest in the night sky? // Какая звезда самая яркая на ночном небе?
Сіріус / Sirius / Сириус; Канопус / Canopus / Канопус; Арктур / Arcturus / Арктур; Бетельгейзе / Betelgeuse / Бетельгейзе
Де найбільше калорій на 100 грамів? // Which has the most calories per 100 grams? // Где больше всего калорий на 100 граммов?
Соняшникова олія / Sunflower oil / Подсолнечное масло; Вершкове масло / Butter / Сливочное масло; Волоські горіхи / Walnuts / Грецкие орехи; Молочний шоколад / Milk chocolate / Молочный шоколад
Який восьмитисячник найвищий? // Which of these eight-thousanders is the highest? // Какой восьмитысячник самый высокий?
Чо-Ойю / Cho Oyu / Чо-Ойю; Дхаулаґірі / Dhaulagiri / Дхаулагири; Аннапурна / Annapurna / Аннапурна; Шишабангма / Shishapangma / Шишабангма
Яке озеро найглибше? // Which lake is the deepest? // Какое озеро самое глубокое?
Байкал / Baikal / Байкал; Танганьїка / Tanganyika / Танганьика; Малаві / Malawi / Малави; Верхнє / Superior / Верхнее
У якої країни найбільша територія? // Which country has the most land? // У какой страны самая большая территория?
Перу / Peru / Перу; Ангола / Angola / Ангола; Колумбія / Colombia / Колумбия; Ефіопія / Ethiopia / Эфиопия
Який метал найкраще проводить струм? // Which of these metals conducts electricity best? // Какой из этих металлов лучше всего проводит ток?
Мідь / Copper / Медь; Золото / Gold / Золото; Алюміній / Aluminium / Алюминий; Залізо / Iron / Железо
Якого елемента найбільше у Всесвіті за масою? // Which element is the most abundant in the Universe by mass? // Какого элемента больше всего во Вселенной по массе?
Водень / Hydrogen / Водород; Гелій / Helium / Гелий; Кисень / Oxygen / Кислород; Залізо / Iron / Железо
Яка імперія припинила існування найраніше? // Which empire ended first? // Какая империя прекратила существование раньше всех?
Західна Римська / Western Roman / Западная Римская; Візантійська / Byzantine / Византийская; Британська / British / Британская; Османська / Ottoman / Османская
Який фантастичний роман видали найраніше? // Which sci-fi novel was published first? // Какой фантастический роман издали раньше всех?
«20 000 льє під водою» / Twenty Thousand Leagues Under the Seas / «20 000 льё под водой»; «Машина часу» / The Time Machine / «Машина времени»; «Дюна» / Dune / «Дюна»; «Нейромант» / Neuromancer / «Нейромант»
Який апарат запустили найраніше? // Which spacecraft was launched first? // Какой аппарат запустили раньше всех?
«Піонер-10» / Pioneer 10 / «Пионер-10»; «Вояджер-2» / Voyager 2 / «Вояджер-2»; «Вояджер-1» / Voyager 1 / «Вояджер-1»; «Кассіні» / Cassini / «Кассини»
У клітинах кого найбільше хромосом? // Whose cells have the most chromosomes? // В клетках кого больше всего хромосом?
Собака / Dog / Собака; Кінь / Horse / Лошадь; Людина / Human / Человек; Кішка / Cat / Кошка
Що кипить за найвищої температури? // Which boils at the highest temperature? // Что кипит при самой высокой температуре?
Вода / Water / Вода; Етанол / Ethanol / Этанол; Ацетон / Acetone / Ацетон; Діетиловий ефір / Diethyl ether / Диэтиловый эфир
Яка зоря найближча до нас? // Which star is closest to us? // Какая звезда ближе всего к нам?
Сіріус / Sirius / Сириус; Проціон / Procyon / Процион; Вега / Vega / Вега; Арктур / Arcturus / Арктур`]

export const rankedItems = text.flatMap((block, l) => rowsOf(block).map(rows => ({level: l + 1, rows})))
