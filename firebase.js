import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCv-E0tC3Bmu4Ek3iO-m0limG6Gb4rIzKA",
  authDomain: "waterlogging-app.firebaseapp.com",
  projectId: "waterlogging-app",
  storageBucket: "waterlogging-app.firebasestorage.app",
  messagingSenderId: "990815244301",
  appId: "1:990815244301:web:ee6a28494130fc182dc544",
  measurementId: "G-71DDQCRSKP"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);