<script lang="ts">
	import { derived } from 'svelte/store';
	import { auth, db, user } from '$lib/firebase';
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import type { Bouquet } from '$lib/types';
	import {
		doc,
		getDoc,
		updateDoc,
		collection,
		query,
		getDocs,
		Timestamp
	} from 'firebase/firestore';
	const userStore = derived(user, ($user) => $user || null);
	const adminId = ['uusers1111@gmail.com', 'blueberrypie1110@gmail.com', 'jananisravi@gmail.com'];

	let ordersData: (Bouquet & { id: string })[] = [];
	async function getOrdersData() {
		const q = query(collection(db, 'orders'));
		const querySnapshot = await getDocs(q);

		for (const doc of querySnapshot.docs) {
			const displayName = await getUsername(doc.id);
			doc.data().data.forEach((item: Bouquet) => {
				ordersData = [...ordersData, { ...item, id: doc.id, displayName }];
			});
		}
	}

	async function getUsername(id: string) {
		const docRef = doc(db, 'users', id);
		const docSnap = await getDoc(docRef);
		if (docSnap.exists()) {
			console.log(docSnap.data().displayName);
			return docSnap.data().displayName;
		}
	}

	async function updateStatus(id: string, name: string, status: string) {
		const docRef = doc(db, 'orders', id);
		const orderDoc = await getDoc(docRef);

		if (!orderDoc.exists()) {
			return;
		}
		const orders = orderDoc.data().data;
		const orderIndex = orders.findIndex((order: Bouquet) => order.name === name);
		orders[orderIndex].status = status;
		await updateDoc(docRef, {
			data: orders
		});
	}

	onMount(async () => {
		const unsubscribe = userStore.subscribe(async ($user) => {
			if ($user.email) {
				if ($user.email in adminId) {
					goto('/');
				}
				getOrdersData();
				unsubscribe();
			}
		});
	});
	function handleStatusChange(id: string, name: string, event: Event) {
		const target = event.target as HTMLSelectElement;
		updateStatus(id, name, target.value);
	}

	function formatTimestamp(timestamp: Timestamp | undefined): string {
		if (!timestamp) return '';

		const date = new Date((timestamp?.seconds ?? 0) * 1000);
		return `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`;
	}
</script>

<div class="col-span-3 h-full">
	<h3 class="text-xl font-bold">Total Orders</h3>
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
					<th>Status</th>
					<th>User</th>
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
						<td>
							<select
								value={order.status}
								on:change={(event) => handleStatusChange(order.id, order.name, event)}
							>
								<option value="pending">Pending</option>
								<option value="accepted">Accepted</option>
								<option value="rejected">Rejected</option>
							</select>
						</td>
						<td>
							{order.displayName}
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
</div>
