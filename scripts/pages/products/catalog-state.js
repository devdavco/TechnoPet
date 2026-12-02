import { obtenerProductos, EVENTO_PRODUCTOS } from "../../../services/api_products.js";
import { buscarProductos } from "./catalog-search.js";
import { filtrarProductos, prepararFiltros } from "./filters-component.js";
import { ordenarProductos, dibujarResumen } from "./order-component.js";
import { dibujarProductos, dibujarSkeleton } from "./product-list.js";
import { dibujarPaginacion } from "./catalog-pagination.js";

// Datos compartidos del catálogo.
// Los componentes los cambian con las funciones de abajo, solo cuando el usuario hace algo
// (nunca al cargarse, porque en ese momento este archivo todavía no terminó de cargar).
let todosLosProductos = [];
// true hasta que llega la primera respuesta del backend
let cargando = true;
export let busqueda = "";
export let pagina = 1;
export let filtros = { categorias: [], precioMax: null, soloDisponibles: false };
export let orden = "recomendado";

export const PRODUCTOS_POR_PAGINA = 6;

// Recalcula la lista y vuelve a dibujar.
// Orden: productos -> búsqueda -> filtros -> orden -> paginación -> dibujar
function actualizarCatalogo() {
  // Si el usuario busca antes de que lleguen los productos, guardamos el texto y
  // lo aplicamos al terminar la carga (iniciarCatalogo), sin borrar los skeleton
  if (cargando) return;

  let productos = buscarProductos(todosLosProductos, busqueda);
  productos = filtrarProductos(productos, filtros);
  productos = ordenarProductos(productos, orden);

  const total = productos.length;
  const inicio = (pagina - 1) * PRODUCTOS_POR_PAGINA;
  const productosPagina = productos.slice(inicio, inicio + PRODUCTOS_POR_PAGINA);

  dibujarProductos(productosPagina);
  dibujarResumen(inicio + 1, inicio + productosPagina.length, total);
  dibujarPaginacion(total);
}

// Cambia la página desde los controles de paginación
export function cambiarPagina(nuevaPagina) {
  pagina = nuevaPagina;
  actualizarCatalogo();
}

// Actualiza el texto buscado y vuelve a la primera página
export function buscarEnCatalogo(texto) {
  busqueda = texto;
  pagina = 1;
  actualizarCatalogo();
}

// Aplica los filtros del panel y vuelve a la primera página
export function filtrarEnCatalogo(nuevosFiltros) {
  filtros = nuevosFiltros;

  // Mantenemos ?categoria= en la URL igual a lo que el usuario dejó marcado
  // (así un recargar o compartir el enlace muestra lo mismo)
  const url = new URL(window.location.href);
  if (filtros.categorias.length === 1) {
    url.searchParams.set("categoria", filtros.categorias[0]);
  } else {
    url.searchParams.delete("categoria");
  }
  history.replaceState(null, "", url);

  pagina = 1;
  actualizarCatalogo();
}

// Cambia el orden y vuelve a la primera página
export function ordenarCatalogo(nuevoOrden) {
  orden = nuevoOrden;
  pagina = 1;
  actualizarCatalogo();
}

// Al abrir la página: cargamos los productos, preparamos los filtros y dibujamos
async function iniciarCatalogo() {
  // Mientras responde el backend: tarjetas skeleton (filtros, orden y paginación
  // se dibujan deshabilitados por sus propios componentes)
  dibujarSkeleton(PRODUCTOS_POR_PAGINA);

  todosLosProductos = await obtenerProductos();
  cargando = false;

  // Si la URL trae ?q=texto, empezamos con esa búsqueda
  const textoUrl = new URLSearchParams(window.location.search).get("q");
  if (textoUrl && busqueda === "") {
    busqueda = textoUrl;
  }

  // Si la URL trae ?categoria=Nombre (enlaces de la home), empezamos con ese filtro.
  // Se compara sin tildes ni mayúsculas y se usa el nombre tal como viene del backend.
  const categoriaUrl = new URLSearchParams(window.location.search).get("categoria");
  if (categoriaUrl) {
    const normalizar = (texto) =>
      String(texto).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
    const encontrada = todosLosProductos.find(
      (producto) => normalizar(producto.category) === normalizar(categoriaUrl),
    );
    if (encontrada) {
      filtros = { ...filtros, categorias: [encontrada.category] };
    }
  }

  prepararFiltros(todosLosProductos, filtros.categorias);
  actualizarCatalogo();
}

// Después de una compra cambia el stock: recargamos los productos y volvemos a dibujar
document.addEventListener(EVENTO_PRODUCTOS, async function () {
  todosLosProductos = await obtenerProductos();
  actualizarCatalogo();
});

document.addEventListener("DOMContentLoaded", iniciarCatalogo);
