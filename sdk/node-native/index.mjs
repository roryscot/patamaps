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
  // JSON.stringify silently turns non-finite numbers into null and omits
  // unsupported values. Refuse that conversion before it reaches Rust.
  const pending = [value];
  const seen = new WeakSet();
  while (pending.length) {
    const item = pending.pop();
    if (item === null || typeof item === 'string' || typeof item === 'boolean') continue;
    if (typeof item === 'number') {
      if (!Number.isFinite(item)) throw new TypeError('Graph data requires finite JSON numbers');
      continue;
    }
    if (typeof item !== 'object') throw new TypeError('Graph data must contain only JSON values');
    if (seen.has(item)) continue;
    seen.add(item);
    const array = Array.isArray(item);
    const prototype = Object.getPrototypeOf(item);
    if ((array && prototype !== Array.prototype) ||
        (!array && prototype !== Object.prototype && prototype !== null)) {
      throw new TypeError('Graph data requires plain JSON objects');
    }
    const descriptors = Object.getOwnPropertyDescriptors(item);
    const keys = Reflect.ownKeys(descriptors);
    if (array) {
      const members = keys.filter(key => key !== 'length');
      if (members.length !== item.length || members.some((key, index) => key !== String(index))) {
        throw new TypeError('Graph data requires dense arrays without extra properties');
      }
    }
    for (const key of keys) {
      if (array && key === 'length') continue;
      if (typeof key !== 'string') throw new TypeError('Graph data cannot have symbol keys');
      const descriptor = descriptors[key];
      if (!descriptor.enumerable || !Object.hasOwn(descriptor, 'value')) {
        throw new TypeError('Graph data requires enumerable data properties');
      }
      pending.push(descriptor.value);
    }
  }
  // Cycles still produce the ordinary JSON.stringify TypeError.
  return JSON.stringify(value);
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
