<script setup lang="ts">
import Generic from './generic.vue';

// destructured, so either may be a ref; `unset` has the type of an unset config value
const { unset, title } = { unset: null, title: 'x' as string | undefined };
const pages: (number | 'ellipsis')[] = [1, 'ellipsis'];
const current = 1;
function go(page: number) {
	return page;
}
</script>

<template>
	<!-- a binding of a nullish type -->
	<a v-if="unset" :href="`/${unset}`">{{ unset }}</a>
	<!-- the `v-else` guard of a closure, on a `v-for` item it narrows -->
	<template v-for="page in pages" :key="page">
		<span v-if="page === 'ellipsis'" />
		<button v-else :class="page === current ? 'a' : 'b'" @click="go(page)" />
	</template>
	<!-- any value of `v-html` and `v-text` -->
	<div v-html="title" />
	<div v-text="title" />
	<!-- attributes beside the props of a generic component, which keeps its type parameter -->
	<Generic :value="1" id="x" @select="v => v.toFixed()" />
	<!-- @vue-expect-error -->
	<Generic :value="1" @select="v => v.toUpperCase()" />
	<!-- @vue-expect-error -->
	<a v-if="title" :href="title.toFixed()" />
</template>
