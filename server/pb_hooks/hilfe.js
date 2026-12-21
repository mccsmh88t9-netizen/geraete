// Hilfsfunktionen für die Hooks (wird per require geladen)
module.exports = {
  fzName: (app, id) => {
    if (!id) return "Lager / Werkstatt";
    try {
      const f = app.findRecordById("fahrzeuge", id);
      return f.getString("kennzeichen") + (f.getString("bezeichnung") ? " – " + f.getString("bezeichnung") : "");
    } catch (_) { return "unbekanntes Fahrzeug"; }
  },
  eintrag: (app, daten) => {
    const col = app.findCollectionByNameOrId("verlauf");
    const r = new Record(col);
    r.set("zeit", new Date().toISOString());
    for (const k in daten) r.set(k, daten[k]);
    app.save(r);
  },
  wer: (auth) => auth ? (auth.getString("name") || auth.getString("email")) : "System",
};
