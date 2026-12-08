import { generatePortableSarcophagus, restorePortableSarcophagus, previewPortableSarcophagus } from './portable.mjs';

export const PORTABLE_FILES = Object.freeze(['KNOWLEDGE_CORE.json', 'SHORT_CAPSULE.md', 'FULL_SARCOPHAGUS.md', 'README.txt']);
export const ARCHIVE_LIMITS = Object.freeze({ archiveBytes: 50 * 1024 * 1024, entryBytes: 12 * 1024 * 1024, totalBytes: 24 * 1024 * 1024, entries: 4 });

const zipError = message => new Error(`Unsafe or invalid ZIP: ${message}`);

export function inspectPortableZip(input, limits = ARCHIVE_LIMITS) {
  const bytes = input instanceof Uint8Array ? input : input instanceof ArrayBuffer ? new Uint8Array(input) : ArrayBuffer.isView(input) ? new Uint8Array(input.buffer, input.byteOffset, input.byteLength) : null;
  if (!bytes) throw zipError('input must be binary data');
  if (bytes.byteLength > limits.archiveBytes) throw zipError('archive size limit exceeded');
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const min = Math.max(0, bytes.byteLength - 65_557);
  let eocd = -1;
  for (let i = bytes.byteLength - 22; i >= min; i--) if (view.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0 || eocd + 22 > bytes.byteLength) throw zipError('end-of-central-directory record not found');
  const disk = view.getUint16(eocd + 4, true), centralDisk = view.getUint16(eocd + 6, true);
  const diskEntries = view.getUint16(eocd + 8, true), entryCount = view.getUint16(eocd + 10, true);
  const centralSize = view.getUint32(eocd + 12, true), centralOffset = view.getUint32(eocd + 16, true);
  const commentLength = view.getUint16(eocd + 20, true);
  if (disk !== 0 || centralDisk !== 0 || diskEntries !== entryCount) throw zipError('multi-disk archives are unsupported');
  if (entryCount === 0xffff || centralSize === 0xffffffff || centralOffset === 0xffffffff) throw zipError('ZIP64 archives are unsupported');
  if (entryCount !== limits.entries) throw zipError(`expected exactly ${limits.entries} entries`);
  if (eocd + 22 + commentLength !== bytes.byteLength) throw zipError('trailing or truncated archive data');
  if (centralOffset + centralSize > eocd || centralOffset > bytes.byteLength) throw zipError('invalid central directory range');
  const decoder = new TextDecoder('utf-8', { fatal: true });
  const seen = new Set(), entries = [], localRanges = [];
  let cursor = centralOffset, totalUncompressed = 0;
  for (let index = 0; index < entryCount; index++) {
    if (cursor + 46 > centralOffset + centralSize || view.getUint32(cursor, true) !== 0x02014b50) throw zipError('malformed central directory entry');
    const flags = view.getUint16(cursor + 8, true), method = view.getUint16(cursor + 10, true);
    const crc32 = view.getUint32(cursor + 16, true), compressedSize = view.getUint32(cursor + 20, true), uncompressedSize = view.getUint32(cursor + 24, true);
    const nameLength = view.getUint16(cursor + 28, true), extraLength = view.getUint16(cursor + 30, true), fileCommentLength = view.getUint16(cursor + 32, true);
    const localOffset = view.getUint32(cursor + 42, true);
    const recordEnd = cursor + 46 + nameLength + extraLength + fileCommentLength;
    if (recordEnd > centralOffset + centralSize) throw zipError('central directory entry exceeds bounds');
    if (flags & 0x41) throw zipError('encrypted entries are unsupported');
    if (flags & ~0x080e) throw zipError('entry uses unsupported general-purpose flags');
    if (![0, 8].includes(method)) throw zipError(`compression method ${method} is unsupported`);
    if (uncompressedSize > limits.entryBytes) throw zipError('entry size limit exceeded');
    totalUncompressed += uncompressedSize;
    if (totalUncompressed > limits.totalBytes) throw zipError('total uncompressed size limit exceeded');
    let name;
    try { name = decoder.decode(bytes.subarray(cursor + 46, cursor + 46 + nameLength)); }
    catch { throw zipError('entry name is not valid UTF-8'); }
    if (!PORTABLE_FILES.includes(name) || name.includes('/') || name.includes('\\') || name === '.' || name === '..') throw zipError(`unexpected archive path: ${name}`);
    if (seen.has(name)) throw zipError(`duplicate archive entry: ${name}`);
    seen.add(name);
    entries.push({ name, method, crc32, compressedSize, uncompressedSize, localOffset, flags });
    cursor = recordEnd;
  }
  if (cursor !== centralOffset + centralSize) throw zipError('central directory size mismatch');
  for (const entry of entries) {
    const { name, localOffset, flags, method, compressedSize } = entry;
    if (localOffset + 30 > centralOffset || view.getUint32(localOffset, true) !== 0x04034b50) throw zipError(`invalid local header: ${name}`);
    const localFlags = view.getUint16(localOffset + 6, true), localMethod = view.getUint16(localOffset + 8, true);
    const localCrc = view.getUint32(localOffset + 14, true), localCompressedSize = view.getUint32(localOffset + 18, true), localUncompressedSize = view.getUint32(localOffset + 22, true);
    const localNameLength = view.getUint16(localOffset + 26, true), localExtraLength = view.getUint16(localOffset + 28, true);
    const dataStart = localOffset + 30 + localNameLength + localExtraLength, dataEnd = dataStart + compressedSize;
    if (localFlags !== flags || localMethod !== method || dataEnd > centralOffset) throw zipError(`local/central metadata mismatch: ${name}`);
    if (!(flags & 8) && (localCrc !== entry.crc32 || localCompressedSize !== compressedSize || localUncompressedSize !== entry.uncompressedSize)) throw zipError(`local/central sizes or CRC mismatch: ${name}`);
    let localName;
    try { localName = decoder.decode(bytes.subarray(localOffset + 30, localOffset + 30 + localNameLength)); }
    catch { throw zipError(`invalid local filename: ${name}`); }
    if (localName !== name) throw zipError(`local/central filename mismatch: ${name}`);
    let localEnd = dataEnd;
    if (flags & 8) {
      if (localEnd + 12 > centralOffset) throw zipError(`truncated data descriptor: ${name}`);
      if (view.getUint32(localEnd, true) === 0x08074b50) localEnd += 4;
      if (localEnd + 12 > centralOffset || view.getUint32(localEnd, true) !== entry.crc32 || view.getUint32(localEnd + 4, true) !== compressedSize || view.getUint32(localEnd + 8, true) !== entry.uncompressedSize) throw zipError(`invalid data descriptor: ${name}`);
      localEnd += 12;
    }
    localRanges.push([localOffset, localEnd, name]);
  }
  localRanges.sort((a, b) => a[0] - b[0]);
  if (localRanges.length && localRanges[0][0] !== 0) throw zipError('unexpected data before the first local entry');
  for (let i = 1; i < localRanges.length; i++) if (localRanges[i][0] !== localRanges[i - 1][1]) throw zipError('overlapping entries or unrecognized data between local entries');
  if (localRanges.at(-1)?.[1] !== centralOffset) throw zipError('unrecognized data before the central directory');
  if (seen.size !== PORTABLE_FILES.length || PORTABLE_FILES.some(name => !seen.has(name))) throw zipError('required package files are missing');
  return { entries, totalUncompressed };
}

