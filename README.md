# tree-sitter-lambdapi

[Tree-sitter](https://tree-sitter.github.io/) grammar for
[Lambdapi](https://github.com/Deducteam/lambdapi), a proof assistant based on
the λΠ-calculus modulo rewriting. It is used by the
[Zed extension for Lambdapi](https://github.com/ciaran-matthew-dunne/zed-lambdapi).

The grammar follows Lambdapi's own parser and lexer
(`src/parsing/lpParser.ml`, `src/parsing/lpLexer.ml`) and its BNF
(`doc/lambdapi.bnf`). It parses every file of Lambdapi's `tests/OK` directory
and of the [standard library](https://github.com/Deducteam/lambdapi-stdlib)
without errors.

## Layout

```
grammars/grammar.js        the grammar
grammars/src/              generated parser (parser.c, ABI 14) and scanner.c
grammars/test/corpus/      tree-sitter test corpus
queries/                   generic highlight/fold/indent/locals/tags queries
bindings/                  C, Go, Node.js, Python and Rust bindings
scripts/parse-corpus.sh    parse a directory of .lp files, report failures
examples/                  sample .lp files
```

The generated parser is committed, so editors can compile it directly from
`grammars/src/` without running `tree-sitter generate`. Comments are lexed by
the external scanner in `grammars/src/scanner.c`, because Lambdapi block
comments nest.

## Development

Requires the [tree-sitter CLI](https://tree-sitter.github.io/tree-sitter/creating-parsers/1-getting-started.html)
(0.25 or later) and a C compiler. `npm install` provides the CLI as
`npx tree-sitter`.

```bash
cd grammars
tree-sitter generate --abi=14   # regenerate src/ after editing grammar.js
tree-sitter test                # run the corpus
tree-sitter parse FILE.lp       # show the syntax tree of a file
```

Generate with `--abi=14`: ABI 14 is understood by every current tree-sitter
runtime, including Zed's, while ABI 15 needs tree-sitter 0.25.

To check the grammar against real Lambdapi code:

```bash
scripts/parse-corpus.sh path/to/lambdapi/tests/OK \
  "$(opam var lib)/lambdapi/lib_root/Stdlib"
```

## Bindings

The bindings compile `grammars/src/` and expose the queries in `queries/`:

```bash
cargo test                                        # Rust
make                                              # C: libtree-sitter-lambdapi.{a,so}
go test ./bindings/go/...                         # Go
pip install . && python -m unittest discover -s bindings/python/tests  # Python
npm install && npm test                           # Node.js (needs the tree-sitter package)
```

## License

MIT
