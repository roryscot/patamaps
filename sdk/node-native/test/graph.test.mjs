import test from 'node:test';
import assert from 'node:assert/strict';
import { CheckedGraph, GraphCheckError } from '../index.mjs';

const draft = () => ({
  schemaVersion: '0.1.0', documentType: 'graph', id: 'urn:example:graph', namespace: 'example',
  entities: [{id: 'urn:example:one', kind: 'concept'}], mappings: [], authorities: []
});

test('checked graphs support lookup, traversal and immutable edits', () => {
  const graph = new CheckedGraph(draft());
  assert.equal(graph.entity('urn:example:one').kind, 'concept');
  assert.equal(graph.entity('urn:example:missing'), null);
  assert.deepEqual(graph.trace('urn:example:one'), [{entityId: 'urn:example:one', depth: 0}]);
  const changed = graph.tryEdit(d => d.entities.push({id:'urn:example:two', kind:'concept'}));
  assert.equal(graph.entity('urn:example:two'), null);
  assert.equal(changed.entity('urn:example:two').kind, 'concept');
  assert.notEqual(changed.digest, graph.digest);
});

test('invalid edits surface issues and leave the original usable', () => {
  const graph = new CheckedGraph(draft());
  assert.throws(() => graph.tryEdit(d => d.entities.push(d.entities[0])), error =>
    error instanceof GraphCheckError && error.issues.some(issue => issue.code === 'DUPLICATE_ID'));
  assert.equal(graph.entity('urn:example:one').kind, 'concept');
  assert.throws(() => graph.trace('urn:example:one', {maxDepth: 65}), RangeError);
});

test('relation packs support lookup and directional traversal', () => {
  const document = draft();
  document.entities.push({id: 'urn:example:two', kind: 'concept'});
  document.mappings.push({id: 'urn:example:link', relation: 'example:links',
    sources: ['urn:example:one'], targets: ['urn:example:two'],
    cardinality: 'one-to-one', lossiness: 'unknown',
    provenance: {status: 'declared', assertedBy: 'example-owner'}});
  const pack = {schemaVersion: '0.1.0', documentType: 'relation-pack',
    id: 'urn:example:relations', version: '1',
    relations: [{id: 'example:links', cyclePolicy: 'forbid'}]};
  const graph = new CheckedGraph(document, [pack]);
  assert.equal(graph.mapping('urn:example:link').relation, 'example:links');
  assert.equal(graph.mappingsForRelation('example:links').length, 1);
  assert.equal(graph.incident('urn:example:one').length, 1);
  assert.deepEqual(graph.trace('urn:example:one', {direction: 'outgoing'}).map(v => v.entityId),
    ['urn:example:one', 'urn:example:two']);
});

test('graph input rejects unsupported values JSON would silently change or discard', () => {
  const valueWith = value => {
    const document = draft();
    document.entities[0].attributes = {value};
    return document;
  };
  for (const value of [NaN, Infinity, -Infinity, undefined, 1n, () => 1, Symbol('x'), new Date(0), [, 1]]) {
    assert.throws(() => new CheckedGraph(valueWith(value)), TypeError);
  }
  const document = draft();
  document.entities[0].attributes = {value: null, enabled: false, amount: 0};
  assert.deepEqual(new CheckedGraph(document).entity('urn:example:one').attributes,
    {amount: 0, enabled: false, value: null});
});

test('failed non-JSON edit leaves the checked graph unchanged', () => {
  const graph = new CheckedGraph(draft());
  const before = graph.digest;
  assert.throws(() => graph.tryEdit(d => { d.entities[0].attributes = {bad: NaN}; }), TypeError);
  assert.equal(graph.digest, before);
  assert.equal(graph.entity('urn:example:one').attributes, undefined);
});

test('unsupported object properties are rejected without invoking getters', () => {
  let calls = 0;
  const withGetter = {};
  Object.defineProperty(withGetter, 'value', {enumerable: true, get() { calls++; return 'hidden'; }});
  const withSymbol = {[Symbol('metadata')]: 'hidden'};
  const withHidden = {};
  Object.defineProperty(withHidden, 'hidden', {value: 'hidden'});
  const cyclic = {}; cyclic.self = cyclic;
  for (const value of [withGetter, withSymbol, withHidden, cyclic]) {
    const document = draft();
    document.entities[0].attributes = {value};
    assert.throws(() => new CheckedGraph(document), TypeError);
  }
  assert.equal(calls, 0);
});