export async function createPortableZip(project, JSZip, { outputType = 'blob', ...options } = {}) {
  if (typeof JSZip !== 'function') throw new Error('Local JSZip 3.10.1 is unavailable');
  const files = generatePortableSarcophagus(project, options);
  const zip = new JSZip();
  let totalBytes = 0;
  for (const name of PORTABLE_FILES) {
    const content = files.get(name);
    if (typeof content !== 'string') throw new Error(`Generated package is missing ${name}`);
    const byteLength = new TextEncoder().encode(content).byteLength;
    if (byteLength > ARCHIVE_LIMITS.entryBytes) throw new Error(`Generated file exceeds the ${ARCHIVE_LIMITS.entryBytes}-byte limit: ${name}`);
    totalBytes += byteLength;
    if (totalBytes > ARCHIVE_LIMITS.totalBytes) throw new Error(`Generated package exceeds the ${ARCHIVE_LIMITS.totalBytes}-byte uncompressed limit`);
    zip.file(name, content, { date: new Date(project.exportedAt), createFolders: false });
  }
  const archive = await zip.generateAsync({ type: outputType, mimeType: 'application/zip', compression: 'DEFLATE', compressionOptions: { level: 6 }, platform: 'DOS' });
  const archiveBytes = archive instanceof Blob ? archive.size : archive.byteLength;
  if (archiveBytes > ARCHIVE_LIMITS.archiveBytes) throw new Error(`Generated ZIP exceeds the ${ARCHIVE_LIMITS.archiveBytes}-byte limit`);
  return archive;
}

