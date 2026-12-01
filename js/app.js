const API_URL = "https://dummyjson.com/products?limit=200";

// Todas las tarjetas del catálogo se construyen con los datos recibidos de esta API.
let products = [];
const categoryLabels = {
  laptops: "Notebook",
  smartphones: "Smartphone",
  tablets: "Tablet",
  "mobile-accessories": "Accesorio"
};

let activeFilter = "all";
let searchTerm = "";

function readCart() {
  try {
    const stored = JSON.parse(localStorage.getItem("nexorCart") || "[]");
    return Array.isArray(stored) ? stored.filter((item) => item && Number.isFinite(Number(item.id)) && Number(item.quantity) > 0) : [];
  } catch {
    return [];
  }
}

let cart = readCart();

const productsGrid = document.getElementById("productsGrid");
const apiStatus = document.getElementById("apiStatus");
const cartCount = document.getElementById("cartCount");
const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");
const drawerCount = document.getElementById("drawerCount");
const cartDrawer = document.getElementById("cartDrawer");
const cartOverlay = document.getElementById("cartOverlay");
const toastMessage = document.getElementById("toastMessage");

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function safeImageURL(value) {
  const url = String(value || "");
  return url.startsWith("https://") ? url : "";
}

function formatPrice(price) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0
  }).format(Number(price) || 0);
}

function renderProducts() {
  const filteredProducts = products.filter((product) => {
    const matchesCategory = activeFilter === "all" || product.category === activeFilter;
    const matchesSearch = `${product.title} ${product.categoryLabel}`.toLowerCase().includes(searchTerm);
    return matchesCategory && matchesSearch;
  });

  if (filteredProducts.length === 0) {
    productsGrid.innerHTML = '<div class="empty-results">No encontramos productos con esa búsqueda.</div>';
    return;
  }

  productsGrid.innerHTML = filteredProducts.map((product) => {
    const image = safeImageURL(product.image);
    return `
      <article class="product-card">
        <div class="product-image">
          <span class="product-badge">API REST</span>
          ${image ? `<img src="${escapeHTML(image)}" alt="${escapeHTML(product.title)}" loading="lazy" decoding="async">` : '<span class="image-placeholder">Imagen no disponible</span>'}
        </div>
        <div class="product-info">
          <h3>${escapeHTML(product.title)}</h3>
          <div class="product-bottom">
            <span class="product-price">${formatPrice(product.price)}</span>
            <button class="add-cart" type="button" data-add="${Number(product.id)}" aria-label="Agregar ${escapeHTML(product.title)} al carrito">
              <i class="bi bi-plus-lg" aria-hidden="true"></i>
            </button>
          </div>
        </div>
      </article>
    `;
  }).join("");
}

productsGrid.addEventListener("error", (event) => {
  const image = event.target;
  if (image instanceof HTMLImageElement) {
    image.hidden = true;
    image.parentElement.classList.add("image-unavailable");
  }
}, true);

async function loadProducts() {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error(`Error HTTP ${response.status}`);
    const data = await response.json();
    const allowedCategories = Object.keys(categoryLabels);

    products = (data.products || [])
      .filter((item) => allowedCategories.includes(item.category))
      .map((item) => ({
        id: Number(item.id),
        title: item.title,
        category: item.category,
        categoryLabel: categoryLabels[item.category],
        price: Math.round(Number(item.price) * 1000),
        image: item.thumbnail || (Array.isArray(item.images) ? item.images[0] : ""),
        badge: "API REST"
      }));

    if (products.length === 0) throw new Error("La API no devolvió productos de estas categorías");
    apiStatus.textContent = `Catálogo cargado desde DummyJSON: ${products.length} productos obtenidos con fetch().`;
  } catch (error) {
    products = [];
    apiStatus.textContent = "No se pudo cargar el catálogo desde la API. Revisá tu conexión e intentá nuevamente.";
  }
  renderProducts();
}

function saveCart() {
  try {
    localStorage.setItem("nexorCart", JSON.stringify(cart));
  } catch {
    showToast("No se pudo guardar el carrito en este navegador");
  }
}

function showToast(message) {
  toastMessage.textContent = message;
  toastMessage.classList.add("show");
  window.setTimeout(() => toastMessage.classList.remove("show"), 2200);
}

function addToCart(productId) {
  const product = products.find((item) => item.id === productId);
  if (!product) return;

  const existingItem = cart.find((item) => item.id === productId);
  if (existingItem) existingItem.quantity += 1;
  else cart.push({ ...product, quantity: 1 });

  saveCart();
  renderCart();
  showToast("Producto agregado al carrito");
}

function changeQuantity(productId, change) {
  const item = cart.find((product) => product.id === productId);
  if (!item) return;
  item.quantity += change;
  if (item.quantity <= 0) cart = cart.filter((product) => product.id !== productId);
  saveCart();
  renderCart();
}

function removeFromCart(productId) {
  cart = cart.filter((item) => item.id !== productId);
  saveCart();
  renderCart();
}

