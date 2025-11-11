<script lang="ts">
	import { browser } from '$app/environment';

	import Icon from '@iconify/svelte';

	import { cartStore, state } from '$lib/stores';
	import CartItems from './CartItems.svelte';

	let dialogEl: HTMLDialogElement;
	let loading: boolean = true;
	let totalCost: number = 0;

	$: {
		if (dialogEl && browser) {
			if ($state.showCart && dialogEl) {
				dialogEl.showModal();
			} else if (dialogEl.open) {
				dialogEl.close();
			}
		}
	}
</script>

<button
	on:click={() => {
		state.changeShowCart(true);
	}}
	class="relative isolate grid aspect-square size-12 place-content-center rounded-lg bg-white text-2xl text-turquoise"
>
	{#if $cartStore.length > 0}
		<span class="absolute right-1 top-1 size-2 rounded-full bg-red-300"></span>
	{/if}
	<Icon icon="mdi:cart-outline" />
</button>

<!-- svelte-ignore a11y-click-events-have-key-events -->
<!-- svelte-ignore a11y-no-noninteractive-element-interactions -->
<dialog
	bind:this={dialogEl}
	on:click={(e) => {
		if (e.target === dialogEl) state.changeShowCart(false);
	}}
	class="m-auto overflow-visible border-none p-0 outline-none ring-0 backdrop:bg-black/40"
>
	<div
		class="fixed right-0 top-0 m-2 flex h-[calc(100vh-1rem)] w-[calc(100vw-1rem)] flex-col rounded-lg bg-white lg:w-[40vw] xl:w-[30vw]"
	>
		<div class="flex items-center justify-between border-b border-gray-200 p-4">
			<h2 class="text-3xl font-medium">Cart</h2>
			<button
				class="text-2xl"
				tabindex="-1"
				on:click={() => {
					state.changeShowCart(false);
				}}
			>
				<Icon icon="mdi:close" />
			</button>
		</div>
		<CartItems bind:loading bind:totalCost />
		{#if $cartStore.length > 0 && !loading}
			<div class="flex items-center justify-between border-t border-gray-200">
				<div class="p-4">
					<span class="text-gray-400">Total:</span> ₹<span class="text-2xl font-bold"
						>{totalCost}</span
					>
				</div>
				<a
					href="/checkout"
					class="grid h-full w-5/12 place-content-center rounded-br-lg bg-turquoise px-4 text-base font-medium text-white"
					>Checkout Cart</a
				>
			</div>
		{/if}
	</div>
</dialog>
