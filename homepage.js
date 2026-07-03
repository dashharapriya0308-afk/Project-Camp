import { initializeApp } from "https://www.gstatic.com/firebasejs/10.13.2/firebase-app.js";

import { getAuth ,onAuthStateChanged, signOut} from "https://www.gstatic.com/firebasejs/10.13.2/firebase-auth.js";

import { getFirestore , getDoc , doc} from "https://www.gstatic.com/firebasejs/10.13.2/firebase-firestore.js";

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

const auth=getAuth(app);
const db=getFirestore(app);

onAuthStateCHanged(auth, (user)=>{
  const loggedInUserId=localStorage.getItem('loggedInUserId');
  if(loggedInUserId){
      const docRef =doc(db, "users", loggedInUserId);
      getDoc(docRef)
      .then((docSnap)=>{
        if(docSnap.exists()){
            const userData=docSnap.data();
            document.getElementById('loggedUserFName').innerText=userData.firstName;
            document.getElementById('loggedUserEmail').innerText=userData.email;
            document.getElementById('loggedUserLName').innerText=userData.lastname;

        }
        else{
            console.log("no document found matching id")
        }
      })
      .catch((error)=>{
        console.log("Error getting document");
      })
  }
  else{
    console.log("User Id not Found in Local Storage")
  }
})

const logoutButton = document.getElementById('logout');

logoutButton.addEventListener('click', () => {
    localStorage.removeItem('loggedInUserID');
    signOut(auth)
    .then(() => {
        window.location.href = 'index.html';
    })
    .catch((error) => console.error("Error signing out", error));
});
  