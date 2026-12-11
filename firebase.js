/* BIKER DOGZ — connexion Google + sauvegarde Firestore */
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, onAuthStateChanged, signOut, setPersistence, indexedDBLocalPersistence, browserLocalPersistence } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, doc, getDoc, setDoc, serverTimestamp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';

const firebaseConfig = {
  apiKey: "AIzaSyCeAKarwSysCco8oIZtwY5P16GIUlH7D90",
  authDomain: "biker-dogz.firebaseapp.com",
  projectId: "biker-dogz",
  storageBucket: "biker-dogz.firebasestorage.app",
  messagingSenderId: "1061105129602",
  appId: "1:1061105129602:web:7de7f9efac83786e0a7c9b"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
auth.languageCode = 'fr';
setPersistence(auth, indexedDBLocalPersistence).catch(() => setPersistence(auth, browserLocalPersistence).catch(() => {}));
getRedirectResult(auth).catch(() => {});
const db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });
const provider = new GoogleAuthProvider();
provider.setCustomParameters({ prompt: 'select_account' });

const ref = u => doc(db, 'joueurs', u.uid);

window.BDFB = {
  onUser: cb => onAuthStateChanged(auth, cb),
  login: () => signInWithPopup(auth, provider).catch(e => {
    if (['auth/popup-blocked', 'auth/operation-not-supported-in-this-environment', 'auth/cancelled-popup-request', 'auth/web-storage-unsupported'].includes(e.code)) return signInWithRedirect(auth, provider);
    if (e.code === 'auth/popup-closed-by-user') return;
    throw e;
  }),
  logout: () => signOut(auth),
  load: async u => {
    const s = await getDoc(ref(u));
    if (!s.exists()) return null;
    const d = s.data();
    try { return JSON.parse(d.save); } catch (e) { return null; }
  },
  save: (u, st) => setDoc(ref(u), {
    save: JSON.stringify(st),
    nom: u.displayName || '',
    email: u.email || '',
    maj: serverTimestamp()
  })
};
window.dispatchEvent(new Event('bdfb'));
