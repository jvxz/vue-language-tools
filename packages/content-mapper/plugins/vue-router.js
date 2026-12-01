// @ts-check
// A codegen plugin that types `useRoute()`, `typeof useRoute`, `definePage()` and `$route` of a page by the routes of
// its file, as `vue-router/volar/sfc-typed-router` does for v3. Nuxt's typed pages add that plugin to
// `vueCompilerOptions`, which the mapper does not read; add this one to the mapper's `plugins` instead:
// `{ name: '@vue/content-mapper/plugins/vue-router' }`. Page paths are relative to the project directory, or to
// `options.rootDir` (resolved from it) when the pages live elsewhere.
const path = require('node:path');

/** @type {import('../lib/codegen/plugin').VueCodegenPlugin} */
exports.codegen = ({ ts, fileName, ir }, { config, projectDirectory }) => {
	const rootDir = path.resolve(projectDirectory, config.options?.rootDir ?? '.');
	const filePath = path.relative(rootDir, fileName).replace(/\\/g, '/');
	const routeNames = `import('vue-router/auto-routes')._RouteNamesForFilePath<${JSON.stringify(filePath)}>`;
	const block = ir.scriptSetup;
	const isJs = !!block?.lang.startsWith('js');
	return {
		rewrite({ scriptSetup }) {
			if (!block || !scriptSetup) {
				return;
			}
			block.ast.forEachChild(function visit(node) {
				if (
					ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 'useRoute'
					&& !node.typeArguments && !node.arguments.length
				) {
					if (isJs) {
						scriptSetup.insertBefore(node.getStart(block.ast), '(');
						scriptSetup.insertAfter(node.end, ` as ReturnType<typeof useRoute<${routeNames}>>)`);
					}
					else {
						scriptSetup.insertAfter(node.expression.end, `<${routeNames}>`);
					}
				}
				else if (
					!isJs && ts.isTypeQueryNode(node) && ts.isIdentifier(node.exprName) && node.exprName.text === 'useRoute'
					&& !node.typeArguments
				) {
					scriptSetup.insertAfter(node.exprName.end, `<${routeNames}>`);
				}
				else if (
					!isJs && ts.isCallExpression(node) && ts.isIdentifier(node.expression)
					&& node.expression.text === 'definePage' && !node.typeArguments && node.arguments.length === 1
				) {
					scriptSetup.insertAfter(node.expression.end, `<${JSON.stringify(filePath)}>`);
				}
				else {
					node.forEachChild(visit);
				}
			});
		},
		templateContext: () => [`{ $route: ReturnType<typeof import('vue-router').useRoute<${routeNames}>> }`],
	};
};
