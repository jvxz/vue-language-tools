import { SpanMapFeature } from '../protocol';

export const completionFeatures = SpanMapFeature.Completion
	| SpanMapFeature.AutoInsert;

/** The type information features, without semantic tokens. */
export const semanticFeatures = SpanMapFeature.Hover
	| SpanMapFeature.SignatureHelp
	| SpanMapFeature.InlayHints;

export const navigationFeatures = SpanMapFeature.Definition
	| SpanMapFeature.TypeDefinition
	| SpanMapFeature.Implementation
	| SpanMapFeature.References
	| SpanMapFeature.DocumentHighlights
	| SpanMapFeature.Rename
	| SpanMapFeature.CallHierarchy
	| SpanMapFeature.CodeActions
	| SpanMapFeature.LinkedEditing;

/** The features of generated script code. */
export const scriptFeatures = completionFeatures
	| semanticFeatures
	| SpanMapFeature.SemanticTokens
	| navigationFeatures;

export const structureFeatures = SpanMapFeature.FoldingRanges
	| SpanMapFeature.SelectionRanges
	| SpanMapFeature.DocumentSymbols
	| SpanMapFeature.CodeLens;

/**
 * The features of the user's own script code where it is copied into the generated code. TS 7.1 answers its structure
 * (folding, selection ranges, symbols) through the mapper, as Vue's syntactic service does not answer it yet.
 */
export const scriptSourceFeatures = scriptFeatures | structureFeatures;

/** Every protocol feature; the other bits of a mapping are Vue's own. */
export const allFeatures = scriptFeatures
	| SpanMapFeature.Formatting
	| structureFeatures;
