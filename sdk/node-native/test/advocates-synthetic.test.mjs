import test from 'node:test';
import assert from 'node:assert/strict';
import { CheckedGraph, GraphCheckError } from '../index.mjs';
import { projectSyntheticAdvocates } from '../examples/advocates-synthetic.mjs';

test('synthetic records project to a checked, read-only reference graph', () => {
  const input = {artifacts:[{id:'a'}], events:[{id:'e', artifactIds:['a']}],
    reviewCards:[{id:'r', evidence:[{artifactId:'a'}]}]};
  const before = structuredClone(input);
  const graph = projectSyntheticAdvocates(CheckedGraph, input);
  assert.equal(graph.document.entities.length, 3);
  assert.equal(graph.incident('urn:advocates:synthetic:artifact:a').length, 2);
  assert.deepEqual(input, before);
});

test('synthetic projection rejects references to absent records', () => {
  const input = {artifacts:[], events:[{id:'e', artifactIds:['missing']}], reviewCards:[]};
  assert.throws(() => projectSyntheticAdvocates(CheckedGraph, input), GraphCheckError);
});
