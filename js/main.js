// Views importieren (Web Components)
import "./views/header-view.js";
import "./views/event-list-view.js";
import "./views/event-detail-view.js";
import "./views/event-form-view.js";
import "./views/tag-manager-view.js";

import { model } from "./model/model.js";
import { controller } from "./controller.js";

/**
 * Lädt data.json und überschreibt die Model-Daten.
 * (model.js bleibt unverändert)
 */
async function loadDataIntoModel() {
    const res = await fetch("./data.json"); // <- data.json liegt neben index.html
    if (!res.ok) throw new Error("Konnte data.json nicht laden: HTTP " + res.status);

    const data = await res.json();

    // Model mit JSON füllen:
    model.participants = (data.participants || []).map(p => ({
        id: String(p.id),
        name: p.name,
        email: p.email
    }));

    model.tags = (data.tags || []).map(t => ({
        id: String(t.id),
        name: t.name
    }));

    model.events = (data.events || []).map(ev => ({
        id: String(ev.id),
        title: ev.title,
        datetime: ev.datetime,
        location: ev.location,
        description: ev.description,
        status: ev.status,
        tagIds: (ev.tagIds || []).map(String),
        participantIds: (ev.participantIds || []).map(String)
    }));

    model.selectedEvent = null;

    // Views aktualisieren
    model.dispatchEvent(new Event("change"));
}

// Start-Reihenfolge: erst laden, dann controller starten
await loadDataIntoModel();
controller.init();
