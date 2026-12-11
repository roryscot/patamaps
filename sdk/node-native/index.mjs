import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { NativeGraph } = require('./native/index.js');

export class GraphCheckError extends Error {
  constructor(message, issues) {
    super(message);
    this.name = 'GraphCheckError';
    this.issues = issues;
  }
}

function checked(operation) {
  try { return operation(); }
  catch (error) {
    const marker = 'PATAMAPS_CHECK:';
    const at = error.message.indexOf(marker);
    if (at === -1) throw error;
    const issues = JSON.parse(error.message.slice(at + marker.length));
    throw new GraphCheckError(`Graph rejected with ${issues.length} issue(s)`, issues);
  }
}

function encode(value) {
  const result = JSON.stringify(value);
  if (result === undefined) throw new TypeError('Expected JSON-compatible graph data');
  return result;
}

const fromNative = Symbol('fromNative');
export class CheckedGraph {
  #native;
  constructor(document, packs = [], token) {
    this.#native = token === fromNative ? document : checked(() => new NativeGraph(encode(document), encode(packs)));
  }
  static [fromNative](native) {
    return new CheckedGraph(native, [], fromNative);
  }
  get digest() { return this.#native.digest(); }
  get document() { return JSON.parse(this.#native.document()); }
  get issues() { return JSON.parse(this.#native.issues()); }
  entity(id) { return JSON.parse(this.#native.entity(id)); }
  mapping(id) { return JSON.parse(this.#native.mapping(id)); }
  relation(id) { return JSON.parse(this.#native.relation(id)); }
  incident(id) { return JSON.parse(this.#native.incident(id)); }
  mappingsForRelation(id) { return JSON.parse(this.#native.mappingsForRelation(id)); }
  trace(start, {direction = 'both', maxDepth = 1, relations = []} = {}) {
    if (!Number.isInteger(maxDepth) || maxDepth < 0 || maxDepth > 64) throw new RangeError('maxDepth must be an integer between 0 and 64');
    return JSON.parse(this.#native.trace(start, direction, maxDepth, relations));
  }
  tryEdit(edit) {
    const draft = this.document;
    const result = edit(draft);
    if (result && typeof result.then === 'function') throw new TypeError('tryEdit requires a synchronous callback');
    const native = checked(() => this.#native.replace(encode(draft)));
    return CheckedGraph[fromNative](native);
  }
}
