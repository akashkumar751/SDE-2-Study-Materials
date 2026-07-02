import type { Topic } from '@/types/content';

export const designVendingMachine: Topic = {
  slug: 'design-vending-machine',
  title: 'Design: Vending Machine',
  category: 'lld-machine-coding',
  subcategory: 'LLD & Machine Coding',
  difficulty: 'intermediate',
  estimatedReadMinutes: 15,
  tags: ['lld', 'machine-coding', 'state-machine', 'oop-design'],
  companies: ['Amazon', 'Microsoft', 'Flipkart'],
  frequentlyAsked: true,

  overview: `Vending Machine is the classic State-pattern interview question — the entire design revolves
around explicitly modeling a machine's states (idle, has money, dispensing, out of stock) and the legal
transitions between them, since the most common bug in a naive solution is allowing an illegal transition
(e.g. selecting a product after money was already refunded).`,

  theory: `**Why a state machine, not if/else flags**: A vending machine's behavior depends entirely on
WHICH state it's in — inserting money means something different when idle vs when already dispensing.
Modeling this with a boolean-flag soup (isIdle, hasMoney, isDispensing...) makes illegal combinations
representable (e.g. isIdle=true AND isDispensing=true) and every method needs defensive checks against every
other flag. The State pattern instead gives each state its own class implementing the same interface, so an
illegal action in a given state (e.g. calling selectProduct() while IDLE with no money inserted) is simply
not a valid transition — the current state object itself decides what's allowed.

**Core states**: IdleState (no money inserted) -> HasMoneyState (money inserted, awaiting selection) ->
DispensingState (product selected, dispensing in progress) -> back to IdleState. A parallel OutOfStockState
can override normal transitions when inventory is empty.

**Core entities**: VendingMachine (context, holds current state + inventory + current balance), Inventory
(product -> slot/quantity mapping), Product (price, name), Coin/Note handling (accepted denominations),
Dispenser (mechanical dispensing action).

**Transition table as the actual spec**: Before writing code, explicitly write out: from each state, which
actions are valid, and what state results. This table IS the design — once it's correct, translating it into
State-pattern classes is mechanical.

**Refund handling**: A common follow-up — refunding must work correctly regardless of current state (e.g.
if money was inserted but no selection made yet), which tests whether the state machine was actually
designed with all transitions in mind, not just the happy path.`,

  diagram: `flowchart LR
    Idle["IdleState"] -->|"insertMoney()"| HasMoney["HasMoneyState"]
    HasMoney -->|"selectProduct() [enough balance]"| Dispensing["DispensingState"]
    HasMoney -->|"refund()"| Idle
    HasMoney -->|"selectProduct() [insufficient balance]"| HasMoney
    Dispensing -->|"dispenseComplete()"| Idle
    Idle -->|"selectProduct() [out of stock]"| OutOfStock["OutOfStockState"]`,

  examples: [
    {
      title: 'Vending Machine — State pattern with explicit per-state transition logic',
      language: 'java',
      code: `interface VendingState {
    void insertMoney(VendingMachine machine, int amount);
    void selectProduct(VendingMachine machine, String productCode);
    void refund(VendingMachine machine);
}

class IdleState implements VendingState {
    public void insertMoney(VendingMachine machine, int amount) {
        machine.addBalance(amount);
        machine.setState(machine.getHasMoneyState());
    }
    public void selectProduct(VendingMachine machine, String productCode) {
        throw new IllegalStateException("Insert money before selecting a product");
    }
    public void refund(VendingMachine machine) {
        throw new IllegalStateException("No money to refund");
    }
}

class HasMoneyState implements VendingState {
    public void insertMoney(VendingMachine machine, int amount) {
        machine.addBalance(amount); // allowed: keep adding money before selecting
    }
    public void selectProduct(VendingMachine machine, String productCode) {
        Product product = machine.getInventory().get(productCode);
        if (product == null || product.getQuantity() == 0) {
            throw new IllegalStateException("Product unavailable");
        }
        if (machine.getBalance() < product.getPrice()) {
            throw new IllegalStateException("Insufficient balance"); // stays in HasMoneyState
        }
        machine.dispenseAndChangeState(product); // transitions to DispensingState internally
    }
    public void refund(VendingMachine machine) {
        machine.refundBalance();
        machine.setState(machine.getIdleState());
    }
}

class VendingMachine {
    private VendingState currentState;
    private int balance;
    private final Map<String, Product> inventory = new HashMap<>();
    private final VendingState idleState = new IdleState();
    private final VendingState hasMoneyState = new HasMoneyState();

    void insertMoney(int amount) { currentState.insertMoney(this, amount); }
    void selectProduct(String code) { currentState.selectProduct(this, code); }
    void refund() { currentState.refund(this); }
    // getters/setState/addBalance/dispenseAndChangeState/refundBalance omitted for brevity
}`,
      explanation:
        'Each state class only implements the transitions that are actually legal FROM that state — an illegal call (like selectProduct() while Idle) throws immediately in that state\'s own method rather than requiring a scattered if(currentState == X) check everywhere else in the codebase.',
    },
  ],

  productionExample: `The same "explicit state machine over boolean-flag soup" principle applies directly
to order-lifecycle modeling in real e-commerce/fintech systems (PLACED -> CONFIRMED -> SHIPPED -> DELIVERED,
or PENDING -> PROCESSING -> SETTLED -> FAILED for a payment) — representing lifecycle stages as an explicit
state machine (or a State-pattern-style enum with a transition table) prevents the same class of "impossible
state" bugs that boolean-flag-based order/payment status tracking is notorious for.`,

  commonMistakes: [
    'Using multiple boolean flags (isIdle, hasMoney, isDispensing) instead of an explicit state, allowing illegal/contradictory combinations to exist.',
    'Not handling refund correctly from every state where it should be valid (e.g. after money inserted but before selection).',
    'Forgetting to check inventory/stock before allowing product selection, only checking balance.',
    'Not resetting balance to 0 after a successful dispense or refund, leaking state into the next transaction.',
    'Hardcoding a single global state check (if/else chain) instead of letting each state class own its own valid transitions.',
  ],

  bestPractices: [
    'Write the full state transition table BEFORE writing any code — it IS the design.',
    'Use the State pattern: one class per state, each implementing only the actions valid from that state.',
    'Make illegal transitions fail loudly (exception) rather than silently no-op-ing.',
    'Always reset balance/selection state after a completed transaction (dispense or refund) returns to Idle.',
  ],

  tradeoffs: [
    'State pattern (one class per state, no scattered conditionals, more classes) vs a single class with boolean flags and if/else chains (fewer classes initially, but becomes unmanageable and bug-prone as states/transitions grow).',
  ],

  interviewQuestions: [
    {
      question: 'Design a vending machine. How do you ensure a user can\'t select a product before inserting money, or select an out-of-stock item?',
      answer: `I\'d model this explicitly as a state machine using the State pattern rather than boolean
flags: IdleState, HasMoneyState, DispensingState, and optionally OutOfStockState, each implemented as a
class conforming to a common VendingState interface with methods like insertMoney(), selectProduct(), and
refund(). Each state class only implements the transitions that are actually legal from that state — for
example, IdleState\'s selectProduct() method immediately throws, since selecting a product before any money
is inserted is illegal by definition in that state, rather than needing a scattered "if balance == 0" check
spread across the codebase. Stock is checked as part of HasMoneyState\'s selectProduct() logic before
allowing the transition to DispensingState — if the product is out of stock or balance is insufficient, the
machine simply stays in HasMoneyState and reports the specific reason, rather than transitioning
incorrectly.`,
      followUps: [
        'How would you extend this design to support multiple simultaneous users on separate physical slots of the same logical machine?',
        'How would you handle a coin jam or hardware dispensing failure mid-transaction?',
      ],
      companyTags: ['Amazon', 'Microsoft', 'Flipkart'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- Model as an explicit State machine: Idle -> HasMoney -> Dispensing -> Idle (+ OutOfStock).
- Use the State pattern: one class per state, only implementing that state's legal transitions.
- Write the full transition table before coding — it IS the design.
- Check both balance AND stock before allowing a transition to Dispensing.
- Refund must work correctly from every state where money could exist (not just from HasMoney).`,

  flashcards: [
    { front: 'Why use the State pattern instead of boolean flags for a vending machine?', back: 'Boolean flags allow illegal/contradictory combinations and scattered conditionals; the State pattern lets each state own only its own legal transitions.' },
    { front: 'What should happen if selectProduct() is called while in IdleState?', back: 'It should fail immediately (throw/reject) — selecting a product before inserting money is illegal in that state by design.' },
  ],

  quiz: [
    {
      question: 'In the State-pattern vending machine design, where does the logic for "is this action legal right now" live?',
      options: [
        'In a single central if/else chain in VendingMachine',
        'Inside each state class, which only implements the transitions valid from that state',
        'In the Product class',
        'It isn\'t explicitly modeled',
      ],
      correctIndex: 1,
      explanation: 'Each state class implements only the actions legal from that specific state, so illegal actions fail naturally without a central conditional chain.',
    },
  ],

  revisionSummary: `Model a vending machine as an explicit state machine (State pattern) — Idle,
HasMoney, Dispensing, OutOfStock — rather than boolean flags. Write the transition table first. Check both
balance and stock before dispensing; ensure refund works from every state where it's valid.`,

  relatedTopics: ['behavioral-patterns', 'design-parking-lot', 'oop-principles'],

  externalResources: [
    { title: 'State Design Pattern', url: 'https://refactoring.guru/design-patterns/state', source: 'Refactoring Guru', description: 'Clear visual explanation of the State pattern this design is built on.' },
  ],
};
