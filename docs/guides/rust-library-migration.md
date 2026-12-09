# Move a Rust consumer from the published alpha to 0.1.0

This guide covers `patamaps-core` and `patamaps-contracts`, not the optional
CLI, generated bindings, or an automatic migration of persisted data. The
published `0.1.0-alpha.1` and `0.1.0` core/contracts are different versions.
Version `0.1.0` is available on crates.io.

## Choose a dependency source

For a consumer that needs the existing legacy APIs, keep the default features
when moving both crates to the published version:

```toml
[dependencies]
patamaps-core = "0.1.0"
patamaps-contracts = "0.1.0"
```

If the consumer only uses the native in-memory graph, it can use just
`patamaps-core` with `default-features = false` as shown in the
[Rust library guide](rust-library.md). Its model types are available as
`patamaps_core::model`. Disabling defaults removes legacy compatibility APIs;
Cargo can enable that feature again through feature unification if another
dependency requests it.

Avoid passing graph records between a registry-sourced alpha dependency and the
registry-sourced `0.1.0` release as if they were the same Rust types. Cargo can resolve
both sources in one dependency graph, but types from distinct crate instances
are distinct. Align direct core and contracts dependencies on the same source
and compatible version, inspect `cargo tree -d`, and commit an application's resulting
`Cargo.lock`. Other dependencies may still bring their own alpha version.

## Adapt and verify your consumer

1. Keep the old lockfile and graph inputs available for comparison. Switch the
   direct dependencies together, then compile and run your project's existing
   tests. Use your host's resource supervisor for builds where configured.
2. Existing checked-graph operations include `CheckedGraph::check`, lookup and
   traversal. The snapshot also provides draft constructors, the
   `patamaps_core::model` re-export, `try_edit`, and indexed relation lookup.
   See the [complete consumer](../../examples/rust-library-consumer/src/main.rs).
3. Treat constructor results as **unchecked drafts**. Supply explicit relation
   definitions and provenance, call `CheckedGraph::check`, and handle its
   issues before using checked results. `try_edit` clones and rechecks; the
   original checked graph remains intact if validation fails.
4. Exercise real inputs, error handling, and any serialized documents your
   application depends on. Keep stable identities and provenance explicit;
   verify digest, wire, policy and downstream behavior against your own prior
   data before replacing it. This guide does not establish universal wire or
   semantic compatibility between the alpha and the snapshot.

The retained alpha source has the same model record declarations as the
snapshot inspected for this guide; the snapshot adds draft constructors.
That source comparison is narrower than a complete compatibility proof. The
snapshot's native-only consumer and a scoped Rust desktop integration have been
built and tested, but the UI and every existing consumer have not been tested.
The [library guide](rust-library.md) records the relevant test and footprint
limits. No crate publication or automatic data conversion is implied.

A [limited Norway comparison](../acceptance/library/alpha-wire-compat-20261127.json)
passed on three graph fixtures, one relation pack, and three strict rejection
cases using the retained alpha source and current native-only contracts. It
does not replace application-specific migration checks.
