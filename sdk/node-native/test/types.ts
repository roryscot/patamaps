import { CheckedGraph, type GraphDocument } from 'patamaps-node-draft';

const document: GraphDocument = {
  schemaVersion: '0.1.0', documentType: 'graph', id: 'urn:example:graph',
  namespace: 'example', entities: [{id: 'urn:example:one', kind: 'concept'}],
  mappings: [], authorities: []
};
const graph = new CheckedGraph(document);
const entityId: string | undefined = graph.entity('urn:example:one')?.id;
const sources: string[] = graph.mapping('urn:example:link')?.sources ?? [];
const policy: 'allow' | 'forbid' | undefined = graph.relation('example:links')?.cyclePolicy;
// @ts-expect-error the graph contract does not support this cardinality
document.mappings.push({id: 'x', relation: 'r', sources: [], targets: [], cardinality: 'many', lossiness: 'unknown', provenance: {status: 'declared', assertedBy: 'owner'}});
void [entityId, sources, policy];
