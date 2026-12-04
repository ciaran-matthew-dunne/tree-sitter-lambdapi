/**
 * Tree-sitter grammar for Lambdapi (https://github.com/Deducteam/lambdapi).
 *
 * Follows the hand-written parser and lexer of Lambdapi
 * (src/parsing/lpParser.ml, src/parsing/lpLexer.ml) and the BNF in
 * doc/lambdapi.bnf. Lexical notes:
 *
 * - Operators are Unicode only (→ ≔ ≡ ↪ λ Π ⊢). In a .lp file, ASCII
 *   spellings such as `->` or `:=` are ordinary identifiers.
 * - A regular identifier is "/" or any non-empty run of characters outside
 *   ` ,;\r\t\n(){}[]:.\`"@$|/`. Hence `?1` and `?x` are identifiers too, and
 *   `A→B` (no spaces) is a single identifier.
 * - Words in search queries (`name`, `concl`, `=`, `>=`...) are identifiers
 *   for Lambdapi; here they are keywords only where the parser expects them.
 */

module.exports = grammar({
  name: "lambdapi",

  extras: ($) => [$.comment, /\s/],

  externals: ($) => [$.comment],

  word: ($) => $.regular_id,

  rules: {
    source_file: ($) => repeat($.command),

    // ---- Operators ----
    arrow: (_) => "→",
    assign: (_) => "≔",
    equiv: (_) => "≡",
    hook_arrow: (_) => "↪",
    lambda: (_) => "λ",
    pi: (_) => "Π",
    turnstile: (_) => "⊢",

    // ---- Literals ----
    int: (_) => /-?[0-9]+/,
    float: (_) => /-?[0-9]+\.[0-9]+/,
    string: (_) => /"[^"]*"/,

    // ---- <command> ----
    command: ($) =>
      choice(
        $.opaque_command,
        $.typeclass_command,
        $.instance_command,
        $.require_command,
        $.require_as_command,
        $.open_command,
        $.symbol_command,
        $.symbol_def_command,
        $.inductive_command,
        $.rule_command,
        $.builtin_command,
        $.coerce_rule_command,
        $.unif_rule_command,
        $.notation_command,
        $.query_command,
      ),

    opaque_command: ($) => seq("opaque", $.qid, ";"),

    typeclass_command: ($) => seq("typeclass", $.qid, ";"),

    instance_command: ($) => seq("instance", $.qid, ";"),

    // require [open | private open] path+ ;
    require_command: ($) =>
      seq(
        "require",
        optional(choice("open", seq("private", "open"))),
        repeat1($.path),
        ";",
      ),

    // require path as uid ;
    require_as_command: ($) => seq("require", $.path, "as", $.uid, ";"),

    // [private] open path+ ;
    open_command: ($) =>
      seq(optional("private"), "open", repeat1($.path), ";"),

    // symbol declaration (with ":" type, optional proof)
    symbol_command: ($) =>
      seq(
        repeat($.modifier),
        "symbol",
        $.uid,
        repeat($.param_list),
        ":",
        $.term,
        optional($.proof),
        ";",
      ),

    // symbol definition (with "≔" body, optional proof)
    symbol_def_command: ($) =>
      seq(
        repeat($.modifier),
        "symbol",
        $.uid,
        repeat($.param_list),
        optional(seq(":", $.term)),
        $.assign,
        $.term_proof,
        ";",
      ),

    // inductive type definitions
    inductive_command: ($) =>
      seq(
        optional($.exposition),
        repeat($.param_list),
        "inductive",
        sep1($.inductive_def, "with"),
        ";",
      ),

    inductive_def: ($) =>
      seq(
        $.uid,
        repeat($.param_list),
        ":",
        $.term,
        $.assign,
        optional("|"),
        sep($.constructor, "|"),
      ),

    constructor: ($) => seq($.uid, repeat($.param_list), ":", $.term),

    rule_command: ($) => seq("rule", sep1($.rule, "with"), ";"),

    rule: ($) => seq($.term, $.hook_arrow, $.term),

    builtin_command: ($) => seq("builtin", $.string, $.assign, $.qid, ";"),

    coerce_rule_command: ($) => seq("coerce_rule", $.rule, ";"),

    unif_rule_command: ($) => seq("unif_rule", $.unif_rule, ";"),

    unif_rule: ($) =>
      seq($.equation, $.hook_arrow, "[", sep1($.equation, ";"), "]"),

    equation: ($) => seq($.term, $.equiv, $.term),

    notation_command: ($) => seq("notation", $.qid, $.notation, ";"),

    notation: ($) =>
      choice(
        seq("infix", optional($.side), $.priority),
        seq("postfix", $.priority),
        seq("prefix", $.priority),
        "quantifier",
      ),

    side: (_) => choice("left", "right"),
    priority: ($) => choice($.int, $.float),

    // ---- <query> ----
    query_command: ($) => seq($.query, ";"),

    query: ($) =>
      choice(
        $.assert_query,
        $.compute_query,
        $.print_query,
        $.proofterm_query,
        $.debug_query,
        $.flag_query,
        $.prover_query,
        $.prover_timeout_query,
        $.verbose_query,
        $.type_query,
        $.search_query,
      ),

    // assert/assertnot ctx ⊢ term : term  OR  term ≡ term
    assert_query: ($) =>
      seq(
        choice("assert", "assertnot"),
        repeat($.param_list),
        $.turnstile,
        $.term,
        choice(seq(":", $.term), seq($.equiv, $.term)),
      ),

    compute_query: ($) => seq("compute", $.term),

    // print [symbol | "string" | unif_rule | coerce_rule | verbose | ...]
    // Greedy, like Lambdapi: in `orelse print debug`, `debug` is the argument.
    print_query: ($) => prec.right(seq("print", optional($.print_arg))),

    print_arg: ($) =>
      choice(
        $.qid,
        $.string,
        "builtin",
        "coerce_rule",
        "debug",
        "flag",
        "notation",
        "prover",
        "prover_timeout",
        "unif_rule",
        "verbose",
      ),

    proofterm_query: (_) => "proofterm",

    // debug [+flags | -flags]
    debug_query: ($) => seq("debug", optional($.debug_flags)),

    debug_flags: (_) => token(/[+-][a-z]+/),

    flag_query: ($) =>
      seq("flag", optional(seq($.string, choice("on", "off")))),

    prover_query: ($) => seq("prover", optional($.string)),

    prover_timeout_query: ($) => seq("prover_timeout", optional($.int)),

    verbose_query: ($) => seq("verbose", optional($.int)),

    type_query: ($) => seq("type", $.term),

    search_query: ($) => seq("search", $.search),

    // ---- search query language ----
    // <search> ::= <disjunction> ("in" (<id> | <string>))*
    search: ($) =>
      seq(
        sep1($.search_conjunction, "|"),
        repeat(seq("in", choice($.qid, $.string))),
      ),

    search_conjunction: ($) => sep1($.search_base, "with"),

    search_base: ($) =>
      choice(
        seq("name", "=", $.uid),
        seq(
          choice("type", "anywhere"),
          choice("≥", ">="),
          optional("generalize"),
          $.term,
        ),
        seq(
          $.search_where,
          $.search_relation,
          optional("generalize"),
          $.term,
        ),
        seq("(", $.search, ")"),
      ),

    search_where: (_) =>
      choice("concl", "hyp", "lhs", "rhs", "rule", "spine"),

    search_relation: (_) => choice("=", ">", "≥", ">="),

    // ---- <modifier> ----
    modifier: ($) =>
      choice(
        seq(optional($.side), "associative"),
        "commutative",
        "constant",
        "injective",
        "instance",
        "opaque",
        "sequential",
        "typeclass",
        $.exposition,
      ),

    // ---- <exposition> ----
    exposition: (_) => choice("private", "protected"),

    // ---- <param_list> ----
    param_list: ($) =>
      choice(
        $.param,
        seq("(", repeat1($.param), ":", $.term, ")"),
        seq("[", repeat1($.param), optional(seq(":", $.term)), "]"),
      ),

    // ---- <param> ----
    param: ($) => choice($.uid, "_"),

    // ---- <term> ----
    term: ($) =>
      choice(
        $.bterm,
        $.saterm,
        prec.left(1, seq($.saterm, $.bterm)),
        prec.right(2, seq($.saterm, $.arrow, $.term)),
      ),

    // ---- <bterm> ----
    bterm: ($) =>
      choice(
        seq("`", $.term_id, $.binder),
        seq($.pi, $.binder),
        seq($.lambda, $.binder),
        $.let_term,
      ),

    let_term: ($) =>
      seq(
        "let",
        $.uid,
        repeat($.param_list),
        optional(seq(":", $.term)),
        $.assign,
        $.term,
        "in",
        $.term,
      ),

    // ---- <saterm> ----
    // Left-recursive application: f x y z
    saterm: ($) => prec.left(choice($.aterm, seq($.saterm, $.aterm))),

    // ---- <aterm> ----
    aterm: ($) =>
      choice(
        $.term_id,
        "_",
        "TYPE",
        $.pattern_var,
        $.wrapped_term,
        $.explicit_term,
        $.int,
        $.string,
      ),

    // $name or $name.[env]
    pattern_var: ($) => seq("$", $.identifier, optional($.env)),

    wrapped_term: ($) => seq("(", $.term, ")"),
    explicit_term: ($) => seq("[", $.term, "]"),

    // ---- <env> ----
    env: ($) => seq(".", "[", sep($.term, ";"), "]"),

    // ---- <term_id> ----
    term_id: ($) => choice($.qid, $.qid_expl),

    // ---- <qid> ----
    qid: ($) => choice($.identifier, $.qualified_id),

    qid_expl: ($) =>
      choice(seq("@", $.identifier), seq("@", $.qualified_id)),

    qualified_id: ($) => seq(repeat1(seq($.id_part, ".")), $.id_part),

    // ---- <binder> ----
    binder: ($) =>
      choice(
        seq(repeat1($.param_list), ",", $.term),
        seq($.param, ":", $.term, ",", $.term),
      ),

    // ---- <term_proof> ----
    term_proof: ($) => choice($.term, $.proof, seq($.term, $.proof)),

    // ---- <proof> ----
    proof: ($) =>
      seq(
        "begin",
        choice(repeat1($.subproof), optional($.proof_steps)),
        $.proof_end,
      ),

    // ---- <subproof> ----
    subproof: ($) => seq("{", optional($.proof_steps), "}"),

    // ---- <proof_steps> ----
    // Steps separated by ";", with optional trailing ";".
    proof_steps: ($) =>
      seq(repeat(seq($.proof_step, ";")), $.proof_step, optional(";")),

    // ---- <proof_step> ----
    proof_step: ($) => seq($.tactic, repeat($.subproof)),

    // ---- <proof_end> ----
    proof_end: (_) => choice("abort", "admitted", "end"),

    // ---- <tactic> ----
    tactic: ($) =>
      choice(
        $.query,
        "admit",
        seq("all_hyps", $.term),
        seq("apply", $.term),
        seq("assume", repeat1($.param)),
        "assumption",
        seq("change", $.term),
        seq("eval", $.term),
        "fail",
        seq("first_hyp", $.term),
        seq("focus", $.int),
        seq("generalize", $.uid),
        seq("have", $.uid, ":", $.term),
        "induction",
        seq("orelse", $.tactic, $.tactic),
        seq("refine", $.term),
        "reflexivity",
        seq("remove", repeat1($.uid)),
        seq("repeat", $.tactic),
        $.rewrite_tactic,
        seq("set", $.uid, $.assign, $.term),
        $.simplify_tactic,
        "solve",
        "symmetry",
        seq("try", $.tactic),
        seq("why3", optional($.string)),
      ),

    rewrite_tactic: ($) =>
      seq("rewrite", optional($.side), optional($.rw_patt_spec), $.term),

    simplify_tactic: ($) =>
      seq("simplify", optional(choice($.qid, seq("rule", "off")))),

    // ---- <rw_patt> ----
    rw_patt_spec: ($) => seq(".", "[", $.rw_patt, "]"),

    rw_patt: ($) =>
      choice(
        $.term,
        seq("in", $.term),
        seq("in", $.uid, "in", $.term),
        seq($.term, "in", $.term, optional(seq("in", $.term))),
        seq($.term, "as", $.uid, "in", $.term),
      ),

    // ---- Paths and identifiers ----
    path: ($) => $.qualified_id,

    uid: ($) => $.identifier,

    identifier: ($) => choice($.regular_id, $.escaped_id),

    id_part: ($) => choice($.regular_id, $.escaped_id),

    regular_id: (_) => token(choice("/", /[^,;\r\t\n(){}\[\]:.`"@$|\/\s]+/)),

    // {|...|}: any text not containing "|}", between "{|" and "|}"
    escaped_id: (_) => /\{\|([^|]|\|+[^|}])*\|+\}/,
  },
});

// Helper function for separated lists
function sep(rule, separator) {
  return optional(sep1(rule, separator));
}

function sep1(rule, separator) {
  return seq(rule, repeat(seq(separator, rule)));
}
