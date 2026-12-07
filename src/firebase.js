import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

// Quais variáveis do .env.local estão faltando (aparece na tela de configuração)
export const faltando = Object.entries({
  VITE_FIREBASE_API_KEY: config.apiKey,
  VITE_FIREBASE_AUTH_DOMAIN: config.authDomain,
  VITE_FIREBASE_PROJECT_ID: config.projectId,
  VITE_FIREBASE_STORAGE_BUCKET: config.storageBucket,
  VITE_FIREBASE_APP_ID: config.appId,
}).filter(([, v]) => !v || !String(v).trim()).map(([k]) => k)

export const configurado = faltando.length === 0

if (!configurado) {
  console.error('Firebase sem configuração. Faltando no .env.local:', faltando.join(', '))
}

// Só inicia o Firebase com a configuração completa, para não quebrar o app.
export const app = configurado ? initializeApp(config) : null
export const auth = configurado ? getAuth(app) : null
export const db = configurado ? getFirestore(app) : null
export const storage = configurado ? getStorage(app) : null
