<script lang="ts">
	import Icon from '@iconify/svelte';
	import { doc, updateDoc, getDoc } from 'firebase/firestore';

	import type { Bouquet } from '$lib/types';
	import { cartStore } from '$lib/stores';
	import { db, user } from '$lib/firebase';

	export let loading: boolean = true;
	export let totalCost: number = 0;

	$: totalCost = $cartStore.reduce((a, v) => a + v.price, 0);

	function getDocRef() {
		return doc(db, 'cart', $user.uid);
	}

	async function removeCartItem(item: Bouquet) {
		loading = true;
		try {
			const docSnap = await getDoc(getDocRef());

			if (docSnap.exists()) {
				const data: Bouquet[] = docSnap.data()?.data ?? [];
				await updateDoc(getDocRef(), {
					data: data.filter((v) => v.name !== item.name)
				});
			}

			cartStore.remove(item);
		} catch (e) {
			console.error(e);
		}
		loading = false;
	}

	async function getCartData(): Promise<void> {
		loading = true;
		const docSnap = await getDoc(getDocRef());
		if (docSnap.exists()) {
			const data = docSnap.data()?.data ?? [];
			$cartStore = [...data];
		} else {
			$cartStore = [];
		}
		loading = false;
	}
</script>

<div class="relative isolate flex h-full flex-col gap-4 overflow-y-auto overflow-x-hidden p-4">
	{#if $user.uid}
		{#if loading}
			<div
				class="text-pink absolute inset-0 flex size-full items-center justify-center bg-white/80 text-3xl"
			>
				<div class="relative isolate">
					<div class="absolute inset-0">
						<Icon icon="emojione-monotone:bouquet" />
					</div>
					<div class="animate-ping">
						<Icon icon="emojione-monotone:bouquet" />
					</div>
				</div>
			</div>
		{/if}
		{#await getCartData() then}
			{#if $cartStore.length > 0}
				{#each $cartStore as datum (`${datum.name}`)}
					<div class="flex rounded-lg border border-gray-200">
						<img
							src={datum.src.startsWith('http') ? datum.src : `data:image/png;base64,${datum.src}`}
							alt={datum.name}
							class="h-full w-32 rounded-l-lg border-r border-gray-200"
						/>
						<div class="flex w-full flex-col justify-between p-2">
							<div class="space-y-2">
								<div class="flex w-full items-center justify-between">
									<div class="font-medium">
										{datum.type === 'bouquet' ? datum.name : 'Custom bouquet'}
									</div>
									<button
										title="Remove item from cart"
										on:click={() => removeCartItem(datum)}
										class="text-2xl text-red-400"
									>
										<Icon icon="mdi:close" />
									</button>
								</div>
								<p class="line-clamp-2 text-sm text-gray-400">
									{datum.description}
								</p>
							</div>
							<div class="text-lg font-bold">
								<span class="text-base font-normal">₹</span>{datum.price}
							</div>
						</div>
					</div>
				{/each}
			{:else}
				<p class="flex h-full items-center justify-center text-gray-400">Your cart is empty.</p>
			{/if}
		{/await}
	{/if}
</div>
