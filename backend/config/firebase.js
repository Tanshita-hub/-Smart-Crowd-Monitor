import admin from 'firebase-admin';
import dotenv from 'dotenv';

dotenv.config();

const memoryStore = {
  locations: [],
  records: [],
  alerts: [],
  analytics: []
};

let db = null;

const initializeDb = () => {
  if (db) return db;

  try {
    if (!admin.apps.length) {
      admin.initializeApp({
        credential: admin.credential.applicationDefault()
      });
    }
    db = admin.firestore();
    return db;
  } catch (error) {
    console.warn('Firestore unavailable, using in-memory fallback:', error.message);
    return null;
  }
};

export const getDb = () => initializeDb();
const dbInstance = initializeDb();
export { dbInstance as db };
export const auth = admin.auth();
export const fallbackStore = memoryStore;
