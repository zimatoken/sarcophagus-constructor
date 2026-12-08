export const FORMAT_ID = 'sarcophagus.knowledge-core';
export const SCHEMA_VERSION = '1.0.0';
export const LEGACY_KNOWLEDGE_KINDS = Object.freeze([
  'FACT', 'ASSUMPTION', 'PLAN', 'UNKNOWN', 'DECISION', 'REQUIREMENT', 'CONSTRAINT', 'RISK', 'QUESTION'
]);
export const VERIFICATION_STATES = Object.freeze([
  'UNVERIFIED', 'SUPPORTED', 'VERIFIED', 'CHALLENGED', 'DISPUTED', 'REJECTED', 'REVIEW_REQUIRED', 'SUPERSEDED'
]);
export const PROVENANCE_ORIGINS = Object.freeze([
  'USER_INPUT', 'IMPORTED', 'EXTERNAL_SOURCE', 'AI_SUGGESTION', 'SYSTEM_DERIVED', 'UNSPECIFIED_LEGACY'
]);
export const RELATION_TYPES = Object.freeze([
  'HAS_KNOWLEDGE', 'HAS_EVIDENCE', 'HAS_ACTION', 'SUPPORTS', 'CHALLENGES', 'DEPENDS_ON',
  'CONTRADICTS', 'AFFECTS', 'RELATED_TO', 'IMPLEMENTS'
]);
export const ENTITY_TYPES = Object.freeze(['PROJECT', 'KNOWLEDGE', 'EVIDENCE', 'ACTION']);
const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const UNSAFE_KEYS = new Set(['__proto__', 'prototype', 'constructor']);
const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const isTime = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(value) && Number.isFinite(Date.parse(value));
const own = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);

function checkJsonTree(value, path, errors, depth = 0) {
  if (depth > 64) { errors.push(`${path}: maximum nesting depth exceeded`); return; }
  if (value === null || ['string', 'boolean'].includes(typeof value)) return;
  if (typeof value === 'number') { if (!Number.isFinite(value)) errors.push(`${path}: number must be finite`); return; }
  if (Array.isArray(value)) { value.forEach((item, i) => checkJsonTree(item, `${path}[${i}]`, errors, depth + 1)); return; }
  if (!isObject(value)) { errors.push(`${path}: value is not JSON-compatible`); return; }
  for (const key of Object.keys(value)) {
    if (UNSAFE_KEYS.has(key)) errors.push(`${path}.${key}: unsafe property name`);
    checkJsonTree(value[key], `${path}.${key}`, errors, depth + 1);
  }
}

export function createId(cryptoSource = globalThis.crypto) {
  if (!cryptoSource || typeof cryptoSource.randomUUID !== 'function') throw new Error('Secure UUIDv4 generation is unavailable');
  return cryptoSource.randomUUID();
}

export function createProject({ name, id = createId(), description = '', domains = [], objectives = [], context = {}, now = new Date().toISOString() }) {
  return {
    formatId: FORMAT_ID,
    schemaVersion: SCHEMA_VERSION,
    exportedAt: now,
    project: { id, name, description, domains, objectives, context, createdAt: now, updatedAt: now },
    records: [], evidence: [], relationships: [], actions: [], extensions: {},
    recovery: { instructions: '' }
  };
}

function entityMap(project) {
  const map = new Map([[project.project.id, { type: 'PROJECT', value: project.project }]]);
  for (const [collection, type] of [['records', 'KNOWLEDGE'], ['evidence', 'EVIDENCE'], ['actions', 'ACTION']]) {
    for (const value of project[collection]) map.set(value.id, { type, value });
  }
  return map;
}

function validateEndpoint(endpoint, path, errors, entities) {
  if (!isObject(endpoint) || !ENTITY_TYPES.includes(endpoint.entityType) || !UUID_V4.test(endpoint.id ?? '')) {
    errors.push(`${path}: invalid typed endpoint`); return null;
  }
  const found = entities.get(endpoint.id);
  if (!found || found.type !== endpoint.entityType) errors.push(`${path}: dangling or mistyped endpoint ${endpoint.id}`);
  return found ?? null;
}

