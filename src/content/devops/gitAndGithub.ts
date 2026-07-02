import type { Topic } from '@/types/content';

export const gitAndGithub: Topic = {
  slug: 'git-and-github',
  title: 'Git & GitHub',
  category: 'devops-cloud',
  subcategory: 'DevOps & Cloud',
  difficulty: 'intermediate',
  estimatedReadMinutes: 16,
  tags: ['git', 'github', 'version-control'],
  companies: ['Amazon', 'Flipkart', 'PhonePe'],

  overview: `Every engineer uses Git daily, but interviewers probe the parts people rarely need until
something goes wrong — resolving a bad merge, recovering "lost" work, or explaining rebase vs merge with
enough precision to show you actually understand the underlying commit graph, not just memorized commands.`,

  theory: `**Git's data model**: A commit is a snapshot (not a diff) pointing to a tree (directory
structure) and its parent commit(s) — branches are just movable pointers to a commit, and HEAD points to
whatever you currently have checked out. Understanding this model (a DAG of snapshots, not deltas) is what
makes rebase, cherry-pick, and reflog make sense instead of feeling like magic.

**Merge vs rebase**: A merge creates a new commit with two parents, preserving the exact history of both
branches (nothing rewritten) but resulting in a non-linear history with merge commits. A rebase replays
your branch's commits one by one onto a new base, producing a clean linear history — but it REWRITES commit
hashes, which is why you should never rebase commits that have already been pushed and pulled by others
(it breaks their local history's relationship to the remote).

**Three-way merge and conflicts**: Git resolves a merge by comparing the common ancestor, and each
branch's tip — a conflict occurs only where both branches changed the same lines relative to that ancestor.
Understanding this is what lets you reason about why a conflict appears (or doesn't) rather than just
reflexively picking "ours" or "theirs."

**Reflog**: Git keeps a log of every place HEAD has pointed (reflog), even for commits no longer reachable
from any branch (e.g. after a hard reset or an accidentally-deleted branch) — this is the standard recovery
mechanism for "I think I lost my commits," since the commits usually still exist until garbage collected,
just unreferenced by any branch.

**Interactive rebase**: git rebase -i lets you reorder, squash, edit, or drop individual commits before
they're shared — commonly used to clean up a messy feature branch's history (squashing "fix typo" commits
into their parent) before opening a PR.

**Cherry-pick**: Applies a specific commit's changes onto your current branch as a new commit — useful for
porting a targeted fix (e.g. a hotfix) to another branch (like a release branch) without merging the whole
source branch's history.

**Bisect**: git bisect performs a binary search across commit history to find the exact commit that
introduced a regression, by iteratively testing commits and marking them good/bad — far faster than manually
checking out commits one by one for a large history.`,

  diagram: `flowchart LR
    subgraph Merge["git merge feature"]
        M1["main"] --> MC["Merge commit\\n(2 parents)"]
        F1["feature"] --> MC
    end
    subgraph Rebase["git rebase main (on feature)"]
        R1["main"] --> R2["feature commit 1'\\n(replayed, new hash)"]
        R2 --> R3["feature commit 2'\\n(replayed, new hash)"]
    end`,

  examples: [
    {
      title: 'Recovering "lost" commits with reflog',
      language: 'bash',
      code: `# After an accidental hard reset that seems to have discarded work:
git reflog
# abc1234 HEAD@{0}: reset: moving to HEAD~3
# def5678 HEAD@{1}: commit: Add investment validation logic  <- the "lost" commit

git checkout def5678          # inspect it directly
git branch recovery def5678   # or restore it into a new branch entirely`,
    },
    {
      title: 'Interactive rebase to clean up commits before a PR',
      language: 'bash',
      code: `git rebase -i HEAD~4
# pick   a1b2c3d Add RM assignment rule engine
# squash e4f5g6h Fix typo
# squash i7j8k9l Address review comment
# pick   m0n1o2p Add unit tests
# Result: "Fix typo" and "Address review comment" get squashed into the first commit,
# producing a clean, reviewable history instead of noisy incremental fixup commits.`,
    },
  ],

  productionExample: `A regression that only manifested under specific load conditions was tracked to its
introducing commit using git bisect across roughly 200 commits — instead of manually testing dozens of
candidates, bisect's binary search narrowed it to the exact commit in about 8 test iterations (log2(200) ≈
7-8), which turned out to be a seemingly-unrelated dependency version bump with a subtle behavioral change.`,

  commonMistakes: [
    'Rebasing commits that have already been pushed and pulled by teammates, breaking their local history\'s relationship to the remote.',
    'Panicking after a hard reset or accidental branch deletion instead of checking reflog first (the commits are usually still recoverable).',
    'Force-pushing to a shared branch without --force-with-lease, risking silently overwriting a teammate\'s pushed commits.',
    'Resolving merge conflicts by blindly picking "ours" or "theirs" without understanding what each side actually changed.',
    'Making one enormous commit instead of small, logical commits, making bisect and code review far less effective.',
  ],

  bestPractices: [
    'Never rebase shared/pushed history — only rebase local, not-yet-pushed commits (or your own feature branch before opening a PR, communicated with the team).',
    'Use --force-with-lease instead of --force when you do need to force-push, so it fails safely if the remote has commits you don\'t have locally.',
    'Keep commits small and focused, making bisect, review, and revert all more effective.',
    'Use reflog as the first response to "I think I lost my work," before assuming it\'s gone.',
    'Use cherry-pick for targeted hotfix ports across branches instead of merging unrelated history.',
  ],

  tradeoffs: [
    'Merge (preserves exact history, non-linear, no hash rewriting) vs rebase (clean linear history, but rewrites hashes — unsafe for shared history).',
  ],

  interviewQuestions: [
    {
      question: 'Explain the difference between merge and rebase, and when rebasing is dangerous.',
      answer: `A merge creates a new commit with two parents, combining both branches\' histories exactly
as they happened — non-destructive, but results in a non-linear history with merge commits. A rebase
replays your branch\'s commits one at a time onto a new base commit, producing a clean linear history — but
each replayed commit gets a NEW hash, since its parent changed. This becomes dangerous once those commits
have already been pushed and other people have pulled and possibly built on top of them: rebasing and
force-pushing rewrites history they already have, and their local branch\'s relationship to the remote
breaks, typically requiring manual, confusing recovery on their end. The safe rule: only rebase commits
that are still local/unshared.`,
      followUps: ['What does --force-with-lease protect against that plain --force doesn\'t?'],
      companyTags: ['Amazon', 'Flipkart'],
      difficulty: 'medium',
    },
    {
      question: 'You accidentally ran a hard reset and think you lost three commits of work. How do you recover them?',
      answer: `Check git reflog first — it logs every position HEAD has pointed to, including commits no
longer reachable from any branch after a reset. The "lost" commits are almost always still present in the
repository (just unreferenced by any branch) until Git eventually garbage-collects genuinely unreachable
objects, which doesn\'t happen immediately. Find the commit hash from reflog corresponding to before the
reset, then either checkout that hash directly to inspect it, or create a new branch pointing at it to
fully recover the work.`,
      companyTags: ['Amazon', 'Microsoft'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- Commits are snapshots forming a DAG; branches are movable pointers to a commit.
- Merge: preserves history, non-linear, safe for shared branches. Rebase: linear history, rewrites hashes — never on shared/pushed commits.
- Reflog: recovery mechanism for "lost" commits — they usually still exist, just unreferenced.
- Interactive rebase (-i): reorder/squash/edit local commits before sharing.
- Cherry-pick: port a specific commit to another branch. Bisect: binary search to find a regression\'s introducing commit.`,

  flashcards: [
    { front: 'Why is rebasing shared/pushed commits dangerous?', back: 'It rewrites their hashes, breaking the relationship between teammates\' local history and the remote once force-pushed.' },
    { front: 'How do you recover commits after an accidental hard reset?', back: 'Check git reflog — the commits usually still exist, just unreferenced by any branch, until garbage collected.' },
    { front: 'What does git bisect do?', back: 'Binary searches commit history, testing good/bad at each step, to quickly find the commit that introduced a regression.' },
  ],

  quiz: [
    {
      question: 'Why should you avoid rebasing commits that have already been pushed and pulled by teammates?',
      options: [
        'Rebase is always slower than merge',
        'Rebase rewrites commit hashes, breaking the relationship between their local history and the remote',
        'Rebase deletes the original commits permanently and immediately',
        'It\'s not actually dangerous, this is a myth',
      ],
      correctIndex: 1,
      explanation: 'Rebasing replays commits with new hashes; force-pushing that over shared history breaks teammates\' existing local branches relative to the remote.',
    },
  ],

  revisionSummary: `Commits are snapshots in a DAG; branches are pointers. Merge preserves history safely;
rebase produces clean linear history but rewrites hashes — never rebase shared/pushed commits. Reflog
recovers "lost" work. Bisect finds regressions via binary search.`,

  relatedTopics: ['ci-cd'],

  externalResources: [
    {
      title: 'Pro Git Book',
      url: 'https://git-scm.com/book/en/v2',
      source: 'git-scm.com',
      description: 'The free, official Git book — chapter 3 on branching covers the internal data model well.',
    },
  ],
};
