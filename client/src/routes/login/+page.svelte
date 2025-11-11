<script lang="ts">
	import { browser } from '$app/environment';

	import Icon from '@iconify/svelte';
	import { doc, setDoc } from 'firebase/firestore';
	import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';

	import { auth, db, user } from '$lib/firebase';

	export let data;
	let error: string = '';

	async function handleGoogleLogin() {
		const provider = new GoogleAuthProvider();
		const cred = await signInWithPopup(auth, provider);
		const idToken = cred.user.getIdToken();

		const res = await fetch('/api/auth', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json'
			},
			body: JSON.stringify({ idToken })
		});

		if (!res.ok) {
			error = 'Unauthorized domain';
			return;
		}
		if ($user.uid) {
			const docRef = doc(db, 'users', $user.uid);
			await setDoc(docRef, $user);
		}
		if (browser) {
			window.location.href = data.returnTo;
		}
	}
</script>

<div class="flex h-screen items-center justify-center">
	<button
		on:click={handleGoogleLogin}
		class="flex items-center justify-center gap-4 rounded-lg border border-gray-200 px-8 py-4"
	>
		<div class="text-2xl">
			<Icon icon="devicon:google" />
		</div>
		<span>Sign in with Google</span>
	</button>
</div>
