import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBJEJT1Q0NbPJIyXr6RxhxW5THjAwYGVV4",
  authDomain: "encurtador-links-6ba78.firebaseapp.com",
  projectId: "encurtador-links-6ba78",
  storageBucket: "encurtador-links-6ba78.firebasestorage.app",
  messagingSenderId: "455463630131",
  appId: "1:455463630131:web:2be40bc133a4d5c81cfa46"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
