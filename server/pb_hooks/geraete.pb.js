/// <reference path="../pb_data/types.d.ts" />

// Der erste Benutzer, der sich registriert, wird Admin.
onRecordCreate((e) => {
  const admins = e.app.countRecords("users", $dbx.hashExp({ rolle: "admin" }));
  if (admins === 0) e.record.set("rolle", "admin");
  e.next();
}, "users");

// Neue Maschine -> Verlauf
onRecordCreateRequest((e) => {
  e.next();
  if (e.record.getString("altId")) return; // Import alter Daten: Verlauf wird mitgebracht
  const h = require(`${__hooks}/hilfe.js`);
  h.eintrag(e.app, { inventar: e.record.getString("inventar"), kategorie: e.record.getString("kategorie"), art: "neu erfasst",
    von: "", nach: h.fzName(e.app, e.record.getString("fahrzeug")), wer: h.wer(e.auth) });
}, "maschinen");

// Umsetzen / Statuswechsel -> Verlauf
onRecordUpdateRequest((e) => {
  const alt = e.record.original();
  const vonFz = alt.getString("fahrzeug"), vonSt = alt.getString("status");
  // Defekt-Notiz leeren, wenn das Gerät wieder einsatzbereit ist
  if (e.record.getString("status") === "Einsatzbereit") e.record.set("defektNotiz", "");
  e.next();
  const h = require(`${__hooks}/hilfe.js`);
  const r = e.record, wer = h.wer(e.auth);
  if (r.getString("fahrzeug") !== vonFz)
    h.eintrag(e.app, { inventar: r.getString("inventar"), kategorie: r.getString("kategorie"), art: "umgesetzt",
      von: h.fzName(e.app, vonFz), nach: h.fzName(e.app, r.getString("fahrzeug")), wer });
  if (r.getString("status") !== vonSt)
    h.eintrag(e.app, { inventar: r.getString("inventar"), kategorie: r.getString("kategorie"), art: "Status",
      von: vonSt, nach: r.getString("status") + (r.getString("status") === "Defekt" && r.getString("defektNotiz") ? ": " + r.getString("defektNotiz") : ""), wer });
}, "maschinen");

// Gelöschte Maschine -> Verlauf
onRecordDeleteRequest((e) => {
  const inv = e.record.getString("inventar"), kat = e.record.getString("kategorie");
  e.next();
  const h = require(`${__hooks}/hilfe.js`);
  h.eintrag(e.app, { inventar: inv, kategorie: kat, art: "gelöscht", von: "", nach: "", wer: h.wer(e.auth) });
}, "maschinen");
