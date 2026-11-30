"use strict";

/* MODUL 12 (Mandiri 4): <info-sesi>, hitung mundur masa berlaku token dari klaim "exp".
   Saat habis, komponen mengirim event "sesi-habis"; halaman yang memutuskan tindakannya. */

const templateSesi = document.createElement("template");
templateSesi.innerHTML = `
  <style>
    :host { display: inline-block; font-size: 13px; }
    .lencana {
      padding: 3px 10px;
      border-radius: 999px;
      background: var(--sesi-latar, rgba(139, 92, 246, .18));
      color: var(--sesi-teks, #d9ccff);
      white-space: nowrap;
    }
    .lencana.menipis { background: #fdecea; color: #b3261e; }
  </style>
  <span class="lencana" part="lencana">Sesi: <span class="sisa">--:--</span></span>`;

class InfoSesi extends HTMLElement {
  #timer = null;

  static get observedAttributes() { return ["exp"]; }

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.shadowRoot.appendChild(templateSesi.content.cloneNode(true));
  }

  connectedCallback() { this.#mulai(); }

  disconnectedCallback() { this.#hentikan(); }      // hindari timer yatim

  attributeChangedCallback() {
    if (this.isConnected) this.#mulai();            // exp berubah -> mulai ulang
  }

  #mulai() {
    this.#hentikan();
    if (!this.hasAttribute("exp")) return;
    this.#perbarui();
    this.#timer = setInterval(() => this.#perbarui(), 1000);
  }

  #hentikan() {
    if (this.#timer !== null) { clearInterval(this.#timer); this.#timer = null; }
  }

  #perbarui() {
    const exp = Number(this.getAttribute("exp"));
    const sisa = Math.max(0, Math.floor(exp - Date.now() / 1000));

    const mm = String(Math.floor(sisa / 60)).padStart(2, "0");
    const ss = String(sisa % 60).padStart(2, "0");
    this.shadowRoot.querySelector(".sisa").textContent = `${mm}:${ss}`;
    this.shadowRoot.querySelector(".lencana").classList.toggle("menipis", sisa <= 60);

    if (sisa === 0) {
      this.#hentikan();
      this.dispatchEvent(new CustomEvent("sesi-habis", { bubbles: true, composed: true }));
    }
  }
}
customElements.define("info-sesi", InfoSesi);
