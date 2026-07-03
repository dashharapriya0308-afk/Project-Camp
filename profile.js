// ============================================
// PROFILE PAGE — JavaScript
// Project Camp
//
// This file handles:
//   1. Loading the logged-in user's profile from Firestore
//   2. Displaying user data (avatar initials, name, email)
//   3. Saving edited profile fields back to Firestore
//   4. Cancel (discard changes) functionality
//   5. Logout
// ============================================


// ----- Firebase SDK Imports (same CDN version used across the project) -----
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.13.2/firebase-app.js";

import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.13.2/firebase-auth.js";

import { getFirestore, doc, getDoc, updateDoc } from "https://www.gstatic.com/firebasejs/10.13.2/firebase-firestore.js";


// ----- Firebase Configuration -----
// Same config as firebaseauth.js and homepage.js.
// Each HTML page is a separate browser context, so Firebase
// must be initialized independently on every page.
const firebaseConfig = {
    apiKey: "AIzaSyDOid7bF10ybLrXrfVKaXgLJ8ScHP9f2ks",
    authDomain: "project-camp-cfd9c.firebaseapp.com",
    projectId: "project-camp-cfd9c",
    storageBucket: "project-camp-cfd9c.firebasestorage.app",
    messagingSenderId: "143419092448",
    appId: "1:143419092448:web:7323ed4c82310ebd8dcf85"
};

// Initialize Firebase services
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);


// ----- DOM Element References -----
const profileAvatar = document.getElementById("profileAvatar");
const displayName = document.getElementById("displayName");
const displayEmail = document.getElementById("displayEmail");
const profileForm = document.getElementById("profileForm");
const firstNameInput = document.getElementById("profileFirstName");
const lastNameInput = document.getElementById("profileLastName");
const emailInput = document.getElementById("profileEmail");
const cancelBtn = document.getElementById("cancelEdit");
const messageDiv = document.getElementById("profileMessage");
const logoutBtn = document.getElementById("navLogout");


// ----- Original Data Store -----
// Keeps a copy of the data fetched from Firestore so that
// the Cancel button can revert any unsaved edits.
let originalData = {
    firstName: "",
    lastName: "",
    email: ""
};


// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Shows a temporary status message on the profile card.
 * @param {string} message - The text to display.
 * @param {string} type   - "success" or "error" (controls styling).
 */
function showMessage(message, type) {
    messageDiv.textContent = message;
    messageDiv.className = "profile-message " + type; // applies .success or .error
    messageDiv.style.display = "block";

    // Auto-hide the message after 4 seconds
    setTimeout(function () {
        messageDiv.style.display = "none";
    }, 4000);
}

/**
 * Sets the avatar circle to show the user's initials.
 * Example: "Harapriya" + "S" → "HS"
 * @param {string} firstName
 * @param {string} lastName
 */
function setAvatarInitials(firstName, lastName) {
    const firstInitial = firstName ? firstName.charAt(0).toUpperCase() : "";
    const lastInitial = lastName ? lastName.charAt(0).toUpperCase() : "";
    profileAvatar.textContent = firstInitial + lastInitial || "?";
}

/**
 * Updates the header area above the form (full name + email).
 * @param {string} firstName
 * @param {string} lastName
 * @param {string} email
 */
function updateDisplayHeader(firstName, lastName, email) {
    const fullName = (firstName + " " + lastName).trim();
    displayName.textContent = fullName || "User";
    displayEmail.textContent = email || "";
}


// ============================================
// LOAD USER PROFILE FROM FIRESTORE
// ============================================

// onAuthStateChanged fires when Firebase confirms the auth state.
// We use the same localStorage key set during login in firebaseauth.js:
//   localStorage.setItem("loggedInUserID", user.uid)
onAuthStateChanged(auth, function (user) {

    // Read the UID that was stored at login
    const loggedInUserId = localStorage.getItem("loggedInUserID");

    // If no UID in localStorage → user is not logged in → redirect to login page
    if (!loggedInUserId) {
        window.location.href = "index.html";
        return;
    }

    // Build a reference to the user's Firestore document: users/{uid}
    const docRef = doc(db, "users", loggedInUserId);

    // Fetch the document
    getDoc(docRef)
        .then(function (docSnap) {
            if (docSnap.exists()) {
                const userData = docSnap.data();

                // Save original values (used by Cancel button)
                originalData.firstName = userData.firstName || "";
                originalData.lastName = userData.lastName || "";
                originalData.email = userData.email || "";

                // Fill the form inputs with current data
                firstNameInput.value = originalData.firstName;
                lastNameInput.value = originalData.lastName;
                emailInput.value = originalData.email;

                // Update the display header (name + email above the form)
                updateDisplayHeader(
                    originalData.firstName,
                    originalData.lastName,
                    originalData.email
                );

                // Show user initials inside the avatar circle
                setAvatarInitials(originalData.firstName, originalData.lastName);

            } else {
                // Document doesn't exist — could happen if Firestore data was deleted
                console.log("No user document found in Firestore.");
                showMessage("Could not load profile data.", "error");
            }
        })
        .catch(function (error) {
            console.error("Error fetching profile:", error);
            showMessage("Error loading profile. Please try again.", "error");
        });
});


// ============================================
// SAVE PROFILE CHANGES TO FIRESTORE
// ============================================

profileForm.addEventListener("submit", function (event) {
    // Prevent the form from reloading the page
    event.preventDefault();

    // Make sure the user is still logged in
    const loggedInUserId = localStorage.getItem("loggedInUserID");
    if (!loggedInUserId) {
        showMessage("Session expired. Please log in again.", "error");
        return;
    }

    // Get the edited values from the form
    const newFirstName = firstNameInput.value.trim();
    const newLastName = lastNameInput.value.trim();

    // Basic validation
    if (!newFirstName || !newLastName) {
        showMessage("First name and last name are required.", "error");
        return;
    }

    // Update only firstName and lastName in the existing Firestore document.
    // Email is not updated because it's tied to Firebase Auth.
    const docRef = doc(db, "users", loggedInUserId);

    updateDoc(docRef, {
        firstName: newFirstName,
        lastName: newLastName
    })
        .then(function () {
            // Update the stored originals so Cancel reflects the new saved state
            originalData.firstName = newFirstName;
            originalData.lastName = newLastName;

            // Refresh the display header and avatar with new values
            updateDisplayHeader(newFirstName, newLastName, originalData.email);
            setAvatarInitials(newFirstName, newLastName);

            showMessage("Profile updated successfully!", "success");
        })
        .catch(function (error) {
            console.error("Error updating profile:", error);
            showMessage("Failed to save changes. Please try again.", "error");
        });
});


// ============================================
// CANCEL — Revert Form to Last Saved Values
// ============================================

cancelBtn.addEventListener("click", function () {
    // Reset inputs back to the values fetched from Firestore
    firstNameInput.value = originalData.firstName;
    lastNameInput.value = originalData.lastName;

    showMessage("Changes discarded.", "error");
});


// ============================================
// LOGOUT
// ============================================

logoutBtn.addEventListener("click", function () {
    // Clear the same localStorage key used across the project
    localStorage.removeItem("loggedInUserID");

    // Sign out from Firebase Auth, then redirect to login page
    signOut(auth)
        .then(function () {
            window.location.href = "index.html";
        })
        .catch(function (error) {
            console.error("Error signing out:", error);
        });
});
