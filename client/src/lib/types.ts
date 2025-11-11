import type { Timestamp } from 'firebase/firestore';

export type Flower = {
	height: number;
	width: number;
	rotation: number;
	type: string;
	x: number;
	y: number;
};

export type Bouquet = {
	name: string;
	description: string;
	flowers: string[];
	occasion: string[];
	src: string;
	price: number;
	rating: number;
	type: string;
	status?: string;
	timestamp?: Timestamp;
	displayName?: string;
};

export type FlowersIndex = Record<
	string,
	{
		draggingIndex: number;
		rotatingIndex: number;
	}
>;

export type Flowers = Record<string, Flower[]>;

export type Address = {
	name: string;
	email: string;
	address: string;
	city: string;
	state: string;
	zip: string;
	phone: string;
};
