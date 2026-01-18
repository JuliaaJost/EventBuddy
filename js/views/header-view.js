class HeaderView extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: "open" });
    }

    connectedCallback() {
        this.shadowRoot.innerHTML = `
      <link rel="stylesheet" href="./styles/main.css">
      <header class="appbar">
        <div class="appbar__inner">
          <div class="appbar__brand">EventBuddy</div>
          <div class="appbar__actions">
            <button class="btn" id="btnList">Event-Liste</button>
            <button class="btn" id="btnTags">Tags</button>
          </div>
        </div>
      </header>
    `;

        //Buttons
        this.shadowRoot.querySelector("#btnList").onclick = () => {
            document.dispatchEvent(new CustomEvent("open-list"));
        };

        this.shadowRoot.querySelector("#btnTags").onclick = () => {
            document.dispatchEvent(new CustomEvent("open-tags"));
        };
    }
}

customElements.define("eb-header", HeaderView);
