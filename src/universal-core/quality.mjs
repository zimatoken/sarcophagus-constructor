import { RELATION_TYPES, VERIFICATION_STATES, effectiveVerificationStatus, validateProject } from './core.mjs';

const ASSERTIVE_KINDS = new Set(['FACT', 'REQUIREMENT', 'CONSTRAINT', 'RISK', 'DECISION']);
const NON_ASSERTIVE_KINDS = new Set(['UNKNOWN', 'QUESTION', 'PLAN', 'ASSUMPTION']);
const activeSupport = (project, recordId) => project.relationships.some(r => r.validation === 'VALIDATED' && r.type === 'SUPPORTS' && r.target.id === recordId && project.evidence.some(e => e.id === r.source.id && e.status === 'ACTIVE'));

export function assessQuality(project, { recovery = {}, classifications = [] } = {}) {
  const check = validateProject(project);
  if (!check.valid) throw new Error(`Cannot assess invalid project: ${check.errors.join('; ')}`);
  const applicableFields = ['name', 'description', 'objectives', 'context', 'recovery'];
  const satisfied = applicableFields.filter(field => {
    if (field === 'name') return !!project.project.name.trim();
    if (field === 'description') return !!project.project.description.trim();
    if (field === 'objectives') return project.project.objectives.length > 0;
    if (field === 'context') return Object.keys(project.project.context).length > 0;
    return !!project.recovery.instructions.trim();
  });
  const eligibleEvidence = project.records.filter(r => r.requiresEvidence === true);
  const classificationPolicy = new Map(classifications.filter(item => item && typeof item.id === 'string').map(item => [item.id, item]));
  const verificationEligible = project.records.filter(r => {
    if (classificationPolicy.get(r.kind)?.verificationEligible === false || NON_ASSERTIVE_KINDS.has(r.kind)) return false;
    return ASSERTIVE_KINDS.has(r.kind) || classificationPolicy.get(r.kind)?.verificationEligible === true || !NON_ASSERTIVE_KINDS.has(r.kind);
  });
  const verified = verificationEligible.filter(r => effectiveVerificationStatus(project, r.id) === 'VERIFIED' && ['HUMAN', 'TRUSTED_EXTERNAL'].includes(r.verification.authority?.type));
  const contradictions = project.relationships.filter(r => r.type === 'CONTRADICTS' && r.validation === 'VALIDATED');
  const dependencies = project.relationships.filter(r => r.type === 'DEPENDS_ON');
  const validDependencies = dependencies.filter(r => r.validation === 'VALIDATED' && RELATION_TYPES.includes(r.type) && project.records.some(x => x.id === r.source.id) && (project.records.some(x => x.id === r.target.id) || project.actions.some(x => x.id === r.target.id)));
  return {
    structuralCompleteness: { score: applicableFields.length ? Math.round(100 * satisfied.length / applicableFields.length) : null, satisfied: satisfied.length, total: applicableFields.length, fields: applicableFields.map(field => ({ field, satisfied: satisfied.includes(field) })) },
    evidenceCoverage: { numerator: eligibleEvidence.filter(r => activeSupport(project, r.id)).length, denominator: eligibleEvidence.length, ratio: eligibleEvidence.length ? eligibleEvidence.filter(r => activeSupport(project, r.id)).length / eligibleEvidence.length : null, eligibleRecordIds: eligibleEvidence.map(r => r.id) },
    verificationCoverage: { numerator: verified.length, denominator: verificationEligible.length, ratio: verificationEligible.length ? verified.length / verificationEligible.length : null, eligibleRecordIds: verificationEligible.map(r => r.id), reviewRequiredRecordIds: verificationEligible.filter(r => effectiveVerificationStatus(project, r.id) === 'REVIEW_REQUIRED').map(r => r.id) },
    contradictionStatus: { count: contradictions.length, relationshipIds: contradictions.map(r => r.id), status: contradictions.length ? 'REVIEW_REQUIRED' : 'NO_RECORDED_CONTRADICTIONS' },
    dependencyIntegrity: { numerator: validDependencies.length, denominator: dependencies.length, ratio: dependencies.length ? validDependencies.length / dependencies.length : null, relationshipIds: dependencies.map(r => r.id) },
    recoveryReadiness: (() => {
      const checks = {
        validatedExport: recovery.validatedExport === true ? 'PASS' : recovery.validatedExport === false ? 'FAIL' : 'UNKNOWN',
        independentBackupVerified: recovery.independentBackupVerified === true ? 'PASS' : recovery.independentBackupVerified === false ? 'FAIL' : 'UNKNOWN',
        restoreProcedureDocumented: project.recovery.instructions.trim() ? 'PASS' : 'FAIL',
        restoreTestCompleted: recovery.restoreTestCompleted === true ? 'PASS' : recovery.restoreTestCompleted === false ? 'FAIL' : 'UNKNOWN'
      };
      return { status: Object.values(checks).every(x => x === 'PASS') ? 'READY' : Object.values(checks).includes('FAIL') ? 'NOT_READY' : 'UNKNOWN', checks };
    })(),
    policyVersion: '1.0.0', asOf: new Date().toISOString(), limitations: ['These indicators describe recorded structure and review metadata; they do not establish truth.']
  };
}

export { VERIFICATION_STATES };
