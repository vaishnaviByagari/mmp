// Firebase client-side configuration
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.9.0/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.9.0/firebase-auth.js";
import { getFirestore, collection, addDoc, getDocs, doc, updateDoc, deleteDoc } from "https://www.gstatic.com/firebasejs/12.9.0/firebase-firestore.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/12.9.0/firebase-analytics.js";

const firebaseConfig = {
  apiKey: "AIzaSyA1XsqAgQqoLbxRIHoa8pl-oGGY6Ws331s",
  authDomain: "blood-1f0c6.firebaseapp.com",
  projectId: "blood-1f0c6",
  storageBucket: "blood-1f0c6.firebasestorage.app",
  messagingSenderId: "578659546174",
  appId: "1:578659546174:web:8940c5277d3d4a50428d6f",
  measurementId: "G-8SF0CSEB24"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const analytics = getAnalytics(app);

// Auth functions
export const registerUser = async (email, password, userData) => {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    
    // Store additional user data in Firestore
    await addDoc(collection(db, 'users'), {
      uid: user.uid,
      ...userData,
      createdAt: new Date().toISOString()
    });
    
    return { success: true, user };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const loginUser = async (email, password) => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return { success: true, user: userCredential.user };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const logoutUser = async () => {
  try {
    await signOut(auth);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const getCurrentUser = () => {
  return new Promise((resolve) => {
    onAuthStateChanged(auth, (user) => {
      resolve(user);
    });
  });
};

// Firestore functions
export const addDonor = async (donorData) => {
  try {
    const docRef = await addDoc(collection(db, 'donors'), {
      ...donorData,
      createdAt: new Date().toISOString()
    });
    return { success: true, id: docRef.id };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const getDonors = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, 'donors'));
    const donors = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    return { success: true, donors };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const updateDonor = async (id, data) => {
  try {
    const donorRef = doc(db, 'donors', id);
    await updateDoc(donorRef, data);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const deleteDonor = async (id) => {
  try {
    await deleteDoc(doc(db, 'donors', id));
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export { auth, db, analytics };
