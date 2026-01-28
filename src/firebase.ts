import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

export interface EventEntry {
  id?: string;
  title: string;
  eventType: 'academic' | 'professional' | 'social';
  role: 'MC' | 'Moderator';
  tone: 'formal' | 'semi-formal' | 'fun';
  organizer: string;
  description: string;
  date: string;
  featured: boolean;
  visibility: 'public' | 'private';
  audienceCount: number;
  media: {
    coverImage: string;
    gallery: string[];
    videoLinks: string[];
  };
  attachments?: any[];
  createdAt?: any;
}

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const appId = "mc-portfolio-floral";