# Using the Rust library

Patamaps is an in-process Rust library for constructing and checking graph data.
It does not require a server, CLI, JavaScript runtime, or application framework.

For a published dependency, add:

```toml
[dependencies]
patamaps-core = { version = "0.1.1", default-features = false }
```

The latest published release is `0.1.1`. The checkout crates use
`0.1.2-dev.0`: main contains further source differences and is not the
byte-identical published release. This development version is not published.

The checkout example in `crates/patamaps-core/examples/in_memory_graph.rs`
constructs graph records, declares a relation, checks the resulting graph, and
queries it. Checked graphs validate the graph contract; they do not grant
authorization or establish that an application's claims are true.

For checkout development, run `cargo test --locked -p patamaps-core
--no-default-features --test in_memory_library`. The default `legacy-compat`
feature is available when compatibility with the older graph formats is needed.
Cargo feature unification may enable that feature if another dependency requests it.

The separate `sdk/node-native` addon is a draft Node binding and is not a
prerequisite for using the Rust crate.
