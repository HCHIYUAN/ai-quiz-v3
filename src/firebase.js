import { initializeApp } from 'firebase/app'
import { getDatabase } from 'firebase/database'

const firebaseConfig = {
  apiKey: "AIzaSyD2P6Lsw8w-NlEowq_yBpFbE8y1yud27kw",
  authDomain: "ai-quiz-77a0a.firebaseapp.com",
  databaseURL: "https://ai-quiz-77a0a-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "ai-quiz-77a0a",
  storageBucket: "ai-quiz-77a0a.firebasestorage.app",
  messagingSenderId: "396765055068",
  appId: "1:396765055068:web:22783cc5ee75a2e6fcfe99"
}

const app = initializeApp(firebaseConfig)
export const db = getDatabase(app)
