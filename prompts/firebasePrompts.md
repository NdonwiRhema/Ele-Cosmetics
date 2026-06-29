the Firebase config is as provided below 

## Firebase Config : 

// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyA7zSoXfE0XmE_p0lOa-nzaVGdgGyIhmJM",
  authDomain: "elecosmetics.firebaseapp.com",
  projectId: "elecosmetics",
  storageBucket: "elecosmetics.firebasestorage.app",
  messagingSenderId: "56156602225",
  appId: "1:56156602225:web:8e57dd77542948f46140d0",
  measurementId: "G-JYXL4TF0ED"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);





INstructions Now we will use the entire firebase ecosystem to support all the app features :
- Authentication
- Gemini AI image analysis for skin matching , request the system prompt from me.
- Google cloud storage for storing user images 
- Firestore database for storing user data 
- Firebase Functions for running backend code for instagram integration and other features like the wishlist, purchases, server side stripe integration, products details creation and product matching to the image analysis.
-  Analytics on the app. I want to be able to measure the metrics on the pages
- The Share function

The system prompt for the Genkit flow will be as follows :

`Detect the undertone,overtone and skin blemishes and uneven textures in the male or female skin from the provided image. Make sure to properly identify and be very specific about THE BLEMISHES ON all the different skin types as pertaining to African skin tones, lighter skin tones, fair skin tones, light medium skin tones, tan skin tones, dark tan skin tones, dark skin tones and deep skin tones. And provided to you is a JSON of all the products and the benefits they have and what aspects of the skin they remedy. Using all the identified imperfections and blemishes in the skin in the image provided create the most suitable product and provide a list of all the products that are a match as the most suitable for the user based on the identified imperfections and blemishes in the skin  in the image provided viz a viz the Products JSON from the database which will contain information as to what gender the product is for (male or female),the issues addressible by products (and their ingredients) then return a JSON of all the suitable products and the benefits they have and what aspects of the skin they remedy. Rank the recommended products from the most suitable to the least suitable. Pick the top 3 products that best match the user's skin and skin concerns and return this array of JSON objects.`

