<script setup lang="ts" generic="T extends string | number">
defineProps<{ value: T }>();
defineEmits<{ select: [value: T] }>();
</script>

<template>
	<div />
</template>
