export type UUID = string;
export type VerificationStatus = 'UNVERIFIED' | 'SUPPORTED' | 'VERIFIED' | 'CHALLENGED' | 'DISPUTED' | 'REJECTED' | 'REVIEW_REQUIRED' | 'SUPERSEDED';
export type ProvenanceOrigin = 'USER_INPUT' | 'IMPORTED' | 'EXTERNAL_SOURCE' | 'AI_SUGGESTION' | 'SYSTEM_DERIVED' | 'UNSPECIFIED_LEGACY' | (string & {});
export type KnowledgeKind = 'FACT' | 'ASSUMPTION' | 'PLAN' | 'UNKNOWN' | 'DECISION' | 'REQUIREMENT' | 'CONSTRAINT' | 'RISK' | 'QUESTION' | (string & {});
export type JsonValue = null | boolean | number | string | JsonValue[] | { [key: string]: JsonValue };
export interface Provenance { origin: ProvenanceOrigin; actorType?: 'HUMAN' | 'AI' | 'SYSTEM' | 'IMPORT' | 'TRUSTED_EXTERNAL'; actorId?: string; source?: JsonValue; [key: string]: JsonValue | undefined }
export interface DomainReference { id: string; version?: string; metadata?: Record<string, JsonValue>; [key: string]: unknown }
export interface ProjectIdentity { id: UUID; name: string; description: string; domains: DomainReference[]; objectives: string[]; context: Record<string, JsonValue>; createdAt: string; updatedAt: string; [key: string]: unknown }
export interface DecisionDetails { rationale?: string; alternatives?: string[]; options?: string[]; selectedOption?: string; authority?: { type: 'HUMAN' | 'TRUSTED_EXTERNAL'; id: string }; consequences?: string[]; [key: string]: unknown }
export interface KnowledgeRecord { id: UUID; content: string; kind: KnowledgeKind; verification: { status: VerificationStatus; authority?: { type: 'HUMAN' | 'TRUSTED_EXTERNAL'; id: string }; [key: string]: unknown }; provenance: Provenance; createdAt: string; updatedAt: string; requiresEvidence?: boolean; decision?: DecisionDetails; constraint?: Record<string, unknown>; risk?: Record<string, unknown>; [key: string]: unknown }
export interface Evidence { id: UUID; type: string; source?: JsonValue; description?: string; contentHash?: string; status: 'ACTIVE' | 'WITHDRAWN' | 'INVALIDATED'; statusChangedAt?: string; statusReason?: string; provenance: Provenance; createdAt: string; [key: string]: unknown }
export interface Endpoint { entityType: 'PROJECT' | 'KNOWLEDGE' | 'EVIDENCE' | 'ACTION'; id: UUID }
export interface Relationship { id: UUID; source: Endpoint; target: Endpoint; type: string; description?: string; provenance: Provenance; createdAt: string; validation: 'DRAFT' | 'VALIDATED' | 'REJECTED'; [key: string]: unknown }
export interface ActionItem { id: UUID; title: string; status: string; provenance: Provenance; createdAt: string; updatedAt: string; [key: string]: unknown }
export interface KnowledgeProject { formatId: 'sarcophagus.knowledge-core'; schemaVersion: '1.0.0'; exportedAt: string; project: ProjectIdentity; records: KnowledgeRecord[]; evidence: Evidence[]; relationships: Relationship[]; actions: ActionItem[]; extensions: Record<string, JsonValue>; recovery: { instructions: string; [key: string]: unknown }; [key: string]: unknown }
export declare function createId(source?: Crypto): UUID;
export declare function createProject(input: { name: string; id?: UUID; description?: string; domains?: DomainReference[]; objectives?: string[]; context?: Record<string, JsonValue>; now?: string }): KnowledgeProject;
export declare function createKnowledge(project: KnowledgeProject, input: { content: string; kind: KnowledgeKind; provenance: Provenance; verification?: { status: VerificationStatus; [key: string]: unknown }; id?: UUID; now?: string; [key: string]: unknown }): KnowledgeRecord;
export declare function createEvidence(project: KnowledgeProject, input: { type: string; source?: JsonValue; description?: string; contentHash?: string; provenance: Provenance; id?: UUID; now?: string }): Evidence;
export declare function createRelationship(project: KnowledgeProject, input: { source: Endpoint; target: Endpoint; type: string; description?: string; provenance: Provenance; validation?: 'DRAFT' | 'VALIDATED' | 'REJECTED'; id?: UUID; now?: string }): Relationship;
export declare function validateProject(project: unknown, options?: { registry?: DomainRegistry; maxEntities?: number }): { valid: boolean; errors: string[]; warnings: string[] };
export declare function effectiveVerificationStatus(project: KnowledgeProject, recordId: UUID): VerificationStatus;
export declare function serializeProject(project: KnowledgeProject, options?: { registry?: DomainRegistry }): string;
export declare function restoreProject(json: string, options?: { registry?: DomainRegistry }): KnowledgeProject;
export declare class DomainRegistry { register(definition: { id: string; version: string; validateMetadata?: (metadata: Record<string, JsonValue>) => string[]; relationshipTypes?: { type: string; sourceTypes: string[]; targetTypes: string[] }[] }): { id: string; version: string }; get(id: string): unknown; list(): { id: string; version: string }[]; readonly relationshipTypes: string[]; validateRelationship(type: string, sourceType: string, targetType: string): boolean | null; validateDomain(reference: DomainReference): { valid: boolean; errors: string[]; warnings: string[] } }
export declare function assessQuality(project: KnowledgeProject, options?: { recovery?: Record<string, boolean>; classifications?: { id: string; verificationEligible?: boolean }[] }): Record<string, unknown>;
export declare function generatePortableSarcophagus(project: KnowledgeProject, options?: { registry?: DomainRegistry }): Map<string, string>;
export declare function restorePortableSarcophagus(files: Map<string, string>, options?: { registry?: DomainRegistry }): KnowledgeProject;
export declare function previewPortableSarcophagus(files: Map<string, string>, options?: { registry?: DomainRegistry }): { valid: boolean; canApply: false; [key: string]: unknown };
export declare function graphEdges(project: KnowledgeProject, options?: { registry?: DomainRegistry }): { id: UUID; source: Endpoint; target: Endpoint; type: string }[];
export declare const PORTABLE_FILES: readonly string[];
export declare const ARCHIVE_LIMITS: { archiveBytes: number; entryBytes: number; totalBytes: number; entries: number };
export declare function inspectPortableZip(input: ArrayBuffer | Uint8Array, limits?: typeof ARCHIVE_LIMITS): { entries: { name: string; method: number; crc32: number; compressedSize: number; uncompressedSize: number }[]; totalUncompressed: number };
export declare function createPortableZip(project: KnowledgeProject, JSZip: unknown, options?: { outputType?: 'blob' | 'uint8array' | 'arraybuffer'; registry?: DomainRegistry }): Promise<Blob | Uint8Array | ArrayBuffer>;
export declare function parsePortableZip(input: Blob | ArrayBuffer | Uint8Array, JSZip: unknown, options?: { registry?: DomainRegistry; limits?: typeof ARCHIVE_LIMITS }): Promise<{ files: Map<string, string>; project: KnowledgeProject; preview: Record<string, unknown>; inspection: ReturnType<typeof inspectPortableZip> }>;
export declare const WORKSPACE_DB_NAME: string;
export declare const WORKSPACE_DB_VERSION: number;
export interface WorkspaceProjectRow { id: UUID; data: KnowledgeProject; revision: number; archivedAt: string | null; updatedAt: string; backupId?: UUID }
export declare class IndexedDbWorkspace {
  constructor(options?: { indexedDB?: IDBFactory; registry?: DomainRegistry | ((project: KnowledgeProject) => DomainRegistry); databaseName?: string });
  readonly databaseName: string;
  open(): Promise<IDBDatabase>;
  create(project: KnowledgeProject): Promise<WorkspaceProjectRow>;
  save(project: KnowledgeProject, options: { expectedRevision: number }): Promise<WorkspaceProjectRow>;
  load(id: UUID, options?: { includeArchived?: boolean }): Promise<WorkspaceProjectRow | null>;
  list(options?: { includeArchived?: boolean }): Promise<WorkspaceProjectRow[]>;
  archive(id: UUID, expectedRevision: number): Promise<WorkspaceProjectRow>;
  restoreArchived(id: UUID, expectedRevision: number): Promise<WorkspaceProjectRow>;
  exportBackup(): Promise<string>;
  previewBackup(json: string): Promise<Record<string, unknown>>;
  restoreBackup(json: string): Promise<number>;
  applyImport(project: KnowledgeProject, options?: { replace?: boolean; expectedRevision?: number }): Promise<WorkspaceProjectRow>;
  listBackups(projectId?: UUID): Promise<Record<string, unknown>[]>;
  rollbackImport(backupId: UUID, options: { expectedRevision: number }): Promise<WorkspaceProjectRow>;
}
