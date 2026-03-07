// External scanner for Lambdapi comments.
// Block comments need nesting support (/* /* */ */), which regex can't handle.
// Line comments are also handled here so `/` isn't consumed by the internal lexer.

#include "tree_sitter/parser.h"

enum TokenType {
  COMMENT,
};

void *tree_sitter_lambdapi_external_scanner_create(void) { return NULL; }
void tree_sitter_lambdapi_external_scanner_destroy(void *payload) {}
unsigned tree_sitter_lambdapi_external_scanner_serialize(void *payload, char *buffer) { return 0; }
void tree_sitter_lambdapi_external_scanner_deserialize(void *payload, const char *buffer, unsigned length) {}

static void advance(TSLexer *lexer) { lexer->advance(lexer, false); }

static bool is_whitespace(int32_t c) {
  return c == ' ' || c == '\t' || c == '\n' || c == '\r';
}

bool tree_sitter_lambdapi_external_scanner_scan(
  void *payload, TSLexer *lexer, const bool *valid_symbols
) {
  if (!valid_symbols[COMMENT]) return false;

  // Skip whitespace — the external scanner is called before whitespace is consumed
  while (is_whitespace(lexer->lookahead)) {
    lexer->advance(lexer, true);
  }

  if (lexer->lookahead != '/') return false;

  advance(lexer);

  if (lexer->lookahead == '/') {
    // Line comment: // ...
    advance(lexer);
    while (!lexer->eof(lexer) && lexer->lookahead != '\n') {
      advance(lexer);
    }
    lexer->result_symbol = COMMENT;
    return true;
  }

  if (lexer->lookahead == '*') {
    // Block comment: /* ... */ with nesting
    advance(lexer);
    int depth = 1;
    while (depth > 0 && !lexer->eof(lexer)) {
      if (lexer->lookahead == '/') {
        advance(lexer);
        if (!lexer->eof(lexer) && lexer->lookahead == '*') {
          advance(lexer);
          depth++;
        }
      } else if (lexer->lookahead == '*') {
        advance(lexer);
        if (!lexer->eof(lexer) && lexer->lookahead == '/') {
          advance(lexer);
          depth--;
        }
      } else {
        advance(lexer);
      }
    }
    lexer->result_symbol = COMMENT;
    return true;
  }

  return false;
}
