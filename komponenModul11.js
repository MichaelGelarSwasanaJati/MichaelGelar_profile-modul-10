/* =========================================================================
   MODUL 11: SHADOW DOM, <template>, <slot>, CSS CUSTOM PROPERTIES & EVENT
   ========================================================================= */

const templateKartu = document.createElement("template");
templateKartu.innerHTML = `
  <style>
    :host {
      display: block;
    }
    .kartu {
      border: 1px solid var(--kartu-garis, #ddd);
      border-radius: 8px;
      padding: 16px;
      background: var(--kartu-latar, transparent);
    }
    ::slotted(h3) {
      margin: 0 0 8px;
    }
    .btn-like {
      cursor: pointer;
    }
  </style>
  <article class="kartu">
    <slot name="judul">Tanpa judul</slot>
    <slot>Tanpa isi</slot>
    <button type="button" class="btn-like">Like (0)</button>
  </article>
`;

class KartuArtikelShadow extends HTMLElement {
  #like = 0;

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.shadowRoot.appendChild(templateKartu.content.cloneNode(true));

    const tombol = this.shadowRoot.querySelector(".btn-like");
    tombol.addEventListener("click", () => {
      this.#like++;
      tombol.textContent = `Like (${this.#like})`;
      this.dispatchEvent(
        new CustomEvent("suka", {
          detail: { jumlah: this.#like },
          bubbles: true,
          composed: true
        })
      );
    });
  }
}

customElements.define("kartu-artikel-shadow", KartuArtikelShadow);

class DaftarArtikel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  async connectedCallback() {
    this.shadowRoot.innerHTML = `<p class="status">Memuat...</p>`;
    try {
      const res = await fetch("https://jsonplaceholder.typicode.com/posts?_limit=4");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();

      const wadah = document.createElement("div");
      wadah.className = "daftar-artikel";

      data.forEach((item) => {
        const kartu = document.createElement("kartu-artikel-shadow");

        const h3 = document.createElement("h3");
        h3.setAttribute("slot", "judul");
        h3.textContent = item.title;

        const p = document.createElement("p");
        p.textContent = item.body;

        kartu.append(h3, p);
        wadah.appendChild(kartu);
      });

      this.shadowRoot.innerHTML = "";
      this.shadowRoot.appendChild(wadah);

      wadah.addEventListener("suka", (e) => {
        const judul = e.target?.querySelector?.('[slot="judul"]')?.textContent ?? "";
        console.log(`"${judul}" disukai: ${e.detail.jumlah} kali`);
      });
    } catch (err) {
      this.shadowRoot.innerHTML = `<p class="status">Gagal memuat artikel: ${err.message}</p>`;
    }
  }
}

customElements.define("daftar-artikel", DaftarArtikel);