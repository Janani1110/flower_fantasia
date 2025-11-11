<script lang="ts">
	import { onMount } from 'svelte';

	import Icon from '@iconify/svelte';
	import { v4 as uuidv4 } from 'uuid';
	import { doc, getDoc, updateDoc, setDoc, arrayUnion } from 'firebase/firestore';
	import { ref, uploadString, getDownloadURL } from 'firebase/storage';

	import type { Bouquet, Flower, Flowers, FlowersIndex } from '$lib/types';
	import { firestore, storage, user } from '$lib/firebase';

	import paper1 from '$lib/asset/papers/paper1.png';
	import paper2 from '$lib/asset/papers/paper2.png';
	import rose from '$lib/asset/flowers/redrose.png';
	import whiterose from '$lib/asset/flowers/whiterose.png';
	import orchid from '$lib/asset/flowers/orchid.png';
	import pinklilies from '$lib/asset/flowers/pinklilies.png';
	import babysbreath from '$lib/asset/flowers/babysbreath.png';
	import carnation from '$lib/asset/flowers/carnation.png';
	import pinkrose from '$lib/asset/flowers/pinkrose.png';
	import yellowrose from '$lib/asset/flowers/yellowrose.png';
	import { cartStore, state } from '$lib/stores';

	let canvas: HTMLCanvasElement;
	let ctx: CanvasRenderingContext2D | null;
	let cornetImages: string[] = [
		// "https://www.shutterstock.com/image-photo/empty-craft-paper-wrapping-cornet-600nw-2072515961.jpg",
		// "https://cdn.pixabay.com/photo/2014/04/03/10/03/waffle-309853_960_720.png",
		paper1,
		paper2
	];
	let selectedCornet: string = cornetImages[0];

	let roseImage: HTMLImageElement;
	let whiteroseImage: HTMLImageElement;
	let orchidImage: HTMLImageElement;
	let pinkliliesImage: HTMLImageElement;
	let babysbreathImage: HTMLImageElement;
	let carnationImage: HTMLImageElement;
	let pinkroseImage: HTMLImageElement;
	let yellowroseImage: HTMLImageElement;
	let cornetImage: HTMLImageElement | null = null;
	let isDragging = false;
	let isResizing = false;
	let isRotating = false;
	let dragStartX = 0;
	let dragStartY = 0;
	let draggingFlowerIndex = -1;
	let draggingType = '';
	const draggerSize = 10; // Size of resize handle

	let flowerImageArray: HTMLImageElement[];

	function createFlower(x: number, y: number, width: number, height: number, type: string) {
		return {
			x,
			y,
			width,
			height,
			rotation: 0,
			type
		};
	}

	let initialRose = { x: 50, y: 20, width: 100, height: 130 };
	let initialWhiterose = { x: 40, y: 160, width: 90, height: 120 };
	let initialOrchid = { x: 50, y: 300, width: 100, height: 130 };
	let initialPinklilies = { x: 50, y: 450, width: 100, height: 130 };

	let initialBabysbreath = { x: 630, y: 0, width: 170, height: 170 };
	let initialCarnation = { x: 620, y: 150, width: 230, height: 160 };
	let initialPinkrose = { x: 640, y: 290, width: 170, height: 150 };
	let initialYellowrose = { x: 670, y: 440, width: 110, height: 150 };
	let cornetImgObject = { x: 0, y: 10, width: 500, height: 500 };

	const initialFlowers = [
		initialRose,
		initialWhiterose,
		initialOrchid,
		initialPinklilies,
		initialBabysbreath,
		initialCarnation,
		initialPinkrose,
		initialYellowrose
	];
	const flowersNames: string[] = [
		'rose',
		'whiterose',
		'orchid',
		'pinklilies',
		'babysbreath',
		'carnation',
		'pinkrose',
		'yellowrose'
	];
	let flowers: Flowers = {
		rose: [],
		whiterose: [],
		orchid: [],
		pinklilies: [],
		babysbreath: [],
		carnation: [],
		pinkrose: [],
		yellowrose: []
	};
	let flowersIndex: FlowersIndex = {};
	flowersNames.forEach((name) => {
		flowersIndex[name] = { draggingIndex: -1, rotatingIndex: -1 };
	});

	let flowersInsideBouquet: Record<string, number> = {};

	onMount(() => {
		ctx = canvas.getContext('2d');

		// Load the rose image
		roseImage = new Image();
		roseImage.src = rose;
		roseImage.onload = () => {
			drawImages();
		};

		// Load the whiterose image
		whiteroseImage = new Image();
		whiteroseImage.src = whiterose;
		whiteroseImage.onload = () => {
			drawImages();
		};

		orchidImage = new Image();
		orchidImage.src = orchid;
		orchidImage.onload = () => {
			drawImages();
		};

		pinkliliesImage = new Image();
		pinkliliesImage.src = pinklilies;
		pinkliliesImage.onload = () => {
			drawImages();
		};

		babysbreathImage = new Image();
		babysbreathImage.src = babysbreath;
		babysbreathImage.onload = () => {
			drawImages();
		};

		carnationImage = new Image();
		carnationImage.src = carnation;
		carnationImage.onload = () => {
			drawImages();
		};

		pinkroseImage = new Image();
		pinkroseImage.src = pinkrose;
		pinkroseImage.onload = () => {
			drawImages();
		};

		yellowroseImage = new Image();
		yellowroseImage.src = yellowrose;
		yellowroseImage.onload = () => {
			drawImages();
		};

		cornetImage = new Image();
		cornetImage.src = selectedCornet;
		cornetImage.onload = () => {
			drawImages();
		};
		flowerImageArray = [
			roseImage,
			whiteroseImage,
			orchidImage,
			pinkliliesImage,
			babysbreathImage,
			carnationImage,
			pinkroseImage,
			yellowroseImage
		];
	});

	function drawDuplicateFlower(flower: [], flowerImage: HTMLImageElement) {
		flower.forEach((flower: Flower) => {
			if (!ctx) return;
			ctx.save();
			ctx.translate(flower.x + flower.width / 2, flower.y + flower.height / 2);
			ctx.rotate(flower.rotation);
			ctx.drawImage(
				flowerImage,
				-flower.width / 2,
				-flower.height / 2,
				flower.width,
				flower.height
			);
			ctx.restore();

			// Draw rotation handle at the top of the flower
			ctx.fillStyle = 'blue';
			ctx.fillRect(
				flower.x + flower.width / 2 - draggerSize / 2,
				flower.y - draggerSize * 2,
				draggerSize,
				draggerSize
			);
		});
	}

	function ctxDraw(
		image: HTMLImageElement,
		initialImage: { x: number; y: number; width: number; height: number }
	) {
		if (!ctx) return;
		ctx.drawImage(image, initialImage.x, initialImage.y, initialImage.width, initialImage.height);
	}

	// Function to draw the selected cornet image and all flowers
	function drawImages() {
		if (!ctx) return;
		ctx.clearRect(0, 0, canvas.width, canvas.height); // Clear the canvas
		if (cornetImage) {
			// Draw the preloaded cornet image
			cornetImgObject.x = (canvas.width - cornetImgObject.width) / 2;
			cornetImgObject.y = (canvas.height - cornetImgObject.height) / 2;
			ctxDraw(cornetImage, cornetImgObject);
		}

		Object.values(flowers).forEach((flower: any, index: number) => {
			drawDuplicateFlower(flower, flowerImageArray[index]);
			ctxDraw(flowerImageArray[index], initialFlowers[index]);
		});
	}

	// Preload cornet image when selected
	function selectCornet(index: number) {
		selectedCornet = cornetImages[index];
		cornetImage = new Image();
		cornetImage.src = selectedCornet;
		cornetImage.onload = () => {
			drawImages();
		};
	}

	// Function to start dragging a new flower (rose or whiterose)
	function startDraggingNewFlower(
		initialFlower: { height: number; width: number },
		mouseX: number,
		mouseY: number,
		type: string
	) {
		const newFlower: Flower = createFlower(
			mouseX - initialFlower.width / 2,
			mouseY - initialFlower.height / 2,
			initialFlower.width,
			initialFlower.height,
			type
		);

		flowers[type].push(newFlower);
		draggingType = type;
		draggingFlowerIndex = flowers[type].length - 1;
	}

	// Mouse down event for dragging, resizing, or rotating
	function handleMouseDown(event: MouseEvent) {
		const mouseX = event.offsetX;
		const mouseY = event.offsetY;
		function checkFlower(
			initialFlower: { height: number; width: number; x: number; y: number },
			type: string
		) {
			if (
				mouseX >= initialFlower.x &&
				mouseX <= initialFlower.x + initialFlower.width &&
				mouseY >= initialFlower.y &&
				mouseY <= initialFlower.y + initialFlower.height
			) {
				startDraggingNewFlower(initialFlower, mouseX, mouseY, type);
				isDragging = true;
			}
		}

		initialFlowers.forEach((flower, index) => {
			checkFlower(flower, flowersNames[index]);
		});

		flowersNames.forEach((flower: string, _) => {
			flowers[flower].forEach((singleFlower: Flower, index: number) => {
				if (isOverRotationHandle(singleFlower, mouseX, mouseY)) {
					isRotating = true;
					flowersIndex[flower].rotatingIndex = index;
				} else if (
					mouseX >= singleFlower.x &&
					mouseX <= singleFlower.x + singleFlower.width &&
					mouseY >= singleFlower.y &&
					mouseY <= singleFlower.y + singleFlower.height
				) {
					isDragging = true;
					// draggingwhiteroseIndex = index;
					flowersIndex[flower].draggingIndex = index;
					draggingType = flower;
					dragStartX = mouseX - singleFlower.x;
					dragStartY = mouseY - singleFlower.y;
				}
			});
		});
	}

	// Mouse move event for dragging, resizing, or rotating
	function handleMouseMove(event: MouseEvent) {
		const mouseX = event.offsetX;
		const mouseY = event.offsetY;
		if (isDragging) {
			if (flowersIndex[draggingType].draggingIndex !== -1) {
				flowers[draggingType][flowersIndex[draggingType].draggingIndex].x = mouseX - dragStartX;
				flowers[draggingType][flowersIndex[draggingType].draggingIndex].y = mouseY - dragStartY;
			}
			drawImages();
		} else if (isRotating) {
			if (flowersIndex[draggingType].rotatingIndex !== -1) {
				const dx =
					mouseX -
					flowers[draggingType][flowersIndex[draggingType].rotatingIndex].x +
					flowers[draggingType][flowersIndex[draggingType].rotatingIndex].width / 2;
				const dy =
					mouseY -
					flowers[draggingType][flowersIndex[draggingType].rotatingIndex].y +
					flowers[draggingType][flowersIndex[draggingType].rotatingIndex].height / 2;
				flowers[draggingType][flowersIndex[draggingType].rotatingIndex].rotation = Math.atan2(
					dy,
					dx
				);
			}
			drawImages();
		}
	}

	// Mouse up event to stop dragging, resizing, or rotating
	function handleMouseUp() {
		isDragging = false;
		isResizing = false;
		isRotating = false;
		flowersIndex[draggingType].draggingIndex = -1;
		flowersIndex[draggingType].rotatingIndex = -1;
		console.log(countFlowersInsideBouquet());
	}

	// Function to check if mouse is over rotation handle
	function isOverRotationHandle(flower: Flower, mouseX: number, mouseY: number) {
		return (
			mouseX >= flower.x + flower.width / 2 - draggerSize / 2 &&
			mouseX <= flower.x + flower.width / 2 + draggerSize / 2 &&
			mouseY >= flower.y - draggerSize * 2 &&
			mouseY <= flower.y - draggerSize
		);
	}

	function isFlowerInsideBouquet(flower: Flower) {
		const flowerBounds = {
			left: flower.x,
			right: flower.x + flower.width,
			top: flower.y,
			bottom: flower.y + flower.height
		};

		const cornetBounds = {
			left: cornetImgObject.x,
			right: cornetImgObject.x + cornetImgObject.width + 20,
			top: cornetImgObject.y,
			bottom: cornetImgObject.y + cornetImgObject.height
		};
		return (
			flowerBounds.left >= cornetBounds.left &&
			flowerBounds.right <= cornetBounds.right &&
			flowerBounds.top >= cornetBounds.top &&
			flowerBounds.bottom <= cornetBounds.bottom
		);
	}

	function countFlowersInsideBouquet() {
		Object.values(flowers).forEach((value: Flower[]) => {
			if (value.length > 0) {
				flowersInsideBouquet[value[0].type] = value.filter(isFlowerInsideBouquet).length;
			}
		});
		flowersInsideBouquet = Object.fromEntries(
			Object.entries(flowersInsideBouquet).filter(([_, value]) => value !== 0)
		);
		return flowersInsideBouquet;
	}

	function calculateTotalPrice(flowers: Record<string, number>) {
		const flowersPrice: { [key: string]: number } = {
			rose: 40,
			whiterose: 70,
			orchid: 70,
			pinklilies: 70,
			babysbreath: 70,
			carnation: 70,
			pinkrose: 70,
			yellowrose: 70
		};
		let price: number = 0;
		Object.keys(flowers).forEach((key) => {
			price += flowers[key] * flowersPrice[key];
		});
		return price;
	}

	function getFlowerNames() {
		let flowersNames: string[] = [];
		Object.keys(flowersInsideBouquet).forEach((key) => {
			flowersNames.push(key);
		});
		return flowersNames;
	}

	async function handleAddToCart() {
		const uuid = uuidv4();
		const price = calculateTotalPrice(flowersInsideBouquet);
		const flowers = getFlowerNames();
		const imageString = handleScreenshot() ?? '';

		const bouquet: Bouquet = {
			name: `Custom Bouquet ${uuid}`,
			type: 'custom',
			flowers: flowers,
			description: Object.entries(flowersInsideBouquet)
				.map(([k, v]) => `${v} ${k}`)
				.join(', '),
			occasion: ['Unique'],
			rating: 5,
			price: price,
			src: imageString
		};

		cartStore.add(bouquet);
		state.changeShowCart(true);

		const db = firestore;
		const docRef = doc(db, 'cart', $user.uid);
		const docSnap = await getDoc(docRef);

		const storageRef = ref(storage, `images/${uuid}.png`);
		await uploadString(storageRef, imageString, 'base64').then();
		const url = await getDownloadURL(storageRef);
		bouquet.src = url;

		if (docSnap.exists()) {
			updateDoc(docRef, {
				data: arrayUnion(bouquet)
			});
		} else {
			setDoc(docRef, {
				data: [bouquet]
			});
		}
	}

	function handleScreenshot() {
		if (!canvas) return;
		const dataURL = canvas.toDataURL('image/png');
		const base64String = dataURL.split(',')[1];
		return base64String;
	}

	$: totalCost = calculateTotalPrice(flowersInsideBouquet);
