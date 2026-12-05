/**
 * @module src/data/ingredientsData.ts
 * @description Shared reusable EAEU active ingredient visual registry covering all 17 4Life formulas.
 * Only genuine active bio-components (peptides, botanicals, minerals, probiotics) are registered here —
 * capsule shells and neutral stabilizers remain strictly in the full EAEU label disclosure.
 */

import cellularMacroImg from "@/assets/images/cellular_macro_obsidian_1795192950822.jpg";
import ultrafactorColostrumImg from "@/assets/images/ingredient_ultrafactor_colostrum_1795916225507.jpg";
import adaptogenMushroomsImg from "@/assets/images/biotech_immune_caustics_1795234146065.jpg";
import botanicalTurmericTeaImg from "@/assets/images/utah_cgmp_laboratory_1795192951687.jpg";
import ovofactorGoldenImg from "@/assets/images/tf_classic_macro_colostrum_1795916224720.jpg";
import peptidePowderImg from "@/assets/images/products_hero_obsidian_lab_1795409513409.jpg";
import superfruitsAntioxidantImg from "@/assets/images/showcase_immune_optics_1795221771793.jpg";
import synergyAtelierImg from "@/assets/images/synergy_molecular_atelier_1795409513088.jpg";

export interface IngredientLibraryEntry {
  readonly id: string;
  readonly name: string;
  readonly subtitle: string;
  readonly image: string;
  readonly origin: string;
}

export interface ProductIngredientView {
  readonly id: string;
  readonly name: string;
  readonly subtitle: string;
  readonly image: string;
  readonly origin: string;
  readonly dosage: string;
  readonly role: string;
}

interface ProductIngredientRef {
  readonly ingredientId: keyof typeof INGREDIENTS_LIBRARY;
  readonly dosage: string;
  readonly role: string;
  readonly nameOverride?: string;
  readonly subtitleOverride?: string;
  readonly originOverride?: string;
}

