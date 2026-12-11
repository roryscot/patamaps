# CI scope and cost controls

Routine CI checks the Rust core and contracts present on this branch. It uses
standard public-repository Linux runners, limits concurrency, and does not
upload artifacts or caches. A same-repository branch push supplies the checks for
its pull request; fork pull requests run independently. The automatic job is
skipped if the repository is private because hosted private-repository usage can
be billed. GitHub job logs follow GitHub's normal retention policy.

The broader native, cross-stack, browser and deployment qualification is manual
only and is not a prerequisite for using the Rust library. Before running it,
review the intended scope, runner type, storage and expected charges. Ask the
owner before incurring charges; workflow access or test approval is not spending
approval. The `cost_reviewed` input must be explicitly true after that review.

Manual qualification retains job logs by default. `retain_diagnostics` opts in
to short-lived diagnostic artifacts; `retain_full_debug` separately opts in to
large snapshots for a specific debugging need. Both default to false, and
artifact retention is seven days. Review expected charges before opting in.
Existing evidence and artifacts must not be deleted without an exact list and
explicit user approval.

The repository workflow cannot prevent charges from other repositories or
account-wide products. No account-wide budget is configured by this change; a
budget can affect other projects and should be reviewed in GitHub billing. See
[GitHub budgets](https://docs.github.com/en/billing/how-tos/set-up-budgets) and
[Actions billing](https://docs.github.com/en/actions/concepts/billing-and-usage).

The newer Rust-library example and Node addon live on a separate development
branch and are not present on this version of `main`; their checks must be
integrated when those changes are merged. This workflow does not claim to test
code that is absent from this branch.
