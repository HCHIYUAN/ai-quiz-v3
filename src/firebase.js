import { initializeApp } from 'firebase/app'
import { getDatabase } from 'firebase/database'

const firebaseConfig = {
  apiKey: "AIzaSyExample",
  authDomain: "ai-quiz-77a0a.firebaseapp.com",
  databaseURL: "https://ai-quiz-77a0a-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "ai-quiz-77a0a",
  storageBucket: "ai-quiz-77a0a.appspot.com",
  messagingSenderId: "000000000000",
  appId: "1:000000000000:web:000000000000000000000000"
}

const app = initializeApp(firebaseConfig)
export const db = getDatabase(app)
