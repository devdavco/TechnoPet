# 🐾 Techno Pet

**Techno Pet** es una tienda en línea de tecnología para mascotas: comederos inteligentes, collares GPS, cámaras, fuentes IoT y más. El proyecto incluye una tienda pública (catálogo, carrito y compra), registro e inicio de sesión con JWT, y un panel de administración para gestionar los productos.

| Capa | Tecnología | Carpeta |
|---|---|---|
| Frontend | HTML5 + CSS3 + JavaScript (ES Modules, Web Components) + Bootstrap 5.3 | raíz del repositorio |
| Backend | Java 21 + Spring Boot 4 + Spring Security + JWT + JPA | `backend/tienda_mascotas` |
| Base de datos | MySQL | `database/` |

> Este README se centra en el **frontend**. Al final hay un resumen del backend y de la API que consume.

---

## Tabla de contenidos

1. [Características](#-características)
2. [Stack del frontend](#-stack-del-frontend)
3. [Cómo ejecutar el proyecto](#-cómo-ejecutar-el-proyecto)
4. [Estructura de carpetas](#-estructura-de-carpetas)
5. [Páginas](#-páginas)
6. [Arquitectura del frontend](#-arquitectura-del-frontend)
7. [Web Components](#-web-components)
8. [Capa de servicios (API)](#-capa-de-servicios-api)
9. [Autenticación y sesión](#-autenticación-y-sesión)
10. [Carrito de compras](#-carrito-de-compras)
11. [Catálogo: búsqueda, filtros, orden y paginación](#-catálogo-búsqueda-filtros-orden-y-paginación)
12. [Panel de administración](#-panel-de-administración)
13. [Formularios y validaciones](#-formularios-y-validaciones)
14. [Estilos y sistema de diseño](#-estilos-y-sistema-de-diseño)
15. [Eventos personalizados y almacenamiento local](#-eventos-personalizados-y-almacenamiento-local)
16. [Backend y API (resumen)](#-backend-y-api-resumen)
17. [Despliegue](#-despliegue)
18. [Pendientes y mejoras conocidas](#-pendientes-y-mejoras-conocidas)
19. [Equipo](#-equipo)

---

## ✨ Características

- **Home** con carrusel, categorías traídas del backend, 4 productos destacados aleatorios y sección de beneficios.
- **Catálogo** con búsqueda (sin tildes ni mayúsculas), filtros por categoría, precio máximo y disponibilidad, ordenamiento y paginación (6 productos por página). Admite búsqueda por URL: `products.html?q=collar`.
- **Carrito** persistente en `localStorage`, con panel lateral, control de stock, sincronización entre pestañas y compra real contra el backend (crea el pedido y descuenta stock).
- **Registro e inicio de sesión** con validaciones en el cliente y token **JWT**; opción "Recordarme".
- **Panel de administración** protegido por rol: listar, buscar, ver, crear, editar, duplicar y eliminar productos. Vista de tabla en escritorio y tarjetas en móvil.
- **Formulario de contacto** enviado a través de [Formspree](https://formspree.io/).
- **Diseño responsive** (Bootstrap 5) con animaciones de aparición al hacer scroll.

---

## 🧰 Stack del frontend

- **HTML5 semántico**: una página `.html` por vista (multi-page app, sin framework).
- **JavaScript vanilla (ES2020+)**:
  - **Custom Elements / Web Components** (`customElements.define`) para cada sección reutilizable.
  - **ES Modules** (`<script type="module">`, `import`/`export`).
  - `fetch` + `async/await` para hablar con la API.
- **Bootstrap 5.3.3** y **Bootstrap Icons 1.11.3** desde CDN (jsDelivr).
- **CSS propio** con variables (`:root`) para la paleta de marca.
- **Sin dependencias de npm ni paso de build**: los archivos se sirven tal cual.

---

## 🚀 Cómo ejecutar el proyecto

### Frontend

Como las páginas cargan el header/footer con `fetch` y usan ES Modules, **no funcionan abriendo el `.html` con doble clic** (`file://`). Hay que usar un servidor local:

**Opción A — Live Server (VS Code / IntelliJ)**

1. Abre la carpeta del repositorio.
2. Clic derecho en `index.html` → *Open with Live Server*.
3. Se abrirá en `http://127.0.0.1:5500` (puerto permitido por el CORS del backend).

**Opción B — Python**

```bash
python3 -m http.server 5500
# abrir http://localhost:5500
```

> Usa el puerto **5500**: el backend solo acepta peticiones CORS de `http://localhost:5500`, `http://127.0.0.1:5500` y del dominio de producción.

### ¿A qué backend se conecta?

Lo decide `services/api.js` según el host donde se abre la página:

| Dónde abres el front | URL de la API |
|---|---|
| `localhost` o `127.0.0.1` | `http://localhost:8080/api` |
| Cualquier otro dominio | `https://p01--technotpet--hdlxpkfybyqg.code.run/api` |

Si trabajas en local, **levanta también el backend** (ver abajo). Si quieres usar el backend desplegado desde local, cambia temporalmente `API_URL` en `services/api.js`.

### Backend (resumen)

Requisitos: **Java 21** y una base de datos **MySQL**.

```bash
cd backend/tienda_mascotas
export DB_USER=tu_usuario
./gradlew bootRun          # levanta la API en http://localhost:8080
```

Para usar una base local, crea el esquema con `database/script.sql`, carga los datos de ejemplo con `database/inserts.sql` y ajusta `spring.datasource.*` en `src/main/resources/application.properties`.

Al arrancar, `DataInitializer` crea un usuario administrador (`admin@admin.com`) si no existe; su contraseña inicial está en `config/DataInitializer.java` y **debe cambiarse en producción**.

---

## 📁 Estructura de carpetas

```
TechnoPet/
├── index.html              # Home
├── products.html           # Catálogo
├── login.html              # Inicio de sesión
├── registro.html           # Crear cuenta
├── admin.html              # Panel de administración (solo rol admin)
├── contact.html            # Contáctanos
├── about.html              # Acerca de nosotros
│
├── layouts/                # Fragmentos HTML compartidos (cargados con fetch)
│   ├── header.html
│   ├── headerAdmin.html
│   └── footer.html
│
├── services/               # Comunicación con el backend
│   ├── api.js              # apiFetch, URL base, token JWT
│   ├── api_products.js     # productos + finalizar pedido
│   └── api_categories.js   # categorías
│
├── scripts/
│   ├── components.js       # Carga layouts + animaciones globales
│   ├── logo/logo-full.js   # <logo-full> (SVG del logo)
│   ├── auth/               # Sesión, login, guardia de admin, menú de sesión
│   ├── cart/               # Botón, panel y almacenamiento del carrito
│   └── pages/
│       ├── home/           # Secciones de la home
│       ├── products/       # Catálogo (estado, búsqueda, filtros, orden, paginación, tarjeta)
│       ├── admin/          # Panel admin (api, dom, eventos, utilidades, formulario)
│       ├── login/
│       ├── registro/
│       ├── about/
│       └── contact.js
│
├── css/                    # Estilos propios
├── assets/                 # Imágenes (.webp) y favicon
├── data/                   # JSON de la versión sin backend (ya no se usan)
├── database/               # script.sql, inserts.sql y diagrama MER.png
└── backend/tienda_mascotas # API Spring Boot
```

---

## 📄 Páginas

| Página | Qué hace | Scripts principales |
|---|---|---|
| `index.html` | Hero con carrusel, categorías, productos destacados y beneficios | `pages/home/*` |
| `products.html` | Catálogo completo con búsqueda, filtros, orden y paginación | `pages/products/*`, `services/api_products.js` |
| `login.html` | Inicio de sesión; redirige según el rol | `pages/login/login.js`, `auth/auth.js` |
| `registro.html` | Registro de clientes (`POST /api/registro`) | `pages/registro/*` |
| `admin.html` | CRUD de productos | `pages/admin/*`, `auth/admin-guard.js` |
| `contact.html` | Formulario de contacto vía Formspree | `pages/contact.js` |
| `about.html` | Historia, diferenciales, misión y equipo | `pages/about/*` |

Todas las páginas públicas comparten **header** (con carrito y menú de sesión) y **footer**. `admin.html` usa su propio header con buscador.

---

## 🏗 Arquitectura del frontend

```
 HTML de la página
   │
   ├─ components.js ──fetch──► layouts/header.html, footer.html, headerAdmin.html
   │
   ├─ Web Components (<section-hero>, <catalog-search>, <cart-panel>…)
   │        │
   │        ▼
   ├─ services/*.js ──apiFetch──► API Spring Boot (/api/...)
   │        │                         ▲
   │        └── token JWT ────────────┘  (Authorization: Bearer …)
   │
   └─ localStorage / sessionStorage (sesión y carrito)
```

Principios que sigue el código:

1. **Una responsabilidad por archivo**: cada componente pinta su parte; los servicios son el único punto de acceso a la API.
2. **Adaptadores de datos**: el backend responde en español (`nombre`, `precio`, `stock`…) y el front trabaja con un modelo propio (`name`, `price`, `quantity`…). La conversión está en `aProductoTienda()` (`api_products.js`) y `toAdminProduct()` / `toProductoDTO()` (`pages/admin/api.js`).
3. **Comunicación por eventos**: los componentes se avisan cambios con `CustomEvent` sobre `document` en vez de depender unos de otros.
4. **Delegación de eventos**: los botones que se crean dinámicamente (p. ej. "Añadir al carrito") se escuchan en `document`.

### Carga de layouts (`scripts/components.js`)

`loadComponent(id, ruta)` busca un `<div id="...">` y lo **reemplaza** (`outerHTML`) por el HTML del archivo:

| Placeholder | Archivo |
|---|---|
| `#header-component` | `layouts/header.html` |
| `#footer-component` | `layouts/footer.html` |
| `#header-admin` | `layouts/headerAdmin.html` |

El mismo archivo agrega efectos globales:
- **Aparición al hacer scroll** (`IntersectionObserver` + clase `.reveal` / `.is-visible`), y un `MutationObserver` para aplicarlo también a lo que se dibuja después.
- **Sombra del header** al bajar (`.header-scrolled`).
- `window.bumpCart()` para animar el ícono del carrito.

### Orden de carga de scripts

En cada página se respeta este orden (importa, porque algunos scripts usan `bootstrap` global o elementos de los layouts):

1. `logo-full.js` → 2. `components.js` → 3. carrito y sesión → 4. scripts de la página → 5. `bootstrap.bundle.min.js`.

En `admin.html`, `admin-guard.js` se carga **en el `<head>` y sin `defer`**, para redirigir antes de pintar la página.

---

## 🧩 Web Components

| Etiqueta | Archivo | Descripción |
|---|---|---|
| `<logo-full>` | `scripts/logo/logo-full.js` | Logo SVG (ícono + texto) |
| `<cart-button>` | `scripts/cart/cart-button.js` | Ícono del carrito con contador de unidades |
| `<cart-panel>` | `scripts/cart/cart-panel.js` | Offcanvas con los productos, total y "Finalizar compra" |
| `<session-menu>` | `scripts/auth/session-menu.js` | "Login/Registro", o "Panel admin" + "Cerrar sesión". Atributo `modo="admin"` para el header del panel |
| `<section-hero>` | `pages/home/section-hero.js` | Título y carrusel de la home |
| `<section-categories>` | `pages/home/section-categories.js` | Tarjetas de categorías (desde la API) |
| `<section-top-products>` | `pages/home/section-top-products.js` | 4 productos aleatorios |
| `<section-benefits>` | `pages/home/section-benefits.js` | Envíos, pago seguro y soporte |
| `<catalog-search>` | `pages/products/catalog-search.js` | Barra de búsqueda (lee `?q=`) |
| `<catalog-header>` | `pages/products/catalog-header.js` | Breadcrumb, título y descripción |
| `<filters-component>` | `pages/products/filters-component.js` | Panel de filtros (offcanvas en móvil) |
| `<order-component>` | `pages/products/order-component.js` | Selector de orden y texto "Mostrando X–Y de Z" |
| `<catalog-pagination>` | `pages/products/catalog-pagination.js` | Botones Anterior / números / Siguiente |
| `<new-product-component>` | `pages/admin/new-product-component.js` | Botón y modal "Añadir producto" |
| `<benefits-section>` / `<benefit-card>` | `pages/about/*` | Diferenciales en "Acerca de" |

La tarjeta de producto no es un custom element sino una función: `createProductCard(product, colClass)` en `pages/products/product-card.js`, usada en la home y en el catálogo.

---

## 🔌 Capa de servicios (API)

### `services/api.js`

| Export | Qué hace |
|---|---|
| `API_URL` | URL base según el entorno |
| `CLAVE_SESION` | `"technopet-session"` |
| `apiFetch(ruta, opciones)` | `fetch` con URL base, JSON y `Authorization: Bearer <token>`. Si la respuesta no es 2xx lanza un `Error` con el mensaje del backend y `error.status` |
| `obtenerToken()` | Devuelve el token, o `null` si no hay sesión o **ya venció** (lee el `exp` del JWT y cierra la sesión) |
| `borrarSesion()` | Limpia `localStorage` y `sessionStorage` |

Ejemplo:

```js
import { apiFetch } from "./services/api.js";

const productos = await apiFetch("/productos");
await apiFetch("/productos/3", { method: "PUT", body: { nombre: "Nuevo nombre", /* … */ } });
```

### `services/api_products.js`

- `obtenerProductos()` → `GET /productos`, convierte cada `ProductoDTO` al modelo de la tienda. Devuelve `[]` si falla.
- `finalizarPedido(usuarioId, carrito)` → `POST /pedidos` y luego un `POST /detalle-pedidos` por cada producto (el backend descuenta el stock). Al terminar emite `productos:actualizados`.

### `services/api_categories.js`

- `getCategories()` → `GET /categorias`, devuelve `{ id, title, description, icon }`. Los íconos de Bootstrap se asignan en el front por id (1 juguetes, 2 alimentación, 3 vigilancia, 4 higiene).

### Modelo de producto en el front

```js
{
  id: 3,
  name: "Fuente PureFlow IoT",
  price: 144000,
  currency_price: "$",
  description: "…",
  image: "https://…",
  quantity: 65,              // stock
  category: "Alimentación",  // en la tienda: nombre; en el panel admin: id
  stock: true                // quantity > 0
}
```

Los precios se muestran con formato colombiano: `toLocaleString("es-CO")` → `$144.000`.

---

## 🔐 Autenticación y sesión

1. `login.js` llama a `iniciarSesion(email, password, recordar)` (`auth/auth.js`) → `POST /api/login`.
2. El backend responde `{ token, id, nombre, email, rol }`.
3. Se guarda la sesión como JSON en la clave `technopet-session`:
   - con **"Recordarme"** → `localStorage` (sobrevive al cerrar el navegador);
   - sin él → `sessionStorage`.
4. El rol `ADMIN` se guarda como `"admin"`; cualquier otro como `"cliente"`.
5. Redirección: admin → `admin.html`; cliente → `index.html`. Si ya hay sesión, `login.html` redirige directamente.

Funciones útiles de `auth/auth.js`: `obtenerSesion()`, `haySesionAdmin()`, `cerrarSesion()`.

**Protección del panel**: `auth/admin-guard.js` lee la sesión, decodifica el JWT y, si no hay token válido o el rol no es `admin`, hace `location.replace("./login.html")`. Es una protección de interfaz; la seguridad real la aplica el backend (las rutas de escritura exigen token).

**Vencimiento**: el token dura 1 hora (`jwt.expiration=3600000`). Cada llamada comprueba el `exp` y cierra la sesión si venció.

---

## 🛒 Carrito de compras

Archivos: `scripts/cart/cart-storage.js`, `cart-button.js`, `cart-panel.js`.

- Se guarda en `localStorage` (`technopet-cart`) solo como `[{ id: "3", cantidad: 2 }]`; nombre, precio y stock se leen siempre del catálogo actual.
- `agregarAlCarrito(id, stock)` no deja superar el stock disponible y muestra un aviso ("Agregado al carrito" / "No hay más unidades disponibles").
- `ajustarCarrito(productos)` quita productos que ya no existen o están agotados y recorta cantidades al stock.
- Cualquier botón con la clase `.add-to-cart-btn` y los atributos `data-id` y `data-stock` agrega al carrito (delegación de eventos).
- El carrito se **sincroniza entre pestañas** con el evento `storage`.

**Finalizar compra**:
1. Si no hay sesión, se pide iniciarla y se redirige a `login.html`.
2. Se crea el pedido en el backend con el `id` del usuario y un detalle por producto.
3. Si todo va bien se vacía el carrito y aparece "¡Compra realizada!". Si algo falla se muestra el mensaje del backend y se recarga el stock.
4. El botón se deshabilita al pulsarlo para evitar pedidos duplicados por doble clic.

---

## 🔎 Catálogo: búsqueda, filtros, orden y paginación

El estado vive en `pages/products/catalog-state.js` y cada cambio ejecuta `actualizarCatalogo()` con este flujo:

```
todos los productos → buscar → filtrar → ordenar → paginar → dibujar tarjetas + resumen + paginación
```

| Paso | Archivo | Detalle |
|---|---|---|
| Búsqueda | `catalog-search.js` | En nombre, categoría y descripción; ignora tildes y mayúsculas. Lee `?q=` de la URL |
| Filtros | `filters-component.js` | Categorías (con contador), precio máximo (rango en pasos de $10.000) y "Solo disponibles". Se aplican con el botón **Aplicar filtros** |
| Orden | `order-component.js` | Recomendado, mayor/menor precio, nombre A–Z / Z–A |
| Paginación | `catalog-pagination.js` | `PRODUCTOS_POR_PAGINA = 6` |
| Render | `product-list.js` + `product-card.js` | Mensaje propio si no hay resultados |

Buscar, filtrar u ordenar vuelve a la página 1. Después de una compra, el catálogo se recarga al recibir `productos:actualizados`.

---

## 🛠 Panel de administración

Archivos en `scripts/pages/admin/`:

| Archivo | Rol |
|---|---|
| `main.js` | Punto de entrada: estado, acciones y arranque |
| `api.js` | CRUD contra `/api/productos` + adaptadores front ⇄ `ProductoDTO` |
| `dom.js` | Pinta tabla (≥ 768 px) y tarjetas (< 768 px), modal y toast |
| `events.js` | Conecta botones, lee y valida el formulario de edición |
| `utils.js` | Formato de precio, nombre de categoría, búsqueda, recorte de descripción |
| `new-product-component.js` | Modal "Añadir producto" |
| `validate-new-product.js` | Validación del alta y emisión de `product:created` |

Funciones:
- **Buscar** desde el header (nombre, categoría o descripción).
- **Ver** detalle, **editar** (nombre, moneda, precio, stock, categoría, descripción), **duplicar** (crea "… (copia)") y **eliminar** con confirmación.
- Badges de **Agotado** (stock 0) y **Stock bajo** (≤ 5).
- Un único modal reutilizado en modo `view` / `edit` / `delete`.
- Toast con el resultado o el error del backend (p. ej. no se puede eliminar un producto que ya está en un pedido).

---

## ✅ Formularios y validaciones

| Formulario | Reglas |
|---|---|
| **Registro** (`validar-registro.js`) | Nombre y apellido, solo letras; teléfono de 7 a 15 dígitos (admite `+`); email válido; contraseña ≥ 8 caracteres con al menos una letra y un número; confirmación igual; aceptar términos. El correo duplicado lo informa el backend (400) |
| **Login** | Validación nativa de Bootstrap (`was-validated`); mostrar/ocultar contraseña |
| **Nuevo producto** | Nombre ≥ 3; categoría obligatoria; precio ≥ 1; stock ≥ 0; descripción opcional pero ≥ 15 si se escribe; imagen como URL (máx. 500 caracteres) |
| **Editar producto** | Nombre no vacío; precio y stock ≥ 0; categoría obligatoria |
| **Contacto** | Campos obligatorios, teléfono de 7 a 15 dígitos, aceptación de privacidad; envío por `fetch` a Formspree |

---

## 🎨 Estilos y sistema de diseño

Los estilos propios están en `css/` y se cargan **después de Bootstrap** para poder sobrescribirlo.

| Archivo | Uso |
|---|---|
| `style.css` | Variables de marca, utilidades, botones (`.btn-customer`, `.btn-brand`), categorías, animaciones y ajustes globales de Bootstrap |
| `cart.css` | Botón, panel y aviso del carrito |
| `catalog-search.css`, `catalog-header.css`, `catalog-pagination.css`, `page_products.css` | Catálogo |
| `modal_add_product.css` | Modal de alta de productos |

### Paleta de colores

| Color | Hex | Variable |
|---|---|---|
| Verde azulado oscuro (primario) | `#0A3F40` | `--color-brand-primary` |
| Turquesa (secundario) | `#1BB8AA` | `--color-brand-secondary` |
| Terracota | `#D05A3F` | `--color-brand-terracotta` |
| Naranja | `#E09633` | `--color-brand-orange` |
| Crema (fondo) | `#FAF6F0` | `--color-neutral-cream` |
| Azul oscuro (texto) | `#1E2B38` | `--color-neutral-dark` |

Clases utilitarias propias frecuentes: `.bg-neutral-cream`, `.bg-color-primary`, `.bg-color-secondary`, `.color-primary`, `.color-neutral-dark`, `.eyebrow`, `.badge-container`.

### Bordes redondeados

El proyecto usa **una sola escala de 4 radios**, definida en `css/style.css` (`:root`). Las variables `--bs-border-radius*` de Bootstrap apuntan a esta escala, así que sus componentes (botones, campos, dropdowns, modales…) la siguen solos.

| Nivel | Variable | Valor | Clase de Bootstrap | Úsalo en |
|---|---|---|---|---|
| Pequeño | `--radius-sm` | `0.5rem` | `rounded-1`, `rounded-2` | Badges, miniaturas, íconos, botones de cantidad, paginación, `btn-sm` |
| Mediano | `--radius-md` | `0.75rem` | `rounded`, `rounded-3` | Botones, campos, selects, toasts, alertas, dropdowns |
| Grande | `--radius-lg` | `1.25rem` | `rounded-4`, `rounded-5` | Tarjetas, modales, paneles, tablas, secciones e imágenes grandes |
| Pastilla | `--radius-pill` | `50rem` | `rounded-pill` | Chips, contadores y botones de llamada a la acción redondos |

Reglas:

- **No escribas valores sueltos** (`border-radius: 6px`, `0.25rem`…). Usa `var(--radius-*)` en CSS o la clase de Bootstrap en HTML.
- Elige el radio según **el tamaño del elemento**: un elemento dentro de otro siempre tiene un radio igual o menor que su contenedor (botón `md` dentro de tarjeta `lg`).
- `rounded-circle` solo para avatares y elementos cuadrados que deben verse circulares.
- Los paneles laterales (`offcanvas`) solo redondean el lado que da hacia la página, y en los `input-group` las esquinas internas quedan rectas.
- `--tp-radius` es un alias antiguo de `--radius-lg`; no lo uses en código nuevo.

### Imágenes

Las imágenes propias están en `assets/` en formato **WebP** (home, about, login) y el favicon en `.ico`, `.svg` y `apple-touch-icon.png`. Las imágenes de productos son URLs externas guardadas en la base de datos; si fallan se muestra el favicon como reemplazo.

---

## 📡 Eventos personalizados y almacenamiento local

| Evento | Lo emite | Lo escucha |
|---|---|---|
| `carrito:actualizado` | `cart-storage.js` | `<cart-button>`, `<cart-panel>` |
| `productos:actualizados` | `api_products.js` (tras una compra) | `catalog-state.js` |
| `product:created` | `validate-new-product.js` | `admin/main.js` |

| Clave | Almacenamiento | Contenido |
|---|---|---|
| `technopet-session` | `localStorage` o `sessionStorage` | `{ id, nombre, email, rol, token }` |
| `technopet-cart` | `localStorage` | `[{ id, cantidad }]` |

---

## ☕ Backend y API (resumen)

`backend/tienda_mascotas` — Spring Boot 4.1, Java 21, Spring Data JPA, Spring Security (stateless) con JWT (jjwt 0.12), Bean Validation, Lombok y MySQL.

Paquetes: `controller`, `service`, `repository`, `model`, `dto`, `security`, `config`, `exception`.

| Método | Ruta | Acceso | Usado por el front |
|---|---|---|---|
| POST | `/api/registro` | Público | Registro |
| POST | `/api/login` | Público | Login |
| GET | `/api/productos`, `/api/productos/{id}` | Público | Home, catálogo, carrito, admin |
| POST / PUT / DELETE | `/api/productos[/{id}]` | Con token | Panel admin |
| GET | `/api/categorias`, `/api/categorias/{id}` | Público | Home, admin |
| POST / PUT / DELETE | `/api/categorias[/{id}]` | Con token | — |
| GET / POST / DELETE | `/api/pedidos`, `/api/pedidos/usuario/{id}` | Con token | Finalizar compra |
| PUT | `/api/pedidos/{id}/estado` | Con token | — |
| CRUD | `/api/detalle-pedidos` | Con token | Finalizar compra |
| CRUD | `/api/usuarios` | Con token | — |

**CORS** se configura con `cors.allowed-origins` en `application.properties`. Si despliegas el front en otro dominio o usas otro puerto en local, agrégalo ahí.

El modelo de datos (usuarios, categorías, productos, pedidos y detalle de pedidos) está en `database/script.sql` y en el diagrama `database/MER.png`.

---

## 🌐 Despliegue

- **Frontend**: sitio estático (sin build). Actualmente publicado en Cloudflare (`https://technopet.cloudflare-bubbling537.workers.dev`). Basta con subir la raíz del repositorio (sin `backend/` ni `database/`).
- **Backend**: imagen Docker (`backend/tienda_mascotas/Dockerfile`, multi-stage con Temurin 21) desplegada en Northflank. Variables necesarias: `DB_USER`, la contraseña de la base de datos y `PORT` (opcional, 8080 por defecto).

Al cambiar la URL del backend, actualiza `API_PRODUCCION` en `services/api.js`.

---

## 📝 Pendientes y mejoras conocidas

Detectados durante la revisión del código:

- **Contacto**: `contact.html` carga `./contact.js`, pero el archivo está en `./scripts/pages/contact.js`. Sin ese script, el formulario se envía de forma tradicional a Formspree (sale de la página y no valida el teléfono). Corregir la ruta del `<script>`.
- **Seguridad**: `application.properties` contiene el secreto JWT y la configuración de la base de datos de producción. Conviene moverlos a variables de entorno (`${JWT_SECRET}`, `${DB_URL}`, `${DB_PASSWORD}`) y cambiar la contraseña inicial del administrador.
- **Compra no atómica**: el pedido se crea con varias llamadas (`/pedidos` + una por producto). Si una falla a mitad, el pedido queda parcial. Lo ideal sería un único endpoint transaccional.
- **Categorías de la home**: las tarjetas apuntan a `#`; podrían enlazar a `products.html?q=<categoría>` o a un filtro por categoría.
- **Código sin uso** que se puede eliminar: `data/*.json`, `scripts/auth/usuarios.js`, `scripts/pages/admin/storage.js`, `generateId()` y `setupToggleEvent()`, el bloque final de `DOMContentLoaded` en `login.js` y la carga de `section-hero` en `components.js` (no existe ese contenedor).
- **Orden de CSS**: en `products.html`, `login.html`, `registro.html` y `about.html`, `style.css` se carga antes que Bootstrap, así que Bootstrap puede pisar estilos propios.
- **"¿Olvidaste tu contraseña?"** aún no está implementado.
- **`about.html`**: el footer está dentro del `.container`, a diferencia del resto de páginas.

---

## 👥 Equipo

| Nombre | Rol |
|---|---|
| Juan David Corrales | CEO |
| Jessica Manturano | CFO |
| Felipe Ramos | CTO |
| Stefania Redondo | COO |

---

© 2026 Techno Pet. Todos los derechos reservados.
