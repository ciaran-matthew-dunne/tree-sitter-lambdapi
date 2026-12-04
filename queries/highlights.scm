[
  "builtin"
  "coerce_rule"
  "inductive"
  "notation"
  "opaque"
  "open"
  "require"
  "rule"
  "symbol"
  "unif_rule"
] @keyword

"TYPE" @constant

(comment) @comment

(symbol_command
  (uid) @function
  (term) @type
)

(symbol_def_command
  (uid) @function
  (term) @type
)

; proof tactics are @function
[
  "admit"
  "all_hyps"
  "apply"
  "assume"
  "assumption"
  "change"
  "eval"
  "fail"
  "first_hyp"
  "focus"
  "generalize"
  "have"
  "induction"
  "orelse"
  "refine"
  "reflexivity"
  "remove"
  "repeat"
  "rewrite"
  "set"
  "simplify"
  "solve"
  "symmetry"
  "try"
  "why3"
] @function

[
  (lambda)
  (pi)
  (arrow)
  (hook_arrow)
  (turnstile)
  (assign)
  (equiv)
  "`"
  ":"
  "|"
] @punctuation

; modifiers are @attribute
[
  "private"
  "protected"
  "constant"
  "associative"
  "commutative"
  "injective"
  "instance"
  "sequential"
  "typeclass"
  "left"
  "right"
  "infix"
  "prefix"
  "postfix"
  "quantifier"
] @attribute

; misc @attribute
[
  "flag"
  "verbose"
  "on"
  "off"
] @attribute


; Regular identifiers
(uid) @variable
(regular_id) @variable
(escaped_id) @variable

; Parameters
(param
  (uid) @variable)

; Let bindings
(let_term
  "let" @keyword
  (uid) @variable)

; ============================================
; SPECIAL VARIABLES (Light Gray #c1c0c0, italic)
; ============================================

; Wildcard
(param
  "_" @variable.special)
"_" @variable.special

; Pattern variables
(pattern_var
  "$" @variable.special
  (identifier) @variable.special)

; ============================================
; LITERALS
; ============================================

; Numbers (Purple #ab9df2)
(int) @number
(float) @number

; Strings (Yellow #ffd866)
(string) @string

; Special strings in builtins (Orange #fc9867)
(builtin_command
  "builtin" @keyword
  (string) @string.special
  (qid) @function)

; ============================================
; PUNCTUATION (Gray #939293)
; ============================================

; Delimiters
[
  ","
  ";"
  "."
] @punctuation.delimiter

; Brackets
[
  "("
  ")"
  "["
  "]"
  "{"
  "}"
] @punctuation.bracket

; ============================================
; QUERIES AND COMMANDS (Mixed)
; ============================================

; Query keywords (Red/Pink #ff6188)
[
  "assert"
  "assertnot"
  "compute"
  "print"
  "search"
  "type"
  "prover"
  "prover_timeout"
  "debug"
  "name"
  "anywhere"
] @keyword

(proofterm_query) @keyword
(search_where) @keyword
(search_relation) @operator
(debug_flags) @constant

; ============================================
; PROOF STRUCTURE
; ============================================

; Proof keywords (Red/Pink #ff6188)
; "proof" @keyword

; Proof endings (Yellow #ffd866 for prominence)
(proof_end) @title

; ============================================
; SPECIAL CONSTRUCTS
; ============================================

; Have tactic with variable binding
(tactic
  "have" @function
  (uid) @variable)

; Set tactic with variable binding
(tactic
  "set" @function
  (uid) @variable)

; Generalize tactic
(tactic
  "generalize" @function
  (uid) @variable)

; ============================================
; ERROR HANDLING
; ============================================

; Error nodes (Red/Pink #ff6188)
(ERROR) @keyword
