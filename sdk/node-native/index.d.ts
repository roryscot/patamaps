/** Draft JSON records must conform to the Rust Patamaps graph contract. */
export type JsonObject = Record<string, unknown>;
export interface Entity extends JsonObject { id: string; kind: string; label?: string; schema?: string; attributes?: JsonObject }
export interface Provenance extends JsonObject { status: 'declared' | 'observed' | 'generated' | 'inferred'; assertedBy: string; observedAt?: string; sourceRevision?: string; confidence?: number }
export interface Mapping extends JsonObject {
  id: string; relation: string; sources: string[]; targets: string[];
  cardinality: 'one-to-one' | 'one-to-many' | 'many-to-one' | 'many-to-many';
  lossiness: 'lossless' | 'lossy' | 'unknown'; provenance: Provenance;
}
export interface Relation extends JsonObject { id: string; cyclePolicy: 'allow' | 'forbid' }
export interface GraphDocument extends JsonObject {
  schemaVersion: '0.1.0';
  documentType: 'graph';
  id: string;
  namespace: string;
  entities: Entity[];
  mappings: Mapping[];
  authorities: JsonObject[];
}
export interface Issue { severity: 'error' | 'warning'; code: string; message: string; subjectId?: string; waivedBy?: string }
export interface TraceVisit { entityId: string; depth: number; viaMapping?: string; predecessor?: string }
export class GraphCheckError extends Error { readonly issues: Issue[] }
/** An immutable checked snapshot. Checks establish structural validity, not authorization. */
export class CheckedGraph {
  constructor(document: GraphDocument, packs?: JsonObject[]);
  readonly digest: string;
  readonly document: GraphDocument;
  readonly issues: Issue[];
  entity(id: string): Entity | null;
  mapping(id: string): Mapping | null;
  relation(id: string): Relation | null;
  incident(id: string): Mapping[];
  mappingsForRelation(id: string): Mapping[];
  trace(start: string, options?: {direction?: 'incoming' | 'outgoing' | 'both'; maxDepth?: number; relations?: string[]}): TraceVisit[];
  /** Returns a newly checked snapshot. A failed edit leaves this graph untouched. */
  tryEdit(edit: (draft: GraphDocument) => void): CheckedGraph;
}
