<script lang="ts">
	import heroImage from '$lib/asset/home/hero.webp';
	import heroUneditedImage from '$lib/asset/home/hero-unedited.webp';
</script>

<div class="relative isolate -mx-max h-screen w-screen overflow-hidden">
	<div
		class="flex h-full flex-col items-center justify-center gap-2 px-max lg:items-start 2xl:gap-12"
	>
		<h1 class="flex flex-col items-center gap-4 text-8xl lg:items-start">
			<span class="flex flex-col items-center gap-4 font-youngserif lg:items-start">
				<span>Your</span> <span>Bouquet,</span>
			</span>
			<span class="font-indieflower">
				Your
				<span class="text-pink"> Story. </span>
			</span>
		</h1>
		<p class="text-center lg:text-left">
			From personalized designs to expertly crafted arrangements, <br />
			find the perfect bouquet for every occasion.
		</p>
		<div class=" flex flex-col items-center gap-4 font-medium uppercase">
			<a href="/custom" class="flex h-16 w-96 items-center justify-center bg-turquoise text-white">
				build your bouquet
			</a>
			<div class="flex items-center justify-center gap-2 normal-case text-gray-400">
				<div class="h-[2px] w-16 bg-gray-200" />
				Or
				<div class="h-[2px] w-16 bg-gray-200" />
			</div>
			<a
				href="/shop"
				class="flex h-16 w-96 items-center justify-center border border-turquoise text-turquoise"
			>
				shop bouquet
			</a>
		</div>
	</div>
	<img
		class="absolute right-0 top-0 -z-10 hidden aspect-[0.85] h-full object-cover lg:block"
		src={heroImage}
		alt="People with bouquets"
	/>

	<div
		class="absolute inset-0 -z-[5] size-full bg-gradient-to-b from-white via-[#ffffffBF] to-white lg:hidden"
	></div>
	<img
		class="absolute left-0 top-0 -z-10 min-w-[1223px] object-none lg:hidden"
		src={heroUneditedImage}
		alt="People with bouquets"
	/>
</div>
