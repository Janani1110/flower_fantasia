<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/stores';
	import { afterNavigate, beforeNavigate, goto } from '$app/navigation';

	import { onAuthStateChanged } from 'firebase/auth';
	import Icon from '@iconify/svelte';

	import { state } from '$lib/stores';
	import { Avatar, Cart } from '$lib/component';
	import { auth, user } from '$lib/firebase';

	import '../app.css';

	let searchValue: string = '';
	function handleSearch() {
		goto(`/shop?q=${encodeURIComponent(searchValue)}`);
	}

	beforeNavigate(() => {
		state.changeShowCart(false);
		state.changeLoading(true);
	});

	afterNavigate(() => {
		state.changeLoading(false);
	});

	onMount(() => {
		onAuthStateChanged(auth, async (authUser) => {
			if (!authUser) {
				goto('/login');
				return;
			}

			const idToken = await authUser.getIdToken();

			const res = await fetch('/api/auth', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({ idToken })
			});

			if (!res.ok) {
				goto('/login');
				return;
			}

			$user = {
				displayName: authUser.displayName ?? '',
				uid: authUser.uid,
				photoURL: authUser.photoURL ?? '',
				email: authUser.email ?? ''
			};
		});
	});
</script>

<svelte:head>
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="true" />
	<link
		href="https://fonts.googleapis.com/css2?family=Indie+Flower&family=Poppins:wght@400;500;700&family=Yesteryear&family=Young+Serif&display=swap"
		rel="stylesheet"
	/>
</svelte:head>

{#if $state.loading}
	<div
		class="text-pink fixed inset-0 z-50 flex h-screen w-screen items-center justify-center bg-white text-4xl"
	>
		<div class="animate-spin">
			<Icon icon="lucide:flower" />
		</div>
	</div>
{/if}

<div class="font-sans leading-loose text-black">
	<header
		data-transparent={['/', '/custom'].includes($page.url.pathname)}
		class="px-max sticky top-0 z-10 flex h-16 w-full items-center justify-between border-gray-200 data-[transparent=true]:fixed data-[transparent=false]:border-b data-[transparent=false]:bg-white"
	>
		<a href={$user.uid.length > 0 ? '/shop' : '/'} class="font-yesteryear text-pink text-4xl">
			Flower Fantasia
		</a>

		<div class="flex items-center gap-2">
			{#if $page.url.pathname !== '/'}
				<a
					data-selected={$page.url.pathname === '/shop'}
					class="data-selected:font-medium data-selected:text-pink data-selected:underline px-1"
					href="/shop">Shop</a
				>
				<a
					data-selected={$page.url.pathname === '/custom'}
					class="data-selected:font-medium data-selected:text-pink data-selected:underline px-1"
					href="/custom">Customize</a
				>
			{/if}
			{#if $user.uid.length > 0}
				<label class="relative isolate h-12 w-64">
					<div class="absolute grid size-12 place-content-center text-2xl text-gray-400">
						<Icon icon="akar-icons:search" />
					</div>
					<input
						bind:value={searchValue}
						placeholder="Search"
						on:change={handleSearch}
						class="size-full rounded-lg border-gray-300 bg-gray-100 pl-12 pr-4 outline-none placeholder:text-gray-400 focus:border focus:bg-white"
					/>
				</label>

				<Cart />

				{#if $page.url.pathname !== '/profile'}
					<a href="/profile" class="size-12 rounded-full">
						<Avatar />
					</a>
				{/if}
			{/if}
			{#if $user.uid.length === 0}
				<a href="/login" class="grid h-12 place-content-center px-4 font-medium uppercase">
					sign in
				</a>
			{/if}
		</div>
	</header>
	<main class="px-max">
		<slot />
	</main>
</div>
