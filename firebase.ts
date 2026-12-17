import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAOygD1bwJM0oilZR5w-CdFLaF2yGdRc_A",
  authDomain: "pinypal-abf22.firebaseapp.com",
  projectId: "pinypal-abf22",
  storageBucket: "pinypal-abf22.firebasestorage.app",
  messagingSenderId: "407242716578",
  appId: "1:407242716578:web:2c6cd5b5c4b125afe52efb"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
