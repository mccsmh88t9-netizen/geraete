/// <reference path="../pb_data/types.d.ts" />
// Datenbank-Aufbau und Berechtigungen der Geräteverwaltung.
// Rollen: "" = noch nicht freigegeben, mitarbeiter, schlosser, admin
migrate((app) => {
  const ROLLE = '@request.auth.rolle';
  const ANGEMELDET = `${ROLLE} != ""`;
  const ADMIN = `${ROLLE} = "admin"`;
  const SCHLOSSER_ODER_ADMIN = `(${ROLLE} = "schlosser" || ${ROLLE} = "admin")`;
  const unveraendert = (felder) => felder.map(f => `@request.body.${f}:changed = false`).join(" && ");

  // ---------- Benutzer ----------
  const users = app.findCollectionByNameOrId("users");
  users.fields.add(new SelectField({ name: "rolle", values: ["mitarbeiter", "schlosser", "admin"], maxSelect: 1 }));
  users.listRule = `id = @request.auth.id || ${ADMIN}`;
  users.viewRule = `id = @request.auth.id || ${ADMIN}`;
  users.createRule = `@request.body.rolle:isset = false`;
  users.updateRule = `${ADMIN} || (id = @request.auth.id && @request.body.rolle:changed = false)`;
  users.deleteRule = `${ADMIN} && id != @request.auth.id`;
  app.save(users);

  // ---------- Fahrzeuge ----------
  const fahrzeuge = new Collection({
    type: "base", name: "fahrzeuge",
    fields: [
      { name: "kennzeichen", type: "text", required: true, max: 30 },
      { name: "kuerzel", type: "text", max: 6 },
      { name: "bezeichnung", type: "text", max: 100 },
      { name: "typ", type: "text", max: 40 },
      { name: "fahrer", type: "text", max: 100 },
      { name: "tuev", type: "text", max: 7, pattern: "^(\\d{4}-\\d{2})?$" },
      { name: "sp", type: "text", max: 7, pattern: "^(\\d{4}-\\d{2})?$" },
      { name: "farbe", type: "text", max: 9 },
      { name: "farbname", type: "text", max: 40 },
      { name: "notiz", type: "text", max: 2000 },
      { name: "altId", type: "text", max: 30 },
      { name: "created", type: "autodate", onCreate: true },
      { name: "updated", type: "autodate", onCreate: true, onUpdate: true },
    ],
    indexes: ["CREATE UNIQUE INDEX idx_fz_kennzeichen ON fahrzeuge (kennzeichen)"],
    listRule: ANGEMELDET, viewRule: ANGEMELDET,
    createRule: ADMIN,
    // Schlosser darf nur TÜV und SP ändern
    updateRule: `${ADMIN} || (${ROLLE} = "schlosser" && ${unveraendert(["kennzeichen", "kuerzel", "bezeichnung", "typ", "fahrer", "farbe", "farbname", "notiz", "altId"])})`,
    deleteRule: ADMIN,
  });
  app.save(fahrzeuge);

  // ---------- Maschinen ----------
  const maschinen = new Collection({
    type: "base", name: "maschinen",
    fields: [
      { name: "inventar", type: "text", required: true, max: 30 },
      { name: "kategorie", type: "text", max: 60 },
      { name: "hersteller", type: "text", max: 60 },
      { name: "modell", type: "text", max: 80 },
      { name: "seriennr", type: "text", max: 80 },
      { name: "antrieb", type: "text", max: 40 },
      { name: "kauf", type: "text", max: 40 },
      { name: "groesse", type: "text", max: 60 },
      { name: "fahrzeug", type: "relation", collectionId: fahrzeuge.id, maxSelect: 1, cascadeDelete: false },
      { name: "status", type: "select", values: ["Einsatzbereit", "In Reparatur", "Defekt", "Ausgemustert"], maxSelect: 1 },
      { name: "pruefLetzte", type: "text", max: 10 },
      { name: "pruefNaechste", type: "text", max: 10 },
      { name: "notiz", type: "text", max: 2000 },
      { name: "defektNotiz", type: "text", max: 1000 },
      { name: "altId", type: "text", max: 30 },
      { name: "created", type: "autodate", onCreate: true },
      { name: "updated", type: "autodate", onCreate: true, onUpdate: true },
    ],
    indexes: ["CREATE UNIQUE INDEX idx_ma_inventar ON maschinen (inventar COLLATE NOCASE)"],
    listRule: ANGEMELDET, viewRule: ANGEMELDET,
    createRule: SCHLOSSER_ODER_ADMIN,
    // Mitarbeiter: nur umsetzen (fahrzeug) und Defekt melden
    updateRule: `${SCHLOSSER_ODER_ADMIN} || (${ROLLE} = "mitarbeiter" && ${unveraendert(["inventar", "kategorie", "hersteller", "modell", "seriennr", "antrieb", "kauf", "groesse", "pruefLetzte", "pruefNaechste", "notiz", "altId"])} && (@request.body.status:changed = false || @request.body.status = "Defekt"))`,
    deleteRule: ADMIN,
  });
  app.save(maschinen);

  // ---------- Ersatzteile je Fahrzeug ----------
  const ersatzteile = new Collection({
    type: "base", name: "ersatzteile",
    fields: [
      { name: "fahrzeug", type: "relation", collectionId: fahrzeuge.id, maxSelect: 1, required: true, cascadeDelete: true },
      { name: "bezeichnung", type: "text", required: true, max: 120 },
      { name: "artikelnr", type: "text", max: 80 },
      { name: "hersteller", type: "text", max: 80 },
      { name: "menge", type: "text", max: 30 },
      { name: "notiz", type: "text", max: 1000 },
      { name: "created", type: "autodate", onCreate: true },
      { name: "updated", type: "autodate", onCreate: true, onUpdate: true },
    ],
    listRule: ANGEMELDET, viewRule: ANGEMELDET,
    createRule: SCHLOSSER_ODER_ADMIN, updateRule: SCHLOSSER_ODER_ADMIN, deleteRule: SCHLOSSER_ODER_ADMIN,
  });
  app.save(ersatzteile);

  // ---------- Verlauf (schreibt der Server selbst) ----------
  const verlauf = new Collection({
    type: "base", name: "verlauf",
    fields: [
      { name: "zeit", type: "text", max: 40 },
      { name: "inventar", type: "text", max: 30 },
      { name: "kategorie", type: "text", max: 60 },
      { name: "art", type: "text", max: 40 },
      { name: "von", type: "text", max: 200 },
      { name: "nach", type: "text", max: 200 },
      { name: "wer", type: "text", max: 100 },
      { name: "created", type: "autodate", onCreate: true },
    ],
    listRule: ANGEMELDET, viewRule: ANGEMELDET,
    createRule: ADMIN, // nur für den Import alter Daten
    updateRule: null, deleteRule: null,
  });
  app.save(verlauf);
}, (app) => {
  for (const n of ["verlauf", "ersatzteile", "maschinen", "fahrzeuge"]) {
    try { app.delete(app.findCollectionByNameOrId(n)); } catch (_) {}
  }
  const users = app.findCollectionByNameOrId("users");
  users.fields.removeByName("rolle");
  app.save(users);
});
