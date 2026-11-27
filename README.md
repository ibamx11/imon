# Imon — namoz vaqtlari · Qibla · masjidlar

PWA for Muslims: prayer times, a live Qibla compass, nearby mosques, Hijri calendar, tasbih and the 99 Names of Allah. Languages: O'zbek (lotin), Русский, English.

Live: https://imon-beige.vercel.app

## Features
- **Prayer times** calculated on the device (no API): 9 methods, default — Muslim Board of Uzbekistan (15°/15°, Hanafi Asr). Countdown ring, sun path, Friday shows Jumu'ah.
- **Qibla**: live compass via `DeviceOrientation` (iOS permission prompt, Android `deviceorientationabsolute`), bearing and distance to the Kaaba (21.4225, 39.8262), haptic feedback when aligned, map with the great-circle line to Makkah.
- **Mosques nearby**: OpenStreetMap data via Overpass (`amenity=place_of_worship` + `religion=muslim`), Leaflet map, distance, walking time, directions in Google Maps / Yandex Maps.
- **Hijri calendar** (Umm al-Qura via `Intl`), upcoming Islamic days, Ramadan countdown with suhoor/iftar times.
- **Tasbih** with after-prayer 33·33·34 sequence, targets, vibration, daily total.
- **99 Names of Allah** with Arabic, transliteration and meanings in 3 languages.
- **Adhan reminders** (notification + sound while the app is open or in the background), optional 10-minute reminder.
- Installable PWA, works offline (except maps/mosque search).

## Tech
Static HTML/CSS/ES modules, no build step. Leaflet from cdnjs, fonts from Google Fonts. Deployed on Vercel.

```
index.html, css/style.css, sw.js, manifest.webmanifest
js/app.js       shell, routing, location, settings, notifications
js/praytimes.js prayer time + qibla math
js/prayer.js    prayer page, Ramadan, events, calendar
js/qibla.js     compass + map
js/mosques.js   Overpass search + map/list
js/tasbih.js, js/names.js, js/hijri.js, js/i18n.js, js/data.js
```

Local preview: `npx serve .`
