/** @type {import('tailwindcss').Config} */
export default {
	content: ['./src/**/*.{html,js,svelte,ts}'],
	theme: {
		extend: {
			fontFamily: {
				sans: ['Poppins', 'sans-serif'],
				youngserif: ['Young Serif', 'serif'],
				yesteryear: ['Yesteryear'],
				indieflower: ['Indie Flower'],
				parisienne: ['Parisienne', 'Regular']
			},
			colors: {
				white: '#ffffff',
				black: '#222222',
				pink: '#FF9EAA',
				turquoise: '#3AA6B9'
			},
			spacing: {
				max: 'max(calc((100vw - 1440px)/2),6.6%)',
				inherit: 'inherit'
			}
		},
		data: {
			selected: 'selected=true',
			'not-selected': 'selected=false'
		}
	},
	plugins: []
};
