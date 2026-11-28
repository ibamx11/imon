// UI strings: Uzbek (Latin), Russian, English.
import { EXTRA } from "./i18n-extra.js";
export const LANGS = ["uz", "ru", "en"];
export const LOCALES = { uz: "uz-Latn-UZ", ru: "ru-RU", en: "en-GB" };

const S = {
  uz: {
    appTagline: "Namoz vaqtlari · Qibla · Masjidlar",
    tabPrayer: "Namoz", tabQibla: "Qibla", tabMosques: "Masjidlar", tabTasbih: "Tasbeh", tabNames: "Asmo",
    fajr: "Bomdod", sunrise: "Quyosh", dhuhr: "Peshin", asr: "Asr", maghrib: "Shom", isha: "Xufton", jumua: "Juma",
    nextPrayer: "Keyingi namoz", untilPrayer: "gacha qoldi", now: "Hozir", passed: "O'tdi",
    todayTimes: "Bugungi namoz vaqtlari", tomorrow: "Ertaga",
    method: "Hisoblash usuli", asrMethod: "Asr vaqti", hanafi: "Hanafiy (soya 2×)", standard: "Shofeiy, Molikiy, Hanbaliy (soya 1×)",
    m_uzbekistan: "O'zbekiston musulmonlari idorasi (15.5°/15°)", m_mwl: "Muslim World League (18°/17°)", m_isna: "ISNA — Shimoliy Amerika (15°/15°)",
    m_egypt: "Misr (19.5°/17.5°)", m_makkah: "Ummul-Quro, Makka (18.5° / 90 daq)", m_karachi: "Karachi (18°/18°)",
    m_russia: "Rossiya musulmonlari DUM (16°/15°)", m_turkey: "Turkiya Diyonat (18°/17°)", m_tehran: "Tehron (17.7°/14°)",
    settings: "Sozlamalar", language: "Til", location: "Joylashuv", useMyLocation: "Mening joylashuvim", searchCity: "Shahar qidirish…",
    locating: "Joylashuv aniqlanmoqda…", locDenied: "Joylashuvga ruxsat berilmadi — Toshkent ko'rsatilmoqda. Shaharni qo'lda tanlang.",
    notifications: "Azon eslatmalari", notifyHint: "Namoz vaqti kirganda bildirishnoma va ovoz (ilova ochiq yoki fonda bo'lganda).",
    notifyOn: "Eslatmalar yoqildi", notifyDenied: "Brauzer bildirishnomalarga ruxsat bermadi", testNotify: "Sinab ko'rish",
    reminderBefore: "10 daqiqa oldin eslatish", sound: "Ovoz",
    hijri: "Hijriy sana", calendar: "Hijriy taqvim", events: "Yaqin kunlar", daysLeft: "kun qoldi", today: "Bugun", inDays: "{n} kundan keyin",
    ramadan: "Ramazon", ramadanIn: "Ramazongacha", ramadanDay: "Ramazonning {n}-kuni", suhoor: "Saharlik", iftar: "Iftorlik", untilIftar: "Iftorgacha",
    ev_newyear: "Hijriy yangi yil", ev_ashura: "Ashuro kuni", ev_mawlid: "Mavlid (Payg'ambarimiz tavalludi)", ev_miraj: "Me'roj kechasi",
    ev_barat: "Barot kechasi", ev_ramadan: "Ramazon boshlanishi", ev_qadr: "Qadr kechasi (taxminan)", ev_fitr: "Ramazon hayiti",
    ev_arafah: "Arafa kuni", ev_adha: "Qurbon hayiti",
    qiblaTitle: "Qibla yo'nalishi", qiblaStart: "Kompasni yoqish", qiblaHint: "Telefonni gorizontal ushlang va Ka'ba belgisi tepaga kelguncha buriling.",
    qiblaAligned: "Siz Qiblaga qaragansiz", turnLeft: "Chapga {n}° buriling", turnRight: "O'ngga {n}° buriling",
    qiblaNoSensor: "Bu qurilmada kompas datchigi yo'q. Shimolni toping va yo'nalishni darajaga qarab aniqlang yoki xaritadan foydalaning.",
    qiblaCalibrate: "Aniqlik past bo'lsa, telefonni havoda «8» shaklida aylantiring.",
    bearing: "Azimut", fromNorth: "shimoldan soat yo'nalishida", distanceMecca: "Makkagacha", heading: "Telefon yo'nalishi", qiblaMap: "Xaritada Qibla chizig'i",
    km: "km", m: "m",
    mosquesTitle: "Yaqin masjidlar", radius: "Radius", searchingMosques: "Masjidlar qidirilmoqda…", noMosques: "Bu radiusda masjid topilmadi. Radiusni kattalashtiring.",
    mosqueError: "Ma'lumot olib bo'lmadi. Birozdan so'ng qayta urinib ko'ring.", retry: "Qayta urinish", route: "Yo'l", mosque: "Masjid",
    found: "{n} ta masjid topildi", walk: "piyoda ~{n} daq", dataOsm: "Ma'lumotlar: OpenStreetMap",
    tasbihTitle: "Tasbeh", tapToCount: "Sanash uchun bosing", target: "Maqsad", reset: "Qayta", total: "Bugun jami", round: "Davra",
    afterPrayer: "Namozdan keyingi tasbehot (33·33·34)", vibration: "Tebranish", resetConfirm: "Hisobni nolga tushirasizmi?",
    namesTitle: "Allohning 99 go'zal ismi", namesSearch: "Ism yoki ma'no bo'yicha qidirish…", namesNote: "«Allohning to'qson to'qqizta ismi bor. Kim ularni yod olsa, jannatga kiradi» (Buxoriy, Muslim).",
    install: "Ilovani o'rnatish", installed: "O'rnatildi", close: "Yopish", save: "Saqlash", cancel: "Bekor qilish",
    share: "Ulashish", copied: "Nusxa olindi", offline: "Internet yo'q — saqlangan ma'lumotlar ko'rsatilmoqda",
    footer: "Vaqtlar astronomik hisob-kitob asosida. Mahalliy masjid jadvali bilan bir necha daqiqa farq qilishi mumkin.",
    weekdays: ["Du", "Se", "Ch", "Pa", "Ju", "Sh", "Ya"],
  },
  ru: {
    appTagline: "Время намаза · Кибла · Мечети",
    tabPrayer: "Намаз", tabQibla: "Кибла", tabMosques: "Мечети", tabTasbih: "Тасбих", tabNames: "Имена",
    fajr: "Фаджр", sunrise: "Восход", dhuhr: "Зухр", asr: "Аср", maghrib: "Магриб", isha: "Иша", jumua: "Джума",
    nextPrayer: "Следующий намаз", untilPrayer: "осталось", now: "Сейчас", passed: "Прошёл",
    todayTimes: "Время намаза сегодня", tomorrow: "Завтра",
    method: "Метод расчёта", asrMethod: "Время Асра", hanafi: "Ханафитский (тень 2×)", standard: "Шафиитский, маликитский, ханбалитский (тень 1×)",
    m_uzbekistan: "Управление мусульман Узбекистана (15.5°/15°)", m_mwl: "Всемирная исламская лига (18°/17°)", m_isna: "ISNA — Северная Америка (15°/15°)",
    m_egypt: "Египет (19.5°/17.5°)", m_makkah: "Умм аль-Кура, Мекка (18.5° / 90 мин)", m_karachi: "Карачи (18°/18°)",
    m_russia: "ДУМ России (16°/15°)", m_turkey: "Диянет, Турция (18°/17°)", m_tehran: "Тегеран (17.7°/14°)",
    settings: "Настройки", language: "Язык", location: "Местоположение", useMyLocation: "Моё местоположение", searchCity: "Поиск города…",
    locating: "Определяем местоположение…", locDenied: "Нет доступа к геолокации — показан Ташкент. Выберите город вручную.",
    notifications: "Напоминания об азане", notifyHint: "Уведомление и звук при наступлении времени намаза (когда приложение открыто или в фоне).",
    notifyOn: "Напоминания включены", notifyDenied: "Браузер запретил уведомления", testNotify: "Проверить",
    reminderBefore: "Напомнить за 10 минут", sound: "Звук",
    hijri: "Дата по хиджре", calendar: "Календарь хиджры", events: "Ближайшие даты", daysLeft: "дн. осталось", today: "Сегодня", inDays: "через {n} дн.",
    ramadan: "Рамадан", ramadanIn: "До Рамадана", ramadanDay: "{n}-й день Рамадана", suhoor: "Сухур", iftar: "Ифтар", untilIftar: "До ифтара",
    ev_newyear: "Исламский Новый год", ev_ashura: "День Ашура", ev_mawlid: "Мавлид (рождение Пророка ﷺ)", ev_miraj: "Ночь Мирадж",
    ev_barat: "Ночь Бараат", ev_ramadan: "Начало Рамадана", ev_qadr: "Ночь Предопределения (ориент.)", ev_fitr: "Ураза-байрам",
    ev_arafah: "День Арафа", ev_adha: "Курбан-байрам",
    qiblaTitle: "Направление киблы", qiblaStart: "Включить компас", qiblaHint: "Держите телефон горизонтально и поворачивайтесь, пока знак Каабы не окажется сверху.",
    qiblaAligned: "Вы смотрите на Киблу", turnLeft: "Поверните влево на {n}°", turnRight: "Поверните вправо на {n}°",
    qiblaNoSensor: "На этом устройстве нет датчика компаса. Найдите север и ориентируйтесь по азимуту или по карте.",
    qiblaCalibrate: "Если точность низкая — покрутите телефон в воздухе «восьмёркой».",
    bearing: "Азимут", fromNorth: "от севера по часовой", distanceMecca: "До Мекки", heading: "Курс телефона", qiblaMap: "Линия киблы на карте",
    km: "км", m: "м",
    mosquesTitle: "Мечети рядом", radius: "Радиус", searchingMosques: "Ищем мечети…", noMosques: "В этом радиусе мечетей не найдено. Увеличьте радиус.",
    mosqueError: "Не удалось получить данные. Попробуйте чуть позже.", retry: "Повторить", route: "Маршрут", mosque: "Мечеть",
    found: "Найдено мечетей: {n}", walk: "пешком ~{n} мин", dataOsm: "Данные: OpenStreetMap",
    tasbihTitle: "Тасбих", tapToCount: "Нажмите, чтобы считать", target: "Цель", reset: "Сброс", total: "Всего сегодня", round: "Круг",
    afterPrayer: "Тасбихат после намаза (33·33·34)", vibration: "Вибрация", resetConfirm: "Обнулить счётчик?",
    namesTitle: "99 прекрасных имён Аллаха", namesSearch: "Поиск по имени или значению…", namesNote: "«У Аллаха девяносто девять имён. Кто выучит их, войдёт в Рай» (аль-Бухари, Муслим).",
    install: "Установить приложение", installed: "Установлено", close: "Закрыть", save: "Сохранить", cancel: "Отмена",
    share: "Поделиться", copied: "Скопировано", offline: "Нет интернета — показаны сохранённые данные",
    footer: "Время рассчитано астрономически. Может отличаться от расписания местной мечети на несколько минут.",
    weekdays: ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"],
  },
  en: {
    appTagline: "Prayer times · Qibla · Mosques",
    tabPrayer: "Prayer", tabQibla: "Qibla", tabMosques: "Mosques", tabTasbih: "Tasbih", tabNames: "Names",
    fajr: "Fajr", sunrise: "Sunrise", dhuhr: "Dhuhr", asr: "Asr", maghrib: "Maghrib", isha: "Isha", jumua: "Jumu'ah",
    nextPrayer: "Next prayer", untilPrayer: "remaining", now: "Now", passed: "Passed",
    todayTimes: "Today's prayer times", tomorrow: "Tomorrow",
    method: "Calculation method", asrMethod: "Asr time", hanafi: "Hanafi (shadow 2×)", standard: "Shafi'i, Maliki, Hanbali (shadow 1×)",
    m_uzbekistan: "Muslim Board of Uzbekistan (15.5°/15°)", m_mwl: "Muslim World League (18°/17°)", m_isna: "ISNA — North America (15°/15°)",
    m_egypt: "Egyptian Authority (19.5°/17.5°)", m_makkah: "Umm al-Qura, Makkah (18.5° / 90 min)", m_karachi: "Karachi (18°/18°)",
    m_russia: "Spiritual Admin. of Muslims of Russia (16°/15°)", m_turkey: "Diyanet, Turkey (18°/17°)", m_tehran: "Tehran (17.7°/14°)",
    settings: "Settings", language: "Language", location: "Location", useMyLocation: "My location", searchCity: "Search a city…",
    locating: "Finding your location…", locDenied: "Location access denied — showing Tashkent. Pick your city manually.",
    notifications: "Adhan reminders", notifyHint: "A notification and sound when a prayer time begins (while the app is open or in the background).",
    notifyOn: "Reminders enabled", notifyDenied: "The browser blocked notifications", testNotify: "Test",
    reminderBefore: "Remind 10 minutes before", sound: "Sound",
    hijri: "Hijri date", calendar: "Hijri calendar", events: "Upcoming days", daysLeft: "days left", today: "Today", inDays: "in {n} days",
    ramadan: "Ramadan", ramadanIn: "Until Ramadan", ramadanDay: "Day {n} of Ramadan", suhoor: "Suhoor", iftar: "Iftar", untilIftar: "Until iftar",
    ev_newyear: "Islamic New Year", ev_ashura: "Day of Ashura", ev_mawlid: "Mawlid an-Nabi ﷺ", ev_miraj: "Isra & Mi'raj",
    ev_barat: "Laylat al-Bara'ah", ev_ramadan: "Start of Ramadan", ev_qadr: "Laylat al-Qadr (approx.)", ev_fitr: "Eid al-Fitr",
    ev_arafah: "Day of Arafah", ev_adha: "Eid al-Adha",
    qiblaTitle: "Qibla direction", qiblaStart: "Start compass", qiblaHint: "Hold your phone flat and turn until the Kaaba mark is at the top.",
    qiblaAligned: "You are facing the Qibla", turnLeft: "Turn left {n}°", turnRight: "Turn right {n}°",
    qiblaNoSensor: "This device has no compass sensor. Find north and use the bearing, or use the map below.",
    qiblaCalibrate: "If accuracy is low, wave your phone in a figure-8.",
    bearing: "Bearing", fromNorth: "clockwise from north", distanceMecca: "To Makkah", heading: "Phone heading", qiblaMap: "Qibla line on the map",
    km: "km", m: "m",
    mosquesTitle: "Mosques nearby", radius: "Radius", searchingMosques: "Searching for mosques…", noMosques: "No mosques found in this radius. Try a larger one.",
    mosqueError: "Couldn't load data. Please try again shortly.", retry: "Retry", route: "Directions", mosque: "Mosque",
    found: "{n} mosques found", walk: "~{n} min walk", dataOsm: "Data: OpenStreetMap",
    tasbihTitle: "Tasbih", tapToCount: "Tap to count", target: "Target", reset: "Reset", total: "Today's total", round: "Round",
    afterPrayer: "After-prayer tasbihat (33·33·34)", vibration: "Vibration", resetConfirm: "Reset the counter?",
    namesTitle: "The 99 Beautiful Names of Allah", namesSearch: "Search by name or meaning…", namesNote: "“Allah has ninety-nine names; whoever learns them will enter Paradise” (Bukhari, Muslim).",
    install: "Install app", installed: "Installed", close: "Close", save: "Save", cancel: "Cancel",
    share: "Share", copied: "Copied", offline: "Offline — showing saved data",
    footer: "Times are calculated astronomically and may differ from your local mosque by a few minutes.",
    weekdays: ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"],
  },
};

