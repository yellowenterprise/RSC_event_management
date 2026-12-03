import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyCHvKwbhI7rDH_AKlWFsgTaaiUo-6yUKtE",
  authDomain: "rsc-events-database.firebaseapp.com",
  projectId: "rsc-events-database",
  storageBucket: "rsc-events-database.firebasestorage.app",
  messagingSenderId: "1098115916667",
  appId: "1:1098115916667:web:6a622eabb7319b1a5553de",
  measurementId: "G-XY2T0XHS5W"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);