</script>

<div class="flex h-screen w-full flex-wrap overflow-hidden">
	<div class="flex size-full items-center justify-start gap-4">
		<div class="flex items-center gap-4">
			<div class="text-gray-400">Select Cornet:</div>
			<div class="flex gap-2">
				{#each cornetImages as image, index}
					{@const selected = image === selectedCornet}
					<button
						data-selected={selected}
						on:click={() => selectCornet(index)}
						class="group/button data-selected:border data-selected:border-pink relative isolate grid aspect-square size-16 rounded-lg border border-gray-200 p-1"
					>
						<div
							class="text-pink group-data-selected/button:grid absolute hidden size-full place-content-center rounded-lg bg-white/80 text-2xl"
						>
							<Icon icon="material-symbols:check-circle" />
						</div>
						<img
							class="aspect-square size-full rounded-lg object-cover"
							src={image}
							alt="Cornet {index + 1}"
						/>
					</button>
				{/each}
			</div>
		</div>
		<div class="mt-10">
			<canvas
				class="rounded-lg border border-gray-200"
				bind:this={canvas}
				width="800"
				height="600"
				on:mousedown={handleMouseDown}
				on:mousemove={handleMouseMove}
				on:mouseup={handleMouseUp}
			/>
			<div class="flex h-14 w-[800px] items-center justify-between pt-6">
				<div class="flex items-center gap-2">
					<div class="text-gray-400">Total Cost:</div>
					<div>₹<span class="text-2xl font-bold">{totalCost}</span></div>
				</div>
				<button
					disabled={totalCost === 0}
					on:click={handleAddToCart}
					class="bg-turquoise flex h-full items-center justify-center gap-2 text-nowrap rounded-lg px-4 text-white disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-400"
				>
					Add to Cart
					<span class="text-2xl">
						<Icon icon="mdi:cart-plus" />
					</span>
				</button>
			</div>
		</div>
	</div>
</div>
