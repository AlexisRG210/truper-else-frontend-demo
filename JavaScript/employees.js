const API_URL = "http://127.0.0.1:8000/iron";
let localInventory = [];
let cart = [];

// Auxiliar de imágenes estáticas automáticas para la ferretería
function getProductImage(name) {
    const lowerName = name.toLowerCase();
    if (lowerName.includes("martillo")) return "https://www.tooltown.mx/cdn/shop/files/MA-16F.jpg?v=1779493752";
    if (lowerName.includes("cinta")) return "https://cms.grupoferrepat.net/assets/img/productos/ME900103271.webp";
    if (lowerName.includes("flexómetro") || lowerName.includes("flexometro")) return "https://m.media-amazon.com/images/I/71yNOhZ5FBL.jpg";
    if (lowerName.includes("pinza")) return "https://ferreteriaeloso.mx/cdn/shop/files/43e1a36f-53a7-4a97-bd1c-b1fd0c7613ab.jpg?v=1738222875";
    if (lowerName.includes("desarmador") || lowerName.includes("destornillador")) return "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSfNx7zz2uwd_SH53OOKZFpvc_ofPsy-Mn2aQ&s";
    return "https://cdn-icons-png.flaticon.com/512/2972/2972449.png";
}

// 1. Cargar datos vivos desde FastAPI + MySQL
async function loadInventory() {
    const grid = document.getElementById("inventory-grid");
    const counter = document.getElementById("products-count");

    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error("Error en la respuesta del servidor.");
        
        localInventory = await response.json();
        counter.innerText = `Mostrando ${localInventory.length} productos`;
        
        renderGrid(localInventory);
    } catch (error) {
        console.error("Error cargando inventario:", error);
        grid.innerHTML = `<p style="grid-column: 1/-1; color: var(--alert-red); text-align: center;">Error de comunicación con la API. Enciende el backend en Python.</p>`;
    }
}

// 2. Pintar la cuadrícula del inventario central
function renderGrid(products) {
    const grid = document.getElementById("inventory-grid");
    grid.innerHTML = "";

    products.forEach(product => {
        const isLowStock = product.cantidad_actual <= product.stock_minimo_alerta;
        const isOutofStock = product.cantidad_actual <= 0;

        const card = document.createElement("div");
        card.className = "product-card";
        if (isOutofStock) card.style.opacity = "0.7";

        card.innerHTML = `
            ${isOutofStock ? 
                `<span class="alert-badge" style="background-color: #555;"><i class="fa-solid fa-circle-xmark"></i> Sin Stock</span>` : 
                (isLowStock ? `<span class="alert-badge"><i class="fa-solid fa-triangle-exclamation"></i> Bajo Stock</span>` : '')
            }
            <div class="img-wrapper">
                <img src="${getProductImage(product.nombre)}" alt="${product.nombre}">
            </div>
            <h4>${product.nombre}</h4>
            <p class="product-meta" style="margin-bottom: 2px;">Código: ${product.id + 10000}</p>
            
            <p class="product-meta" style="color: ${isLowStock ? 'var(--alert-red)' : 'var(--gray-text)'}; font-weight: 600; margin-top: 0; margin-bottom: 10px;">
                <i class="fa-solid fa-box" style="font-size: 10px;"></i> Stock: ${product.cantidad_actual} pzas
            </p>

            <p class="product-price">$${parseFloat(product.precio_venta).toFixed(2)}</p>
            <button class="btn-add-cart" ${isOutofStock ? 'disabled style="background-color: #555; cursor: not-allowed;"' : ''} onclick="addToCart(${product.id})">
                ${isOutofStock ? 'Agotado' : 'Agregar al carrito <i class="fa-solid fa-cart-plus"></i>'}
            </button>
        `;
        grid.appendChild(card);
    });
}

// Función auxiliar para limpiar textos (quita acentos y convierte a minúsculas)
function cleanText(text) {
    return text
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
}

// Función lógica del buscador en tiempo real
function setupSearch() {
    const searchInput = document.getElementById("search-input");
    const counter = document.getElementById("products-count");

    if (!searchInput) return;

    searchInput.addEventListener("input", (e) => {
        const queryCleaned = cleanText(e.target.value);

        const filteredProducts = localInventory.filter(product => {
            const nameCleaned = cleanText(product.nombre);
            const codeString = (product.id + 10000).toString();

            return nameCleaned.includes(queryCleaned) || codeString.includes(queryCleaned);
        });

        counter.innerText = `Mostrando ${filteredProducts.length} productos`;
        renderGrid(filteredProducts);
    });
}

