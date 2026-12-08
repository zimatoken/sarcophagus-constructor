const ID = /^[a-z0-9][a-z0-9._/-]*$/i;
const CORE_RELATION_TYPES = new Set(['HAS_KNOWLEDGE', 'HAS_EVIDENCE', 'HAS_ACTION', 'SUPPORTS', 'CHALLENGES', 'DEPENDS_ON', 'CONTRADICTS', 'AFFECTS', 'RELATED_TO', 'IMPLEMENTS']);

export class DomainRegistry {
  #domains = new Map();
  #relations = new Map();
  register(definition) {
    if (!definition || typeof definition !== 'object' || !ID.test(definition.id ?? '') || typeof definition.version !== 'string' || !definition.version.trim()) throw new TypeError('Domain definition requires a valid id and version');
    if (this.#domains.has(definition.id)) throw new Error(`Duplicate domain identifier: ${definition.id}`);
    const customRelations = definition.relationshipTypes ?? [];
    const localTypes = new Set();
    for (const relation of customRelations) {
      if (!relation || typeof relation.type !== 'string' || !ID.test(relation.type) || !Array.isArray(relation.sourceTypes) || !Array.isArray(relation.targetTypes)) throw new TypeError('Custom relationship requires type, sourceTypes and targetTypes');
      if (CORE_RELATION_TYPES.has(relation.type) || this.#relations.has(relation.type) || localTypes.has(relation.type)) throw new Error(`Duplicate or reserved relationship type: ${relation.type}`);
      localTypes.add(relation.type);
    }
    const normalized = Object.freeze({
      id: definition.id, version: definition.version,
      validateMetadata: typeof definition.validateMetadata === 'function' ? definition.validateMetadata : () => []
    });
    this.#domains.set(normalized.id, normalized);
    for (const relation of customRelations) this.#relations.set(relation.type, Object.freeze({ type: relation.type, sourceTypes: [...relation.sourceTypes], targetTypes: [...relation.targetTypes] }));
    return normalized;
  }
  get(id) { return this.#domains.get(id); }
  list() { return [...this.#domains.values()].map(({ id, version }) => ({ id, version })); }
  get relationshipTypes() { return [...this.#relations.keys()]; }
  validateRelationship(type, sourceType, targetType) {
    const definition = this.#relations.get(type);
    return definition ? definition.sourceTypes.includes(sourceType) && definition.targetTypes.includes(targetType) : null;
  }
  validateDomain(reference) {
    const definition = this.#domains.get(reference?.id);
    if (!definition) return { valid: true, errors: [], warnings: [`unknown domain '${reference?.id}' preserved without domain-specific validation`] };
    if (reference.version !== definition.version) return { valid: true, errors: [], warnings: [`unsupported version '${reference.version}' for ${reference.id}; registered version is '${definition.version}', metadata preserved`] };
    let errors;
    try { errors = definition.validateMetadata(structuredClone(reference.metadata ?? {})); }
    catch (error) { return { valid: false, errors: [`domain validator failed: ${error.message}`], warnings: [] }; }
    if (!Array.isArray(errors)) return { valid: false, errors: ['domain metadata validator must return a string array'], warnings: [] };
    return { valid: errors.length === 0, errors, warnings: [] };
  }
}