export async function parsePortableZip(input, JSZip, options = {}) {
  if (typeof JSZip?.loadAsync !== 'function') throw new Error('Local JSZip 3.10.1 is unavailable');
  if (!(input instanceof Uint8Array) && !(input instanceof ArrayBuffer) && typeof input?.arrayBuffer !== 'function') throw zipError('input must be a File, Blob, ArrayBuffer or Uint8Array');
  const bytes = input instanceof Uint8Array ? input : input instanceof ArrayBuffer ? new Uint8Array(input) : new Uint8Array(await input.arrayBuffer());
  const inspection = inspectPortableZip(bytes, options.limits ?? ARCHIVE_LIMITS);
  const zip = await JSZip.loadAsync(bytes, { checkCRC32: false, createFolders: false });
  const names = Object.keys(zip.files);
  if (names.length !== inspection.entries.length) throw zipError('parsed entry count differs from central directory');
  const files = new Map();
  for (const entry of inspection.entries) {
    const file = zip.files[entry.name];
    if (!file || file.dir) throw zipError(`missing regular file: ${entry.name}`);
    if (file._data?.uncompressedSize > (options.limits ?? ARCHIVE_LIMITS).entryBytes) throw zipError(`entry size limit exceeded: ${entry.name}`);
    const raw = await readEntryLimited(file, entry, (options.limits ?? ARCHIVE_LIMITS).entryBytes);
    const content = new TextDecoder('utf-8', { fatal: true }).decode(raw);
    files.set(entry.name, content);
  }
  const preview = previewPortableSarcophagus(files, options);
  if (!preview.valid) throw new Error(`Invalid portable package: ${preview.errors.join('; ')}`);
  const project = restorePortableSarcophagus(files, options);
  return { files, project, preview, inspection };
}

function readEntryLimited(file, entry, maxBytes) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0, settled = false;
    const worker = file.internalStream('uint8array');
    worker.on('data', chunk => {
      if (settled) return;
      size += chunk.byteLength;
      if (size > maxBytes) {
        settled = true; worker.pause(); worker.cancel(); reject(zipError(`inflated entry exceeds size limit: ${entry.name}`)); return;
      }
      chunks.push(chunk);
    });
    worker.on('error', error => { if (!settled) { settled = true; reject(zipError(`cannot decompress ${entry.name}: ${error.message}`)); } });
    worker.on('end', () => {
      if (settled) return;
      settled = true;
      const output = new Uint8Array(size); let offset = 0;
      for (const chunk of chunks) { output.set(chunk, offset); offset += chunk.byteLength; }
      if (output.byteLength !== entry.uncompressedSize) return reject(zipError(`uncompressed size mismatch: ${entry.name}`));
      if (crc32(output) !== entry.crc32) return reject(zipError(`CRC32 mismatch: ${entry.name}`));
      resolve(output);
    });
    worker.resume();
  });
}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1); table[n] = c >>> 0; }
  return table;
})();
function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}
