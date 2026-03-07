module.exports = grammar({
  name: "lambdapi",

  extras: ($) => [$.comment, /\s/],

  externals: ($) => [$.comment],

  rules: {
    source_file: ($) => repeat($.command),

    // ---- Unicode/ASCII alternatives ----
    arrow: (_) => choice("→", "->"),
    assign: (_) => choice("≔", ":="),
    equiv: (_) => choice("≡", "=="),
    hook_arrow: (_) => choice("↪", "|->"),
    lambda: (_) => choice("λ", "\\"),
    pi: (_) => choice("Π", "forall"),
    turnstile: (_) => choice("⊢", "|-"),

    // ---- Literals ----
    int: (_) => /-?[0-9]+/,
    float: (_) => /-?[0-9]+\.[0-9]+/,
    string: (_) => /"[^"]*"/,

    // ---- <command> ----
    command: ($) =>
      choice(
        $.opaque_command,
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

    // require [open | private open] path+ ;
    require_command: ($) =>
      seq("require", optional(choice("open", seq("private", "open"))),
          repeat1($.path), ";"),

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

    print_query: ($) => seq("print", optional($.qid_or_rule)),

    proofterm_query: (_) => "proofterm",

    // debug [+|- flags]
    debug_query: (_) =>
      seq("debug", optional(seq(choice("+", "-"), /[a-z]+/))),

    flag_query: ($) =>
      seq("flag", optional(seq($.string, choice("on", "off")))),

    prover_query: ($) => seq("prover", $.string),

    prover_timeout_query: ($) => seq("prover_timeout", $.int),

    verbose_query: ($) => seq("verbose", $.int),

    type_query: ($) => seq("type", $.term),

    // search accepts a complex query language; parse as string for now
    search_query: ($) => seq("search", $.string),

    qid_or_rule: ($) => choice($.qid, "unif_rule", "coerce_rule"),

    // ---- <modifier> ----
    modifier: ($) =>
      choice(
        seq(optional($.side), "associative"),
        "commutative",
        "constant",
        "injective",
        "opaque",
        "sequential",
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
        $.meta_var,
        $.pattern_var,
        $.wrapped_term,
        $.explicit_term,
        $.int,
        $.string,
      ),

    // ?name or ?name.[env]  (metavariables use identifiers or integers)
    meta_var: ($) => seq("?", choice($.identifier, $.int), optional($.env)),

    // $name or $name.[env]
    pattern_var: ($) =>
      seq("$", choice($.identifier, $.int), optional($.env)),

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
        seq("apply", $.term),
        seq("assume", repeat1($.param)),
        seq("change", $.term),
        seq("eval", $.term),
        "fail",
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

    regular_id: (_) => /[^,;\r\t\n(){}\[\]:.`"@$|\/\s]+/,

    escaped_id: (_) => /\{\|[^|]*\|(\|[^|}]+\|)*\}/,
  },
});

// Helper function for separated lists
function sep(rule, separator) {
  return optional(sep1(rule, separator));
}

function sep1(rule, separator) {
  return seq(rule, repeat(seq(separator, rule)));
}
