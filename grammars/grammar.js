module.exports = grammar({
  name: "lambdapi",

  extras: ($) =>
    [$.comment, /\s/],

  rules: {
    arrow: (_) => choice("→", "->"),
    assign: (_) => choice("≔", ":="),
    equiv: (_) => choice("≡", "=="),
    hook_arrow: (_) => choice("↪", "|->"),
    lambda: (_) => choice("λ", "\\"),
    pi: (_) => choice("Π", "forall"),
    turnstile: (_) => choice("⊢", "|-"),

    int: (_) => /-?[0-9]+/,
    float: (_) => /-?[0-9]+\.[0-9]+/,
    string: (_) => /"[^"]*"/,

    source_file: ($) => repeat($.command),
    comment: (_) =>
      choice(
        seq("//", /.*/),
        seq("/*", /[^*]*\*+([^/*][^*]*\*+)*/, "/")
      ),

    // begin imitating lambdapi.bnf
    side: (_) => choice("left", "right"),
    // ------------------
    assert: (_) => choice("assert", "assertnot"),
    // ------------------
    command: ($) =>
      choice(
        $.opaque_command,
        $.require_command,
        $.require_open_command,
        $.require_as_command,
        seq($.open_command, repeat($.path), ";"),
        $.symbol_command,
        $.symbol_def_command,
        $.inductive_command,
        $.rule_command,
        $.builtin_command,
        $.coerce_rule_command,
        $.unif_rule_command,
        $.notation_command,
        seq($.query, ";")
      ),

    opaque_command: ($) =>
      seq("opaque", $.qid, ";"),
    require_command: ($) =>
      seq("require", repeat($.path), ";"),
    require_open_command: ($) =>
      seq("require", $.open_command, repeat($.path), ";"),
    require_as_command: ($) =>
      seq("require", $.path, "as", $.uid, ";"),
    symbol_command: ($) =>
      seq(
        repeat($.modifier),
        "symbol",
        $.uid,
        repeat($.param_list),
        ":",
        $.term,
        optional($.proof),
        ";"
      ),
    symbol_def_command: ($) =>
      seq(
        repeat($.modifier),
        "symbol",
        $.uid,
        repeat($.param_list),
        optional(seq(":", $.term)),
        $.assign,
        $.term_proof,
        ";"
      ),
    inductive_command: ($) =>
      seq(
        optional($.exposition),
        repeat($.param_list),
        "inductive",
        $.inductive,
        repeat(seq("with", $.inductive)),
        ";"
      ),
    rule_command: ($) =>
      seq("rule", sep1($.rule, "with"), ";"),
    builtin_command: ($) =>
      seq("builtin", $.string, $.assign, $.qid, ";"),
    coerce_rule_command: ($) =>
      seq("coerce_rule", $.rule, ";"),
    unif_rule_command: ($) =>
      seq("unif_rule", $.unif_rule, ";"),
    notation_command: ($) =>
      seq("notation", $.qid, $.notation, ";"),

    // ---- <open_cmd> -------------
    open_command: (_) =>
      choice(
        "open",
        seq("private", "open")
      ),

    // ---- <query> ----------------
    query: ($) =>
      choice(
        $.assert_ty_query,
        $.assert_eq_query,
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
    assert_ty_query: ($) =>
      seq(
        $.assert,
        repeat($.param_list),
        $.turnstile,
        $.term,
        ":",
        $.term
      ),
    assert_eq_query: ($) =>
      seq(
        $.assert,
        repeat($.param_list),
        $.turnstile,
        $.term,
        ":",
        $.term
      ),
    compute_query: ($) => seq("compute", $.term),
    print_query: ($) => seq("print", optional($.qid_or_rule)),
    proofterm_query: (_) => "proofterm",
    debug_query: (_) => seq(choice("+", "-"), /[a-z]+/),
    flag_query: ($) => seq("flag", $.string, choice("on", "off")),
    prover_query: ($) => seq("prover", $.string),
    prover_timeout_query: ($) => seq("prover_timeout", $.int),
    verbose_query: ($) => seq("verbose", $.int),
    type_query: ($) => seq("type", $.term),

    // ---- <qid_or_rule> ------------
    qid_or_rule: ($) =>
      choice($.qid, "unif_rule", "coerce_rule"),

    // ---- <path> -------------------
    path: ($) => $.qualified_id,

    // ---- <modifier> ---------------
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

    // ---- <exposition> ---------------
    exposition: (_) =>
      choice("private", "protected"),


    // ---- <uid> --------------------
    uid: ($) => $.identifier,
    identifier: ($) => choice($.regular_id, $.escaped_id),
    id_part: ($) => choice($.regular_id, $.escaped_id),
    regular_id: (_) => /[^,;\r\t\n(){}\[\]:.`"@$|\/\s]+/,
    escaped_id: (_) => /\{\|[^|]*\|(\|[^|}]+\|)*\}/,

    // ---- <param_list> -------------
    param_list: ($) =>
      choice(
        $.param,
        seq("(", repeat1($.param), ":", $.term, ")"),
        seq("[", repeat1($.param), optional(seq(":", $.term)), "]"),
      ),

    // ---- <param> ------------------
    param: ($) => choice($.uid, "_"),


    // ---- <term> -------------------
    term: ($) =>
      choice(
        $.bterm,
        $.saterm,
        prec.left(1, seq($.saterm, $.bterm)),
        prec.right(2, seq($.saterm, $.arrow, $.term)),
      ),

    // ---- <bterm> ------------------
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
    // ---- <saterm> ------------------
    saterm: ($) => repeat1($.aterm),

    // ---- <aterm> ------------------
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
    meta_var: ($) => seq("?", $.int, optional($.env)),
    pattern_var: ($) => seq("$", choice($.identifier, $.int), optional($.env)),
    wrapped_term: ($) => seq("(", $.term, ")"),
    explicit_term: ($) => seq("[", $.term, "]"),

    // ---- <env> --------------------
    env: ($) =>
      seq(".", "[", sep($.term, ";"), "]"),

    // ---- <term_id> --------------------
    term_id: ($) =>
      choice($.qid, $.qid_expl),

    // ---- <qid> --------------------
    qid: ($) =>
      choice($.identifier, $.qualified_id),

    qid_expl: ($) =>
      choice(
        seq("@", $.identifier),
        seq("@", $.qualified_id)
      ),

    qualified_id: ($) =>
      seq(repeat1(seq($.id_part, ".")), $.id_part),

    // ---- <binder> ----------------
    binder: ($) =>
      choice(
        seq(repeat1($.param_list), ",", $.term),
        seq($.param, ":", $.term, ",", $.term),
      ),


    // ---- <term_proof> ----------------
    term_proof: ($) =>
      choice($.term, $.proof, seq($.term, $.proof)),


    // ---- <proof> ----------------
    proof: ($) =>
      choice(
        seq(
          "begin",
          repeat1($.subproof),
          $.proof_end
        ),
        //
        seq(
          "begin",
          optional($.proof_steps),
          $.proof_end
        )
      ),

    // ---- <subproof> ----------------
    subproof: ($) => seq("{", optional($.proof_steps), "}"),

    // ---- <proof_steps> ----------------
    proof_steps: ($) =>
      choice(
        $.proof_step,
        seq($.proof_step, ";"),
        seq($.proof_step, ";", $.proof_steps)
      ),

    // ---- <proof_step> ----------------
    proof_step: ($) =>
      seq(
        $.tactic,
        repeat($.subproof)
      ),


    // ---- <proof_end> ----------------
    proof_end: (_) =>
      choice("abort", "admitted", "end"),


    // ---- <tactic> ----------------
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
      seq(
        "rewrite",
        optional($.side),
        optional($.rw_patt_spec),
        $.term
      ),
    simplify_tactic: ($) =>
      seq(
        "simplify",
        optional(choice($.qid, seq("rule", "off")))
      ),


    // ---- <rw_patt> ----------------
    rw_patt: ($) =>
      choice(
        $.term,
        seq("in", $.term),
        seq("in", $.uid, "in", $.term),
        seq($.term, "in", $.term, optional(seq("in", $.term))),
        seq($.term, "as", $.uid, "in", $.term),
      ),

    // ---- <rw_patt_spec> ----------------
    rw_patt_spec: ($) => seq(".", "[", $.rw_patt, "]"),

    // ---- <inductive> ----------------
    inductive: ($) =>
      seq(
        $.uid,
        repeat($.param_list),
        ":",
        $.term,
        $.assign,
        optional("|"),
        sep($.constructor, "|"),
      ),

    // ---- <constructor> ----------------
    constructor: ($) =>
      seq($.uid, repeat($.param_list), ":", $.term),

    // ---- <rule> ----------------
    rule: ($) =>
      seq($.term, $.hook_arrow, $.term),

    // ---- <equation> ------------------
    equation: ($) =>
      seq($.term, $.equiv, $.term),

    // ---- <unif_rule> ----------------
    unif_rule: ($) =>
      choice(
        $.equation,
        $.hook_arrow,
        "[",
        $.equation,
        repeat(seq(",", $.equation)),
        "]"
      ),

    // ---- <notation> ------------------
    notation: ($) =>
      choice(
        seq("infix", optional($.side), $.priority),
        seq("postfix", $.priority),
        seq("prefix", $.priority),
        "quantifier",
      ),

    // ---- <float_or_int> ------------------
    priority: ($) => choice($.int, $.float),


    // ---- <maybe_generalize> ------------------
    maybe_generalize: (_) =>
      optional("generalize"),

    // ---- <where> ------------------
    where: ($) =>
      seq($.uid, $.maybe_generalize),


    // ---- <asearch_query> ------------
    asearch_query: ($) =>
      choice(
        seq("type", $.where, $.aterm),
        seq("rule", $.where, $.aterm),
        seq($.UID, $.where, $.aterm),
        seq("(", $.search_query, ")"),
      ),

    // ---- <csearch_query> ------------
    csearch_query: ($) =>
      seq(
        $.asearch_query,
        repeat(seq(",", $.asearch_query))
      ),

    // ---- <ssearch_query> ------------
    ssearch_query: ($) =>
      seq(
        $.csearch_query,
        repeat(seq(";", $.csearch_query))
      ),

    // ---- <search_query> ------------
    search_query: ($) =>
      choice(
        $.ssearch_query,
        seq($.search_query, "|", $.qid)
      ),

  },
});

// Helper function for separated lists
function sep(rule, separator) {
  return optional(sep1(rule, separator));
}

function sep1(rule, separator) {
  return seq(rule, repeat(seq(separator, rule)));
}
