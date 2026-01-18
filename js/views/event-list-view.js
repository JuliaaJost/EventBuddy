import { model } from "../model/model.js";

class EventListView extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: "open" });
    }

    //Bei geänderten Daten wird die Liste neue gerendert
    connectedCallback() {
        model.addEventListener("change", () => this.render());
        this.render();
    }

    //Daten holen
    render() {
        const events = model.getFilteredEvents();
        const tags = model.tags;
        const participants = model.participants;
        const filters = model.filters;

        //Inhalt bzw. Werte
        this.shadowRoot.innerHTML = `
      <link rel="stylesheet" href="./styles/main.css">

      
      <div class="frame">
        <section class="card frame__content frame__content--spaced">

          <div class="page-head">
            <h2 class="card__title" style="margin:0;">Eventübersicht</h2>
            <button class="btn btn--primary" id="btnCreate">Event erstellen</button>
          </div>

          <div class="form__filters" style="margin-top: 16px;">

            <div>
              <div class="label">Status</div>
              <select id="filterStatus">
                <option value="all">Alle</option>
                <option value="planned">Geplant</option>
                <option value="completed">Abgeschlossen</option>
              </select>
            </div>

            <div>
              <div class="label">Teilnehmer</div>
              <select id="filterParticipant">
                <option value="all">Alle</option>
                ${participants.map(p => `<option value="${p.id}">${p.name}</option>`).join("")}
              </select>
            </div>

            <div>
              <div class="label">Tag</div>
              <select id="filterTag">
                <option value="all">Alle</option>
                ${tags.map(t => `<option value="${t.id}">${t.name}</option>`).join("")}
              </select>
            </div>

          </div>

          <ul class="list" style="margin-top: 16px;">
            ${events.map(ev => {
            let statusClass = "status-tag status-tag--completed";
            let statusText = "Abgeschlossen";

            if (ev.status === "planned") {
                statusClass = "status-tag status-tag--planned";
                statusText = "Geplant";
            }

            
            let participantNames = [];
            for (let pid of (ev.participantIds || [])) {
                const p = participants.find(x => String(x.id) === String(pid));
                if (p) participantNames.push(p.name);
            }

            
            let tagChips = [];
            for (let tid of (ev.tagIds || [])) {
                const t = tags.find(x => String(x.id) === String(tid));
                if (t) tagChips.push(`<span class="tag">${t.name}</span>`);
            }

            return `
                <li class="list__item" data-id="${ev.id}">
                  <strong>${ev.title}</strong><br>

                  <span class="muted">
                    ${ev.datetime.replace("T", " ")} | ${ev.location}
                  </span><br>

                  <span class="${statusClass}">Status: ${statusText}</span>

                  <div class="muted" style="margin-top:6px;">
                    <strong>Teilnehmer:</strong>
                    ${participantNames.length ? participantNames.join(", ") : "—"}
                  </div>

                  <div style="margin-top:6px;">
                    ${tagChips.join(" ")}
                  </div>
                </li>
              `;
        }).join("")}
          </ul>

        </section>
      </div>
    `;

        //Filterwerte setzen
        this.shadowRoot.querySelector("#filterStatus").value = filters.status;
        this.shadowRoot.querySelector("#filterParticipant").value = filters.participantId;
        this.shadowRoot.querySelector("#filterTag").value = filters.tagId;

        //Filter ändern (und ausgeben)
        const onFilterChange = () => {
            this.dispatchEvent(new CustomEvent("change-filters", {
                detail: {
                    status: this.shadowRoot.querySelector("#filterStatus").value,
                    participantId: this.shadowRoot.querySelector("#filterParticipant").value,
                    tagId: this.shadowRoot.querySelector("#filterTag").value
                },
                bubbles: true,
                composed: true
            }));
        };

        this.shadowRoot.querySelector("#filterStatus").onchange = onFilterChange;
        this.shadowRoot.querySelector("#filterParticipant").onchange = onFilterChange;
        this.shadowRoot.querySelector("#filterTag").onchange = onFilterChange;

        //Klick auf Event -> Detailseite öffnet sich
        this.shadowRoot.querySelectorAll(".list__item").forEach(item => {
            item.onclick = () => {
                this.dispatchEvent(new CustomEvent("select-event", {
                    detail: { id: item.dataset.id },
                    bubbles: true,
                    composed: true
                }));
            };
        });

        //Event erstellen Button -> Formular
        this.shadowRoot.querySelector("#btnCreate").onclick = () => {
            this.dispatchEvent(new CustomEvent("create-event", {
                bubbles: true,
                composed: true
            }));
        };
    }
}

customElements.define("eb-event-list", EventListView);
