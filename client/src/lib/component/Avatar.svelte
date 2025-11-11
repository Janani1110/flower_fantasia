<script lang="ts">
	import { user } from '$lib/firebase';

	let imageError: boolean = false;
</script>

{#if $user.uid.length > 0}
	{#if imageError}
		<div
			class="grid size-full place-content-center rounded-full bg-turquoise font-medium uppercase text-white"
		>
			{$user.displayName[0]}
		</div>
	{:else}
		<img
			src={$user.photoURL}
			alt={$user.displayName}
			on:error={() => {
				imageError = true;
			}}
			class="aspect-square size-full rounded-full object-cover"
		/>
	{/if}
{/if}
