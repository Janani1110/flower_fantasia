import type { Bouquet } from '$lib/types';
import { writable } from 'svelte/store';

function createCartStore() {
	const DEFAULT: Bouquet[] = [];

	const { set, subscribe, update } = writable<Bouquet[]>(DEFAULT);

	return {
		set,
		update,
		subscribe,
		add: (val: Bouquet) =>
			update((curr) => {
				return [...curr, val];
			}),
		remove: (val: Bouquet) =>
			update((curr) => {
				const result = curr.filter((v) => v.name != val.name);
				return [...result];
			}),
		includes: (val: Bouquet): boolean => {
			let isIn: boolean = false;

			const unsub = subscribe((curr) => {
				isIn = curr.filter((v) => v.name === val.name).length > 0;
			});
			unsub();

			return isIn;
		},
		reset: () =>
			update(() => {
				return DEFAULT;
			})
	};
}

export const cartStore = createCartStore();