export const HIJRI_MONTHS = {
  uz: ["Muharram", "Safar", "Rabiul avval", "Rabiul oxir", "Jumodul avval", "Jumodul oxir", "Rajab", "Sha'bon", "Ramazon", "Shavvol", "Zulqa'da", "Zulhijja"],
  ru: ["Мухаррам", "Сафар", "Раби аль-авваль", "Раби ас-сани", "Джумада аль-уля", "Джумада ас-сания", "Раджаб", "Шаабан", "Рамадан", "Шавваль", "Зуль-када", "Зуль-хиджа"],
  en: ["Muharram", "Safar", "Rabi' al-Awwal", "Rabi' al-Thani", "Jumada al-Ula", "Jumada al-Akhirah", "Rajab", "Sha'ban", "Ramadan", "Shawwal", "Dhu al-Qi'dah", "Dhu al-Hijjah"],
};
export const HIJRI_MONTHS_AR = ["مُحَرَّم", "صَفَر", "رَبِيع الأَوَّل", "رَبِيع الآخِر", "جُمَادَى الأُولَى", "جُمَادَى الآخِرَة", "رَجَب", "شَعْبَان", "رَمَضَان", "شَوَّال", "ذُو القَعْدَة", "ذُو الحِجَّة"];
export const PRAYER_AR = { fajr: "الفجر", sunrise: "الشروق", dhuhr: "الظهر", asr: "العصر", maghrib: "المغرب", isha: "العشاء" };

for (const l of LANGS) Object.assign(S[l], EXTRA[l]);

let lang = "uz";
export function setLang(l) { lang = LANGS.includes(l) ? l : "uz"; document.documentElement.lang = lang; }
export function getLang() { return lang; }
export function locale() { return LOCALES[lang]; }
export function t(key, vars) {
  let s = S[lang][key] ?? S.en[key] ?? key;
  if (vars && typeof s === "string") for (const k in vars) s = s.replace(`{${k}}`, vars[k]);
  return s;
}
export function applyI18n(root = document) {
  root.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
  root.querySelectorAll("[data-i18n-ph]").forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
  root.querySelectorAll("[data-i18n-title]").forEach((el) => { el.title = t(el.dataset.i18nTitle); el.setAttribute("aria-label", el.title); });
}
export function detectLang() {
  const n = (navigator.language || "uz").slice(0, 2).toLowerCase();
  return n === "ru" ? "ru" : n === "en" ? "en" : "uz";
}
