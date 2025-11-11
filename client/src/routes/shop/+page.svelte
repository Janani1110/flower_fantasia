<script lang="ts">
	import { getDownloadURL, ref, uploadString } from 'firebase/storage';
	import { doc, setDoc, updateDoc, arrayUnion, getDoc } from 'firebase/firestore';
	import Icon from '@iconify/svelte';

	import type { Bouquet } from '$lib/types.js';
	import { db, storage } from '$lib/firebase';
	import { user } from '$lib/firebase';
	import { state, cartStore } from '$lib/stores';

	export let data;

	let sortOrder = 'default';
	$: sortedBouquets = sortBouquets(data.bouquets, sortOrder);

	function sortBouquets(bouquets: Bouquet[], sortOrder: string): Bouquet[] {
		state.changeLoading(true);
		const result = [...bouquets].sort((a, b) => {
			if (sortOrder === 'price-asc') {
				return a.price - b.price;
			} else if (sortOrder === 'price-desc') {
				return b.price - a.price;
			} else if (sortOrder === 'popularity') {
				return b.rating - a.rating;
			}
			return 0;
		});

		state.changeLoading(false);

		return result;
	}

	async function handleAddToCart(item: Bouquet) {
		try {
			state.changeShowCart(true);
			item.type = 'bouquet';
			cartStore.add(item);

			const docRef = doc(db, 'cart', $user.uid);

			let url: string = item.src;
			if (!url.startsWith('http')) {
				const storageRef = ref(storage, `images/${item.name}.png`);
				await uploadString(storageRef, url, 'base64');
				url = await getDownloadURL(storageRef);
			}
			item.src = url;

			const docSnap = await getDoc(docRef);

			if (docSnap.exists()) {
				await updateDoc(docRef, {
					data: arrayUnion({ ...item })
				});
			} else {
				await setDoc(docRef, {
					data: [{ ...item }]
				});
			}
		} catch (err) {
			console.error(err);

			cartStore.remove(item);
		}
	}
</script>

<div class="mt-8 flex w-full items-center justify-between">
	<h2 class="text-3xl">
		{#if data.query === 'default'}
			<span class="font-bold"> Shop </span>
		{:else}
			Showing results for "<span class="font-bold">{data.query}</span>"
		{/if}
	</h2>
	<div class="relative isolate">
		<div class="absolute right-0 top-0 grid size-10 place-content-center text-2xl">
			<Icon icon="material-symbols:keyboard-arrow-down-rounded" />
		</div>
		<select
			bind:value={sortOrder}
			class="h-10 appearance-none rounded-lg border border-gray-200 bg-white pl-4 pr-10"
		>
			<option value="default">Default</option>
			<option value="price-asc">Price: Low to High</option>
			<option value="price-desc">Price: High to Low</option>
			<option value="popularity">Popularity</option>
		</select>
	</div>
</div>

<div class="my-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
	{#each sortedBouquets as datum (`${datum.name}`)}
		{@const includes = $cartStore.filter((v) => v.name === datum.name).length > 0}
		<div class="broder-gray-200 flex h-96 flex-col gap-2 rounded-lg border">
			<img
				src={`data:image/png;base64,${datum.src}`}
				alt={datum.name}
				class="min-h-56 rounded-t-lg border-b border-gray-200 object-cover"
			/>
			<div class="flex h-full flex-col justify-between gap-4 p-2 pt-0">
				<div class="space-y-2">
					<div class="text-lg font-medium">
						{datum.name}
					</div>
					<p
						class="line-clamp-2 overflow-ellipsis text-pretty text-sm leading-relaxed text-gray-500"
						title={datum.description}
					>
						{datum.description}
					</p>
				</div>
				<div class="flex items-baseline justify-between">
					<div class="text-xl font-bold">
						<span class="text-base font-normal">₹</span>{datum.price}
					</div>
					<button
						title={includes ? 'In Cart' : 'Add to Cart'}
						disabled={includes}
						on:click={() => handleAddToCart(datum)}
						class="group/button border-turquoise text-turquoise enabled:hover:bg-turquoise disabled:bg-pink flex size-10 items-center justify-center gap-2 rounded-lg border text-2xl transition-all duration-300 enabled:hover:text-white disabled:cursor-not-allowed disabled:border-none disabled:text-white sm:enabled:hover:w-fit sm:enabled:hover:px-4"
					>
						<Icon icon={includes ? 'mdi:cart-check' : 'mdi:cart-plus'} />
						<span
							class="hidden text-nowrap text-base sm:group-enabled/button:group-hover/button:block"
							>Add to Cart</span
						>
					</button>
				</div>
			</div>
		</div>
	{/each}
</div>
