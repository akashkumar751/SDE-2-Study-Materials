import type { Topic } from '@/types/content';

export const designSplitwise: Topic = {
  slug: 'design-splitwise',
  title: 'Design: Splitwise',
  category: 'lld-machine-coding',
  subcategory: 'LLD & Machine Coding',
  difficulty: 'advanced',
  estimatedReadMinutes: 18,
  tags: ['lld', 'machine-coding', 'graphs', 'oop-design'],
  companies: ['Amazon', 'Uber', 'Flipkart'],
  frequentlyAsked: true,

  overview: `Splitwise (expense-splitting) is a favorite LLD question because its core hard problem —
tracking who owes whom, and simplifying a tangled web of debts into the minimum number of settling
transactions — is a genuinely interesting graph/greedy algorithm problem hiding inside an OOP design
exercise.`,

  theory: `**Requirements**: Add an expense split among a group (equally, by exact amounts, or by
percentage), track balances between every pair of users, show simplified "who owes whom" settlements, and
support settling up.

**Core entities**: User, Group (a set of Users), Expense (paidBy, amount, list of Splits), Split (abstract:
EqualSplit, ExactSplit, PercentSplit — a natural fit for Strategy, see [[behavioral-patterns]]), Balance
Sheet (a ledger of net amounts owed between every pair of users).

**Split validation**: ExactSplit amounts must sum to the total expense amount; PercentSplit percentages
must sum to 100 — validate this at Expense-creation time, not silently allow an invalid split to corrupt the
balance sheet.

**Balance tracking**: Maintain a running ledger, typically Map<UserId, Map<UserId, Amount>> representing
net balance between every pair — when user A pays for an expense split with B and C, update A's ledger
entries for B and C (and vice versa) by the split amounts.

**Debt simplification (the interesting algorithmic core)**: After many expenses, the pairwise ledger can
show a tangled web (A owes B ₹100, B owes C ₹100, C owes A ₹50) that can be simplified into fewer net
transactions. The standard approach: compute each user's NET balance (total owed to them minus total they
owe, across everyone), then greedily match the largest creditor with the largest debtor repeatedly (a
classic greedy/heap-based approach) until all net balances are zero — minimizing the number of actual
settling transactions needed, though not necessarily preserving the original pairwise debt relationships
(which is usually the desired behavior — a group cares about minimizing total transactions, not who
originally owed whom).

**Concurrency**: Concurrent expense additions affecting the same users' balances need synchronized/atomic
updates to the ledger to avoid lost updates — the same category of concurrency concern that shows up
throughout this platform (see [[multithreading-and-concurrency]]).`,

  diagram: `flowchart LR
    A["User A\\n(net: +50 owed to them)"] -.->|"settle: C pays A ₹50"| C["User C\\n(net: -50, owes)"]
    B["User B\\n(net: 0)"] -.no transaction needed.-> B`,

  examples: [
    {
      title: 'Split strategy pattern and balance ledger update',
      language: 'java',
      code: `interface SplitStrategy {
    Map<User, BigDecimal> computeSplits(BigDecimal total, List<User> participants, Map<User, BigDecimal> input);
}

class EqualSplitStrategy implements SplitStrategy {
    public Map<User, BigDecimal> computeSplits(BigDecimal total, List<User> participants, Map<User, BigDecimal> input) {
        BigDecimal share = total.divide(BigDecimal.valueOf(participants.size()), RoundingMode.HALF_UP);
        return participants.stream().collect(Collectors.toMap(u -> u, u -> share));
    }
}

class BalanceSheet {
    private final Map<String, Map<String, BigDecimal>> ledger = new ConcurrentHashMap<>();

    synchronized void addExpense(User paidBy, Map<User, BigDecimal> splits) {
        for (var entry : splits.entrySet()) {
            User owes = entry.getKey();
            if (owes.equals(paidBy)) continue;
            adjustBalance(owes.getId(), paidBy.getId(), entry.getValue());   // owes owes paidBy
            adjustBalance(paidBy.getId(), owes.getId(), entry.getValue().negate());
        }
    }
}`,
    },
    {
      title: 'Debt simplification via greedy max-creditor/max-debtor matching',
      language: 'java',
      code: `List<Settlement> simplifyDebts(Map<User, BigDecimal> netBalances) {
    PriorityQueue<Map.Entry<User, BigDecimal>> creditors =
        new PriorityQueue<>((a, b) -> b.getValue().compareTo(a.getValue())); // max first
    PriorityQueue<Map.Entry<User, BigDecimal>> debtors =
        new PriorityQueue<>((a, b) -> a.getValue().compareTo(b.getValue())); // min (most negative) first

    netBalances.forEach((user, balance) -> {
        if (balance.compareTo(BigDecimal.ZERO) > 0) creditors.add(Map.entry(user, balance));
        else if (balance.compareTo(BigDecimal.ZERO) < 0) debtors.add(Map.entry(user, balance));
    });

    List<Settlement> settlements = new ArrayList<>();
    while (!creditors.isEmpty() && !debtors.isEmpty()) {
        var creditor = creditors.poll();
        var debtor = debtors.poll();
        BigDecimal amount = creditor.getValue().min(debtor.getValue().negate());

        settlements.add(new Settlement(debtor.getKey(), creditor.getKey(), amount));

        BigDecimal remainingCredit = creditor.getValue().subtract(amount);
        BigDecimal remainingDebt = debtor.getValue().add(amount);
        if (remainingCredit.compareTo(BigDecimal.ZERO) > 0) creditors.add(Map.entry(creditor.getKey(), remainingCredit));
        if (remainingDebt.compareTo(BigDecimal.ZERO) < 0) debtors.add(Map.entry(debtor.getKey(), remainingDebt));
    }
    return settlements;
}`,
      explanation:
        'Repeatedly matching the biggest creditor with the biggest debtor minimizes the total number of settlement transactions needed to zero out every net balance.',
    },
  ],

  productionExample: `This design pattern — net balances computed from pairwise transactions, then
simplified via greedy matching — generalizes directly to any ledger-reconciliation problem, such as netting
positions across multiple accounts/counterparties in a financial system before settlement, where minimizing
the number of actual money-movement transactions has real operational cost savings.`,

  commonMistakes: [
    'Not validating that ExactSplit amounts sum to the total, or PercentSplit percentages sum to 100, allowing a corrupted balance sheet.',
    'Simplifying debts by naively canceling pairwise debts instead of computing net balances first — misses simplification opportunities across more than 2 parties.',
    'Not handling concurrent expense additions atomically, causing lost balance updates.',
    'Hardcoding a single split type instead of using Strategy, making a "add percentage-based splitting" follow-up require reworking existing code.',
  ],

  bestPractices: [
    'Validate split amounts/percentages at Expense-creation time, rejecting invalid splits immediately.',
    'Compute net balances (not just pairwise) before attempting debt simplification, to find the true minimum transaction set.',
    'Use Strategy for split types to support easy extension (equal/exact/percentage/and beyond).',
    'Make ledger updates atomic/synchronized to handle concurrent expense additions correctly.',
  ],

  tradeoffs: [
    'Debt simplification (fewer total transactions, but doesn\'t preserve "who originally owed whom") vs no simplification (preserves original relationships, but potentially many more settling transactions).',
  ],

  interviewQuestions: [
    {
      question: 'How would you simplify a group\'s tangled debts into the minimum number of settlement transactions?',
      answer: `First compute each user\'s NET balance — total amount owed TO them minus total amount they
owe, summed across every other user in the group — rather than looking at pairwise debts in isolation.
Then repeatedly match the user with the largest positive net balance (biggest creditor) against the user
with the largest negative net balance (biggest debtor), creating a settlement transaction for the smaller
of the two amounts, and repeat until all net balances reach zero. This greedy max-creditor/max-debtor
matching minimizes the total number of settlement transactions needed, though the resulting transactions
may not match the group\'s original pairwise debt relationships — which is fine, since the goal is
minimizing money movement, not preserving history.`,
      followUps: ['Why does matching the largest creditor with the largest debtor (rather than any arbitrary pair) minimize the total transaction count?'],
      companyTags: ['Amazon', 'Uber', 'Flipkart'],
      difficulty: 'hard',
    },
  ],

  cheatSheet: `- Core entities: User, Group, Expense (paidBy + Splits), Split (Strategy: Equal/Exact/Percent).
- Validate ExactSplit sums to total; PercentSplit sums to 100%, at creation time.
- Debt simplification: compute NET balances first, then greedily match largest creditor with largest debtor.
- Make ledger updates atomic/synchronized for concurrent expense additions.`,

  flashcards: [
    { front: 'How do you minimize settlement transactions in a group expense app?', back: 'Compute net balances per user, then greedily match the largest creditor with the largest debtor repeatedly.' },
    { front: 'What must be validated when creating an ExactSplit or PercentSplit expense?', back: 'ExactSplit amounts must sum to the total; PercentSplit percentages must sum to 100%.' },
  ],

  quiz: [
    {
      question: 'Why compute NET balances (not just pairwise debts) before simplifying settlements?',
      options: [
        'It\'s not actually necessary',
        'Net balances reveal the true minimum settlement set across more than 2 parties, which pairwise cancellation alone would miss',
        'Pairwise debts are always already simplified',
        'Net balances are only needed for tax purposes',
      ],
      correctIndex: 1,
      explanation: 'Looking only at pairwise debts misses simplification opportunities that emerge when considering the whole group\'s net position.',
    },
  ],

  revisionSummary: `Model splits via Strategy (Equal/Exact/Percent), validating amounts at creation.
Track a pairwise balance ledger, then simplify settlements by computing net balances and greedily matching
the largest creditor with the largest debtor.`,

  relatedTopics: ['behavioral-patterns', 'design-parking-lot', 'design-rate-limiter-lld'],

  externalResources: [
    { title: 'Greedy Problems', url: 'https://leetcode.com/tag/greedy/', source: 'LeetCode', description: 'Practice set including debt-simplification-style greedy matching problems.' },
  ],
};
