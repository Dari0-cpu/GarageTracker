import { useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  Car,
  Disc,
  Droplets,
  Edit3,
  Gauge,
  Plus,
  Sliders,
  Trash2,
} from 'lucide-react';
import { useGarage } from '../../context/GarageContext';
import type { FuelType, VehicleBodyType } from '../../types/models';

const FUEL_LABELS: Record<FuelType, string> = {
  benzina: 'Benzina',
  diesel: 'Diesel',
  gpl: 'GPL',
  metano: 'Metano',
  ibrida: 'Ibrida',
  elettrica: 'Elettrica',
  altro: 'Altro',
};

const BODY_LABELS: Record<VehicleBodyType, string> = {
  berlina: 'Automobile / Berlina',
  suv: 'SUV / Crossover',
  furgone: 'Furgone / Van',
};

function SpecItem({ label, value }: { label: string; value?: string }) {
  return (
    <div className="spec-item">
      <span className="spec-label">{label}</span>
      <span className={`spec-value ${!value ? 'spec-empty' : ''}`}>
        {value || 'Non impostato'}
      </span>
    </div>
  );
}

export function VehicleDetailView() {
  const {
    selectedVehicle,
    openCreateVehicleModal,
    openEditVehicleModal,
    updateCurrentKm,
    deleteVehicle,
  } = useGarage();

  const [kmEditing, setKmEditing] = useState(false);
  const [kmInput, setKmInput] = useState('');
  const [kmWarning, setKmWarning] = useState<string | null>(null);
  const [confirmLowerKm, setConfirmLowerKm] = useState(false);
  const [deleteStepOpen, setDeleteStepOpen] = useState(false);

  if (!selectedVehicle) {
    return (
      <section className="card empty-state">
        <div className="empty-state-icon">
          <Car size={32} />
        </div>
        <h2>Il tuo garage è vuoto</h2>
        <p>
          Aggiungi il tuo primo veicolo per registrare dati tecnici, manutenzioni,
          scadenze e rifornimenti completamente offline sul dispositivo.
        </p>
        <button
          type="button"
          className="btn btn-primary"
          onClick={openCreateVehicleModal}
        >
          <Plus size={18} />
          Aggiungi il primo veicolo
        </button>
      </section>
    );
  }

  function startKmEdit() {
    if (!selectedVehicle) return;
    setKmInput(String(selectedVehicle.currentKm));
    setKmWarning(null);
    setConfirmLowerKm(false);
    setKmEditing(true);
  }

  async function handleKmSubmit(e: FormEvent) {
    e.preventDefault();
    if (!selectedVehicle) return;

    const val = Number(kmInput);
    if (Number.isNaN(val) || val < 0) {
      setKmWarning('Inserisci un valore numerico valido (>= 0).');
      return;
    }

    if (val < selectedVehicle.currentKm && !confirmLowerKm) {
      setKmWarning(
        `Attenzione: ${val.toLocaleString('it-IT')} km è inferiore al chilometraggio attuale (${selectedVehicle.currentKm.toLocaleString('it-IT')} km). Premi di nuovo "Conferma" per forzare.`
      );
      setConfirmLowerKm(true);
      return;
    }

    await updateCurrentKm(selectedVehicle.id, val);
    setKmEditing(false);
    setKmWarning(null);
    setConfirmLowerKm(false);
  }

  async function handleConfirmDelete() {
    if (!selectedVehicle) return;
    await deleteVehicle(selectedVehicle.id);
    setDeleteStepOpen(false);
  }

  const { specs } = selectedVehicle;

  return (
    <div className="stack-md">
      {/* Header Veicolo */}
      <section className="card vehicle-hero-card">
        <div className="vehicle-hero-top">
          <div className="vehicle-identity">
            <span
              className="vehicle-color-pill"
              style={{ backgroundColor: selectedVehicle.color }}
              title={`Colore carrozzeria (${selectedVehicle.color})`}
            />
            <div>
              <h1 className="vehicle-title">{selectedVehicle.name}</h1>
              <p className="vehicle-subtitle">
                {selectedVehicle.brand} {selectedVehicle.model}
                {selectedVehicle.trim ? ` · ${selectedVehicle.trim}` : ''}
              </p>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => openEditVehicleModal(selectedVehicle)}
          >
            <Edit3 size={15} />
            Modifica
          </button>
        </div>

        <div className="vehicle-badges-row">
          {selectedVehicle.plate && (
            <span className="plate-badge">{selectedVehicle.plate}</span>
          )}
          <span className="badge">{selectedVehicle.year}</span>
          <span className="badge">{FUEL_LABELS[selectedVehicle.fuelType]}</span>
          <span className="badge">{BODY_LABELS[selectedVehicle.bodyType]}</span>
        </div>

        {/* Box Chilometraggio con aggiornamento rapido */}
        <div className="km-panel">
          {!kmEditing ? (
            <div className="km-panel-row">
              <div className="km-display">
                <Gauge size={20} color="var(--accent-primary)" />
                <div>
                  <span className="km-label">Chilometraggio attuale</span>
                  <div className="km-number">
                    {selectedVehicle.currentKm.toLocaleString('it-IT')} km
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={startKmEdit}
              >
                Aggiorna km
              </button>
            </div>
          ) : (
            <form onSubmit={handleKmSubmit} className="km-edit-form">
              <div className="km-edit-row">
                <input
                  type="number"
                  min={0}
                  value={kmInput}
                  onChange={(e) => {
                    setKmInput(e.target.value);
                    setConfirmLowerKm(false);
                    setKmWarning(null);
                  }}
                  autoFocus
                  aria-label="Nuovo chilometraggio"
                />
                <button type="submit" className="btn btn-primary btn-sm">
                  {confirmLowerKm ? 'Conferma' : 'Salva'}
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    setKmEditing(false);
                    setKmWarning(null);
                  }}
                >
                  Annulla
                </button>
              </div>
              {kmWarning && (
                <div className="alert-banner alert-warn" style={{ marginTop: 10 }}>
                  <AlertTriangle size={15} />
                  <span>{kmWarning}</span>
                </div>
              )}
            </form>
          )}
        </div>
      </section>

      {/* Dati generali */}
      <section className="card">
        <div className="section-heading">
          <Car size={18} color="var(--accent-primary)" />
          <h2>Informazioni generali</h2>
        </div>
        <div className="spec-grid">
          <SpecItem label="Marca" value={selectedVehicle.brand} />
          <SpecItem label="Modello" value={selectedVehicle.model} />
          <SpecItem label="Versione / Allestimento" value={selectedVehicle.trim} />
          <SpecItem label="Anno" value={String(selectedVehicle.year)} />
          <SpecItem label="Targa" value={selectedVehicle.plate} />
          <SpecItem
            label="Alimentazione"
            value={FUEL_LABELS[selectedVehicle.fuelType]}
          />
          <SpecItem label="Cilindrata" value={selectedVehicle.displacement} />
          <SpecItem label="Potenza" value={selectedVehicle.power} />
          <SpecItem
            label="Cambio"
            value={
              selectedVehicle.transmission === 'manuale' ? 'Manuale' : 'Automatico'
            }
          />
          <SpecItem
            label="Data di acquisto"
            value={
              selectedVehicle.purchaseDate
                ? new Date(selectedVehicle.purchaseDate).toLocaleDateString('it-IT')
                : ''
            }
          />
        </div>
      </section>

      {/* Fluidi e Oli */}
      <section className="card">
        <div className="section-heading">
          <Droplets size={18} color="var(--accent-primary)" />
          <h2>Oli e liquidi</h2>
        </div>
        <div className="spec-grid">
          <SpecItem label="Tipo olio motore" value={specs.oilType} />
          <SpecItem label="Gradazione" value={specs.oilViscosity} />
          <SpecItem label="Marca / Modello olio" value={specs.oilBrandModel} />
          <SpecItem label="Quantità olio" value={specs.oilQuantity} />
          <SpecItem label="Liquido refrigerante" value={specs.coolantType} />
          <SpecItem label="Liquido freni" value={specs.brakeFluidType} />
        </div>
      </section>

      {/* Filtri e Pneumatici */}
      <section className="card">
        <div className="section-heading">
          <Disc size={18} color="var(--accent-primary)" />
          <h2>Filtri e pneumatici</h2>
        </div>
        <div className="spec-grid">
          <SpecItem label="Filtro olio" value={specs.oilFilter} />
          <SpecItem label="Filtro aria" value={specs.airFilter} />
          <SpecItem label="Filtro abitacolo" value={specs.cabinFilter} />
          <SpecItem label="Filtro carburante" value={specs.fuelFilter} />
          <SpecItem label="Misura pneumatici" value={specs.tireSize} />
          <SpecItem label="Pressione consigliata" value={specs.tirePressure} />
        </div>
      </section>

      {/* Campi tecnici personalizzati */}
      {specs.customFields.length > 0 && (
        <section className="card">
          <div className="section-heading">
            <Sliders size={18} color="var(--accent-primary)" />
            <h2>Altre informazioni tecniche</h2>
          </div>
          <div className="spec-grid">
            {specs.customFields.map((field) => (
              <SpecItem
                key={field.id}
                label={field.label || 'Voce personalizzata'}
                value={field.value}
              />
            ))}
          </div>
        </section>
      )}

      {/* Zona eliminazione con conferma esplicita */}
      <section className="card danger-zone-card">
        {!deleteStepOpen ? (
          <div className="danger-row">
            <div>
              <h3 className="danger-title">Elimina veicolo</h3>
              <p className="danger-desc">
                Rimuove permanentemente questo veicolo e tutti i suoi dati associati dal
                dispositivo.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-danger-outline btn-sm"
              onClick={() => setDeleteStepOpen(true)}
            >
              <Trash2 size={15} />
              Elimina
            </button>
          </div>
        ) : (
          <div className="danger-confirm-box">
            <div className="alert-banner alert-danger">
              <AlertTriangle size={16} />
              <span>
                Confermi di voler eliminare <strong>{selectedVehicle.name}</strong>?
                L&apos;operazione cancella anche manutenzioni, scadenze, rifornimenti,
                spese, checklist e allegati di questo veicolo.
              </span>
            </div>
            <div className="danger-confirm-actions">
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setDeleteStepOpen(false)}
              >
                Annulla
              </button>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={handleConfirmDelete}
              >
                <Trash2 size={15} />
                Sì, elimina definitivamente
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}