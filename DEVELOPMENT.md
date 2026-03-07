# Tree-Sitter LambdaPi Development Guide

This guide explains how to develop and test the tree-sitter grammar alongside the Zed extension.

## Quick Start

```bash
# In the zed-lambdapi directory:
cd /home/ciaran/prog/zed-lambdapi

# 1. Switch to local grammar mode
./dev.sh local

# 2. Make changes to the grammar
cd /home/ciaran/prog/tree-sitter-lambdapi/grammars
# Edit grammar.js

# 3. Regenerate the parser
cd /home/ciaran/prog/zed-lambdapi
./dev.sh generate

# 4. Test parsing
./dev.sh parse /path/to/file.lp

# 5. Reinstall dev extension in Zed
# Command palette → "zed: install dev extension"
# Select: /home/ciaran/prog/zed-lambdapi
```

## Directory Structure

```
tree-sitter-lambdapi/
├── grammars/
│   ├── grammar.js          # Main grammar definition - EDIT THIS
│   ├── src/                 # Generated parser (do not edit manually)
│   │   ├── parser.c
│   │   ├── grammar.json
│   │   └── node-types.json
│   └── test/
│       └── corpus/          # Test cases for `tree-sitter test`
├── queries/                 # Query files for tree-sitter CLI
│   ├── highlights.scm
│   ├── folds.scm
│   └── ...
├── examples/                # Example .lp files for manual testing
│   ├── nat.lp
│   ├── bool.lp
│   ├── list.lp
│   └── tactics.lp
└── lambdapi.bnf             # Reference BNF grammar

zed-lambdapi/
├── extension.toml           # Extension manifest (grammar source config)
├── extension.dev.toml       # Local development config template
├── dev.sh                   # Development helper script
├── languages/lambdapi/      # Zed-specific query files
│   ├── config.toml
│   ├── highlights.scm       # Zed syntax highlighting
│   ├── indents.scm
│   ├── folds.scm
│   ├── outline.scm
│   └── ...
└── src/
    └── zed-lambdapi.rs      # LSP integration
```

## Development Commands

The `dev.sh` script in zed-lambdapi provides these commands:

| Command | Description |
|---------|-------------|
| `./dev.sh local` | Switch to local grammar (file:// URL) |
| `./dev.sh remote` | Switch to remote grammar (GitHub) |
| `./dev.sh status` | Show current configuration |
| `./dev.sh generate` | Regenerate tree-sitter parser |
| `./dev.sh parse <file>` | Parse a .lp file and show AST |
| `./dev.sh test` | Run tree-sitter test corpus |
| `./dev.sh highlight <file>` | Test syntax highlighting |
| `./dev.sh install` | Instructions for Zed installation |
| `./dev.sh log` | How to view Zed logs |

## Testing Workflow

### 1. Grammar Testing (tree-sitter)

```bash
# Parse a file and see the AST
./dev.sh parse examples/nat.lp

# Run the test corpus
./dev.sh test

# Test highlighting (uses queries/highlights.scm)
./dev.sh highlight examples/nat.lp
```

### 2. Adding Test Cases

Create test files in `grammars/test/corpus/`. Format:

```
================================================================================
test name
================================================================================

source code

--------------------------------------------------------------------------------

(expected_ast)
```

To get the expected AST, parse a file first:
```bash
./dev.sh parse file.lp
```

### 3. Testing in Zed

1. Ensure local mode: `./dev.sh status`
2. Regenerate after grammar changes: `./dev.sh generate`
3. In Zed: Command palette → "zed: install dev extension"
4. Select the zed-lambdapi directory
5. Close and reopen .lp files to see changes

For debugging, run Zed with verbose output:
```bash
zed --foreground
```

## Key Files to Edit

### Grammar Changes
Edit: `tree-sitter-lambdapi/grammars/grammar.js`

After editing, always run:
```bash
./dev.sh generate
```

### Syntax Highlighting (Zed)
Edit: `zed-lambdapi/languages/lambdapi/highlights.scm`

These queries use node names from the grammar. Check `node-types.json` for available node types.

### Indentation / Folding (Zed)
Edit: `zed-lambdapi/languages/lambdapi/indents.scm` or `folds.scm`

## Release Workflow

When ready to publish changes:

```bash
# 1. In tree-sitter-lambdapi:
cd /home/ciaran/prog/tree-sitter-lambdapi
git add -A
git commit -m "Description of grammar changes"
git push

# 2. In zed-lambdapi:
cd /home/ciaran/prog/zed-lambdapi
./dev.sh remote    # Updates extension.toml with latest commit SHA
git add -A
git commit -m "Update grammar to latest"
git push
```

## Troubleshooting

### Parser not updating in Zed
- Zed caches extensions aggressively
- Try: Close Zed completely, delete `~/.local/share/zed/extensions/`, restart

### Grammar generates but parser is tiny (< 100 states)
- Check for undefined rules (e.g., `$.UID` vs `$.uid`)
- Run `tree-sitter generate` and check for warnings
- Compare STATE_COUNT in parser.c (should be hundreds for this grammar)

### Parsing errors
```bash
# See detailed parse with error locations
./dev.sh parse file.lp
```

### Zed highlighting not matching tree-sitter
- Zed uses `languages/lambdapi/highlights.scm`
- Tree-sitter CLI uses `queries/highlights.scm`
- They can be different; check you're editing the right one

## Reference

- [Tree-sitter docs](https://tree-sitter.github.io/tree-sitter/)
- [Zed extension docs](https://zed.dev/docs/extensions)
- [LambdaPi reference](https://lambdapi.readthedocs.io/)
- BNF grammar: `lambdapi.bnf`
