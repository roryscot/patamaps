// Optional, disposable projection. Input records remain the authority.
export function projectSyntheticAdvocates(CheckedGraph, {artifacts, events, reviewCards}) {
  const id = (kind, value) => {
    if (typeof value !== 'string' || value.length === 0) throw new TypeError('Record ids must be non-empty strings');
    return `urn:advocates:synthetic:${kind}:${encodeURIComponent(value)}`;
  };
  if (![artifacts, events, reviewCards].every(Array.isArray)) throw new TypeError('Expected arrays of synthetic records');
  const entities = [
    ...artifacts.map(x => ({id: id('artifact', x.id), kind: 'artifact'})),
    ...events.map(x => ({id: id('event', x.id), kind: 'event'})),
    ...reviewCards.map(x => ({id: id('review-card', x.id), kind: 'review-card'})),
  ];
  const mappings = [];
  const append = (kind, sourceId, targetId, index) => {
    mappings.push({id: id('link', JSON.stringify([kind, sourceId, targetId, index])),
      relation: 'advocates:references', sources: [id(kind, sourceId)], targets: [id('artifact', targetId)],
      cardinality: 'one-to-one', lossiness: 'unknown',
      provenance: {status: 'declared', assertedBy: 'synthetic-fixture-projection'}});
  };
  for (const event of events) {
    if (!Array.isArray(event.artifactIds)) throw new TypeError('Event artifactIds must be an array');
    event.artifactIds.forEach((target, index) => append('event', event.id, target, index));
  }
  for (const card of reviewCards) {
    if (!Array.isArray(card.evidence)) throw new TypeError('Review evidence must be an array');
    card.evidence.forEach((entry, index) => append('review-card', card.id, entry.artifactId, index));
  }
  return new CheckedGraph({schemaVersion:'0.1.0', documentType:'graph',
    id:'urn:advocates:synthetic:projection', namespace:'advocates-synthetic',
    entities, mappings, authorities:[]}, [{schemaVersion:'0.1.0', documentType:'relation-pack',
    id:'urn:advocates:synthetic:relations', version:'1',
    relations:[{id:'advocates:references', cyclePolicy:'forbid'}]}]);
}
