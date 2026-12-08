import { createId } from '../core.mjs';

export const EXAMPLE_DOMAINS = Object.freeze([
  { id: 'research.scientific', version: '1.0.0', validateMetadata: x => typeof x.methodology === 'string' ? [] : ['methodology is required'] },
  { id: 'business.project', version: '1.0.0', validateMetadata: x => typeof x.market !== 'string' ? ['market must be text'] : [] },
  { id: 'software.engineering', version: '1.0.0', validateMetadata: x => typeof x.repository !== 'string' ? ['repository must be text'] : [] },
  { id: 'education.course', version: '1.0.0', validateMetadata: x => !Array.isArray(x.learners) ? ['learners must be an array'] : [] },
  { id: 'personal.project', version: '1.0.0', validateMetadata: x => typeof x.ownerGoal !== 'string' ? ['ownerGoal must be text'] : [] }
]);

export const DOMAIN_PROJECT_FIXTURES = Object.freeze([
  { name: 'River sample study', domain: { id: 'research.scientific', version: '1.0.0', metadata: { methodology: 'Repeated water sampling', fieldSite: 'North reach' } }, objective: 'Compare seasonal samples' },
  { name: 'Community bakery launch', domain: { id: 'business.project', version: '1.0.0', metadata: { market: 'Local retail', priceBand: 'mid' } }, objective: 'Validate a small launch plan' },
  { name: 'Offline notes engine', domain: { id: 'software.engineering', version: '1.0.0', metadata: { repository: 'local-only-fixture', language: 'JavaScript' } }, objective: 'Preserve notes without network access' },
  { name: 'Introductory astronomy course', domain: { id: 'education.course', version: '1.0.0', metadata: { learners: ['beginner adults'], durationWeeks: 6 } }, objective: 'Teach basic observational astronomy' },
  { name: 'Balcony garden', domain: { id: 'personal.project', version: '1.0.0', metadata: { ownerGoal: 'Grow herbs at home', climate: 'temperate' } }, objective: 'Grow three culinary herbs' },
  { name: 'Unassigned project', domain: null, objective: 'Start without choosing a domain' }
]);

export const ACTION_FIXTURES = Object.freeze([
  { title: 'Collect seasonal water samples', description: 'Sample the north reach every two weeks and log conditions.', dueAt: '2026-03-15', status: 'OPEN' },
  { title: 'Publish methodology note', description: 'Document the sampling protocol for reviewers.', dueAt: null, status: 'DONE' },
  { title: 'Confirm archive restore path', description: 'Verify a backup restores into an empty workspace.', dueAt: '2026-04-01', status: 'OPEN' }
]);

export function applyActionFixture(project, fixture, { id = createId(), now = new Date().toISOString(), provenance = { origin: 'USER_INPUT', actorType: 'HUMAN', actorId: 'fixture' } } = {}) {
  const action = { id, title: fixture.title, description: fixture.description ?? '', dueAt: fixture.dueAt ?? null, status: fixture.status, provenance, createdAt: now, updatedAt: now };
  project.actions.push(action);
  project.project.updatedAt = now;
  return action;
}
