<script lang="ts">
	import { browser } from '$app/environment';
	import { goto } from '$app/navigation';

	import { doc, getDoc, setDoc, updateDoc, deleteDoc, Timestamp } from 'firebase/firestore';

	import type { Bouquet } from '$lib/types';
	import { db, user } from '$lib/firebase';
	import { cartStore, state } from '$lib/stores';
	import { CartItems } from '$lib/component';

	let dialog: HTMLDialogElement;
	let cartData: Bouquet[] = [];
	let loading: boolean = true;
	let totalCost: number = 0;
	let orderPlaced: boolean = false;
	let success: boolean = false;

	async function getCartData() {
		try {
			const docRef = doc(db, 'cart', $user.uid);
			const docSnap = await getDoc(docRef);

			if (docSnap.exists()) {
				cartData = docSnap.data()?.data || [];
				$cartStore = [...cartData];
			}
		} catch (err) {
			console.error(err);
		}

		if (cartData.length === 0) goto('/shop');
	}

	async function handleSubmit() {
		state.changeLoading(true);
		try {
			const docRef = doc(db, 'orders', $user.uid);
			const docSnap = await getDoc(docRef);

			cartData.forEach((item) => {
				item['timestamp'] = Timestamp.now();
				item['status'] = 'pending';
			});

			if (docSnap.exists()) {
				await updateDoc(docRef, {
					data: [...(docSnap.data().data ?? []), ...cartData]
				});
			} else {
				await setDoc(docRef, {
					data: [...cartData]
				});
			}

			// Remove items from cart
			await deleteDoc(doc(db, 'cart', $user.uid));
			cartStore.reset();
			success = true;
		} catch (err) {
			console.error(err);
		}
		state.changeLoading(false);
		orderPlaced = true;
	}

	$: if (browser && $user.uid.length > 0) {
		getCartData();
	}

	$: if (orderPlaced && browser && dialog) {
		dialog.showModal();
	}
</script>

<!-- svelte-ignore a11y-click-events-have-key-events -->
<!-- svelte-ignore a11y-no-noninteractive-element-interactions -->
<dialog
	bind:this={dialog}
	on:click={(e) => {
		if (e.target === dialog) dialog.close();
	}}
	on:close={() => {
		goto('/shop');
	}}
	class="m-auto overflow-visible rounded-lg border-none p-0 outline-none ring-0 backdrop:bg-black/40"
>
	<div
		class="flex w-96 flex-col items-center justify-center gap-4 rounded-lg bg-white p-4 text-center"
	>
		<div
			data-success={success}
			class="text-xl font-bold text-red-500 data-[success=true]:text-green-500"
		>
			{#if success}
				Your order has been placed successfully!
			{:else}
				Failed to place your order, try again later.
			{/if}
		</div>
		<button class="bg-turquoise rounded-lg px-4 py-2 text-white" on:click={() => dialog.close()}
			>Okay</button
		>
	</div>
</dialog>

<div class="flex h-[calc(100vh-7.5rem)] w-full flex-col py-4">
	<div class="flex items-center justify-between">
		<h2 class="text-3xl font-bold">Checkout</h2>
		<a class="text-turquoise" href="/profile">Change Address</a>
	</div>
	<div class="h-full">
		<CartItems bind:loading bind:totalCost />
	</div>
</div>

<div
	class="-mx-max px-max fixed bottom-0 flex h-14 w-full items-center justify-between border-t border-gray-200 bg-white"
>
	<div class="p-4">
		<span class="text-gray-400">Total:</span> ₹<span class="text-2xl font-bold">{totalCost}</span>
	</div>
	<button on:click={handleSubmit} class="bg-turquoise h-full w-4/12 px-4 text-center text-white">
		Place Order
	</button>
</div>
