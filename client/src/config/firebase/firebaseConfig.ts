import { initializeApp } from "firebase/app";
import { getMessaging } from "firebase/messaging";

const firebaseConfig = {
    apiKey: "AIzaSyAW9-stfHKFRwQR6dxZPgw5uP_k9pWHI_Y",
    authDomain: "ordrmate.firebaseapp.com",
    projectId: "ordrmate",
    storageBucket: "ordrmate.firebasestorage.app",
    messagingSenderId: "95702205905",
    appId: "1:95702205905:web:bb74ee4484842ec7c88cf0"
};

const app = initializeApp(firebaseConfig);
export const messaging = getMessaging(app);