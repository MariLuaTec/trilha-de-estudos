/* Login e sincronização. Gera js/nuvem.js com: npm run montar */
import { initializeApp } from "firebase/app";
import {
  initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, browserPopupRedirectResolver, connectAuthEmulator,
  onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signInWithEmailAndPassword, createUserWithEmailAndPassword,
  sendPasswordResetEmail, signOut, deleteUser, reauthenticateWithCredential, reauthenticateWithPopup, EmailAuthProvider,
} from "firebase/auth";
import { getFirestore, connectFirestoreEmulator, doc, runTransaction, deleteDoc } from "firebase/firestore/lite";

const cfg = window.FIREBASE_CONFIG || {};
const Nuvem = { pronta: Boolean(cfg.apiKey && cfg.projectId) };
window.Nuvem = Nuvem;

if (Nuvem.pronta) {
  const app = initializeApp(cfg);
  const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence], popupRedirectResolver: browserPopupRedirectResolver });
  auth.languageCode = "pt-BR";
  const db = getFirestore(app);
  if (cfg.emulador) {
    connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
    connectFirestoreEmulator(db, "127.0.0.1", 8080);
  }
  const ref = (uid, c) => doc(db, "usuarios", uid, "dados", c);

  Nuvem.observar = (f) => onAuthStateChanged(auth, (u) => f(u ? { uid: u.uid, email: u.email, google: u.providerData.some((p) => p.providerId === "google.com") } : null));
  Nuvem.google = () => signInWithPopup(auth, new GoogleAuthProvider());
  Nuvem.entrar = (e, s) => signInWithEmailAndPassword(auth, e, s);
  Nuvem.criar = (e, s) => createUserWithEmailAndPassword(auth, e, s);
  Nuvem.senha = (e) => sendPasswordResetEmail(auth, e);
  Nuvem.sair = () => signOut(auth);

  /* Lê a versão online, junta com a do aparelho e grava só se houver novidade. */
  Nuvem.sincronizar = async (uid, c, local, juntar, iguais) =>
    runTransaction(db, async (t) => {
      const s = await t.get(ref(uid, c));
      const longe = s.exists() ? JSON.parse(s.data().json) : {};
      const j = juntar(longe, local());
      if (!iguais(j, longe)) t.set(ref(uid, c), { json: JSON.stringify(j), u: Date.now() });
      return j;
    });

  Nuvem.excluirConta = async (colecoes, senha) => {
    const u = auth.currentUser;
    if (u.providerData.some((p) => p.providerId === "google.com")) await reauthenticateWithPopup(u, new GoogleAuthProvider());
    else await reauthenticateWithCredential(u, EmailAuthProvider.credential(u.email, senha));
    for (const c of colecoes) await deleteDoc(ref(u.uid, c));
    await deleteUser(u);
  };
}
