/**
 * This script defines the add, view, and delete operations for Ingredient objects in the Recipe Management Application.
 */

const BASE_URL = "http://localhost:8081"; // backend URL

// Get references to DOM elements
const addIngredientNameInput = document.getElementById("add-ingredient-name-input");
const deleteIngredientNameInput = document.getElementById("delete-ingredient-name-input");
const ingredientListContainer = document.getElementById("ingredient-list");
const searchInput = document.getElementById("search-input"); // optional
const adminLink = document.getElementById("admin-link"); // optional

// Attach 'onclick' events
document.getElementById("add-ingredient-submit-button").onclick = addIngredient;
document.getElementById("delete-ingredient-submit-button").onclick = deleteIngredient;

// Array to keep track of ingredients
let ingredients = [];

// Verify sessionStorage and load ingredients on page load
window.addEventListener("DOMContentLoaded", () => {
    const token = sessionStorage.getItem("auth-token");
    const isAdmin = sessionStorage.getItem("is-admin");

    if (!token) {
        alert("Please log in first.");
        window.location.href = "../login/login-page.html";
        return;
    }

    if (isAdmin !== "true") {
        alert("Access denied. Admins only.");
        window.location.href = "../recipe/recipe-page.html";
        return;
    }

    getIngredients();
});

/**
 * Add Ingredient Function
 */
async function addIngredient() {
    const name = addIngredientNameInput.value.trim();

    if (!name) {
        alert("Please enter an ingredient name.");
        return;
    }

    try {
        const response = await fetch(`${BASE_URL}/ingredients`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + sessionStorage.getItem("auth-token")
            },
            body: JSON.stringify({ name })
        });

        if (response.ok) {
            addIngredientNameInput.value = "";
            await getIngredients();
            refreshIngredientList();
        } else {
            alert("Failed to add ingredient.");
        }
    } catch (error) {
        console.error("Error adding ingredient:", error);
        alert("An error occurred while adding the ingredient.");
    }
}

/**
 * Get Ingredients Function
 */
async function getIngredients() {
    try {
        const response = await fetch(`${BASE_URL}/ingredients`, {
            method: "GET",
            headers: {
                "Authorization": "Bearer " + sessionStorage.getItem("auth-token")
            }
        });

        if (response.ok) {
            ingredients = await response.json();
            refreshIngredientList();
        } else {
            alert("Failed to load ingredients.");
        }
    } catch (error) {
        console.error("Error fetching ingredients:", error);
        alert("An error occurred while fetching ingredients.");
    }
}

/**
 * Delete Ingredient Function
 */
async function deleteIngredient() {
    const name = deleteIngredientNameInput.value.trim();

    if (!name) {
        alert("Please enter an ingredient name to delete.");
        return;
    }

    const listItems = ingredientListContainer.getElementsByTagName("li");
    let matchedIndex = -1;

    for (let i = 0; i < listItems.length; i++) {
        if (listItems[i].textContent.trim().toLowerCase() === name.toLowerCase()) {
            matchedIndex = i;
            break;
        }
    }

    if (matchedIndex === -1 || !ingredients[matchedIndex]) {
        alert("Ingredient not found.");
        return;
    }

    const id = ingredients[matchedIndex].id;

    try {
        const response = await fetch(`${BASE_URL}/ingredients/${id}`, {
            method: "DELETE",
            headers: {
                "Authorization": "Bearer " + sessionStorage.getItem("auth-token")
            }
        });

        if (response.ok) {
            deleteIngredientNameInput.value = "";
            await getIngredients();
            refreshIngredientList();
        } else {
            alert("Failed to delete ingredient.");
        }
    } catch (error) {
        console.error("Error deleting ingredient:", error);
        alert("An error occurred while deleting the ingredient.");
    }
}

/**
 * Refresh Ingredient List Function
 */
function refreshIngredientList() {
    ingredientListContainer.innerHTML = "";

    for (const ingredient of ingredients) {
        const li = document.createElement("li");
        const p = document.createElement("p");
        p.textContent = ingredient.name;
        li.appendChild(p);
        ingredientListContainer.appendChild(li);
    }
}