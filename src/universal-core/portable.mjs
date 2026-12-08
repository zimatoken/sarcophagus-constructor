import { FORMAT_ID, SCHEMA_VERSION, serializeProject, restoreProject, validateProject } from './core.mjs';

const safeMarkdown = value => String(value ?? '').replaceAll('\\', '\\\\').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('\n', ' ').replace(/([`*_{}\[\]()#+\-.!|>])/g, '\\\\$1');

export function generatePortableSarcophagus(project, options = {}) {
  const json = serializeProject(project, options);
  const snapshot = JSON.parse(json);
  const short = [
    `# ${safeMarkdown(snapshot.project.name)}`, '',
    `**Format:** ${FORMAT_ID} ${SCHEMA_VERSION}`, '',
    safeMarkdown(snapshot.project.description), '',
    `Domains: ${snapshot.project.domains.map(d => safeMarkdown(d.id)).join(', ') || 'Unassigned'}`, '',
    '## Objectives', ...snapshot.project.objectives.map(x => `- ${safeMarkdown(x)}`), '',
    `Knowledge records: ${snapshot.records.length}; evidence: ${snapshot.evidence.length}; relationships: ${snapshot.relationships.length}; actions: ${snapshot.actions.length}.`,
    'See `FULL_SARCOPHAGUS.md` and canonical `KNOWLEDGE_CORE.json` for complete structured meaning.'
  ].join('\n');
  const full = [
    `# ${safeMarkdown(snapshot.project.name)} — Full Sarcophagus`, '',
    `**Project ID:** ${snapshot.project.id}  `,
    `**Schema:** ${snapshot.schemaVersion}  `,
    `**Exported:** ${snapshot.exportedAt}`, '',
    `## Description\n\n${safeMarkdown(snapshot.project.description)}`, '',
    '## Domains', ...(snapshot.project.domains.length ? snapshot.project.domains.map(d => `- ${safeMarkdown(d.id)} @ ${safeMarkdown(d.version ?? 'unspecified')}: ${safeMarkdown(JSON.stringify(d.metadata ?? {}))}`) : ['- Unassigned']), '',
    '## Objectives', ...(snapshot.project.objectives.length ? snapshot.project.objectives.map(x => `- ${safeMarkdown(x)}`) : ['- None recorded']), '',
    '## Knowledge', ...snapshot.records.map(r => `### ${safeMarkdown(r.kind)} — ${safeMarkdown(r.content)}\n\n- ID: ${r.id}\n- Verification: ${r.verification.status}\n- Provenance: ${safeMarkdown(JSON.stringify(r.provenance))}`), '',
    '## Evidence', ...snapshot.evidence.map(e => `- **${safeMarkdown(e.type)}** (${e.status}): ${safeMarkdown(e.description)}; source ${safeMarkdown(JSON.stringify(e.source ?? null))}; provenance ${safeMarkdown(JSON.stringify(e.provenance))}`), '',
    '## Relationships', ...snapshot.relationships.map(r => `- ${r.source.entityType}:${r.source.id} **${r.type}** ${r.target.entityType}:${r.target.id} [${r.validation}]${r.description ? ` — ${safeMarkdown(r.description)}` : ''}`), '',
    '## Actions', ...snapshot.actions.map(a => `- [${safeMarkdown(a.status)}] ${safeMarkdown(a.title)} (${a.id})`), '',
    '## Context and extensions', `\`${safeMarkdown(JSON.stringify(snapshot.project.context))}\``, '', `\`${safeMarkdown(JSON.stringify(snapshot.extensions))}\``, '',
    '## Recovery', safeMarkdown(snapshot.recovery.instructions || 'No recovery instructions recorded.'), '',
    'The canonical JSON is reproduced below so extension and future fields remain available in this projection.', '',
    (() => {
      const backticks = Math.max(2, ...[...json.matchAll(/`+/g)].map(match => match[0].length + 1));
      const fence = '`'.repeat(backticks);
      return `${fence}json\n${json}\n${fence}`;
    })()
  ].join('\n');
  const readme = `${FORMAT_ID}\nSchema: ${SCHEMA_VERSION}\nProject: ${String(snapshot.project.name).replace(/[\r\n]/g, ' ')}\nExported: ${snapshot.exportedAt}\nKNOWLEDGE_CORE.json is authoritative. Markdown files are projections.\n`;
  return new Map([
    ['KNOWLEDGE_CORE.json', json],
    ['SHORT_CAPSULE.md', short],
    ['FULL_SARCOPHAGUS.md', full],
    ['README.txt', readme]
  ]);
}

export function restorePortableSarcophagus(files, options = {}) {
  if (!(files instanceof Map) || files.size !== 4) throw new Error('Portable package must contain exactly four files');
  const expected = ['KNOWLEDGE_CORE.json', 'SHORT_CAPSULE.md', 'FULL_SARCOPHAGUS.md', 'README.txt'];
  if (expected.some(name => typeof files.get(name) !== 'string')) throw new Error('Portable package is missing a required file');
  return restoreProject(files.get('KNOWLEDGE_CORE.json'), options);
}

export function previewPortableSarcophagus(files, options = {}) {
  try {
    const project = restorePortableSarcophagus(files, options);
    const validation = validateProject(project, options);
    return {
      valid: true, canApply: false,
      formatId: project.formatId, schemaVersion: project.schemaVersion,
      project: { id: project.project.id, name: project.project.name, domains: project.project.domains.map(domain => domain.id) },
      counts: { records: project.records.length, evidence: project.evidence.length, relationships: project.relationships.length, actions: project.actions.length },
      message: 'Validated preview only; this API does not write storage.', warnings: validation.warnings
    };
  } catch (error) {
    return { valid: false, canApply: false, errors: [error.message], message: 'No storage writes were attempted.' };
  }
}
