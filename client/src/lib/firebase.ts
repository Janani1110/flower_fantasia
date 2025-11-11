import { writable } from 'svelte/store';

import { initializeApp } from 'firebase/app';
import { getStorage } from 'firebase/storage';
import { getFirestore } from 'firebase/firestore';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

import firebaseConfig from './firebase-client-config.json';

function createUser() {
	const DEFAULT_USER: {
		photoURL: string;
		email: string;
		displayName: string;
		uid: string;
	} = { photoURL: '', email: '', displayName: '', uid: '' };

	const { set, subscribe, update } = writable(DEFAULT_USER);

	return {
		set,
		subscribe,
		update,
		reset: () => set(DEFAULT_USER)
	};
}
export const app = initializeApp(firebaseConfig);
export const auth = getAuth();
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();
export const firestore = getFirestore();
export const user = createUser();
export const storage = getStorage();
