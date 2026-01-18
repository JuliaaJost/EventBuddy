import { model } from "../model/model.js";

class EventFormView extends HTMLElement {
    mode = "create";

    constructor() {
        super();
        this.attachShadow({ mode: "open" });
    }

    connectedCallback() {
        this.render();
    }

    // Formular mit ausgewähltem Event befüllen
    prefillFromModel() {
        const ev = model.selectedEvent;
        if (!ev) return;

        this.render();

        this.shadowRoot.querySelector("#title").value = ev.title;
        this.shadowRoot.querySelector("#datetime").value = ev.datetime;
        this.shadowRoot.querySelector("#location").value = ev.location;
        this.shadowRoot.querySelector("#desc").value = ev.description;
        this.shadowRoot.querySelector("#status").value = ev.status;

        // Tags anhaken
        for (let tid of (ev.tagIds || [])) {
            const cb = this.shadowRoot.querySelector(`input[name="tag"][value="${tid}"]`);
            if (cb) cb.checked = true;
        }

        // Teilnehmer anhaken
        for (let pid of (ev.participantIds || [])) {
            const cb = this.shadowRoot.querySelector(`input[name="participant"][value="${pid}"]`);
            if (cb) cb.checked = true;
        }
    }

    render() {
        const tags = model.tags;
        const participants = model.participants;

        this.shadowRoot.innerHTML = `
      <link rel="stylesheet" href="./styles/main.css">

      <section class="panel">
        <h2 style="margin:0;">
          ${this.mode === "create" ? "Event erstellen" : "Event bearbeiten"}
        </h2>

        <div class="label">Titel *</div>
        <input class="input" id="title" placeholder="z.B. Sommerfest" />

        <div class="label">Datum & Uhrzeit *</div>
        <input class="input" id="datetime" type="datetime-local" />

        <div class="label">Ort *</div>
        <input class="input" id="location" placeholder="z.B. Vereinsheim" />

        <div class="label">Beschreibung</div>
        <textarea class="input" id="desc" rows="3" placeholder="Kurze Beschreibung..."></textarea>

        <div class="label">Status *</div>
        <select id="status">
          <option value="planned">geplant</option>
          <option value="completed">abgeschlossen</option>
        </select>

        <div class="label">Tags auswählen</div>
        <div class="checkbox-list">
          ${tags.map(t => `
            <label class="checkbox-item">
              <input type="checkbox" name="tag" value="${t.id}">
              <span>${t.name}</span>
            </label>
          `).join("")}
        </div>

        <div class="label" style="margin-top:12px;">Teilnehmer auswählen</div>
        <div class="checkbox-list">
          ${participants.map(p => `
            <label class="checkbox-item">
              <input type="checkbox" name="participant" value="${p.id}">
              <span>${p.name}</span>
            </label>
          `).join("")}
        </div>

        <div class="row" style="margin-top:12px;">
          <button class="btn btn--primary" id="btnSave">Speichern</button>
          <button class="btn" id="btnCancel">Abbrechen</button>
        </div>

        <p class="muted">* Pflichtfelder: Titel, Datum & Uhrzeit, Ort, Status</p>
      </section>
    `;

        // Abbrechen
        this.shadowRoot.querySelector("#btnCancel").onclick = () => {
            this.dispatchEvent(new CustomEvent("cancel", { bubbles: true, composed: true }));
        };

        // Speichern
        this.shadowRoot.querySelector("#btnSave").onclick = () => {
            const title = this.shadowRoot.querySelector("#title").value.trim();
            const datetime = this.shadowRoot.querySelector("#datetime").value;
            const location = this.shadowRoot.querySelector("#location").value.trim();
            const description = this.shadowRoot.querySelector("#desc").value.trim();
            const status = this.shadowRoot.querySelector("#status").value;

            // Validierung (sind Pflichtfelder ausgefüllt?)
            if (!title || !datetime || !location || !status) {
                alert("Bitte alle Pflichtfelder ausfüllen (Titel, Datum & Uhrzeit, Ort, Status).");
                return;
            }

            // Tags sammeln
            const tagIds = [...this.shadowRoot.querySelectorAll('input[name="tag"]:checked')]
                .map(cb => String(cb.value));

            // Teilnehmer sammeln
            const participantIds = [...this.shadowRoot.querySelectorAll('input[name="participant"]:checked')]
                .map(cb => String(cb.value));

            this.dispatchEvent(new CustomEvent("save-event", {
                detail: { title, datetime, location, description, status, tagIds, participantIds },
                bubbles: true,
                composed: true
            }));
        };
    }
}

customElements.define("eb-event-form", EventFormView);
