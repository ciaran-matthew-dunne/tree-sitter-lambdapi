// Natural numbers example

// Declare the type of natural numbers
constant symbol Nat : TYPE;

// Constructors
constant symbol zero : Nat;
constant symbol succ : Nat -> Nat;

// Notation for natural numbers
builtin "0" := zero;

// Addition
symbol add : Nat -> Nat -> Nat;
notation add infix left 6;

// Defining addition with rewrite rules
rule add zero $y |-> $y;
rule add (succ $x) $y |-> succ (add $x $y);

// Simple theorem
symbol add_zero_l (n : Nat) : Eq (add zero n) n
begin
  reflexivity
end;

// Compute some values
compute add (succ (succ zero)) (succ zero);
type add;
print add;
