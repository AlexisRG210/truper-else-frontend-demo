# 🛠️ Truper Else - Frontend Demo System

Este repositorio contiene el cliente web interactivo (Frontend) diseñado como un prototipo de demostración para un sistema de administración de inventario, catálogo público y Punto de Venta (POS) adaptado para una ferretería. 

El objetivo de este proyecto es demostrar la integración fluida de interfaces web modernas y animadas con un núcleo de servicios backend y persistencia en bases de datos relacionales.

---

## 🚀 Requisito Obligatorio: Levantar el Backend (API)

Para que este frontend funcione de manera correcta, renderice los productos en vivo, permita realizar búsquedas y procese las ventas disminuyendo el stock real, **es estrictamente necesario descargar y ejecutar la API central del sistema**.

🔗 **Enlace al repositorio de la API:** [https://github.com/AlexisRG210/ironmongery-inventory-api.git](https://github.com/AlexisRG210/ironmongery-inventory-api.git)

> **Nota:** Sigue las instrucciones del README de la API para levantar el servidor local de FastAPI (`uvicorn`) y la base de datos en MySQL mediante XAMPP antes de abrir este frontend.

---

## 🔑 Credenciales de Prueba para el Acceso

El sistema cuenta con un muro de seguridad cerrado para el personal del negocio. Para ingresar al **Panel de Control de Empleados** y probar el simulador de caja física, utiliza las siguientes credenciales de demostración:

* **Usuario (User):** `empleado1`
* **Contraseña (Pass):** `empleado123`

---

## 🎯 Características Principales del Demo

1. **Página Principal (Landing Page):** Vista de cara al público con un diseño premium mate y un carrusel interactivo con transiciones suaves para destacar herramientas.
2. **Catálogo Público Interactivo:** Consume el endpoint `GET /iron` de la API para mapear y construir en vivo las tarjetas de productos con sus precios de venta y disponibilidad real.
3. **Muro de Autenticación seguro:** Formulario de inicio de sesión de personal administrativo mediante peticiones seguras `POST` empaquetadas en JSON.
4. **Buscador Inteligente en Tiempo Real:** Filtra instantáneamente por nombre o código de barras sin importar el uso de mayúsculas, minúsculas o caracteres con acentos (tildes).
5. **Simulador de Caja de Cobro (POS):** Permite añadir artículos al carrito, validar topes de stock máximos y procesar la transacción mediante un bucle síncrono que ejecuta peticiones `PUT` hacia el backend, actualizando el inventario vivo en MySQL.
6. **Alertas de Stock Crítico:** Muestra insignias visuales automáticas cuando un artículo se encuentra por debajo de su límite mínimo configurado en la base de datos.

---

## 🛠️ Tecnologías Utilizadas

* **HTML5:** Estructuración semántica y limpia de las vistas de usuario.
* **CSS3:** Maquetación responsiva, paleta corporativa mate/naranja y animaciones `@keyframes` para menús dinámicos.
* **JavaScript (Vanilla JS):** Lógica de negocio, manipulación del DOM, control de memoria temporal del carrito de compras y consumo asíncrono de APIs mediante `Fetch API`.

---
*Desarrollado por Alexis Gerardo Ramírez Gallardo como parte del ecosistema de proyectos de Else Systems.*