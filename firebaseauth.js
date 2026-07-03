// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.13.2/firebase-app.js";

import { getAuth ,createUserWithEmailAndPassword, signInWithEmailAndPassword} from "https://www.gstatic.com/firebasejs/10.13.2/firebase-auth.js";

import { getFirestore , setDoc , doc} from "https://www.gstatic.com/firebasejs/10.13.2/firebase-firestore.js";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDOid7bF10ybLrXrfVKaXgLJ8ScHP9f2ks",
  authDomain: "project-camp-cfd9c.firebaseapp.com",
  projectId: "project-camp-cfd9c",
  storageBucket: "project-camp-cfd9c.firebasestorage.app",
  messagingSenderId: "143419092448",
  appId: "1:143419092448:web:7323ed4c82310ebd8dcf85"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

function showMessage(message , divId){
     
    var messageDiv = document.getElementById(divId);
    messageDiv.style.display = "block";
    messageDiv.innerHTML = message;
    messageDiv.style.opacity = 1;

    setTimeout(function(){
        messageDiv.style.opacity = 0;
    }, 5000);

}

const signUp = document.getElementById('submitSignUp');

signUp.addEventListener('click', (event) => {
    event.preventDefault();

    const email = document.getElementById('rEmail').value;
    const password = document.getElementById('rPassword').value;
    const firstName = document.getElementById('fName').value;
    const lastName = document.getElementById('lName').value;

    const auth = getAuth(app);
    const db = getFirestore(app);

    createUserWithEmailAndPassword(auth, email, password)
        .then((userCredential) => {
            const user = userCredential.user;

            const userData = {
                email: email,
                firstName: firstName,
                lastName: lastName
            };
            showMessage('Account Created Successfully', 'signUpMessage');
            const docRef=doc( db, "users", user.uid);
            setDoc(docRef ,userData)
            .then(()=>{
                window.location.href='index.html';
            })
            .catch((error)=>{
                console.error("error writing document", error);
            });
        })
        .catch((error) => {
            const errorCode=error.code;
            if (errorCode == 'auth/email-already-in-use') {
                showMessage('Email address already exists!!!', 'signUpMessage');
            }
             else {
                showMessage('Unable to create user', 'signUpMessage');
            }
        })
});

const signIn = document.getElementById('submitSignIn');
signIn.addEventListener('click', (event) => {
    event.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const auth=getAuth(app);

    signInWithEmailAndPassword(auth, email, password)
        .then((userCredential) => {
            showMessage('login is successful', 'signInMessage');
            const user = userCredential.user;
            localStorage.setItem("loggedInUserID", user.uid); // Storing ID for session
            showMessage("Login successful", "signInMessage");
            window.location.href = 'homepage.html';
        })
        .catch((error) => {
            const errorCode= error.code;
            if (errorCode === "auth/invalid-credential") {
                showMessage("Incorrect email or password", "signInMessage");
            } else {
                showMessage("Account does not exist", "signInMessage");
            }
        });
});
    