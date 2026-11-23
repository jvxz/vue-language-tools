import { describe, expect, test } from 'vitest';
import { generate } from './utils';

function generateScript(source: string) {
	return generate('/Comp.vue', source).text;
}

// What the generated code holds between the given user text and the end of its line.
function restOfLine(text: string, userText: string) {
	const start = text.indexOf(userText);
	if (start === -1) {
		throw new Error(`${JSON.stringify(userText)} is not in the generated code`);
	}
	const end = start + userText.length;
	return text.slice(end, text.indexOf('\n', end));
}

// #6346
describe('generated code starts on a new line after user text', () => {
	const cases: [name: string, source: string, userTexts?: string[]][] = [
		['script setup', `<script setup lang="ts">const a = 1</script>`, ['const a = 1']],
		['script setup ending with a macro', `<script setup lang="ts">defineProps<{ msg: string }>()</script>`],
		[
			'script setup ending with a line comment',
			`<script setup lang="ts">defineProps<{ msg: string }>() // note</script>`,
			['// note'],
		],
		[
			'script setup ending with a generated cast',
			`<script setup lang="ts">import { useTemplateRef } from 'vue'\nconst el = useTemplateRef('el')</script>`,
		],
		['script setup in JS', `<script setup>const model = defineModel() // note</script>`, ['// note']],
		['script', `<script lang="ts">const a = 1</script>`, ['const a = 1']],
		[
			'script before script setup',
			`<script lang="ts">const a = 1</script><script setup lang="ts">const b = 2</script>`,
			['const a = 1', 'const b = 2'],
		],
		[
			'script with a default export before script setup',
			`<script lang="ts">export default {}\nconst a = 1 // note</script><script setup lang="ts">const b = 2</script>`,
			['// note', 'const b = 2'],
		],
		['import-only script setup', `<script setup lang="ts">import a from './a'</script>`, [`'./a'`]],
		[
			'import-only script setup after script',
			`<script lang="ts">export default {}</script><script setup lang="ts">import a from './a'</script>`,
			[`'./a'`],
		],
		[
			'import-only script setup with generic',
			`<script setup lang="ts" generic="T">import a from './a'</script>`,
			[`'./a'`],
		],
		[
			'leading directive in script setup after script',
			`<script lang="ts">export default {}</script><script setup lang="ts">\n// @ts-nocheck\nconst a = 1\n</script>`,
			['// @ts-nocheck'],
		],
		[
			'leading directive in script setup with generic',
			`<script setup lang="ts" generic="T">\n// @ts-nocheck\nconst a = 1\n</script>`,
			['// @ts-nocheck'],
		],
	];

	test.each(cases)('%s', (_, source, userTexts = []) => {
		const text = generateScript(source);
		for (const userText of userTexts) {
			expect(restOfLine(text, userText)).toBe('');
		}
	});
});

test('user text continuing on the same line is not separated', () => {
	// The missing separator is an error of the source that the generated code has to keep.
	const text = generateScript(
		`<script lang="ts">export default {}</script><script setup lang="ts">import { ref } from 'vue'ref('')\n</script>`,
	);
	expect(restOfLine(text, `'vue'`)).not.toBe('');
});
