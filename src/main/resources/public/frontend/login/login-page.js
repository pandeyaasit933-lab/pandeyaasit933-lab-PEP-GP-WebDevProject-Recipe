/**
 * This script handles the login functionality for the Recipe Management Application.
 * It manages user authentication by sending login requests to the server and handling responses.
 */
const BASE_URL = "http://localhost:8081"; // backend URL

// Get references to DOM elements
const usernameInput = document.getElementById("login-input");
const passwordInput = document.getElementById("password-input");
const loginButton = document.getElementById("login-button");
const logoutButton = document.getElementById("logout-button");

// Add click event listener to login button
loginButton.addEventListener("click", processLogin);

/**
 * Process Login Function
 */
async function processLogin() {
    const username = usernameInput.value.trim();
    const password = passwordInput.value.trim();

    if (!username || !password) {
        alert("Please enter both username and password.");
        return;
    }

    const requestBody = { username, password };

    const requestOptions = {
        method: "POST",
        mode: "cors",
        cache: "no-cache",
        credentials: "same-origin",
        headers: {
            "Content-Type": "application/json"
        },
        redirect: "follow",
        referrerPolicy: "no-referrer",
        body: JSON.stringify(requestBody)
    };

    try {
        const response = await fetch(`${BASE_URL}/login`, requestOptions);

        if (response.status === 200) {
            const text = (await response.text()).trim();
            const [token, isAdmin] = text.split(/\s+/);

            sessionStorage.setItem("auth-token", token);
            sessionStorage.setItem("is-admin", isAdmin);

            if (logoutButton) {
                logoutButton.style.display = "inline-block";
            }

            setTimeout(() => {
                window.location.href = "../recipe/recipe-page.html";
            }, 500);
        } else if (response.status === 401) {
            alert("Incorrect login!");
        } else {
            alert("Unknown issue!");
        }
    } catch (error) {
        console.error("Login error:", error);
        alert("An error occurred during login. Please try again.");
    }
}