
// src/lib/firebase.ts
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  "projectId": "florarte-online",
  "appId": "1:883819555291:web:a4fbe5af439a7c25699ffe",
  "storageBucket": "florarte-online.appspot.com",
  "apiKey": "AIzaSyDEAYAn-8JzWkMBpeFwlP2eaV8CBR6dlrE",
  "authDomain": "florarte-online.firebaseapp.com",
  "messagingSenderId": "883819555291"
};


// Initialize Firebase
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export default app;