function allowedPair(type, sourceType, targetType) {
  const pairs = {
    HAS_KNOWLEDGE: [['PROJECT', 'KNOWLEDGE']], HAS_EVIDENCE: [['PROJECT', 'EVIDENCE']], HAS_ACTION: [['PROJECT', 'ACTION']],
    SUPPORTS: [['EVIDENCE', 'KNOWLEDGE']], CHALLENGES: [['EVIDENCE', 'KNOWLEDGE']],
    DEPENDS_ON: [['KNOWLEDGE', 'KNOWLEDGE'], ['KNOWLEDGE', 'ACTION'], ['ACTION', 'KNOWLEDGE'], ['ACTION', 'ACTION']],
    CONTRADICTS: [['KNOWLEDGE', 'KNOWLEDGE']], AFFECTS: [['KNOWLEDGE', 'KNOWLEDGE'], ['KNOWLEDGE', 'ACTION']],
    RELATED_TO: [['KNOWLEDGE', 'KNOWLEDGE']], IMPLEMENTS: [['ACTION', 'KNOWLEDGE']]
  };
  return pairs[type]?.some(([a, b]) => a === sourceType && b === targetType) ?? false;
}

export function validateProject(input, { registry, maxEntities = 100_000 } = {}) {
  const errors = [], warnings = [];
  if (!isObject(input)) return { valid: false, errors: ['$: project must be an object'], warnings };
  checkJsonTree(input, '$', errors);
  if (errors.length) return { valid: false, errors, warnings };
  if (input.formatId !== FORMAT_ID) errors.push('formatId: unsupported format');
  if (input.schemaVersion !== SCHEMA_VERSION) errors.push(`schemaVersion: unsupported version ${String(input.schemaVersion)}`);
  if (!isTime(input.exportedAt)) errors.push('exportedAt: invalid timestamp');
  const p = input.project;
  if (!isObject(p)) errors.push('project: required object');
  else {
    if (!UUID_V4.test(p.id ?? '')) errors.push('project.id: expected UUIDv4');
    if (typeof p.name !== 'string' || !p.name.trim()) errors.push('project.name: non-empty string required');
    if (typeof p.description !== 'string') errors.push('project.description: string required');
    if (!isTime(p.createdAt) || !isTime(p.updatedAt)) errors.push('project timestamps: valid ISO timestamps required');
    if (!Array.isArray(p.domains) || p.domains.some(d => !isObject(d) || typeof d.id !== 'string' || !d.id.trim())) errors.push('project.domains: expected domain references with identifiers');
    if (Array.isArray(p.domains) && new Set(p.domains.map(domain => domain.id)).size !== p.domains.length) errors.push('project.domains: duplicate domain identifiers');
    if (!Array.isArray(p.objectives) || p.objectives.some(x => typeof x !== 'string')) errors.push('project.objectives: expected string array');
    if (!isObject(p.context)) errors.push('project.context: expected object');
  }
  const collections = ['records', 'evidence', 'relationships', 'actions'];
  for (const key of collections) if (!Array.isArray(input[key])) errors.push(`${key}: expected array`);
  if (!isObject(input.extensions)) errors.push('extensions: expected object');
  if (!isObject(input.recovery) || typeof input.recovery.instructions !== 'string') errors.push('recovery.instructions: expected string');
  if (errors.length) return { valid: false, errors, warnings };
  const entityCount = 1 + collections.reduce((n, key) => n + input[key].length, 0);
  if (entityCount > maxEntities) errors.push(`project: entity limit ${maxEntities} exceeded`);
  const ids = new Set();
  for (const [collection, items] of [['project', [p]], ...collections.map(k => [k, input[k]])]) {
    for (let i = 0; i < items.length; i++) {
      const e = items[i], path = `${collection}[${i}]`;
      if (!isObject(e)) { errors.push(`${path}: expected object`); continue; }
      if (!UUID_V4.test(e.id ?? '')) errors.push(`${path}.id: expected UUIDv4`);
      else if (ids.has(e.id)) errors.push(`${path}.id: duplicate identifier ${e.id}`);
      else ids.add(e.id);
    }
  }
  for (const [i, domain] of p.domains.entries()) {
    if (!/^[a-z0-9][a-z0-9._/-]*$/i.test(domain.id)) errors.push(`project.domains[${i}].id: invalid identifier`);
    if (domain.version !== undefined && (typeof domain.version !== 'string' || !domain.version.trim())) errors.push(`project.domains[${i}].version: expected non-empty string`);
    if (domain.metadata !== undefined && !isObject(domain.metadata)) errors.push(`project.domains[${i}].metadata: expected object`);
    if (registry) {
      const result = registry.validateDomain(domain);
      warnings.push(...result.warnings.map(w => `project.domains[${i}]: ${w}`));
      errors.push(...result.errors.map(e => `project.domains[${i}]: ${e}`));
    }
  }
  for (const [i, record] of input.records.entries()) {
    const path = `records[${i}]`;
    if (!isObject(record)) continue;
    if (typeof record.content !== 'string' || !record.content.trim()) errors.push(`${path}.content: non-empty string required`);
    if (typeof record.kind !== 'string' || !record.kind.trim()) errors.push(`${path}.kind: non-empty extensible identifier required`);
    if (!VERIFICATION_STATES.includes(record.verification?.status)) errors.push(`${path}.verification.status: unsupported status`);
    if (!isObject(record.provenance) || !PROVENANCE_ORIGINS.includes(record.provenance.origin)) errors.push(`${path}.provenance.origin: invalid origin`);
    if (record.provenance?.actorType !== undefined && !['HUMAN', 'AI', 'SYSTEM', 'IMPORT', 'TRUSTED_EXTERNAL'].includes(record.provenance.actorType)) errors.push(`${path}.provenance.actorType: invalid actor type`);
    if (!isTime(record.createdAt) || !isTime(record.updatedAt)) errors.push(`${path}: invalid timestamps`);
    if (record.decision !== undefined && !isObject(record.decision)) errors.push(`${path}.decision: expected object`);
    if (record.decision && record.decision.options !== undefined && (!Array.isArray(record.decision.options) || record.decision.options.some(x => typeof x !== 'string'))) errors.push(`${path}.decision.options: expected string array`);
    if (record.decision && record.decision.alternatives !== undefined && (!Array.isArray(record.decision.alternatives) || record.decision.alternatives.some(x => typeof x !== 'string'))) errors.push(`${path}.decision.alternatives: expected string array`);
    if (record.decision && record.decision.consequences !== undefined && (!Array.isArray(record.decision.consequences) || record.decision.consequences.some(x => typeof x !== 'string'))) errors.push(`${path}.decision.consequences: expected string array`);
    if (record.decision && record.decision.rationale !== undefined && typeof record.decision.rationale !== 'string') errors.push(`${path}.decision.rationale: expected string`);
    if (record.decision && record.decision.selectedOption !== undefined && typeof record.decision.selectedOption !== 'string') errors.push(`${path}.decision.selectedOption: expected string`);
    if (record.constraint !== undefined && !isObject(record.constraint)) errors.push(`${path}.constraint: expected object`);
    if (record.risk !== undefined && !isObject(record.risk)) errors.push(`${path}.risk: expected object`);
    if (record.verification?.status === 'VERIFIED') {
      if (!isObject(record.verification.authority) || !['HUMAN', 'TRUSTED_EXTERNAL'].includes(record.verification.authority.type) || typeof record.verification.authority.id !== 'string') errors.push(`${path}: VERIFIED requires human or trusted external authority`);
      if (!isTime(record.verification.reviewedAt)) errors.push(`${path}: VERIFIED requires an authorized review timestamp`);
    }
    if ((record.provenance?.origin === 'AI_SUGGESTION' || record.provenance?.actorType === 'AI') && !['UNVERIFIED', 'REVIEW_REQUIRED'].includes(record.verification?.status) && !['HUMAN', 'TRUSTED_EXTERNAL'].includes(record.verification?.authority?.type)) errors.push(`${path}: AI suggestion requires authorized review before changing verification state`);
  }
  for (const [i, item] of input.evidence.entries()) {
    const path = `evidence[${i}]`;
    if (!isObject(item)) continue;
    if (typeof item.type !== 'string' || !item.type.trim()) errors.push(`${path}.type: required`);
    if (item.description !== undefined && typeof item.description !== 'string') errors.push(`${path}.description: expected string`);
    if (item.contentHash !== undefined && typeof item.contentHash !== 'string') errors.push(`${path}.contentHash: expected string`);
    if (!['ACTIVE', 'WITHDRAWN', 'INVALIDATED'].includes(item.status)) errors.push(`${path}.status: invalid lifecycle state`);
    if (item.status !== 'ACTIVE' && (!isTime(item.statusChangedAt) || typeof item.statusReason !== 'string' || !item.statusReason.trim())) errors.push(`${path}: withdrawn/invalidated evidence requires statusChangedAt and statusReason`);
    if (!isObject(item.provenance) || !PROVENANCE_ORIGINS.includes(item.provenance.origin)) errors.push(`${path}.provenance.origin: invalid origin`);
    if (item.provenance?.actorType !== undefined && !['HUMAN', 'AI', 'SYSTEM', 'IMPORT', 'TRUSTED_EXTERNAL'].includes(item.provenance.actorType)) errors.push(`${path}.provenance.actorType: invalid actor type`);
    if (item.provenance?.actorType !== undefined && !['HUMAN', 'AI', 'SYSTEM', 'IMPORT', 'TRUSTED_EXTERNAL'].includes(item.provenance.actorType)) errors.push(`${path}.provenance.actorType: invalid actor type`);
    if (!isTime(item.createdAt)) errors.push(`${path}.createdAt: invalid timestamp`);
  }
  if (errors.length) return { valid: false, errors, warnings };
  const entities = entityMap(input);
  const relationshipTypes = new Set([...RELATION_TYPES, ...(registry?.relationshipTypes ?? [])]);
  for (const [i, rel] of input.relationships.entries()) {
    const path = `relationships[${i}]`;
    if (!isObject(rel)) continue;
    if (typeof rel.type !== 'string' || !rel.type.trim()) { errors.push(`${path}.type: non-empty relationship identifier required`); continue; }
    if (!relationshipTypes.has(rel.type)) { warnings.push(`${path}.type: unknown relation retained but not rendered`); continue; }
    const source = validateEndpoint(rel.source, `${path}.source`, errors, entities);
    const target = validateEndpoint(rel.target, `${path}.target`, errors, entities);
    if (source && target) {
      const customAllowed = registry?.validateRelationship(rel.type, source.type, target.type);
      if (RELATION_TYPES.includes(rel.type) && !allowedPair(rel.type, source.type, target.type)) errors.push(`${path}: endpoint types are not allowed for ${rel.type}`);
      else if (!RELATION_TYPES.includes(rel.type) && customAllowed !== true) errors.push(`${path}: custom relationship endpoints are not registered/allowed for ${rel.type}`);
    }
    if (source && target && source === target && !['HAS_KNOWLEDGE', 'HAS_EVIDENCE', 'HAS_ACTION'].includes(rel.type)) errors.push(`${path}: self-reference is not allowed`);
    if (rel.type === 'AFFECTS' && source?.type === 'KNOWLEDGE' && source.value.kind !== 'DECISION') errors.push(`${path}: AFFECTS source must be DECISION`);
    if (!['DRAFT', 'VALIDATED', 'REJECTED'].includes(rel.validation)) errors.push(`${path}.validation: invalid state`);
    if (!isObject(rel.provenance) || !PROVENANCE_ORIGINS.includes(rel.provenance.origin)) errors.push(`${path}.provenance.origin: invalid origin`);
    if (rel.provenance?.actorType !== undefined && !['HUMAN', 'AI', 'SYSTEM', 'IMPORT', 'TRUSTED_EXTERNAL'].includes(rel.provenance.actorType)) errors.push(`${path}.provenance.actorType: invalid actor type`);
    if (!isTime(rel.createdAt)) errors.push(`${path}.createdAt: invalid timestamp`);
    if (rel.description !== undefined && typeof rel.description !== 'string') errors.push(`${path}.description: expected string`);
  }
  for (const [i, action] of input.actions.entries()) {
    const path = `actions[${i}]`;
    if (!isObject(action)) continue;
    if (typeof action.title !== 'string' || !action.title.trim()) errors.push(`${path}.title: required`);
    if (typeof action.status !== 'string' || !action.status.trim()) errors.push(`${path}.status: required`);
    if (!isObject(action.provenance) || !PROVENANCE_ORIGINS.includes(action.provenance.origin)) errors.push(`${path}.provenance.origin: invalid origin`);
    if (action.provenance?.actorType !== undefined && !['HUMAN', 'AI', 'SYSTEM', 'IMPORT', 'TRUSTED_EXTERNAL'].includes(action.provenance.actorType)) errors.push(`${path}.provenance.actorType: invalid actor type`);
    if (!isTime(action.createdAt) || !isTime(action.updatedAt)) errors.push(`${path}: invalid timestamps`);
  }
  return { valid: errors.length === 0, errors, warnings };
}

