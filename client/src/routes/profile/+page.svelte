<script lang="ts">
	import { browser } from '$app/environment';

	import { doc, getDoc, Timestamp } from 'firebase/firestore';

	import type { Bouquet, Address } from '$lib/types';
	import { db, user } from '$lib/firebase';
	import { Avatar } from '$lib/component';

	let ordersData: Bouquet[] = [];

	let address: Address = {
		name: '',
		email: '',
		address: '',
		city: '',
		state: '',
		zip: '',
		phone: ''
	};

	$: if ($user.uid.length > 0 && browser) {
		getOrders();
		getAddress();
	}

	// FIXME: Add update address logic
	function handleSubmit(event: Event) {
		event.preventDefault();
	}

	async function getAddress() {
		const docRef = doc(db, 'users', $user.uid);
		const docSnap = await getDoc(docRef);
		if (docSnap.exists()) {
			const data = docSnap.data();
			if ('address' in data) {
				const addressData = data.address;
				address = {
					name: addressData.name,
					email: addressData.email,
					address: addressData.address,
					city: addressData.city,
					state: addressData.state,
					zip: addressData.zip,
					phone: addressData.phone
				};
			} else {
				address = {
					name: data.displayName,
					email: data.email,
					address: '',
					city: '',
					state: '',
					zip: '',
					phone: ''
				};
			}
		}
	}

	async function getOrders() {
		const docRef = doc(db, 'orders', $user.uid);
		const docSnap = await getDoc(docRef);
		if (docSnap.exists()) {
			ordersData = docSnap.data().data;
			ordersData = [...ordersData];
		}
	}

	function getKeys<T extends object>(data: T): (keyof T)[] {
		return Object.keys(data) as (keyof T)[];
	}

	function formatTimestamp(timestamp: Timestamp | undefined): string {
		if (!timestamp) return '';

		const date = new Date((timestamp?.seconds ?? 0) * 1000);
		return `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`;
	}
</script>

<h2 class="pt-4 text-2xl font-medium">Profile</h2>
<div class="grid h-full grid-cols-4 gap-4 py-4">
	<aside class="flex flex-col gap-4 rounded-lg">
		<div class="flex items-center gap-2">
			<div class="size-14">
				<Avatar />
			</div>
			<div>{$user.displayName}</div>
		</div>
		<div>
			<div class="font-medium text-gray-400">Address</div>
			<form on:submit={handleSubmit}>
				{#each getKeys(address) as key}
					<label>
						<div>{key}</div>
						{#if key === 'email'}
							<input type="email" bind:value={address[key]} />
						{:else}
							<input type="text" bind:value={address[key]} />
						{/if}
					</label>
				{/each}
				<button
					on:click={handleSubmit}
					class="h-10 rounded-lg border border-turquoise px-4 text-turquoise">Update</button
				>
			</form>
		</div>
	</aside>

	<div class="col-span-3 h-full">
		<h3 class="text-xl font-bold">Your Orders</h3>
		<div class="mt-4 h-full max-h-[80vh] overflow-y-auto rounded-lg border border-gray-200">
			<table class="w-full text-left">
				<thead
					class="sticky top-0 border-gray-200 bg-gray-100 text-gray-400 [&_th]:border-b [&_th]:p-2 [&_th]:font-medium"
				>
					<tr>
						<th class="w-16 text-center">#</th>
						<th>Bouquet</th>
						<th>Name</th>
						<th>Price</th>
						<th>Ordered On</th>
					</tr>
				</thead>
				<tbody class="border-gray-200 [&_td]:border-b [&_td]:p-2 [&_th]:border-b">
					{#each ordersData.toReversed() as order, index}
						<tr class="odd:bg-gray-50">
							<th class="text-center text-gray-400">{ordersData.length - index}</th>
							<td>
								<img src={order.src} alt={order.name} class="size-14 rounded-lg" />
							</td>
							<td>
								{order.type === 'bouquet' ? order.name : 'Custom bouquet'}
							</td>
							<td>
								₹{order.price}
							</td>
							<td>
								{#if 'timestamp' in order}
									{formatTimestamp(order.timestamp)}
								{/if}
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</div>
</div>

<style lang="postcss">
	form {
		@apply flex flex-col gap-4;

		& label {
			& div {
				@apply text-sm capitalize text-gray-400;
			}

			& input {
				@apply mt-1 w-full rounded-lg border border-gray-200 px-2;
			}
		}
	}
</style>
