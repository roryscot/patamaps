/** Draft JSON records must conform to the Rust Patamaps graph contract. */
export type JsonObject = Record<string, unknown>;
export interface GraphDocument extends JsonObject {
  schemaVersion: '0.1.0';
  documentType: 'graph';
  id: string;
  namespace: string;
  entities: JsonObject[];
  mappings: JsonObject[];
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
  entity(id: string): JsonObject | null;
  mapping(id: string): JsonObject | null;
  relation(id: string): JsonObject | null;
  incident(id: string): JsonObject[];
  mappingsForRelation(id: string): JsonObject[];
  trace(start: string, options?: {direction?: 'incoming' | 'outgoing' | 'both'; maxDepth?: number; relations?: string[]}): TraceVisit[];
  /** Returns a newly checked snapshot. A failed edit leaves this graph untouched. */
  tryEdit(edit: (draft: GraphDocument) => void): CheckedGraph;
}