// 3. Sistema interactivo de la Caja de Cobro
window.addToCart = function(id) {
    const product = localInventory.find(p => p.id === id);
    if (!product) return;

    const existingItem = cart.find(item => item.id === id);
    if (existingItem) {
        // CONTROL DE SEGURIDAD: No permite agregar más del stock real disponible
        if (existingItem.quantity >= product.cantidad_actual) {
            alert(`Atención: Solo quedan ${product.cantidad_actual} unidades disponibles de este producto.`);
            return;
        }
        existingItem.quantity++;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    updateCartUI();
};

window.changeQuantity = function(id, change) {
    const item = cart.find(item => item.id === id);
    const product = localInventory.find(p => p.id === id);
    if (!item || !product) return;

    // 🔥 CONTROL DE SEGURIDAD: Validación en los controles +/- del carrito
    if (change > 0 && item.quantity >= product.cantidad_actual) {
        alert(`Límite alcanzado: Solo hay ${product.cantidad_actual} piezas en existencia.`);
        return;
    }

    item.quantity += change;
    if (item.quantity <= 0) {
        cart = cart.filter(item => item.id !== id);
    }
    updateCartUI();
};

window.removeItem = function(id) {
    cart = cart.filter(item => item.id !== id);
    updateCartUI();
};

function updateCartUI() {
    const cartContainer = document.getElementById("cart-items");
    const cartCount = document.getElementById("cart-count");
    const cartTotal = document.getElementById("cart-total");

    cartContainer.innerHTML = "";
    let total = 0;
    let totalItems = 0;

    cart.forEach(item => {
        total += item.precio_venta * item.quantity;
        totalItems += item.quantity;

        const itemRow = document.createElement("div");
        itemRow.className = "cart-item";
        itemRow.innerHTML = `
            <div class="cart-item-img">
                <img src="${getProductImage(item.nombre)}" alt="${item.nombre}">
            </div>
            <div class="cart-item-info">
                <h5>${item.nombre}</h5>
                <p class="cart-item-price">$${parseFloat(item.precio_venta).toFixed(2)} c/u</p>
            </div>
            <div class="quantity-controls">
                <button onclick="changeQuantity(${item.id}, -1)">-</button>
                <span>${item.quantity}</span>
                <button onclick="changeQuantity(${item.id}, 1)">+</button>
            </div>
            <button class="btn-delete-item" onclick="removeItem(${item.id})">
                <i class="fa-regular fa-trash-can"></i>
            </button>
        `;
        cartContainer.appendChild(itemRow);
    });

    cartCount.innerText = `${totalItems} productos`;
    cartTotal.innerText = `$${total.toFixed(2)}`;
}

// Sistema de Menú Desplegable y Cierre de Sesión
function setupProfileDropdown() {
    const trigger = document.getElementById("profile-trigger");
    const menu = document.getElementById("dropdown-menu");
    const logoutBtn = document.getElementById("btn-logout");

    if (!trigger || !menu || !logoutBtn) return;

    trigger.addEventListener("click", (e) => {
        e.stopPropagation();
        menu.classList.toggle("show");
    });

    document.addEventListener("click", () => {
        menu.classList.remove("show");
    });

    logoutBtn.addEventListener("click", () => {
        window.location.href = "../index.html";
    });
}


// Sistema de Menú Desplegable y Cierre de Sesión
function setupProfileDropdown() {
    const trigger = document.getElementById("profile-trigger");
    const menu = document.getElementById("dropdown-menu");
    const logoutBtn = document.getElementById("btn-logout");

    if (!trigger || !menu || !logoutBtn) return;

    // Alternamos la clase CSS "show" para activar la animación premium
    trigger.addEventListener("click", (e) => {
        e.stopPropagation();
        menu.classList.toggle("show");
    });

    // Si hace clic en cualquier otra parte del documento, ocultamos el menú
    document.addEventListener("click", () => {
        menu.classList.remove("show");
    });

    // Redirección directa al index.html al cerrar sesión
    logoutBtn.addEventListener("click", () => {
        window.location.href = "../index.html";
    });
}

// NUEVO: Función para procesar y vaciar la caja cobrando en físico
function setupCheckout() {
    const checkoutBtn = document.getElementById("btn-checkout");

    if (!checkoutBtn) return;

    checkoutBtn.addEventListener("click", async () => {
        if (cart.length === 0) {
            alert("El carrito está vacío. Agrega productos antes de finalizar la venta.");
            return;
        }

        const confirmSale = confirm(`¿Confirmar cobro físico por un total de ${document.getElementById("cart-total").innerText}?`);
        if (!confirmSale) return;

        try {
            for (const item of cart) {
                const targetUrl = `${API_URL}/checkout`;
                
                const response = await fetch(targetUrl, {
                    method: "PUT",
                    headers: { 
                        "Content-Type": "application/json" 
                    },
                    body: JSON.stringify({
                        product_id: item.id,
                        quantity_sold: item.quantity
                    })
                });

                if (!response.ok) {
                    const errorDetail = await response.json();
                    throw new Error(`Error procesando ID ${item.id}: ${errorDetail.detail}`);
                }
            }

            alert("¡Venta procesada con éxito en caja física!");
            
            cart = [];
            updateCartUI();
            await loadInventory();

        } catch (error) {
            console.error("Fallo transaccional en el checkout:", error);
            alert(`No se pudo completar la venta de forma íntegra. Detalle: ${error.message}`);
        }
    });
}

// ÚNICO LISTENER DE CARGA UNIFICADO (Sin duplicados)
document.addEventListener("DOMContentLoaded", () => {
    loadInventory();
    setupSearch();
    setupProfileDropdown();
    setupCheckout(); 
});