// Proof tactics example
// Tests all proof-related constructs

require open std.logic;
require open std.nat;

// Simple apply
symbol simple_apply (A : TYPE) (x : A) : A
begin
  apply x
end;

// Assume tactic
symbol impl_refl (A : TYPE) : A → A
begin
  assume h;
  apply h
end;

// Multiple assumes
symbol impl_trans (A B C : TYPE) : (A → B) → (B → C) → A → C
begin
  assume f g x;
  apply g;
  apply f;
  apply x
end;

// Refine tactic
symbol use_refine (A : TYPE) (x : A) : A
begin
  refine x
end;

// Reflexivity
symbol eq_refl [A : TYPE] (x : A) : Eq x x
begin
  reflexivity
end;

// Symmetry
symbol eq_sym [A : TYPE] [x y : A] : Eq x y → Eq y x
begin
  assume h;
  symmetry;
  apply h
end;

// Rewrite tactic
symbol use_rewrite [A : TYPE] [x y : A] (eq : Eq x y) (P : A → TYPE) : P x → P y
begin
  assume px;
  rewrite left eq;
  apply px
end;

// Rewrite with pattern
symbol rewrite_pattern [x y z : Nat] (h : Eq x y) : Eq (add x z) (add y z)
begin
  rewrite .[add _ z] h;
  reflexivity
end;

// Simplify
symbol simplify_example : Eq (add zero (succ zero)) (succ zero)
begin
  simplify;
  reflexivity
end;

// Simplify specific symbol
symbol simplify_add : Eq (add (succ zero) zero) (succ zero)
begin
  simplify add;
  reflexivity
end;

// Induction tactic
symbol add_comm (m n : Nat) : Eq (add m n) (add n m)
begin
  induction;
  { // Base case: m = zero
    simplify;
    // TODO: need add_zero_r
    admit
  }
  { // Inductive case: m = succ m'
    assume m' ih;
    simplify;
    // TODO: need more lemmas
    admit
  }
end;

// Have tactic
symbol use_have (A B : TYPE) (f : A → B) (x : A) : B
begin
  have y : A;
  { apply x }
  apply f;
  apply y
end;

// Set tactic (local definition)
symbol use_set : Eq (add (succ zero) (succ zero)) (succ (succ zero))
begin
  set two ≔ succ (succ zero);
  simplify;
  reflexivity
end;

// Generalize tactic
symbol use_generalize [A : TYPE] (x : A) (P : A → TYPE) : P x → P x
begin
  assume h;
  generalize x;
  assume y;
  // Now goal is: P y → P y
  assume hy;
  apply hy
end;

// Change tactic
symbol use_change : Eq zero zero
begin
  change Eq (add zero zero) zero;
  simplify;
  reflexivity
end;

// Remove tactic
symbol use_remove (A : TYPE) (x y : A) : A → A
begin
  assume h;
  remove h;
  apply x
end;

// Try tactic (may fail silently)
symbol use_try [A : TYPE] (x : A) : A
begin
  try reflexivity;
  apply x
end;

// Repeat tactic
symbol use_repeat [A B C : TYPE] (f : A → B) (g : B → C) (x : A) : C
begin
  repeat apply g;
  repeat apply f;
  apply x
end;

// Orelse tactic (try first, then second)
symbol use_orelse [A : TYPE] (x : A) : A
begin
  orelse reflexivity apply x
end;

// Fail tactic (always fails, useful with orelse)
symbol test_fail [A : TYPE] (x : A) : A
begin
  orelse fail apply x
end;

// Nested subproofs
symbol nested_subproofs (A B C : TYPE) (f : A → B → C) (x : A) (y : B) : C
begin
  apply f {
    apply x
  } {
    apply y
  }
end;

// Deep nesting
symbol deep_nesting (A : TYPE) (f : A → A → A) (x : A) : A
begin
  apply f {
    apply f {
      apply x
    } {
      apply x
    }
  } {
    apply x
  }
end;

// Why3 tactic (external prover)
symbol use_why3 : Eq (add zero zero) zero
begin
  why3
end;

// Why3 with specific prover
symbol use_why3_alt : Eq (add zero zero) zero
begin
  why3 "Alt-Ergo"
end;

// Admitted proof (placeholder)
symbol todo_proof (A : TYPE) : A → A
begin
admitted;

// Aborted proof (gives up)
symbol give_up (A : TYPE) : A
begin
abort;

// Eval tactic (compute and show)
symbol debug_eval : Eq (succ zero) (succ zero)
begin
  eval (add zero (succ zero));
  reflexivity
end;

// Solve tactic
symbol use_solve [A : TYPE] (x : A) : A
begin
  solve
end;

// Proofterm query in proof
symbol show_term [A : TYPE] (x : A) : A
begin
  proofterm;
  apply x
end;

// Compute query in proof
symbol show_compute : Eq (succ (succ zero)) (succ (succ zero))
begin
  compute add (succ zero) (succ zero);
  reflexivity
end;
