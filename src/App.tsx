import { GarageProvider, useGarage } from './context/GarageContext';
import { TopBar } from './components/layout/TopBar';
import { BottomNav } from './components/layout/BottomNav';
import { VehicleDetailView } from './components/vehicles/VehicleDetailView';
import { VehicleFormModal } from './components/vehicles/VehicleFormModal';
import type { AppSection } from './types/navigation';

const UPCOMING_SECTIONS: Record<
  Exclude<AppSection, 'vehicle'>,
  { title: string; phase: string; description: string }
> = {
  dashboard: {
    title: 'Dashboard & Modello 3D',
    phase: 'Fase 3',
    description:
      'Panoramica stato veicolo, modello 3D interattivo colorato in base alla scheda e prossimi controlli.',
  },
  maintenance: {
    title: 'Manutenzione programmata',
    phase: 'Fase 4',
    description:
      'Interventi programmati, calcolo automatico prossime scadenze chilometriche/temporali e controlli orientativi.',
  },
  deadlines: {
    title: 'Scadenze amministrative',
    phase: 'Fase 5',
    description:
      'Revisione, assicurazione, bollo e scadenze personalizzate con conto alla rovescia e rinnovi.',
  },
  fuel: {
    title: 'Rifornimenti e consumi',
    phase: 'Fase 6',
    description:
      'Registro rifornimenti, calcolo consumi reali pieno-su-pieno (km/l e l/100km) e grafici.',
  },
  expenses: {
    title: 'Spese del veicolo',
    phase: 'Fase 7',
    description:
      'Riepilogo costi mensili, annuali, per categoria e costo medio al chilometro.',
  },
  checklists: {
    title: 'Checklist e fotografie',
    phase: 'Fase 8',
    description:
      'Checklist viaggio, manutenzione ordinaria, detailing e allegati fotografici salvati come Blob in IndexedDB.',
  },
  history: {
    title: 'Storico interventi',
    phase: 'Fase 4',
    description:
      'Registro cronologico filtrabile per categoria, data, chilometraggio e costo.',
  },
  settings: {
    title: 'Impostazioni, temi e backup',
    phase: 'Fasi 10–11',
    description:
      'Temi Dark/Light/Auto, personalizzazione colori e sfondi, spazio occupato e backup/ripristino JSON.',
  },
};

function GarageAppContent() {
  const {
    loading,
    error,
    activeSection,
    selectedVehicle,
    isVehicleModalOpen,
    editingVehicle,
    closeVehicleModal,
    saveVehicle,
  } = useGarage();

  return (
    <div className="app-layout">
      <TopBar />

      <main className="app-main">
        {loading ? (
          <section className="card">
            <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
              Caricamento garage locale...
            </p>
          </section>
        ) : error ? (
          <section className="card">
            <p style={{ margin: 0, color: 'var(--status-danger)' }}>{error}</p>
          </section>
        ) : activeSection === 'vehicle' ? (
          <VehicleDetailView />
        ) : (
          <section className="card upcoming-card">
            <span className="badge">{UPCOMING_SECTIONS[activeSection].phase}</span>
            <h2 style={{ margin: '12px 0 6px' }}>
              {UPCOMING_SECTIONS[activeSection].title}
            </h2>
            <p style={{ margin: 0, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              {UPCOMING_SECTIONS[activeSection].description}
            </p>
            {selectedVehicle && (
              <div className="upcoming-context">
                Veicolo attivo: <strong>{selectedVehicle.name}</strong> (
                {selectedVehicle.currentKm.toLocaleString('it-IT')} km)
              </div>
            )}
          </section>
        )}
      </main>

      <BottomNav />

      <VehicleFormModal
        isOpen={isVehicleModalOpen}
        initialVehicle={editingVehicle}
        onClose={closeVehicleModal}
        onSave={async (vehicle) => {
          await saveVehicle(vehicle);
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <GarageProvider>
      <GarageAppContent />
    </GarageProvider>
  );
}