; Indentation rules for LambdaPi

; Indent inside blocks and groupings
[
  (proof)
  (subproof)
] @indent


; Dedent on closing brackets and keywords
[
  ")"
  "]"
  "}"
  "end"
  "in"
  "admitted"
  "abort"
] @outdent

; Align certain constructs
(rule
  (hook_arrow) @align)

; Branch points for alignment
[
  ";"
  "|"
  "with"
] @branch

; Don't indent at the top level
(source_file) @indent.zero
