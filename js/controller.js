import { model } from "./model/model.js";

export const controller = {
    init() {
        // Views holen und merken
        this.listView = document.querySelector("eb-event-list");
        this.detailView = document.querySelector("eb-event-detail");
        this.formView = document.querySelector("eb-event-form");
        this.tagView = document.querySelector("eb-tag-manager");

        // Start: Liste anzeigen
        this.showOnly("list");

        // Navigation im Header für Tags oder Liste
        document.addEventListener("open-list", () => {
            this.showOnly("list");
        });

        document.addEventListener("open-tags", () => {
            this.showOnly("tags");
        });

        // Event auswählen und Detailseite anzeigen
        document.addEventListener("select-event", (e) => {
            model.setSelectedEventById(e.detail.id);
            this.showOnly("detail");
        });

        // Filter ändert Ausgabe
        document.addEventListener("change-filters", (e) => {
            model.setFilters(e.detail);
        });

        // Event erstellen
        document.addEventListener("create-event", () => {
            this.formView.mode = "create";
            this.formView.render();       // Formular leeren
            this.showOnly("form"); // View wird sichtbar
        });

        // Event bearbeiten (nur wenn eines ausgewählt ist)
        document.addEventListener("edit-event", () => {
            if (!model.selectedEvent) return;
            this.formView.mode = "edit";
            this.formView.prefillFromModel(); // Felder befüllen
            this.showOnly("form");
        });

        // bearbeiten abbrechen
        document.addEventListener("cancel", () => {
            this.showOnly("list");
        });

        // speichern (create & edit)
        document.addEventListener("save-event", (e) => {
            const data = e.detail;

            // IDs normieren als String
            const normalizedTagIds = (data.tagIds || []).map(String);
            const normalizedParticipantIds = (data.participantIds || []).map(String);

            // edit: vorhandenes Event ändern
            if (this.formView.mode === "edit" && model.selectedEvent) {
                model.selectedEvent.title = data.title;
                model.selectedEvent.datetime = data.datetime;
                model.selectedEvent.location = data.location;
                model.selectedEvent.description = data.description;
                model.selectedEvent.status = data.status;
                model.selectedEvent.tagIds = normalizedTagIds;
                model.selectedEvent.participantIds = normalizedParticipantIds;
            }
            // create: neues Event erstellen
            else {
                const newEvent = {
                    id: Date.now(),
                    title: data.title,
                    datetime: data.datetime,
                    location: data.location,
                    description: data.description,
                    status: data.status,
                    tagIds: normalizedTagIds,
                    participantIds: normalizedParticipantIds
                };

                model.events.push(newEvent);
                model.selectedEvent = newEvent;
            }

            // Detail anzeigen dann rendern
            this.showOnly("detail");
            requestAnimationFrame(() => {
                model.dispatchEvent(new Event("change"));
            });
        });

        // Löschen mit Sicherheitsabfrage
        document.addEventListener("delete-event", () => {
            if (!model.selectedEvent) return;

            const ok = confirm("Möchtest du dieses Event wirklich löschen?");
            if (!ok) return;
            const deleteId = String(model.selectedEvent.id);
            model.events = model.events.filter(ev => String(ev.id) !== deleteId);

            model.selectedEvent = null;

            model.dispatchEvent(new Event("change"));
            this.showOnly("list");
        });
    },

    // zeigt nur eine View, alles andere ist versteckt
    showOnly(name) {
        this.listView.hidden = name !== "list";
        this.detailView.hidden = name !== "detail";
        this.formView.hidden = name !== "form";
        this.tagView.hidden = name !== "tags";
    }
};
