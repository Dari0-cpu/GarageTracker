import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type {
  AttachmentRecord,
  Checklist,
  Deadline,
  Expense,
  FuelLog,
  MaintenanceLog,
  MaintenancePlan,
  Vehicle,
} from '../types/models';

export const DB_NAME = 'garage-tracker-db';
export const DB_VERSION = 1;

export interface GarageDBSchema extends DBSchema {
  vehicles: {
    key: string;
    value: Vehicle;
    indexes: { 'by-updated': string };
  };
  maintenancePlans: {
    key: string;
    value: MaintenancePlan;
    indexes: { 'by-vehicle': string };
  };
  maintenanceLogs: {
    key: string;
    value: MaintenanceLog;
    indexes: { 'by-vehicle': string; 'by-date': string };
  };
  deadlines: {
    key: string;
    value: Deadline;
    indexes: { 'by-vehicle': string; 'by-due-date': string };
  };
  fuelLogs: {
    key: string;
    value: FuelLog;
    indexes: { 'by-vehicle': string; 'by-date': string };
  };
  expenses: {
    key: string;
    value: Expense;
    indexes: { 'by-vehicle': string; 'by-date': string };
  };
  checklists: {
    key: string;
    value: Checklist;
    indexes: { 'by-vehicle': string };
  };
  attachments: {
    key: string;
    value: AttachmentRecord;
    indexes: { 'by-vehicle': string; 'by-parent': string };
  };
}

export type GarageStoreName =
  | 'vehicles'
  | 'maintenancePlans'
  | 'maintenanceLogs'
  | 'deadlines'
  | 'fuelLogs'
  | 'expenses'
  | 'checklists'
  | 'attachments';

export type VehicleScopedStoreName =
  | 'maintenancePlans'
  | 'maintenanceLogs'
  | 'deadlines'
  | 'fuelLogs'
  | 'expenses'
  | 'checklists'
  | 'attachments';

const ALL_STORES = [
  'vehicles',
  'maintenancePlans',
  'maintenanceLogs',
  'deadlines',
  'fuelLogs',
  'expenses',
  'checklists',
  'attachments',
] as const satisfies readonly GarageStoreName[];

const VEHICLE_SCOPED_STORES = [
  'maintenancePlans',
  'maintenanceLogs',
  'deadlines',
  'fuelLogs',
  'expenses',
  'checklists',
  'attachments',
] as const satisfies readonly VehicleScopedStoreName[];

let dbPromise: Promise<IDBPDatabase<GarageDBSchema>> | null = null;

export function getDB(): Promise<IDBPDatabase<GarageDBSchema>> {
  if (!dbPromise) {
    dbPromise = openDB<GarageDBSchema>(DB_NAME, DB_VERSION, {
      upgrade(db, oldVersion) {
        // Migrazione v1: creazione sicura senza mai eliminare store esistenti
        if (oldVersion < 1) {
          if (!db.objectStoreNames.contains('vehicles')) {
            const store = db.createObjectStore('vehicles', { keyPath: 'id' });
            store.createIndex('by-updated', 'updatedAt');
          }

          if (!db.objectStoreNames.contains('maintenancePlans')) {
            const store = db.createObjectStore('maintenancePlans', { keyPath: 'id' });
            store.createIndex('by-vehicle', 'vehicleId');
          }

          if (!db.objectStoreNames.contains('maintenanceLogs')) {
            const store = db.createObjectStore('maintenanceLogs', { keyPath: 'id' });
            store.createIndex('by-vehicle', 'vehicleId');
            store.createIndex('by-date', 'date');
          }

          if (!db.objectStoreNames.contains('deadlines')) {
            const store = db.createObjectStore('deadlines', { keyPath: 'id' });
            store.createIndex('by-vehicle', 'vehicleId');
            store.createIndex('by-due-date', 'dueDate');
          }

          if (!db.objectStoreNames.contains('fuelLogs')) {
            const store = db.createObjectStore('fuelLogs', { keyPath: 'id' });
            store.createIndex('by-vehicle', 'vehicleId');
            store.createIndex('by-date', 'date');
          }

          if (!db.objectStoreNames.contains('expenses')) {
            const store = db.createObjectStore('expenses', { keyPath: 'id' });
            store.createIndex('by-vehicle', 'vehicleId');
            store.createIndex('by-date', 'date');
          }

          if (!db.objectStoreNames.contains('checklists')) {
            const store = db.createObjectStore('checklists', { keyPath: 'id' });
            store.createIndex('by-vehicle', 'vehicleId');
          }

          if (!db.objectStoreNames.contains('attachments')) {
            const store = db.createObjectStore('attachments', { keyPath: 'id' });
            store.createIndex('by-vehicle', 'vehicleId');
            store.createIndex('by-parent', 'parentId');
          }
        }
      },
      blocked() {
        console.warn('Database bloccato da un’altra scheda aperta di Garage Tracker.');
      },
      terminated() {
        dbPromise = null;
      },
    });
  }
  return dbPromise;
}

export async function getAllByVehicle<S extends VehicleScopedStoreName>(
  storeName: S,
  vehicleId: string
): Promise<GarageDBSchema[S]['value'][]> {
  const db = await getDB();
  // @ts-expect-error — IDBKeyRange / indice generico su schema idb con tipo generico S
  return db.getAllFromIndex(storeName, 'by-vehicle', vehicleId);
}

export async function deleteVehicleCascade(vehicleId: string): Promise<void> {
  const db = await getDB();
  const tx = db.transaction(['vehicles', ...VEHICLE_SCOPED_STORES], 'readwrite');

  for (const storeName of VEHICLE_SCOPED_STORES) {
    const index = tx.objectStore(storeName).index('by-vehicle');
    let cursor = await index.openKeyCursor(vehicleId);
    while (cursor) {
      await tx.objectStore(storeName).delete(cursor.primaryKey);
      cursor = await cursor.continue();
    }
  }

  await tx.objectStore('vehicles').delete(vehicleId);
  await tx.done;
}

export async function clearAllDatabaseData(): Promise<void> {
  const db = await getDB();
  const tx = db.transaction(ALL_STORES, 'readwrite');
  for (const storeName of ALL_STORES) {
    await tx.objectStore(storeName).clear();
  }
  await tx.done;
}

export interface StorageStats {
  usageBytes: number;
  quotaBytes: number;
  storeCounts: Record<string, number>;
}

export async function getStorageStats(): Promise<StorageStats> {
  const db = await getDB();
  const storeCounts: Record<string, number> = {};

  for (const storeName of ALL_STORES) {
    if (db.objectStoreNames.contains(storeName)) {
      storeCounts[storeName] = await db.count(storeName);
    }
  }

  let usageBytes = 0;
  let quotaBytes = 0;

  if (navigator.storage && typeof navigator.storage.estimate === 'function') {
    const estimate = await navigator.storage.estimate();
    usageBytes = estimate.usage ?? 0;
    quotaBytes = estimate.quota ?? 0;
  }

  return { usageBytes, quotaBytes, storeCounts };
}