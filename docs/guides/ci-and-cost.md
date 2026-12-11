# Library-first CI and cost controls

Patamaps' required product is the Rust library. Routine CI tests the native-only
core and contracts, the default core on-ramp, a locked Cargo consumer, and the
optional Node addon. The default workflow does not build applications, run
browsers or deployment qualification, upload artifacts, or create caches. It
uses standard public-repository Linux runners and cancels superseded runs. A
same-repository branch push supplies the checks for its pull request; fork pull
requests run independently. The automatic jobs are skipped if the repository is
private because hosted private-repository usage can be billed. Job logs are
retained by GitHub under its normal log policy.

The CI policy check guards these workflow boundaries. It is a regression check,
not a billing control or protection against a malicious workflow change.

## Optional qualification

Native capability, real-application, deployment, browser and release
qualification remain separate manual workflows. They are not prerequisites for
the Rust library. Before running one, identify its scope, runner type, likely
storage and expected charges. Ask the owner before taking an action expected to
incur a charge; do not infer spending approval from test or workflow access
approval. The `cost_reviewed` manual input must be explicitly true after this
review; it is not itself a substitute for the owner's permission.

Manual qualification normally retains GitHub job logs, not uploaded artifacts.
`retain_diagnostics` explicitly opts in to short-lived diagnostic artifacts;
`retain_full_debug` separately opts in to large failure snapshots for a specific
debugging need. Both default to false, and configured artifact retention is at
most seven days. Review the scope and expected cost before enabling either.
Outputs and historical artifacts can include unique evidence. Do not delete
those files, caches, or artifacts without the user's approval of an exact list.

GitHub requires a workflow to exist on the default branch before it can be
manually dispatched through the normal interface. Branch changes are not active
on the default branch until merged. The repository workflow cannot prevent all
account-wide charges or charges triggered by other repositories. No account-wide
billing budget is configured by this repository. Review GitHub's billing page
and existing storage separately; changes to an account-wide budget can affect
other projects. See [GitHub budgets](https://docs.github.com/en/billing/how-tos/set-up-budgets)
and [Actions billing](https://docs.github.com/en/actions/concepts/billing-and-usage).
