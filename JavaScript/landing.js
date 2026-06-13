document.addEventListener("DOMContentLoaded", () => {
    const cards = document.querySelectorAll(".carousel-card");
    const prevBtn = document.querySelector(".carousel-arrow:first-child");
    const nextBtn = document.querySelector(".carousel-arrow:last-child");
    
    let currentIndex = 1; // Empezamos en la tarjeta del centro (la activa por defecto)

    function updateCarousel() {
        cards.forEach((card, index) => {
            if (index === currentIndex) {
                card.classList.add("active");
            } else {
                card.classList.remove("active");
            }
        });
    }

    // Flecha Derecha (Avanzar)
    nextBtn.addEventListener("click", () => {
        if (currentIndex < cards.length - 1) {
            currentIndex++;
        } else {
            currentIndex = 0; // Rompe el ciclo y regresa al inicio
        }
        updateCarousel();
    });

    // Flecha Izquierda (Retroceder)
    prevBtn.addEventListener("click", () => {
        if (currentIndex > 0) {
            currentIndex--;
        } else {
            currentIndex = cards.length - 1; // Va al final si retrocede de más
        }
        updateCarousel();
    });
});