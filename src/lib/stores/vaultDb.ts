import type { LegalArtifact, ProjectDocument } from '../types/legal';
import { VAULT_DB_NAME } from './storage';

const DB_VERSION = 1;
const STORE_DOCUMENTS = 'documents';
const STORE_ARTIFACTS = 'artifacts';

// Transparent in-memory fallback when IndexedDB is unavailable (Vitest / jsdom / restricted frames)
const memoryDocuments = new Map<string, ProjectDocument>();
const memoryArtifacts = new Map<string, LegalArtifact>();

let dbPromise: Promise<IDBDatabase | null> | null = null;

function hasIndexedDb(): boolean {
  return typeof indexedDB !== 'undefined' && indexedDB !== null;
}

function openVaultDb(): Promise<IDBDatabase | null> {
  if (!hasIndexedDb()) return Promise.resolve(null);
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve) => {
    try {
      const req = indexedDB.open(VAULT_DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_DOCUMENTS)) {
          const docStore = db.createObjectStore(STORE_DOCUMENTS, { keyPath: 'id' });
          docStore.createIndex('projectId', 'projectId', { unique: false });
        }
        if (!db.objectStoreNames.contains(STORE_ARTIFACTS)) {
          const artStore = db.createObjectStore(STORE_ARTIFACTS, { keyPath: 'id' });
          artStore.createIndex('projectId', 'projectId', { unique: false });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });

  return dbPromise;
}

function clonePlain<T>(val: T): T {
  return JSON.parse(JSON.stringify(val)) as T;
}

export async function putVaultDocument(doc: ProjectDocument): Promise<void> {
  const plain = clonePlain(doc);
  memoryDocuments.set(plain.id, plain);
  const db = await openVaultDb();
  if (!db) return;

  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_DOCUMENTS, 'readwrite');
    tx.objectStore(STORE_DOCUMENTS).put(plain);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Failed to store document in Vault'));
  });
}

export async function getVaultDocument(id: string): Promise<ProjectDocument | null> {
  const db = await openVaultDb();
  if (!db) {
    return memoryDocuments.get(id) ? clonePlain(memoryDocuments.get(id)!) : null;
  }

  return new Promise((resolve) => {
    const tx = db.transaction(STORE_DOCUMENTS, 'readonly');
    const req = tx.objectStore(STORE_DOCUMENTS).get(id);
    req.onsuccess = () => resolve((req.result as ProjectDocument | undefined) ?? null);
    req.onerror = () => resolve(memoryDocuments.get(id) ?? null);
  });
}

export async function listVaultDocumentsByProject(projectId: string): Promise<ProjectDocument[]> {
  const db = await openVaultDb();
  if (!db) {
    return Array.from(memoryDocuments.values())
      .filter((d) => d.projectId === projectId)
      .sort((a, b) => a.batesStart.localeCompare(b.batesStart))
      .map(clonePlain);
  }

  return new Promise((resolve) => {
    const tx = db.transaction(STORE_DOCUMENTS, 'readonly');
    const idx = tx.objectStore(STORE_DOCUMENTS).index('projectId');
    const req = idx.getAll(IDBKeyRange.only(projectId));
    req.onsuccess = () => {
      const list = ((req.result as ProjectDocument[]) ?? []).sort((a, b) =>
        a.batesStart.localeCompare(b.batesStart)
      );
      resolve(list);
    };
    req.onerror = () => resolve([]);
  });
}

export async function listAllVaultDocuments(): Promise<ProjectDocument[]> {
  const db = await openVaultDb();
  if (!db) {
    return Array.from(memoryDocuments.values()).map(clonePlain);
  }

  return new Promise((resolve) => {
    const tx = db.transaction(STORE_DOCUMENTS, 'readonly');
    const req = tx.objectStore(STORE_DOCUMENTS).getAll();
    req.onsuccess = () => resolve((req.result as ProjectDocument[]) ?? []);
    req.onerror = () => resolve([]);
  });
}

