/**
 * This script defines the CRUD operations for Recipe objects in the Recipe Management Application.
 */

const BASE_URL = "http://localhost:8081"; // backend URL

let recipes = [];

// Wait for DOM to fully load before accessing elements
window.addEventListener("DOMContentLoaded", () => {

    // Get references to DOM elements
    const addRecipeNameInput = document.getElementById("add-recipe-name-input");
    const addRecipeInstructionsInput = document.getElementById("add-recipe-instructions-input");
    const addRecipeSubmitButton = document.getElementById("add-recipe-submit-input");

    const updateRecipeNameInput = document.getElementById("update-recipe-name-input");
    const updateRecipeInstructionsInput = document.getElementById("update-recipe-instructions-input");
    const updateRecipeSubmitButton = document.getElementById("update-recipe-submit-input");

    const deleteRecipeNameInput = document.getElementById("delete-recipe-name-input");
    const deleteRecipeSubmitButton = document.getElementById("delete-recipe-submit-input");

    const recipeListContainer = document.getElementById("recipe-list");
    const adminLink = document.getElementById("admin-link");
    const logoutButton = document.getElementById("logout-button");

    const searchInput = document.getElementById("search-input");
    const searchButton = document.getElementById("search-button");

    // Show logout button if auth-token exists in sessionStorage
    if (sessionStorage.getItem("auth-token")) {
        logoutButton.style.display = "inline-block";
    }

    // Show admin link if is-admin flag in sessionStorage is "true"
    function displayAdminLink() {
        if (sessionStorage.getItem("is-admin") === "true") {
            adminLink.style.display = "inline-block";
        } else {
            adminLink.style.display = "none";
        }
    }
    displayAdminLink();

    // Attach event handlers
    addRecipeSubmitButton.addEventListener("click", addRecipe);
    updateRecipeSubmitButton.addEventListener("click", updateRecipe);
    deleteRecipeSubmitButton.addEventListener("click", deleteRecipe);
    searchButton.addEventListener("click", searchRecipes);
    logoutButton.addEventListener("click", processLogout);

    // On page load, call getRecipes() to populate the list
    getRecipes();

    /**
     * Search Recipes Function
     */
    async function searchRecipes() {
        const searchTerm = searchInput.value.trim();

        if (!searchTerm) {
            await getRecipes();
            return;
        }

        try {
            const response = await fetch(
                `${BASE_URL}/recipes?name=${encodeURIComponent(searchTerm)}`,
                {
                    method: "GET",
                    headers: {
                        "Authorization": "Bearer " + sessionStorage.getItem("auth-token")
                    }
                }
            );

            if (response.ok) {
                recipes = await response.json();
                refreshRecipeList();
            } else {
                alert("Failed to search recipes.");
            }
        } catch (error) {
            console.error("Error searching recipes:", error);
            alert("An error occurred while searching recipes.");
        }
    }

    /**
     * Add Recipe Function
     */
    async function addRecipe() {
        const name = addRecipeNameInput.value.trim();
        const instructions = addRecipeInstructionsInput.value.trim();

        if (!name || !instructions) {
            alert("Please enter both recipe name and instructions.");
            return;
        }

        try {
            const response = await fetch(`${BASE_URL}/recipes`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Bearer " + sessionStorage.getItem("auth-token")
                },
                body: JSON.stringify({ name, instructions })
            });

            if (response.ok) {
                addRecipeNameInput.value = "";
                addRecipeInstructionsInput.value = "";
                await getRecipes();
            } else {
                alert("Failed to add recipe.");
            }
        } catch (error) {
            console.error("Error adding recipe:", error);
            alert("An error occurred while adding the recipe.");
        }
    }

    /**
     * Update Recipe Function
     */
    async function updateRecipe() {
        const name = updateRecipeNameInput.value.trim();
        const updatedInstructions = updateRecipeInstructionsInput.value.trim();

        if (!name || !updatedInstructions) {
            alert("Please enter both recipe name and updated instructions.");
            return;
        }

        await getRecipes();

        const recipe = recipes.find(
            (r) => r.name.toLowerCase() === name.toLowerCase()
        );

        if (!recipe) {
            alert("Recipe not found.");
            return;
        }

        try {
            const response = await fetch(`${BASE_URL}/recipes/${recipe.id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Bearer " + sessionStorage.getItem("auth-token")
                },
                body: JSON.stringify({
                    name: recipe.name,
                    instructions: updatedInstructions
                })
            });

            if (response.ok) {
                updateRecipeNameInput.value = "";
                updateRecipeInstructionsInput.value = "";
                await getRecipes();
            } else {
                alert("Failed to update recipe.");
            }
        } catch (error) {
            console.error("Error updating recipe:", error);
            alert("An error occurred while updating the recipe.");
        }
    }

    /**
     * Delete Recipe Function
     */
    async function deleteRecipe() {
        const name = deleteRecipeNameInput.value.trim();

        if (!name) {
            alert("Please enter the recipe name to delete.");
            return;
        }

        const recipe = recipes.find(
            (r) => r.name.toLowerCase() === name.toLowerCase()
        );

        if (!recipe) {
            alert("Recipe not found.");
            return;
        }

        try {
            const response = await fetch(`${BASE_URL}/recipes/${recipe.id}`, {
                method: "DELETE",
                headers: {
                    "Authorization": "Bearer " + sessionStorage.getItem("auth-token")
                }
            });

            if (response.ok) {
                deleteRecipeNameInput.value = "";
                await getRecipes();
            } else {
                alert("Failed to delete recipe.");
            }
        } catch (error) {
            console.error("Error deleting recipe:", error);
            alert("An error occurred while deleting the recipe.");
        }
    }

    /**
     * Get Recipes Function
     */
    async function getRecipes() {
        try {
            const response = await fetch(`${BASE_URL}/recipes`, {
                method: "GET",
                headers: {
                    "Authorization": "Bearer " + sessionStorage.getItem("auth-token")
                }
            });

            if (response.ok) {
                recipes = await response.json();
                refreshRecipeList();
            } else {
                alert("Failed to fetch recipes.");
            }
        } catch (error) {
            console.error("Error fetching recipes:", error);
            alert("An error occurred while fetching recipes.");
        }
    }

    /**
     * Refresh Recipe List Function
     */
    function refreshRecipeList() {
        recipeListContainer.innerHTML = "";

        for (const recipe of recipes) {
            const li = document.createElement("li");

            const nameElement = document.createElement("p");
            nameElement.textContent = recipe.name;

            const instructionsElement = document.createElement("p");
            instructionsElement.textContent = recipe.instructions;

            li.appendChild(nameElement);
            li.appendChild(instructionsElement);
            recipeListContainer.appendChild(li);
        }
    }

    /**
     * Logout Function
     */
    async function processLogout() {
        try {
            const response = await fetch(`${BASE_URL}/logout`, {
                method: "POST",
                headers: {
                    "Authorization": "Bearer " + sessionStorage.getItem("auth-token")
                }
            });

            if (response.ok) {
                sessionStorage.removeItem("auth-token");
                sessionStorage.removeItem("is-admin");
                window.location.href = "../login/login-page.html";
            } else {
                alert("Failed to log out.");
            }
        } catch (error) {
            console.error("Logout error:", error);
            alert("An error occurred while logging out.");
        }
    }

});