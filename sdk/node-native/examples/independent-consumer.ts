import { CheckedGraph, GraphCheckError, type GraphDocument } from 'patamaps-node-draft';
const ensure = (condition: unknown, message: string) => { if (!condition) throw new Error(message); };
const document: GraphDocument = {schemaVersion:'0.1.0', documentType:'graph', id:'urn:consumer:graph', namespace:'consumer', entities:[{id:'urn:consumer:one',kind:'concept'}], mappings:[], authorities:[]};
const original = new CheckedGraph(document);
ensure(original.entity('urn:consumer:one')?.kind === 'concept','lookup failed');
const modified = original.tryEdit(d => { d.entities.push({id:'urn:consumer:two',kind:'concept'}); });
ensure(modified.entity('urn:consumer:two')?.id === 'urn:consumer:two','edit failed');
ensure(original.entity('urn:consumer:two') === null,'snapshot mutated');
let rejected = false;
try { original.tryEdit(d => { d.entities.push(d.entities[0]); }); } catch (e: unknown) { rejected = e instanceof GraphCheckError; }
ensure(rejected,'invalid graph was not rejected');
ensure(original.entity('urn:consumer:one')?.kind === 'concept','failed edit changed original');
console.log('independent consumer: lookup, checked edit, rejection, and immutability passed');