export const INGREDIENTS_LIBRARY = {
  "ultrafactor-xf": {
    id: "ultrafactor-xf",
    name: "УльтраФактор XF",
    subtitle: "Пептидный концентрат коровьего молозива",
    image: ultrafactorColostrumImg,
    origin: "Ультрафильтрация 4Life · США",
  },
  ovofactor: {
    id: "ovofactor",
    name: "ОвоФактор",
    subtitle: "Концентрат пептидов желтка куриного яйца",
    image: ovofactorGoldenImg,
    origin: "Запатентованная экстракция · США",
  },
  "trifactor-matrix": {
    id: "trifactor-matrix",
    name: "4Life Трай-Фактор",
    subtitle: "Двойной концентрат молозива и желтка",
    image: ovofactorGoldenImg,
    origin: "Патенты 4Life · США",
  },
  "cordyceps-shiitake": {
    id: "cordyceps-shiitake",
    name: "Кордицепс и шиитаке",
    subtitle: "Экстракты адаптогенных грибов",
    image: adaptogenMushroomsImg,
    origin: "Комплекс «Кордивант»",
  },
  "maitake-aloe": {
    id: "maitake-aloe",
    name: "Майтаке и алоэ",
    subtitle: "Полисахариды и растительные фитостеролы",
    image: botanicalTurmericTeaImg,
    origin: "Комплекс «Кордивант»",
  },
  "zinc-mineral": {
    id: "zinc-mineral",
    name: "Цинк",
    subtitle: "Биодоступный микроэлемент",
    image: cellularMacroImg,
    origin: "Поддержка клеточного звена",
  },
  "green-tea-broccoli": {
    id: "green-tea-broccoli",
    name: "Зелёный чай и брокколи",
    subtitle: "Полифенолы и растительные сульфорафаны",
    image: botanicalTurmericTeaImg,
    origin: "Растительный концентрат ЕАЭС",
  },
  "turmeric-coffee": {
    id: "turmeric-coffee",
    name: "Куркума и зелёный кофе",
    subtitle: "Адаптогенные антиоксидантные экстракты",
    image: adaptogenMushroomsImg,
    origin: "Стандартизированные экстракты",
  },
  "acai-blueberry": {
    id: "acai-blueberry",
    name: "Асаи и черника",
    subtitle: "Концентрированные ягодные антоцианы",
    image: superfruitsAntioxidantImg,
    origin: "Смесь суперфруктов РиоВида",
  },
  "pomegranate-elderberry": {
    id: "pomegranate-elderberry",
    name: "Гранат и чёрная бузина",
    subtitle: "Натуральные соки и полифенолы",
    image: superfruitsAntioxidantImg,
    origin: "Антиоксидантная матрица",
  },
  "vitamin-c": {
    id: "vitamin-c",
    name: "Витамин C",
    subtitle: "Аскорбиновая кислота",
    image: cellularMacroImg,
    origin: "Антиоксидантная защита",
  },
  "hydrolyzed-protein": {
    id: "hydrolyzed-protein",
    name: "Гидролизованный белок",
    subtitle: "Пептиды сывороточного и яичного протеина",
    image: peptidePowderImg,
    origin: "Коэффициент усвояемости 0,96",
  },
  "citrus-synephrine": {
    id: "citrus-synephrine",
    name: "Цитрусовые биофлавоноиды",
    subtitle: "Стандартизированный экстракт цитрусовых",
    image: botanicalTurmericTeaImg,
    origin: "Термогенная матрица Бёрн",
  },
  "coleus-irvingia": {
    id: "coleus-irvingia",
    name: "Колеус и ирвингия",
    subtitle: "Растительные экстракты корня и семян",
    image: adaptogenMushroomsImg,
    origin: "Поддержка обмена веществ",
  },
  "cayenne-ginger": {
    id: "cayenne-ginger",
    name: "Кайенский перец и имбирь",
    subtitle: "Экстракт плодов и масло корня имбиря",
    image: superfruitsAntioxidantImg,
    origin: "Активный тонус и теплообмен",
  },
  "l-citrulline": {
    id: "l-citrulline",
    name: "L-цитруллин",
    subtitle: "Аминокислота для сосудистого тонуса",
    image: peptidePowderImg,
    origin: "Синтез оксида азота",
  },
  "ginseng-root": {
    id: "ginseng-root",
    name: "Экстракт женьшеня",
    subtitle: "Классический растительный адаптоген",
    image: adaptogenMushroomsImg,
    origin: "Корень женьшеня обыкновенного",
  },
  "vitamin-d3": {
    id: "vitamin-d3",
    name: "Витамин D3",
    subtitle: "Холекальциферол",
    image: cellularMacroImg,
    origin: "Мышечный и общий ресурс",
  },
  coq10: {
    id: "coq10",
    name: "Коэнзим Q10",
    subtitle: "Клеточный энергообмен миокарда",
    image: cellularMacroImg,
    origin: "Антиоксидантная опора сердца",
  },
  "red-yeast-garlic": {
    id: "red-yeast-garlic",
    name: "Красный рис и чеснок",
    subtitle: "Экстракты для липидного баланса",
    image: superfruitsAntioxidantImg,
    origin: "Сосудистая фитоматрица",
  },
  "ginkgo-hawthorn": {
    id: "ginkgo-hawthorn",
    name: "Гинкго билоба и боярышник",
    subtitle: "Растительная поддержка микроциркуляции",
    image: botanicalTurmericTeaImg,
    origin: "Тонус сосудистой стенки",
  },
  "gymnema-pterocarpus": {
    id: "gymnema-pterocarpus",
    name: "Джимнема и птерокарпус",
    subtitle: "Растительные экстракты углеводного обмена",
    image: botanicalTurmericTeaImg,
    origin: "Фитокомплекс ГлюКоуч",
  },
  "alpha-lipoic": {
    id: "alpha-lipoic",
    name: "Альфа-липоевая кислота",
    subtitle: "Универсальный клеточный антиоксидант",
    image: synergyAtelierImg,
    origin: "Защита клеточных мембран",
  },
  "chromium-vanadium": {
    id: "chromium-vanadium",
    name: "Хром и ванадий",
    subtitle: "Микроэлементы метаболизма глюкозы",
    image: cellularMacroImg,
    origin: "Минеральный баланс",
  },
  "phosphatidylserine-choline": {
    id: "phosphatidylserine-choline",
    name: "Фосфатидилсерин и холин",
    subtitle: "Структурные нутриенты клеточных мембран",
    image: synergyAtelierImg,
    origin: "Поддержка нейронных связей",
  },
  "flax-clover": {
    id: "flax-clover",
    name: "Лён и красный клевер",
    subtitle: "Растительные лигнаны и фитоэстрогены",
    image: adaptogenMushroomsImg,
    origin: "Мягкий женский баланс",
  },
  "broccoli-indoles": {
    id: "broccoli-indoles",
    name: "Индолы брокколи",
    subtitle: "Порошок крестоцветных",
    image: botanicalTurmericTeaImg,
    origin: "Клеточное обновление",
  },
  "grape-green-tea": {
    id: "grape-green-tea",
    name: "Виноградная косточка и чай",
    subtitle: "Концентрат природных полифенолов",
    image: superfruitsAntioxidantImg,
    origin: "Антиоксидантная защита",
  },
  "milk-thistle": {
    id: "milk-thistle",
    name: "Расторопша (силимарин)",
    subtitle: "Экстракт плодов расторопши",
    image: adaptogenMushroomsImg,
    origin: "Опора клеток печени",
  },
  artichoke: {
    id: "artichoke",
    name: "Экстракт артишока",
    subtitle: "Листья артишока для комфорта ЖКТ",
    image: botanicalTurmericTeaImg,
    origin: "Пищеварительный ритм",
  },
  "dandelion-clover": {
    id: "dandelion-clover",
    name: "Одуванчик и клевер",
    subtitle: "Мягкий растительный сбор",
    image: superfruitsAntioxidantImg,
    origin: "Естественное очищение",
  },
  "probiotics-5": {
    id: "probiotics-5",
    name: "5 штаммов пробиотиков",
    subtitle: "Живые бифидо- и лактобактерии",
    image: synergyAtelierImg,
    origin: "Микробиом кишечника",
  },
  "prebiotics-3": {
    id: "prebiotics-3",
    name: "3 вида пребиотиков",
    subtitle: "ГОС, КОС и ФОС олигосахариды",
    image: peptidePowderImg,
    origin: "Питательная среда флоры",
  },
  microspheres: {
    id: "microspheres",
    name: "Защитные микросферы",
    subtitle: "Технология адресной доставки в кишечник",
    image: cellularMacroImg,
    origin: "Сохранность живых культур",
  },
  "fish-collagen": {
    id: "fish-collagen",
    name: "Рыбный коллаген I типа",
    subtitle: "Гидролизованные морские пептиды",
    image: peptidePowderImg,
    origin: "5 г чистого коллагена в саше",
  },
  "yerba-guarana": {
    id: "yerba-guarana",
    name: "Йерба мате и гуарана",
    subtitle: "Экстракты листьев падуба и семян гуараны",
    image: botanicalTurmericTeaImg,
    origin: "Природный ровный тонус",
  },
  "amino-triad": {
    id: "amino-triad",
    name: "L-глютамин, таурин, аргинин",
    subtitle: "Аминокислотный комплекс и изомальтулоза",
    image: peptidePowderImg,
    origin: "Концентрация и выносливость",
  },
} as const satisfies Record<string, IngredientLibraryEntry>;

