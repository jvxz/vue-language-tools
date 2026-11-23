import { type IRBlock, type IRScript, type IRScriptSetup, scriptFeatures } from '@vue/language-core';
import { getStartEnd } from '@vue/language-core/lib/typescript/nodes';
import {
	createSourceRewrite,
	type Piece,
	type RewriteCode,
	type RewriteCutOptions,
	type RewriteOrigin,
	type RewriteSlice,
	type RewriteWriter,
} from 'muggle-string';
import type * as ts from 'typescript/ast' with { 'resolution-mode': 'import' };
import type { TsCode, TsCodeData } from '../tsCode';
import { generateTerminator, newLine } from '../writers';

export type ScriptBlock = IRScript | IRScriptSetup;

/** The fields of the kept pieces of a script block. */
type BlockData = { data: TsCodeData };

export type BlockSlice = RewriteSlice<IRBlock, BlockData>;

export type BlockCode = RewriteCode<IRBlock, BlockData>;

/** The writer of a script block: edits at offsets of its content, and cuts of nodes of its AST. */
export interface BlockWriter {
	insertBefore(offset: number, code: BlockCode): void;
	insertAfter(offset: number, code: BlockCode): void;
	replace(start: number, end: number, code: BlockCode): void;
	/**
	 * The text of `node`, a node inside the AST of the block, from its start without trivia to its end, with the edits
	 * of all writers in it; it renders wherever the slice is placed, and `placeholder` takes its place.
	 */
	cut(node: ts.Node, options: RewriteCutOptions<IRBlock, BlockData>): BlockSlice;
}

/** A rewrite of a script block, which is itself the writer of the outermost rank. */
export interface BlockRewrite extends BlockWriter {
	/** The writer of `rank`, which sits inside the rewrite. */
	writer(rank: number): BlockWriter;
	/**
	 * The code of the text at `start`..`end`, with the edits in it, but for the text of the slices cut from it. `terminate`
	 * adds the terminator of a truncated copy of the block (#3632).
	 */
	render(start: number, end: number, terminate?: boolean): TsCode[];
	/** The code of `slice`, which the rewrite cut, placed in the generated code by itself. */
	renderSlice(slice: BlockSlice, terminate?: boolean): TsCode[];
	/** The slices that the writers cut and that have not rendered, which is an error once the code is generated. */
	unrendered(): BlockSlice[];
}

/**
 * An empty copy of the start of `block`, before its copies, so that an edit of the generated code there (e.g. an auto
 * import) maps back into the block even when it renders no source chars. TS 7.1 places an import at the top of the
 * file past this copy when a later verbatim piece exists, e.g. of the template, so that one misses an empty block;
 * see the expected failure in tests/lsp.spec.ts.
 */
export function generateBlockAnchor(block: ScriptBlock): TsCode {
	return { source: block, start: 0, end: 0, data: { features: scriptFeatures } };
}

/**
 * A line break after the copy of `start`..`end` of `block`, when generated code follows it and the user text ends
 * without one, or with a `//` comment (#6346). An empty copy of `end` follows the line break, as TypeScript edits a
 * statement through its line break, and such an edit then maps back to the end of the copy.
 */
export function generateLineEnd(block: ScriptBlock, start: number, end: number): TsCode[] {
	return needsLineBreak(block.content, start, end)
		? [newLine, { source: block, start: end, end, data: { features: scriptFeatures } }]
		: [];
}

const lineBreakRE = /[\r\n]/;

function needsLineBreak(content: string, start: number, end: number) {
	const before = content.slice(start, end);
	const text = before.trimEnd();
	if (!text.length || lineBreakRE.test(before.slice(text.length))) {
		return false;
	}
	// more text on the same source line means a line break would hide a missing separator between the two (#5071)
	const after = content.slice(end);
	const rest = after.trimStart();
	return !rest.length || lineBreakRE.test(after.slice(0, after.length - rest.length));
}

/** A rewrite of the content of `block`. */
export function createBlockRewrite(block: ScriptBlock): BlockRewrite {
	const rewrite = createSourceRewrite<IRBlock, BlockData>(block);
	const createWriter = (writer: RewriteWriter<IRBlock, BlockData>): BlockWriter => ({
		insertBefore: (offset, code) => writer.insertBefore(offset, code),
		insertAfter: (offset, code) => writer.insertAfter(offset, code),
		replace: (start, end, code) => writer.replace(start, end, code),
		cut(node, options) {
			const { start, end } = getStartEnd(node, block.ast);
			return rewrite.cut(start, end, options);
		},
	});
	return {
		...createWriter(rewrite),
		writer: rank => createWriter(rewrite.writer(rank)),
		render: (start, end, terminate = true) =>
			collect(block, terminate, sink => rewrite.render(start, end, sink, { data: { features: scriptFeatures } })),
		renderSlice: (slice, terminate = true) => collect(block, terminate, sink => slice.render(sink)),
		unrendered: () => rewrite.unrendered(),
	};
}

function collect(
	block: ScriptBlock,
	terminate: boolean,
	render: (sink: (piece: Piece<RewriteOrigin<IRBlock, BlockData>>) => void) => void,
) {
	const out: TsCode[] = [];
	render(piece => {
		out.push(piece);
		if (terminate && typeof piece !== 'string' && piece.text === undefined && piece.source === block) {
			out.push(...generateTerminator(block, piece.start, piece.end));
		}
	});
	return out;
}