export function createKnowledge(project, { content, kind, provenance, verification = { status: 'UNVERIFIED' }, id = createId(), now = new Date().toISOString(), ...extra }) {
  const record = { id, content, kind, verification, provenance, createdAt: now, updatedAt: now, ...extra };
  project.records.push(record); project.project.updatedAt = now;
  return record;
}

export function createEvidence(project, { type, source, description = '', contentHash, provenance, id = createId(), now = new Date().toISOString() }) {
  const item = { id, type, source, description, ...(contentHash ? { contentHash } : {}), status: 'ACTIVE', provenance, createdAt: now };
  project.evidence.push(item); project.project.updatedAt = now;
  return item;
}

export function createRelationship(project, { source, target, type, description = '', provenance, validation = 'VALIDATED', id = createId(), now = new Date().toISOString() }) {
  const item = { id, source, target, type, description, provenance, createdAt: now, validation };
  project.relationships.push(item); project.project.updatedAt = now;
  return item;
}

export function updateRelationship(project, relationshipId, updates = {}) {
  const rel = project.relationships.find(item => item.id === relationshipId);
  if (!rel) throw new Error(`Unknown relationship: ${relationshipId}`);
  for (const key of ['source', 'target', 'type', 'description', 'provenance']) {
    if (own(updates, key)) rel[key] = updates[key];
  }
  project.project.updatedAt = new Date().toISOString();
  return rel;
}