export async function deleteVaultDocument(id: string): Promise<void> {
  memoryDocuments.delete(id);
  const db = await openVaultDb();
  if (!db) return;

  await new Promise<void>((resolve) => {
    const tx = db.transaction(STORE_DOCUMENTS, 'readwrite');
    tx.objectStore(STORE_DOCUMENTS).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => resolve();
  });
}

export async function putVaultArtifact(artifact: LegalArtifact): Promise<void> {
  const plain = clonePlain(artifact);
  memoryArtifacts.set(plain.id, plain);
  const db = await openVaultDb();
  if (!db) return;

  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_ARTIFACTS, 'readwrite');
    tx.objectStore(STORE_ARTIFACTS).put(plain);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Failed to store draft artifact'));
  });
}

export async function getVaultArtifact(id: string): Promise<LegalArtifact | null> {
  const db = await openVaultDb();
  if (!db) {
    return memoryArtifacts.get(id) ? clonePlain(memoryArtifacts.get(id)!) : null;
  }

  return new Promise((resolve) => {
    const tx = db.transaction(STORE_ARTIFACTS, 'readonly');
    const req = tx.objectStore(STORE_ARTIFACTS).get(id);
    req.onsuccess = () => resolve((req.result as LegalArtifact | undefined) ?? null);
    req.onerror = () => resolve(memoryArtifacts.get(id) ?? null);
  });
}

export async function listVaultArtifactsByProject(projectId: string): Promise<LegalArtifact[]> {
  const db = await openVaultDb();
  if (!db) {
    return Array.from(memoryArtifacts.values())
      .filter((a) => a.projectId === projectId)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .map(clonePlain);
  }

  return new Promise((resolve) => {
    const tx = db.transaction(STORE_ARTIFACTS, 'readonly');
    const idx = tx.objectStore(STORE_ARTIFACTS).index('projectId');
    const req = idx.getAll(IDBKeyRange.only(projectId));
    req.onsuccess = () => {
      const list = ((req.result as LegalArtifact[]) ?? []).sort((a, b) =>
        b.updatedAt.localeCompare(a.updatedAt)
      );
      resolve(list);
    };
    req.onerror = () => resolve([]);
  });
}

export async function listAllVaultArtifacts(): Promise<LegalArtifact[]> {
  const db = await openVaultDb();
  if (!db) {
    return Array.from(memoryArtifacts.values()).map(clonePlain);
  }

  return new Promise((resolve) => {
    const tx = db.transaction(STORE_ARTIFACTS, 'readonly');
    const req = tx.objectStore(STORE_ARTIFACTS).getAll();
    req.onsuccess = () => resolve((req.result as LegalArtifact[]) ?? []);
    req.onerror = () => resolve([]);
  });
}

export async function deleteVaultArtifact(id: string): Promise<void> {
  memoryArtifacts.delete(id);
  const db = await openVaultDb();
  if (!db) return;

  await new Promise<void>((resolve) => {
    const tx = db.transaction(STORE_ARTIFACTS, 'readwrite');
    tx.objectStore(STORE_ARTIFACTS).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => resolve();
  });
}

export async function deleteProjectVaultData(projectId: string): Promise<void> {
  const [docs, arts] = await Promise.all([
    listVaultDocumentsByProject(projectId),
    listVaultArtifactsByProject(projectId)
  ]);
  await Promise.all([
    ...docs.map((d) => deleteVaultDocument(d.id)),
    ...arts.map((a) => deleteVaultArtifact(a.id))
  ]);
}

export async function clearAllVaultData(): Promise<void> {
  memoryDocuments.clear();
  memoryArtifacts.clear();
  const db = await openVaultDb();
  if (!db) return;

  await new Promise<void>((resolve) => {
    const tx = db.transaction([STORE_DOCUMENTS, STORE_ARTIFACTS], 'readwrite');
    tx.objectStore(STORE_DOCUMENTS).clear();
    tx.objectStore(STORE_ARTIFACTS).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => resolve();
  });
}
