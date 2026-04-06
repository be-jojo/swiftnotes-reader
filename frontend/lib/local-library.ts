import { openDB } from 'idb';
import type { DBSchema, IDBPDatabase } from 'idb';
import type { DocumentRecord } from './types';

type SwiftNotesDB = DBSchema & {
  documents: {
    key: string;
    value: DocumentRecord;
  };
};

let dbPromise: Promise<IDBPDatabase<SwiftNotesDB>> | null = null;

function getDb() {
  if (!dbPromise) {
    dbPromise = openDB<SwiftNotesDB>('swiftnotes-reader-db', 1, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('documents')) {
          db.createObjectStore('documents', { keyPath: 'id' });
        }
      },
    });
  }

  return dbPromise;
}

export async function listStoredDocuments() {
  const db = await getDb();
  const documents = await db.getAll('documents');
  return documents.sort(
    (left, right) => new Date(right.updatedAt).getTime() - new Date(left.updatedAt).getTime(),
  );
}

export async function upsertStoredDocument(document: DocumentRecord) {
  const db = await getDb();
  await db.put('documents', document);
}
