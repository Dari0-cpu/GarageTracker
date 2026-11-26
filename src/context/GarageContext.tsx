import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  getAllVehicles,
  removeVehicleRecord,
  saveVehicleRecord,
  updateVehicleKmRecord,
} from '../db/vehiclesRepo';
import type { Vehicle } from '../types/models';
import type { AppSection } from '../types/navigation';
import { loadUIPreferences, saveUIPreferences } from '../utils/storage';

interface GarageContextValue {
  vehicles: Vehicle[];
  selectedVehicle: Vehicle | null;
  loading: boolean;
  error: string | null;
  activeSection: AppSection;
  setActiveSection: (section: AppSection) => void;
  selectVehicle: (id: string) => void;
  saveVehicle: (vehicle: Vehicle) => Promise<Vehicle>;
  updateCurrentKm: (vehicleId: string, newKm: number) => Promise<void>;
  deleteVehicle: (vehicleId: string) => Promise<void>;
  refreshVehicles: () => Promise<void>;
  isVehicleModalOpen: boolean;
  editingVehicle: Vehicle | null;
  openCreateVehicleModal: () => void;
  openEditVehicleModal: (vehicle: Vehicle) => void;
  closeVehicleModal: () => void;
}

const GarageContext = createContext<GarageContextValue | null>(null);

export function GarageProvider({ children }: { children: ReactNode }) {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(
    () => loadUIPreferences().selectedVehicleId
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<AppSection>('vehicle');

  const [isVehicleModalOpen, setIsVehicleModalOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);

  const refreshVehicles = useCallback(async () => {
    try {
      setError(null);
      const list = await getAllVehicles();
      setVehicles(list);

      setSelectedVehicleId((prevId) => {
        const stillExists = prevId && list.some((v) => v.id === prevId);
        const nextId = stillExists ? prevId : (list[0]?.id ?? null);
        saveUIPreferences({ selectedVehicleId: nextId });
        return nextId;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Errore caricamento veicoli');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshVehicles();
  }, [refreshVehicles]);

  const selectVehicle = useCallback((id: string) => {
    setSelectedVehicleId(id);
    saveUIPreferences({ selectedVehicleId: id });
  }, []);

  const saveVehicle = useCallback(async (vehicle: Vehicle): Promise<Vehicle> => {
    const saved = await saveVehicleRecord(vehicle);
    setVehicles((prev) => {
      const exists = prev.some((v) => v.id === saved.id);
      if (exists) {
        return prev.map((v) => (v.id === saved.id ? saved : v));
      }
      return [...prev, saved];
    });
    setSelectedVehicleId(saved.id);
    saveUIPreferences({ selectedVehicleId: saved.id });
    return saved;
  }, []);

  const updateCurrentKm = useCallback(async (vehicleId: string, newKm: number) => {
    const updated = await updateVehicleKmRecord(vehicleId, newKm);
    if (!updated) return;
    setVehicles((prev) => prev.map((v) => (v.id === updated.id ? updated : v)));
  }, []);

  const deleteVehicle = useCallback(async (vehicleId: string) => {
    await removeVehicleRecord(vehicleId);
    setVehicles((prev) => {
      const remaining = prev.filter((v) => v.id !== vehicleId);
      setSelectedVehicleId((current) => {
        if (current !== vehicleId) return current;
        const nextId = remaining[0]?.id ?? null;
        saveUIPreferences({ selectedVehicleId: nextId });
        return nextId;
      });
      return remaining;
    });
  }, []);

  const openCreateVehicleModal = useCallback(() => {
    setEditingVehicle(null);
    setIsVehicleModalOpen(true);
  }, []);

  const openEditVehicleModal = useCallback((vehicle: Vehicle) => {
    setEditingVehicle(vehicle);
    setIsVehicleModalOpen(true);
  }, []);

  const closeVehicleModal = useCallback(() => {
    setIsVehicleModalOpen(false);
    setEditingVehicle(null);
  }, []);

  const selectedVehicle = useMemo(
    () => vehicles.find((v) => v.id === selectedVehicleId) ?? null,
    [vehicles, selectedVehicleId]
  );

  const value = useMemo<GarageContextValue>(
    () => ({
      vehicles,
      selectedVehicle,
      loading,
      error,
      activeSection,
      setActiveSection,
      selectVehicle,
      saveVehicle,
      updateCurrentKm,
      deleteVehicle,
      refreshVehicles,
      isVehicleModalOpen,
      editingVehicle,
      openCreateVehicleModal,
      openEditVehicleModal,
      closeVehicleModal,
    }),
    [
      vehicles,
      selectedVehicle,
      loading,
      error,
      activeSection,
      selectVehicle,
      saveVehicle,
      updateCurrentKm,
      deleteVehicle,
      refreshVehicles,
      isVehicleModalOpen,
      editingVehicle,
      openCreateVehicleModal,
      openEditVehicleModal,
      closeVehicleModal,
    ]
  );

  return <GarageContext.Provider value={value}>{children}</GarageContext.Provider>;
}

export function useGarage(): GarageContextValue {
  const ctx = useContext(GarageContext);
  if (!ctx) {
    throw new Error('useGarage deve essere usato dentro GarageProvider');
  }
  return ctx;
}