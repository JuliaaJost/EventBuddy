import { model } from "../model/model.js";

class TagManagerView extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: "open" });
        this.editTagId = null; //der neu anlegen modus
    }

    connectedCallback() {
        model.addEventListener("change", () => this.render());
        this.render();
    }

    //Daten holen
    render() {
        const tags = model.tags;
        const events = model.events;

        this.shadowRoot.innerHTML = `
      <link rel="stylesheet" href="./styles/main.css">

      <section class="panel">
        <h2 style="margin:0;">Tag-Verwaltung</h2>

        <div style="margin-top: 12px;"> 
          <input class="input" id="tagName" placeholder="Neuen Tag erstellen..." /> <!-- Input Feld -->
        </div>

        <div class="row" style="margin-top:10px;">
          <button class="btn btn--primary" id="btnSaveTag">Speichern</button>
        </div>

        <p class="muted" style="margin-top:12px;">
          Hinweis: Tag löschen nur möglich, wenn kein Event zugeordnet ist.
        </p>
        
        <!-- Tag liste erzeugen-->
        <div class="list" style="margin-top:12px;">
          ${tags.map(t => {

            // prüfen, ob Tag verwendet wird
            const usedIn = events.filter(ev =>
                (ev.tagIds || []).some(id => String(id) === String(t.id))
            );

            const usedText = usedIn.length
                ? usedIn.map(ev => ev.title).join(", ")
                : "(keinem Event zugeordnet)";

            return `
              <div class="list__item" style="cursor: default;">
                <div style="font-weight:600;">${t.name}</div>
                <div class="muted"><strong>Zugeordnet zu:</strong> ${usedText}</div>

                <div class="row" style="margin-top:10px;">
                  <button class="btn" data-edit="${t.id}">Bearbeiten</button>
                  <button class="btn btn--danger" data-delete="${t.id}">Löschen</button>
                </div>
              </div>
            `;
        }).join("")}
        </div>
      </section>
    `;

        const input = this.shadowRoot.querySelector("#tagName");

        // Tag speichern
        this.shadowRoot.querySelector("#btnSaveTag").onclick = () => {
            const name = input.value.trim();
            if (!name) return;

            // Doppelte Namen verhinden
            const nameLower = name.toLowerCase();
            const duplicateExists = tags.some(t =>
                t.name.toLowerCase() === nameLower &&
                // wenn wir gerade editieren: gleicher Tag ist erlaubt
                (this.editTagId == null || String(t.id) !== String(this.editTagId))
            );

            if (duplicateExists) {
                alert("Diesen Tag-Namen gibt es bereits. Bitte wähle einen anderen Namen.");
                return;
            }

            // Bearbeiten
            if (this.editTagId != null) {
                const tag = tags.find(x => String(x.id) === String(this.editTagId));
                if (tag) tag.name = name;

                this.editTagId = null;
                input.value = "";
                model.dispatchEvent(new Event("change"));
                return;
            }

            // Neu anlegen
            const nextId = Math.max(0, ...tags.map(t => Number(t.id))) + 1;
            tags.push({ id: String(nextId), name });

            input.value = "";
            model.dispatchEvent(new Event("change"));
        };

        // Bearbeiten Buttons
        this.shadowRoot.querySelectorAll("[data-edit]").forEach(btn => {
            btn.onclick = () => {
                const id = btn.dataset.edit;
                const tag = tags.find(t => String(t.id) === String(id));
                if (!tag) return;

                this.editTagId = id;
                input.value = tag.name;
                input.focus();
            };
        });

        // Löschen Buttons
        this.shadowRoot.querySelectorAll("[data-delete]").forEach(btn => {
            btn.onclick = () => {
                const id = btn.dataset.delete;

                // Prüfen, ob Tag noch irgendwo verwendet wird
                const isUsed = events.some(ev =>
                    (ev.tagIds || []).some(tid => String(tid) === String(id))
                );

                if (isUsed) {
                    alert("Tag kann nicht gelöscht werden, da er noch einem Event zugeordnet ist.");
                    return;
                }

                const ok = confirm("Möchtest du diesen Tag wirklich löschen?");
                if (!ok) return;

                model.tags = model.tags.filter(t => String(t.id) !== String(id));
                model.dispatchEvent(new Event("change"));
            };
        });
    }
}

customElements.define("eb-tag-manager", TagManagerView);
