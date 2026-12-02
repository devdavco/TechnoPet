import { obtenerProductos } from "../../../services/api_products.js";
import { createProductCard, createProductSkeleton } from "../products/product-card.js";

const CANTIDAD = 4;
const COLUMNA = "col-12 col-sm-6 col-lg-3";

const content = {
  title: "Top Recomendados",
  subtitle: "Productos destacados",
  description: "Soluciones IoT con la más alta calificación de tutores.",
  linkText: "Ver todo el catálogo",
  linkHref: "./products.html",
};

class SectionTopProducts extends HTMLElement {
  async connectedCallback() {
    // 1. Dibujamos la sección de inmediato con tarjetas skeleton
    this.innerHTML = `
      <div class="py-5">
        <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3">
          <div>
            <p class="eyebrow mb-1">${content.title}</p>
            <h2 class="display-5 fw-bold mb-1 color-neutral-dark">${content.subtitle}</h2>
            <p class="mb-0 text-secondary">${content.description}</p>
          </div>

          <a href="${content.linkHref}"
             class="d-inline-flex align-items-center gap-2 fw-semibold text-decoration-none color-primary text-nowrap">
            ${content.linkText}
            <i class="bi bi-arrow-right" aria-hidden="true"></i>
          </a>
        </div>

        <div class="row g-4 pt-5" data-role="top-products" aria-busy="true" aria-live="polite">
          <span class="visually-hidden">Cargando productos destacados…</span>
          ${Array.from({ length: CANTIDAD }, () => createProductSkeleton(COLUMNA)).join("")}
        </div>
      </div>
    `;

    // 2. Pedimos los productos al backend y reemplazamos los skeleton
    const contenedor = this.querySelector('[data-role="top-products"]');
    const products = await obtenerProductos();

    contenedor.setAttribute("aria-busy", "false");

    // obtenerProductos devuelve [] si el backend falló o no hay productos
    if (products.length === 0) {
      contenedor.innerHTML = `
        <div class="col-12">
          <div class="text-center text-secondary py-5 bg-white rounded-4">
            <i class="bi bi-box-seam fs-1 d-block mb-2" aria-hidden="true"></i>
            <p class="mb-3">No pudimos cargar los productos destacados en este momento.</p>
            <a href="${content.linkHref}" class="btn btn-customer px-4">Ir al catálogo</a>
          </div>
        </div>
      `;
      return;
    }

    // Preferimos productos con stock; si no alcanzan, completamos con los agotados
    const mezclar = (lista) => [...lista].sort(() => Math.random() - 0.5);
    const conStock = mezclar(products.filter((p) => p.quantity > 0));
    const sinStock = mezclar(products.filter((p) => !(p.quantity > 0)));
    const destacados = [...conStock, ...sinStock].slice(0, CANTIDAD);

    contenedor.innerHTML = destacados.map((product) => createProductCard(product, COLUMNA)).join("");
  }
}

customElements.define("section-top-products", SectionTopProducts);
