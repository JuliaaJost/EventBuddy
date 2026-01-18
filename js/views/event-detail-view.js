import { model } from "../model/model.js";

class EventDetailView extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: "open" });
    }

    //Bei Change wird das Event geändert
    connectedCallback() {
        model.addEventListener("change", () => this.render());
        this.render();
    }

    //Daten holen
    render() {
        const ev = model.selectedEvent;
        const tags = model.tags;
        const participants = model.participants;

        //Info falls kein Event ausgewählt ist
        if (!ev) {
            this.shadowRoot.innerHTML = `
        <link rel="stylesheet" href="./styles/main.css">
        <div class="frame">
          <section class="card frame__content">
            <h2 class="card__title">Event-Details</h2>
            <p class="muted">Bitte klicke in der Liste auf ein Event.</p>
          </section>
        </div>
      `;
            return;
        }

        // Status Bubble
        let statusClass = "status-tag status-tag--completed";
        let statusText = "Abgeschlossen";
        if (ev.status === "planned") {
            statusClass = "status-tag status-tag--planned";
            statusText = "Geplant";
        }

        // Teilnehmer (IDs zu Namen rendern)
        let participantNames = [];
        for (let pid of (ev.participantIds || [])) {
            const p = participants.find(x => String(x.id) === String(pid));
            if (p) participantNames.push(p.name);
        }

        // Tags
        let tagChips = [];
        for (let tid of (ev.tagIds || [])) {
            const t = tags.find(x => String(x.id) === String(tid));
            if (t) tagChips.push(`<span class="tag">${t.name}</span>`);
        }

        this.shadowRoot.innerHTML = `
      <link rel="stylesheet" href="./styles/main.css">

      <div class="frame">
        <section class="card frame__content">
          <h2 class="card__title">Event-Details</h2>

          <p><strong>Titel:</strong> ${ev.title}</p>
          <p><strong>Datum & Uhrzeit:</strong> ${ev.datetime.replace("T", " ")}</p>
          <p><strong>Ort:</strong> ${ev.location}</p>
          <p><strong>Beschreibung:</strong> ${ev.description || "—"}</p> <!-- wenn beschreibung leer ist, - anzeigen -->

          <div style="margin-top:8px;">
            <span class="${statusClass}">Status: ${statusText}</span>
          </div>

          <div class="card__section">
            <strong>Teilnehmer</strong><br>
            ${participantNames.length ? participantNames.join(", ") : "—"} <!-- wenn liste leer ist, - anzeigen -->
          </div>

          <div class="card__section">
            <strong>Tags</strong><br>
            ${tagChips.length ? tagChips.join(" ") : "—"} <!-- wenn liste leer ist, - anzeigen -->
          </div>

          <div class="card__actions">
            <button class="btn btn--primary" id="btnEdit">Bearbeiten</button>
            <button class="btn btn--danger" id="btnDelete">Löschen</button>
          </div>
        </section>
      </div>
    `;

        this.shadowRoot.querySelector("#btnEdit").onclick = () => {
            this.dispatchEvent(new CustomEvent("edit-event", { bubbles: true, composed: true }));
        };

        this.shadowRoot.querySelector("#btnDelete").onclick = () => {
            this.dispatchEvent(new CustomEvent("delete-event", { bubbles: true, composed: true }));
        };
    }
}

customElements.define("eb-event-detail", EventDetailView);
