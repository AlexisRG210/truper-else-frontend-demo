const API_URL = "http://127.0.0.1:8000/iron";

function getProductImage(name) {
    const lowerName = name.toLowerCase();
    if (lowerName.includes("martillo")) return "https://www.tooltown.mx/cdn/shop/files/MA-16F.jpg?v=1779493752";
    if (lowerName.includes("cinta")) return "https://cms.grupoferrepat.net/assets/img/productos/ME900103271.webp";
    if (lowerName.includes("flexómetro") || lowerName.includes("flexometro")) return "https://m.media-amazon.com/images/I/71yNOhZ5FBL.jpg";
    if (lowerName.includes("pinza")) return "https://ferreteriaeloso.mx/cdn/shop/files/43e1a36f-53a7-4a97-bd1c-b1fd0c7613ab.jpg?v=1738222875";
    if (lowerName.includes("desarmador") || lowerName.includes("destornillador")) return "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSfNx7zz2uwd_SH53OOKZFpvc_ofPsy-Mn2aQ&s";
    return "https://cdn-icons-png.flaticon.com/512/2972/2972449.png";
}

// Lógica asíncrona para consumir el GET /iron de FastAPI
async function loadPublicCatalog() {
    const grid = document.getElementById("public-grid");
    const counter = document.getElementById("public-count");

    if (!grid || !counter) return;

    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error("Error al consultar la API.");

        const products = await response.json();
        
        counter.innerText = `Mostrando ${products.length} productos disponibles`;
        grid.innerHTML = ""; 

        products.forEach(product => {
            const isLowStock = product.cantidad_actual <= product.stock_minimo_alerta;
            // Validamos si de plano ya no hay nada en stock
            const isOutofStock = product.cantidad_actual <= 0;

            const cardHtml = `
                <div class="product-card" style="${isOutofStock ? 'opacity: 0.7;' : ''}">
                    ${isOutofStock ? 
                        `<span class="alert-badge" style="background-color: #727b7e;"><i class="fa-solid fa-circle-xmark"></i> Agotado</span>` : 
                        (isLowStock ? `<span class="alert-badge"><i class="fa-solid fa-clock"></i> Próximo a agotarse</span>` : '')
                    }
                    <div class="img-wrapper">
                        <img src="${getProductImage(product.nombre)}" alt="${product.nombre}">
                    </div>
                    <div>
                        <h4>${product.nombre}</h4>
                        <p class="product-meta" style="margin-bottom: 2px;">Código: ${product.id + 10000}</p>
                        <p class="product-meta" style="color: ${isLowStock ? '#d93838' : 'var(--gray-text)'}; font-weight: 600; margin-top: 0;">
                            <i class="fa-solid fa-box" style="font-size: 10px;"></i> Disponibles: ${product.cantidad_actual} pzas
                        </p>
                    </div>
                    <p class="product-price">$${parseFloat(product.precio_venta).toFixed(2)}</p>
                </div>
            `;
            grid.innerHTML += cardHtml;
        });

    } catch (error) {
        console.error("Error en catálogo público:", error);
        grid.innerHTML = `
            <p style="grid-column: 1/-1; color: var(--alert-red); text-align: center; padding: 40px;">
                <i class="fa-solid fa-server" style="font-size: 32px; margin-bottom: 10px;"></i><br>
                Sistemas en mantenimiento temporal. No se pudo conectar con el catálogo central.
            </p>
        `;
        counter.innerText = "Error de conexión";
    }
}

document.addEventListener("DOMContentLoaded", loadPublicCatalog);