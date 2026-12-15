# Geräteverwaltung Baumpflege

Offline-Web-App zur Erfassung von Maschinen (Motorsäge, Hochentaster, Laubbläser …) und ihrer Zuordnung zu Fahrzeugen.

- **Büro:** `index.html` – Fahrzeuge (inkl. TÜV) und Maschinen erfassen, Fahrzeuglisten als Excel (CSV) und Ausdruck, Sicherung, Rückmeldungen der Kollegen einlesen.
- **Kollegen:** `handy.html` – nur Geräte den Fahrzeugen zuordnen und die Änderungen ans Büro senden.

Die Daten liegen nur im Browser des jeweiligen Geräts, nicht in diesem Repository.
Hinweise zur Nutzung: `ANLEITUNG.txt`.

## Ändern
Quellen liegen in `src/`. Nach einer Änderung `node src/build.js` ausführen; das Skript schreibt die Seiten neu.