const PRODUCT_INGREDIENT_MAP: Record<string, readonly ProductIngredientRef[]> = {
  "tf-classic": [
    {
      ingredientId: "ultrafactor-xf",
      dosage: "200\u00A0мг / капс.",
      role: "Бережная ультрафильтрация выделяет сигнальные пептиды молозива, отделяя их от крупного казеина и молочных жиров.",
      originOverride: "600\u00A0мг в суточной порции · технология 4Life",
    },
  ],
  "tf-trifactor": [
    {
      ingredientId: "ultrafactor-xf",
      dosage: "молозиво",
      role: "Концентрат пептидов коровьего молозива обучает иммунные клетки распознавать внешние факторы и удерживать спокойный баланс.",
      originOverride: "В составе 300\u00A0мг Трай-Фактора в 1\u00A0капсуле",
    },
    {
      ingredientId: "ovofactor",
      dosage: "желток",
      role: "Дополняет спектр иммунной информации пептидами из желтка куриного яйца для более точного и скоординированного отклика.",
      originOverride: "600\u00A0мг в суточной порции · патенты США",
    },
  ],
  "tf-plus": [
    {
      ingredientId: "trifactor-matrix",
      dosage: "100\u00A0мг / капс.",
      role: "Сигнальные пептиды молозива и желтка координируют работу клеточного звена иммунитета в период сезонных нагрузок.",
      originOverride: "300\u00A0мг в суточной порции",
    },
    {
      ingredientId: "cordyceps-shiitake",
      dosage: "«Кордивант»",
      role: "Полисахариды адаптогенных грибов поддерживают защитный резерв и общий тонус при высокой занятости.",
    },
    {
      ingredientId: "maitake-aloe",
      dosage: "фитоматрица",
      role: "Экстракты грифолы, листьев маслины и геля алоэ дополняют формулу природными антиоксидантами.",
    },
    {
      ingredientId: "zinc-mineral",
      dosage: "цинк метионин",
      role: "Органическая форма цинка участвует в делении и обновлении иммунных клеток каждый день.",
    },
  ],
  renuvo: [
    {
      ingredientId: "trifactor-matrix",
      dosage: "Трай-Фактор",
      role: "Поддерживает естественный иммунный ресурс организма при регулярном эмоциональном и физическом напряжении.",
    },
    {
      ingredientId: "green-tea-broccoli",
      dosage: "полифенолы",
      role: "Экстракты листьев зелёного чая и брокколи помогают клеткам сохранять устойчивость к окислительному стрессу.",
    },
    {
      ingredientId: "turmeric-coffee",
      dosage: "адаптогены",
      role: "Корень куркумы и зёрна зелёного кофе поддерживают ровное восстановление, работоспособность и ясность в течение дня.",
    },
    {
      ingredientId: "zinc-mineral",
      nameOverride: "Цинк и витамин D",
      subtitleOverride: "Микроэлементы клеточного ресурса",
      dosage: "глюконат + D",
      role: "Дополняют растительную матрицу базовой нутритивной опорой для обмена веществ и сезонного тонуса.",
      originOverride: "Формула ЕАЭС · 2 капсулы в день",
    },
  ],
  "riovida-burst": [
    {
      ingredientId: "trifactor-matrix",
      dosage: "Трай-Фактор",
      role: "Полная порция пептидов молозива и желтка в мягкой текстуре фруктового желе — удобно брать с собой.",
    },
    {
      ingredientId: "acai-blueberry",
      dosage: "антоцианы",
      role: "Ягоды асаи и черники насыщают рацион природными биофлавоноидами для защиты клеток от свободных радикалов.",
    },
    {
      ingredientId: "pomegranate-elderberry",
      dosage: "соки ягод",
      role: "Концентрированные соки граната, винограда и чёрной бузины придают насыщенный вкус и антиоксидантную плотность.",
    },
    {
      ingredientId: "vitamin-c",
      dosage: "50% сут. нормы",
      role: "Аскорбиновая кислота поддерживает естественный антиоксидантный барьер и ежедневный жизненный тонус.",
    },
  ],
  "protf-chocolate": [
    {
      ingredientId: "hydrolyzed-protein",
      dosage: "10\u00A0г / порция",
      role: "Низкомолекулярные пептиды сывороточного и яичного белка с 4\u00A0900\u00A0мг BCAA быстро усваиваются после тренировки и поддерживают чувство сытости.",
      originOverride: "70\u00A0ккал · без глютена и лактозы",
    },
    {
      ingredientId: "trifactor-matrix",
      dosage: "300\u00A0мг / порция",
      role: "Укрепляет иммунный ресурс в периоды регулярных физических нагрузок, дефицита калорий и активного восстановления.",
      originOverride: "600\u00A0мг в 2\u00A0порциях в день",
    },
  ],
  "protf-vanilla": [
    {
      ingredientId: "hydrolyzed-protein",
      dosage: "10\u00A0г / порция",
      role: "Высокогидролизованный белок молочной сыворотки и яичного белка с 4\u00A0900\u00A0мг BCAA для сохранения мышечной ткани и лёгкого перекуса.",
      originOverride: "65\u00A0ккал · без глютена и лактозы",
    },
    {
      ingredientId: "trifactor-matrix",
      dosage: "300\u00A0мг / порция",
      role: "Сочетает спортивное питание с пептидной поддержкой иммунной системы в одном ежедневном коктейле.",
      originOverride: "600\u00A0мг в 2\u00A0порциях в день",
    },
  ],
  burn: [
    {
      ingredientId: "citrus-synephrine",
      dosage: "цитрусовые",
      role: "Стандартизированный экстракт цитрусовых поддерживает естественный расход энергии и ровный рабочий тонус на тренировке.",
    },
    {
      ingredientId: "coleus-irvingia",
      nameOverride: "Колеус форсколии",
      subtitleOverride: "Экстракт корня с форсколином",
      dosage: "форсколин",
      role: "Растительный компонент для поддержки активного обмена веществ в сочетании с движением и рационом.",
    },
    {
      ingredientId: "green-tea-broccoli",
      nameOverride: "Ирвингия габонская",
      subtitleOverride: "Экстракт семян африканского манго",
      dosage: "контроль рациона",
      role: "Помогает легче придерживаться запланированного режима питания и сохранять комфорт между приёмами пищи.",
      originOverride: "Растительный экстракт",
    },
    {
      ingredientId: "cayenne-ginger",
      dosage: "термогенез",
      role: "Кайенский перец и масло корня имбиря мягко активируют микроциркуляцию и тепловой обмен.",
    },
  ],
  "transform-men": [
    {
      ingredientId: "l-citrulline",
      dosage: "аминокислота",
      role: "Участвует в естественной выработке оксида азота, поддерживая здоровое кровообращение и выносливость при нагрузках.",
    },
    {
      ingredientId: "ginseng-root",
      dosage: "адаптоген",
      role: "Корень женьшеня обыкновенного поддерживает мужской тонус, физическую активность и адаптацию к рабочему ритму.",
    },
    {
      ingredientId: "citrus-synephrine",
      nameOverride: "Цитрусовые биофлавоноиды",
      subtitleOverride: "Антиоксидантная поддержка сосудов",
      dosage: "флавоноиды",
      role: "Защищают клетки от окислительного напряжения и усиливают действие аминокислотной основы.",
      originOverride: "Растительный комплекс",
    },
    {
      ingredientId: "vitamin-d3",
      dosage: "холекальциферол",
      role: "Поддерживает мышечную силу, эндокринный баланс и общую жизненную энергию в течение года.",
    },
  ],
  cardio: [
    {
      ingredientId: "ovofactor",
      dosage: "50\u00A0мг / капс.",
      role: "Целевой концентрат пептидов яичного желтка разработан специально для поддержки сердечно-сосудистого звена.",
      originOverride: "200\u00A0мг в суточной порции",
    },
    {
      ingredientId: "coq10",
      dosage: "коэнзим Q10",
      role: "Участвует в клеточном энергообмене сердечной мышцы и поддерживает выносливость при ежедневных нагрузках.",
    },
    {
      ingredientId: "red-yeast-garlic",
      dosage: "фитоматрица",
      role: "Красный дрожжевой рис и экстракт чеснока помогают поддерживать здоровый липидный обмен и чистоту сосудов.",
    },
    {
      ingredientId: "ginkgo-hawthorn",
      dosage: "микроциркуляция",
      role: "Боярышник, гинкго билоба и магний с витаминами B6 и B12 поддерживают эластичность сосудов и ровный кровоток.",
    },
  ],
  glucoach: [
    {
      ingredientId: "trifactor-matrix",
      nameOverride: "4Life Трансфер Факторы",
      dosage: "50\u00A0мг / капс.",
      role: "Целевая пептидная основа поддерживает иммунный баланс и общее состояние эндокринной системы.",
      originOverride: "150\u00A0мг в суточной порции",
    },
    {
      ingredientId: "gymnema-pterocarpus",
      dosage: "фитоэкстракты",
      role: "Джимнема, птерокарпус, пажитник и момордика традиционно используются для поддержки ровного углеводного обмена.",
    },
    {
      ingredientId: "alpha-lipoic",
      dosage: "антиоксидант",
      role: "Альфа-липоевая кислота защищает клетки от окислительного стресса и участвует в энергетическом обмене.",
    },
    {
      ingredientId: "chromium-vanadium",
      dosage: "микроэлементы",
      role: "Хром и ванадий дополняют рацион минералами, необходимыми для стабильного метаболизма углеводов.",
    },
  ],
  recall: [
    {
      ingredientId: "trifactor-matrix",
      dosage: "33,3\u00A0мг / капс.",
      role: "Пептидная основа 4Life поддерживает защитный ресурс организма во время интенсивной умственной работы.",
    },
    {
      ingredientId: "phosphatidylserine-choline",
      dosage: "нейронутриенты",
      role: "Фосфатидилсерин и холин входят в состав клеточных мембран нервной системы, поддерживая ясность памяти и фокус.",
    },
    {
      ingredientId: "ginkgo-hawthorn",
      nameOverride: "Гинкго билоба и женьшень",
      subtitleOverride: "Кровообращение и концентрация",
      dosage: "фитотоники",
      role: "Поддерживают микроциркуляцию и устойчивую скорость мышления в насыщенные рабочие дни.",
      originOverride: "Стандартизированные экстракты",
    },
    {
      ingredientId: "grape-green-tea",
      nameOverride: "Зелёный чай и биофлавоноиды",
      subtitleOverride: "Антиоксидантная защита клеток",
      dosage: "полифенолы",
      role: "Экстракты зелёного чая, куркумы и виноградных косточек защищают нейроны от окислительной нагрузки.",
      originOverride: "Антиоксидантный комплекс",
    },
  ],
  bellevie: [
    {
      ingredientId: "trifactor-matrix",
      nameOverride: "4Life Трансфер Факторы",
      dosage: "50\u00A0мг / капс.",
      role: "Пептидная поддержка иммунной системы, адаптированная под особенности женского организма.",
      originOverride: "100\u00A0мг в суточной порции",
    },
    {
      ingredientId: "flax-clover",
      dosage: "фитоэстрогены",
      role: "Экстракты семян льна, красного клевера и пуерарии мягко поддерживают естественное гормональное равновесие.",
    },
    {
      ingredientId: "broccoli-indoles",
      dosage: "индолы",
      role: "Концентрат брокколи участвует в физиологическом обновлении клеток и естественных процессах очищения.",
    },
    {
      ingredientId: "grape-green-tea",
      dosage: "антиоксиданты",
      role: "Экстракты зелёного чая и виноградных косточек помогают сохранять клеточный ресурс и тонус тканей.",
    },
  ],
  "super-detox": [
    {
      ingredientId: "milk-thistle",
      dosage: "силимарин",
      role: "Экстракт плодов расторопши поддерживает клетки печени и помогает справляться с ежедневной пищевой нагрузкой.",
    },
    {
      ingredientId: "artichoke",
      dosage: "листья артишока",
      role: "Способствует комфортному пищеварению и естественному желчеотделению после приёма пищи.",
    },
    {
      ingredientId: "dandelion-clover",
      dosage: "травяной сбор",
      role: "Листья одуванчика и цветки красного клевера мягко дополняют естественные механизмы очищения организма.",
    },
    {
      ingredientId: "broccoli-indoles",
      nameOverride: "Экстракт брокколи",
      subtitleOverride: "Растительные ферментные кофакторы",
      dosage: "сульфорафан",
      role: "Поддерживает ферментные системы печени в спокойном ежедневном ритме — всего 1\u00A0капсула в день.",
      originOverride: "Чистая фитоформула",
    },
  ],
  "pre-o-biotics": [
    {
      ingredientId: "probiotics-5",
      dosage: "5 штаммов",
      role: "Сбалансированный набор дружественных культур поддерживает комфорт пищеварения и естественную микрофлору кишечника.",
    },
    {
      ingredientId: "prebiotics-3",
      dosage: "3 пребиотика",
      role: "Галакто-, ксило- и фруктоолигосахариды служат питательной средой для роста собственной полезной флоры.",
    },
    {
      ingredientId: "trifactor-matrix",
      dosage: "Трай-Фактор",
      role: "Дополняет синбиотик пептидной поддержкой там, где сосредоточено около 70% иммунных клеток организма.",
    },
    {
      ingredientId: "microspheres",
      dosage: "драже в стике",
      role: "Оболочка микросфер бережно доставляет живые бактерии до кишечника в удобном формате порционного стика.",
    },
  ],
  collagen: [
    {
      ingredientId: "fish-collagen",
      dosage: "5\u00A0г / саше",
      role: "Низкомолекулярные пептиды морского коллагена I\u00A0типа поддерживают увлажнённость, упругость кожи, прочность волос, ногтей и суставов.",
      originOverride: "Растворимый порошок · 1\u00A0саше в день",
    },
    {
      ingredientId: "trifactor-matrix",
      nameOverride: "Трай-Фактор и витамины C, E",
      subtitleOverride: "Иммунная и антиоксидантная синергия",
      dosage: "комплекс",
      role: "Пептиды 4Life с витаминами C и E защищают структурные белки кожи от окисления и поддерживают естественный синтез коллагена.",
      originOverride: "Красота изнутри · формула ЕАЭС",
    },
  ],
  "energy-go-stix": [
    {
      ingredientId: "yerba-guarana",
      dosage: "тоники",
      role: "Падуб парагвайский (йерба мате) и гуарана дают ровный прилив бодрости на 4–6\u00A0часов с мягким спадом.",
    },
    {
      ingredientId: "green-tea-broccoli",
      nameOverride: "Экстракт зелёного чая",
      subtitleOverride: "Природные катехины и ясный фокус",
      dosage: "зелёный чай",
      role: "Усиливает ментальную собранность и антиоксидантную поддержку во время работы или тренировок.",
      originOverride: "Стандартизированный экстракт",
    },
    {
      ingredientId: "amino-triad",
      dosage: "аминокислоты",
      role: "L-глютамин, таурин, L-аргинин и изомальтулоза питают энергетический обмен и помогают удерживать выносливость.",
    },
    {
      ingredientId: "trifactor-matrix",
      nameOverride: "Трансфер Фактор E-XF",
      subtitleOverride: "Концентрат молозива и желтка",
      dosage: "50\u00A0мг / стик",
      role: "Поддерживает иммунную систему в плотном рабочем графике, поездках и спортивных нагрузках.",
      originOverride: "Ягодный стик · 30\u00A0порций",
    },
  ],
};

/**
 * Resolves enriched active ingredient specs for a given product ID.
 * All 17 4Life Eurasia formulas are mapped cleanly to 1, 2, or 4 genuine active components.
 */
export function getProductIngredients(productId: string): readonly ProductIngredientView[] {
  const refs = PRODUCT_INGREDIENT_MAP[productId];
  if (!refs || refs.length === 0) return [];

  return refs.map((ref) => {
    const base = INGREDIENTS_LIBRARY[ref.ingredientId];
    return {
      id: `${ref.ingredientId}-${ref.nameOverride ?? base.name}`,
      name: ref.nameOverride ?? base.name,
      subtitle: ref.subtitleOverride ?? base.subtitle,
      image: base.image,
      origin: ref.originOverride ?? base.origin,
      dosage: ref.dosage,
      role: ref.role,
    };
  });
}
