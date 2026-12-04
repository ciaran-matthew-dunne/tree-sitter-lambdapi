package tree_sitter_lambdapi

// #cgo CFLAGS: -std=c11 -fPIC
// #include "../../grammars/src/parser.c"
// #if __has_include("../../grammars/src/scanner.c")
// #include "../../grammars/src/scanner.c"
// #endif
import "C"

import "unsafe"

// Get the tree-sitter Language for this grammar.
func Language() unsafe.Pointer {
	return unsafe.Pointer(C.tree_sitter_lambdapi())
}
