# Patamaps Node addon adoption plan

## Objective and boundary

Make the existing Rust-backed Node addon practical to install and use from an independent TypeScript project. Keep the Rust library framework-independent and keep integrations optional. Advocates and Sherlock remain owners of their data; a checked graph establishes structural validity, not permissions or factual truth.

## Current state

- `patamaps-core` and `patamaps-contracts` 0.1.1 are published. Main uses `0.1.2-dev.0`, which is not a release.
- The private draft `sdk/node-native` binds to the checkout library. Its freshly built macOS Intel binary passed focused Node 22 and Node 24 tests and a TypeScript check on Norway.
- A clean package installation, other operating systems and architectures, and an npm release have not been established.
- Advocates uses Node; Sherlock uses Python. Neither application needs to change to complete the core library.

## Deliverables and sequence

1. **Independent TypeScript consumer.** Define the supported initial installation method and package contents. In a small, isolated synthetic project on Norway, install from a locally packed package or another reproducible local source; do not rely on the Patamaps checkout's node_modules, generated loader, or environment-specific binary override. Verify import, TypeScript compilation, graph construction and lookup, an invalid graph, and a checked edit. Confirm the installed artifact uses the intended Rust library version. Record commands and results compactly.
2. **Distribution design and gaps.** Decide what a consumer must install, whether to ship or build a native binary, and how supported Node versions and OS/architecture combinations are selected. Test only the available Norway target initially; mark every other target unverified. Document versioning, installation failure behavior, and the distinction between published Rust 0.1.1 and unpublished development code. Do not publish to npm or promise prebuilt platforms without a separate authorization and verified release process.
3. **Optional Advocates pilot.** Using only owned synthetic fixtures, demonstrate a read-only, in-memory projection from a small representative set of records to a checked graph. Preserve source records, identifiers, permissions, and human decisions as Advocates' authority; do not connect production data or change application state. Verify expected lookup and missing-reference behavior. Keep application-specific translation outside Patamaps core.
4. **Sherlock assessment.** Inspect its existing Python and evidence contracts and compare a Python binding with a versioned data interchange approach. Report a recommended minimal path, limitations, and a synthetic proof only if it can be performed without changing authoritative records or introducing a service. Do not present a Node addon as directly usable from Python.

## Acceptance criteria

- A clean TypeScript consumer installs and uses the addon without importing files from the development checkout or using a binary override. A failed validation is visible to the caller and leaves the original checked graph unchanged.
- The tested Node version, OS/architecture, package source, native library version, and exact commands are recorded. Unsupported or untested targets are stated plainly.
- Documentation explains how to consume the current artifact and which release or distribution steps remain. The Rust library remains independently usable through Cargo.
- Advocates' optional synthetic pilot and Sherlock's assessment are recorded separately, with no production data writes. A missing integration is not a reason to block the Rust library.

## Constraints and verification

Use Norway for builds and check active jobs and destination free space first. For writes expected to reach 1 GiB, run the required storage guard with a conservative estimate and preserve at least 10 GiB after the write. Use focused offline tests and small synthetic fixtures; save compact failure diagnostics instead of large artifact sets. Do not delete files or caches without the user's approval of an exact list. Ask before incurring any charge. Do not trigger hosted CI, artifact retention, paid services, or publication without reviewing their cost and obtaining any required authorization. Preserve existing work, commit focused changes regularly, and push without starting chargeable workflows.
