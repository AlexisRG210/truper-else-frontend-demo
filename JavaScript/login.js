// 1. Guardamos la URL exacta de tu endpoint seguro en FastAPI
const LOGIN_API_URL = "http://127.0.0.1:8000/iron/login";

document.addEventListener("DOMContentLoaded", () => {
    const loginForm = document.getElementById("login-form");
    const errorBox = document.getElementById("error-box");

    // 2. Escuchamos cuando el empleado le da clic a "Entrar al Sistema"
    loginForm.addEventListener("submit", async (e) => {
        e.preventDefault(); // Evitamos que la página se recargue y borre los datos

        // 3. Capturamos los textos que el usuario escribió en los inputs
        const usernameInput = document.getElementById("username").value.trim();
        const passwordInput = document.getElementById("password").value;

        try {
            // 4. EL PUENTE: Disparamos la petición POST hacia Python
            const response = await fetch(LOGIN_API_URL, {
                method: "POST", // Especificamos el método seguro
                headers: {
                    "Content-Type": "application/json" // Le avisamos a FastAPI que le mandamos un JSON
                },
                // Convertimos las variables de JS a un texto JSON plano para el Body
                body: JSON.stringify({
                    username: usernameInput,
                    password: passwordInput
                })
            });

            // 5. Analizamos la respuesta del servidor
            if (response.ok) {
                // Si el servidor responde con estatus exitoso (200)
                const data = await response.json();
                console.log("Acceso concedido:", data);

                errorBox.style.display = "none";
                
                // Mándalo directo al panel de administración física
                window.location.href = "employees.html";

            } else {
                // Si el servidor responde con un error (como el 401 de credenciales inválidas)
                const errorData = await response.json();
                
                errorBox.style.display = "block";
                errorBox.innerText = `Acceso denegado: ${errorData.detail || "Datos incorrectos"}`;
            }

        } catch (error) {
            // Si la API de FastAPI está apagada o XAMPP no responde, caerá aquí
            console.error("Error de red:", error);
            errorBox.style.display = "block";
            errorBox.innerText = "Error: No se pudo conectar con el servidor central de la API.";
        }
    });
});