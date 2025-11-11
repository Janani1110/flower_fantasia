import { error, redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

import type { Bouquet } from '$lib/types';

export const load: PageServerLoad = async ({ url }) => {
	const query = url.searchParams.get('q');

	if (!query) redirect(307, `/shop?q=${encodeURIComponent('default')}`);

	const response = await fetch(`http://127.0.0.1:5000/api/shop?q=${encodeURIComponent(query)}`);
	if (!response.ok) {
		error(500, 'Could not load items');
	}

	const data = (await response.json()) as Bouquet[];

	return {
		query,
		bouquets: data
	};
};