function renderCart() {
  const totalItems = cart.reduce((total, item) => total + Number(item.quantity), 0);
  const totalPrice = cart.reduce((total, item) => total + Number(item.price) * Number(item.quantity), 0);

  cartCount.textContent = totalItems;
  drawerCount.textContent = `(${totalItems})`;
  cartTotal.textContent = formatPrice(totalPrice);
  document.getElementById("checkoutButton").disabled = cart.length === 0;

  if (cart.length === 0) {
    cartItems.innerHTML = `
      <div class="empty-cart">
        <i class="bi bi-bag" aria-hidden="true"></i>
        <p>Tu carrito está vacío.</p>
        <span>Sumá productos para verlos acá.</span>
      </div>`;
    return;
  }

  cartItems.innerHTML = cart.map((item) => `
    <article class="cart-item">
      ${safeImageURL(item.image) ? `<img src="${escapeHTML(safeImageURL(item.image))}" alt="" loading="lazy">` : ""}
      <div class="cart-item-info">
        <strong>${escapeHTML(item.title)}</strong>
        <span>${formatPrice(item.price)}</span>
        <div class="quantity-control">
          <button type="button" data-decrease="${Number(item.id)}" aria-label="Quitar una unidad">−</button>
          <span>${Number(item.quantity)}</span>
          <button type="button" data-increase="${Number(item.id)}" aria-label="Agregar una unidad">+</button>
        </div>
      </div>
      <button class="remove-item" type="button" data-remove="${Number(item.id)}" aria-label="Eliminar ${escapeHTML(item.title)}"><i class="bi bi-trash3" aria-hidden="true"></i></button>
    </article>
  `).join("");
}

function openCart() {
  cartDrawer.classList.add("open");
  cartOverlay.classList.add("visible");
  cartDrawer.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  document.getElementById("closeCart").focus();
}

function closeCart() {
  cartDrawer.classList.remove("open");
  cartOverlay.classList.remove("visible");
  cartDrawer.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  document.getElementById("openCart").focus();
}

productsGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");
  if (button) addToCart(Number(button.dataset.add));
});

cartItems.addEventListener("click", (event) => {
  const increase = event.target.closest("[data-increase]");
  const decrease = event.target.closest("[data-decrease]");
  const remove = event.target.closest("[data-remove]");
  if (increase) changeQuantity(Number(increase.dataset.increase), 1);
  if (decrease) changeQuantity(Number(decrease.dataset.decrease), -1);
  if (remove) removeFromCart(Number(remove.dataset.remove));
});

document.querySelectorAll(".filter-btn").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach((item) => {
      item.classList.remove("active");
      item.setAttribute("aria-pressed", "false");
    });
    button.classList.add("active");
    button.setAttribute("aria-pressed", "true");
    activeFilter = button.dataset.filter;
    renderProducts();
  });
});

document.querySelectorAll(".filter-btn").forEach((button) => {
  button.setAttribute("aria-pressed", button.classList.contains("active") ? "true" : "false");
});

document.getElementById("productSearch").addEventListener("input", (event) => {
  searchTerm = event.target.value.trim().toLowerCase();
  renderProducts();
});

document.querySelectorAll("[data-category]").forEach((categoryLink) => {
  categoryLink.addEventListener("click", () => {
    activeFilter = categoryLink.dataset.category;
    document.querySelectorAll(".filter-btn").forEach((button) => {
      const isActive = button.dataset.filter === activeFilter;
      button.classList.toggle("active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });
    renderProducts();
  });
});

document.getElementById("openCart").addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && cartDrawer.classList.contains("open")) closeCart();
});

document.getElementById("checkoutButton").addEventListener("click", () => {
  if (cart.length === 0) return;
  const summary = cart.map((item) => `${item.quantity} x ${item.title}`).join("\n");
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const message = `Hola NEXOR, quisiera consultar por estos productos:\n${summary}\nTotal estimado: ${formatPrice(total)}`;
  document.getElementById("message").value = message;
  closeCart();
  document.getElementById("contacto").scrollIntoView({ behavior: "smooth" });
  showToast("Preparamos tu consulta en el formulario");
});

document.getElementById("menuToggle").addEventListener("click", () => {
  const nav = document.getElementById("mainNav");
  const isOpen = nav.classList.toggle("open");
  document.getElementById("menuToggle").setAttribute("aria-expanded", String(isOpen));
});

document.querySelectorAll(".main-nav a").forEach((link) => {
  link.addEventListener("click", () => {
    document.getElementById("mainNav").classList.remove("open");
    document.getElementById("menuToggle").setAttribute("aria-expanded", "false");
  });
});

document.getElementById("contactForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const feedback = document.getElementById("formFeedback");
  const endpoint = form.getAttribute("action");

  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  feedback.textContent = "Enviando mensaje...";
  feedback.style.color = "#b8c1c1";

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      body: new FormData(form),
      headers: { Accept: "application/json" }
    });
    if (!response.ok) throw new Error("No se pudo enviar el formulario");
    feedback.textContent = "¡Mensaje enviado! Gracias por contactarte con NEXOR.";
    feedback.style.color = "#9fdaa9";
    form.reset();
  } catch {
    feedback.textContent = "No pudimos enviar el mensaje. Revisá tu conexión e intentá nuevamente.";
    feedback.style.color = "#ff928b";
  }
});

renderCart();
loadProducts();
