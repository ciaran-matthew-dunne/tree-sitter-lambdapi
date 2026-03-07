// Boolean type example
// Tests various language constructs

require open std.logic;

// Boolean type
inductive Bool : TYPE ≔
| true : Bool
| false : Bool;

// Negation
symbol not : Bool → Bool;
rule not true ↪ false;
rule not false ↪ true;

// Conjunction
symbol and : Bool → Bool → Bool;
notation and infix right 4;
rule and true $b ↪ $b;
rule and false _ ↪ false;

// Disjunction
symbol or : Bool → Bool → Bool;
notation or infix right 3;
rule or true _ ↪ true;
rule or false $b ↪ $b;

// If-then-else
symbol ite [A : TYPE] : Bool → A → A → A;
rule ite true $t _ ↪ $t;
rule ite false _ $f ↪ $f;

// Private helper
private symbol helper : Bool → Bool ≔ λ x, not (not x);

// Protected API
protected symbol public_and ≔ and;

// Double negation theorem
symbol double_neg (b : Bool) : Eq (not (not b)) b
begin
  // TODO: case analysis on b
  admit
end;

// De Morgan's law
symbol demorgan1 (a b : Bool) : Eq (not (and a b)) (or (not a) (not b))
begin
admitted;

// Associativity of and
opaque bool.and_assoc;

// Some queries
assert ⊢ not true ≡ false;
assertnot ⊢ true ≡ false;
compute and true false;
type or;
