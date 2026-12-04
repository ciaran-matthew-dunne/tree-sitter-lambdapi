// Polymorphic list example
// Tests parametric inductive types and more complex terms

require std.nat as N;
require open std.bool;

// Polymorphic list type
inductive List (A : TYPE) : TYPE ≔
| nil : List A
| cons : A → List A → List A;

// Notation
builtin "nil" ≔ nil;
notation cons infix right 5;

// Length function
symbol length [A : TYPE] : List A → N.Nat;
rule length nil ↪ N.zero;
rule length (cons _ $xs) ↪ N.succ (length $xs);

// Append
symbol append [A : TYPE] : List A → List A → List A;
notation append infix right 4;
rule append nil $ys ↪ $ys;
rule append (cons $x $xs) $ys ↪ cons $x (append $xs $ys);

// Map function
symbol map [A B : TYPE] : (A → B) → List A → List B;
rule map _ nil ↪ nil;
rule map $f (cons $x $xs) ↪ cons ($f $x) (map $f $xs);

// Fold right
symbol foldr [A B : TYPE] : (A → B → B) → B → List A → B;
rule foldr _ $z nil ↪ $z;
rule foldr $f $z (cons $x $xs) ↪ $f $x (foldr $f $z $xs);

// Filter
symbol filter [A : TYPE] : (A → Bool) → List A → List A;
rule filter _ nil ↪ nil;
rule filter $p (cons $x $xs) ↪
  ite ($p $x) (cons $x (filter $p $xs)) (filter $p $xs);

// Let expression example
symbol example_let [A : TYPE] (xs ys : List A) : List A ≔
  let zs ≔ append xs ys in
  let ws : List A ≔ append zs xs in
  ws;

// Lambda with multiple parameters
symbol curry_cons [A : TYPE] : A → List A → List A ≔
  λ x xs, cons x xs;

// Pi type example
symbol list_ind_type : TYPE ≔
  Π (A : TYPE) (P : List A → TYPE),
    P nil →
    (Π (x : A) (xs : List A), P xs → P (cons x xs)) →
    Π (xs : List A), P xs;

// Implicit arguments with @
symbol explicit_nil [A : TYPE] : List A ≔ @nil A;

// Meta-variable placeholder
symbol with_hole [A : TYPE] (xs : List A) : List A ≔ append ?m xs;

// Pattern variable in rule
rule append (cons $x nil) $ys ↪ cons $x $ys;

// Search query
search type >= List;

// Debug flags
flag "print_implicits" on;
verbose 1;
