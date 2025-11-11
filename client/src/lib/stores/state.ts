import { writable } from 'svelte/store';

function createStateStore() {
	const { set, update, subscribe } = writable<{
		loading: boolean;
		showCart: boolean;
	}>({
		loading: false,
		showCart: false
	});

	return {
		set,
		update,
		subscribe,
		changeLoading: (val: boolean) =>
			update((curr) => {
				return {
					...curr,
					loading: val
				};
			}),
		changeShowCart: (val: boolean) =>
			update((curr) => {
				return {
					...curr,
					showCart: val
				};
			})
	};
}

export const state = createStateStore();
