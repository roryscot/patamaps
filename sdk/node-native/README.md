# Patamaps Node addon (draft)

An optional Node.js binding to the published `patamaps-core` library. It runs
in process and does not require a CLI, Next.js, or a browser. This package is a
private development draft, not a published npm package. The native binary is
platform specific; only platforms on which it has been built and tested are
supported. It does not run in a browser or an Edge runtime.

On Norway, check free space and conflicting builds first. To build directly with the configured Node/Rust environment and two Cargo jobs:

```sh
. .local/intel-env.sh
npm --prefix sdk/node-native install
npm --prefix sdk/node-native run build
npm --prefix sdk/node-native test
```

The checked graph accepts a native Patamaps graph document and relation packs.
It returns detached JavaScript records and immutable checked snapshots. Failed
edits throw `GraphCheckError` and leave the original graph unchanged. Checking
is not admission, authorization, or proof of a record's truth. Methods execute
synchronously on the Node event loop; large graphs can block it. Native JSON
input limits and validation still apply. Inputs must contain plain JSON values:
non-finite numbers, undefined values, sparse arrays, symbols, functions, bigint,
class instances, accessors and cycles are rejected instead of silently changing
or dropping them during JSON conversion. Explicit JSON null is preserved.

```js
import { CheckedGraph } from 'patamaps-node-draft';
const graph = new CheckedGraph({
  schemaVersion: '0.1.0', documentType: 'graph',
  id: 'urn:example:graph', namespace: 'example',
  entities: [{ id: 'urn:example:one', kind: 'concept' }],
  mappings: [], authorities: [],
});
console.log(graph.entity('urn:example:one'));
```

The existing `sdk/typescript` package remains the separate legacy CLI-backed
compatibility SDK. The optional Next.js App Router discovery adapter remains in
`adapters/discovery`; its legacy output is not automatically treated as the
native graph contract. Mapping and validating that output is separate work.

The draft addon builds against the Rust library in this checkout. Its Cargo
lockfile records the local development version; it is not an npm release.

## Pack for a local consumer

From the Patamaps checkout, after building the addon for the target machine,
use the generated N-API output directory to make an offline tarball. The output directory must not exist; the
packer preserves it and never removes existing files. It accepts exactly one
platform-specific native binary.

```sh
node scripts/pack-local.mjs /path/to/generated-native /path/to/new-output
# In an independent project:
npm install /path/to/new-output/artifacts/patamaps-node-draft-0.1.0.tgz
```

The tarball contains only that binary target. The current checked example has
been tested on macOS Intel with Node 22 and 24; other targets require their own
build and verification. The package exposes ESM imports; CommonJS `require` of
the package is not currently supported. This is a private draft, not a published
npm package.

## Optional synthetic projection

`examples/advocates-synthetic.mjs` demonstrates a disposable, checked graph
from synthetic records and references. It does not write application data,
make authorization decisions, or establish the truth of an evidence claim.
The owning application remains authoritative. This example is not a production
integration.
