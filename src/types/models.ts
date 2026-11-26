export type FuelType =
  | 'benzina'
  | 'diesel'
  | 'gpl'
  | 'metano'
  | 'ibrida'
  | 'elettrica'
  | 'altro';

export type TransmissionType = 'manuale' | 'automatico';

export type VehicleBodyType = 'berlina' | 'suv' | 'furgone';

export interface CustomSpecField {
  id: string;
  label: string;
  value: string;
}

export interface VehicleTechnicalSpecs {
  oilType: string;
  oilViscosity: string;
  oilBrandModel: string;
  oilQuantity: string;
  oilFilter: string;
  airFilter: string;
  cabinFilter: string;
  fuelFilter: string;
  tireSize: string;
  tirePressure: string;
  coolantType: string;
  brakeFluidType: string;
  customFields: CustomSpecField[];
}

export interface Vehicle {
  id: string;
  name: string;
  brand: string;
  model: string;
  trim: string;
  year: number;
  plate: string;
  fuelType: FuelType;
  displacement: string;
  power: string;
  transmission: TransmissionType;
  currentKm: number;
  purchaseDate: string;
  color: string; // Hex es. #3b82f6
  bodyType: VehicleBodyType;
  specs: VehicleTechnicalSpecs;
  createdAt: string;
  updatedAt: string;
}

export type MaintenanceCategory =
  | 'olio_motore'
  | 'filtro_olio'
  | 'filtro_aria'
  | 'filtro_abitacolo'
  | 'filtro_carburante'
  | 'candele'
  | 'cinghia_distribuzione'
  | 'catena_distribuzione'
  | 'liquido_refrigerante'
  | 'liquido_freni'
  | 'pastiglie_freni'
  | 'dischi_freni'
  | 'pneumatici'
  | 'batteria'
  | 'ammortizzatori'
  | 'frizione'
  | 'climatizzazione'
  | 'altro';

export interface MaintenancePlan {
  id: string;
  vehicleId: string;
  category: MaintenanceCategory;
  name: string;
  lastDate?: string;
  lastKm?: number;
  intervalKm?: number;
  intervalMonths?: number;
  nextDueDate?: string;
  nextDueKm?: number;
  estimatedCost?: number;
  workshop?: string;
  notes?: string;
  enabled: boolean;
  isGenericSuggestion: boolean;
  updatedAt: string;
}

export interface MaintenanceLog {
  id: string;
  vehicleId: string;
  planId?: string;
  category: MaintenanceCategory;
  description: string;
  date: string;
  km: number;
  partsCost: number;
  laborCost: number;
  totalCost: number;
  workshop: string;
  productsUsed: string;
  partsUsed: string;
  notes: string;
  attachmentIds: string[];
  createdAt: string;
}

export type DeadlineType = 'revisione' | 'assicurazione' | 'bollo' | 'altro';

export interface Deadline {
  id: string;
  vehicleId: string;
  type: DeadlineType;
  name: string;
  dueDate: string;
  cost: number;
  notes: string;
  attachmentIds: string[];
  completed: boolean;
  updatedAt: string;
}

export interface FuelLog {
  id: string;
  vehicleId: string;
  date: string;
  km: number;
  liters: number;
  pricePerLiter: number;
  totalCost: number;
  fuelType: FuelType;
  station: string;
  isFullTank: boolean;
  notes: string;
  createdAt: string;
}

export type ExpenseCategory =
  | 'carburante'
  | 'manutenzione'
  | 'ricambi'
  | 'assicurazione'
  | 'bollo'
  | 'revisione'
  | 'pneumatici'
  | 'lavaggio_detailing'
  | 'altro';

export interface Expense {
  id: string;
  vehicleId: string;
  category: ExpenseCategory;
  description: string;
  date: string;
  amount: number;
  km?: number;
  sourceType?: 'manual' | 'maintenance' | 'fuel' | 'deadline';
  sourceId?: string;
  notes: string;
  createdAt: string;
}

export interface ChecklistItem {
  id: string;
  label: string;
  checked: boolean;
}

export interface Checklist {
  id: string;
  vehicleId: string;
  title: string;
  type: 'viaggio' | 'ordinaria' | 'detailing' | 'personalizzata';
  items: ChecklistItem[];
  lastCompletedDate?: string;
  attachmentIds: string[];
  updatedAt: string;
}

export type AttachmentParentType =
  | 'maintenance_log'
  | 'maintenance_plan'
  | 'deadline'
  | 'checklist'
  | 'vehicle';

export interface AttachmentRecord {
  id: string;
  vehicleId: string;
  parentType: AttachmentParentType;
  parentId: string;
  fileName: string;
  mimeType: string;
  size: number;
  blob: Blob;
  createdAt: string;
}

export type ThemeMode = 'dark' | 'light' | 'auto';
export type CardStyle = 'elevated' | 'bordered' | 'glass';
export type BackgroundPreset = 'obsidian' | 'carbon' | 'midnight' | 'slate';

export interface UIPreferences {
  theme: ThemeMode;
  accentPrimary: string;
  accentSecondary: string;
  appBackground: BackgroundPreset;
  dashboardBackground: BackgroundPreset;
  cardStyle: CardStyle;
  selectedVehicleId: string | null;
}