export function graphEdges(project, { registry } = {}) {
  const checked = validateProject(project, { registry });
  if (!checked.valid) throw new Error(`Cannot build graph from invalid project: ${checked.errors.join('; ')}`);
  const allowed = new Set([...RELATION_TYPES, ...(registry?.relationshipTypes ?? [])]);
  return project.relationships.filter(r => r.validation === 'VALIDATED' && allowed.has(r.type)).map(r => ({ id: r.id, source: r.source, target: r.target, type: r.type }));
}

export function serializeProject(project, options) {
  const result = validateProject(project, options);
  if (!result.valid) throw new Error(`Invalid project: ${result.errors.join('; ')}`);
  return JSON.stringify(project, null, 2);
}

export function restoreProject(json, options) {
  if (typeof json !== 'string' || json.length > 20_000_000) throw new Error('Invalid or oversized project JSON');
  let project;
  try { project = JSON.parse(json); } catch { throw new Error('Malformed project JSON'); }
  const result = validateProject(project, options);
  if (!result.valid) throw new Error(`Invalid restored project: ${result.errors.join('; ')}`);
  return project;
}

export function resolveActionDueAt({ originalDueAt = null, inputValue = '', clearRequested = false } = {}) {
  if (clearRequested) return { dueAt: null, cleared: true };
  if (typeof inputValue === 'string' && inputValue.trim()) return { dueAt: inputValue.trim(), cleared: false };
  if (originalDueAt !== null && originalDueAt !== undefined && originalDueAt !== '') {
    const representable = typeof originalDueAt === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(originalDueAt);
    if (!representable) return { dueAt: originalDueAt, cleared: false, preservedUnsupported: true };
  }
  return { dueAt: null, cleared: false };
}

export function effectiveVerificationStatus(project, recordId) {
  const record = project.records.find(item => item.id === recordId);
  if (!record) throw new Error(`Unknown knowledge record: ${recordId}`);
  const needsReview = project.relationships.some(r => r.validation === 'VALIDATED' && (
    (r.type === 'CHALLENGES' && r.target.id === recordId && project.evidence.some(e => e.id === r.source.id)) ||
    (r.type === 'SUPPORTS' && r.target.id === recordId && project.evidence.some(e => e.id === r.source.id && ['WITHDRAWN', 'INVALIDATED'].includes(e.status))) ||
    (r.type === 'CONTRADICTS' && (r.source.id === recordId || r.target.id === recordId))
  ));
  return needsReview ? 'REVIEW_REQUIRED' : record.verification.status;
}
