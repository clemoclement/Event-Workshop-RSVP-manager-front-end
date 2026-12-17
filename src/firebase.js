import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";



const firebaseConfig = {
  apiKey: "AIzaSyCznYhTy7xZ7blQ5LT3pSHhWnK3TCf4_rw",
  authDomain: "event-rsvp-manager-1639e.firebaseapp.com",
  projectId: "event-rsvp-manager-1639e",
  storageBucket: "event-rsvp-manager-1639e.firebasestorage.app",
  messagingSenderId: "213445240860",
  appId: "1:213445240860:web:b5edd039834a0841f717d9",
  measurementId: "G-J2T4QZDHCB"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
