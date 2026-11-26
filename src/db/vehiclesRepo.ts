import { deleteVehicleCascade, getDB } from './database';
import type { Vehicle, VehicleTechnicalSpecs } from '../types/models';

export function createEmptyTechnicalSpecs(): VehicleTechnicalSpecs {
  return {
    oilType: '',
    oilViscosity: '',
    oilBrandModel: '',
    oilQuantity: '',
    oilFilter: '',
    airFilter: '',
    cabinFilter: '',
    fuelFilter: '',
    tireSize: '',
    tirePressure: '',
    coolantType: '',
    brakeFluidType: '',
    customFields: [],
  };
}

export async function getAllVehicles(): Promise<Vehicle[]> {
  const db = await getDB();
  const list = await db.getAll('vehicles');
  return list.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export async function getVehicleById(id: string): Promise<Vehicle | undefined> {
  const db = await getDB();
  return db.get('vehicles', id);
}

export async function saveVehicleRecord(vehicle: Vehicle): Promise<Vehicle> {
  const db = await getDB();
  const normalized: Vehicle = {
    ...vehicle,
    plate: vehicle.plate.trim().toUpperCase(),
    currentKm: Math.max(0, Math.round(vehicle.currentKm)),
    updatedAt: new Date().toISOString(),
  };
  await db.put('vehicles', normalized);
  return normalized;
}

export async function updateVehicleKmRecord(
  vehicleId: string,
  newKm: number
): Promise<Vehicle | null> {
  const db = await getDB();
  const existing = await db.get('vehicles', vehicleId);
  if (!existing) return null;

  const updated: Vehicle = {
    ...existing,
    currentKm: Math.max(0, Math.round(newKm)),
    updatedAt: new Date().toISOString(),
  };
  await db.put('vehicles', updated);
  return updated;
}

export async function removeVehicleRecord(vehicleId: string): Promise<void> {
  await deleteVehicleCascade(vehicleId);
}