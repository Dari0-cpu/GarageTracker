import { useEffect, useState, type FormEvent } from 'react';
import { AlertTriangle, Plus, Trash2, X } from 'lucide-react';
import { createEmptyTechnicalSpecs } from '../../db/vehiclesRepo';
import type {
  CustomSpecField,
  FuelType,
  TransmissionType,
  Vehicle,
  VehicleBodyType,
  VehicleTechnicalSpecs,
} from '../../types/models';
import { generateId } from '../../utils/id';

interface VehicleFormModalProps {
  isOpen: boolean;
  initialVehicle: Vehicle | null;
  onClose: () => void;
  onSave: (vehicle: Vehicle) => Promise<void>;
}

const PRESET_COLORS = [
  { name: 'Bianco', hex: '#e2e8f0' },
  { name: 'Argento', hex: '#94a3b8' },
  { name: 'Grigio Antracite', hex: '#475569' },
  { name: 'Nero', hex: '#1e293b' },
  { name: 'Blu', hex: '#2563eb' },
  { name: 'Rosso', hex: '#dc2626' },
  { name: 'Verde', hex: '#16a34a' },
  { name: 'Giallo', hex: '#eab308' },
  { name: 'Arancione', hex: '#ea580c' },
  { name: 'Bordeaux', hex: '#881337' },
];

const FUEL_OPTIONS: { value: FuelType; label: string }[] = [
  { value: 'benzina', label: 'Benzina' },
  { value: 'diesel', label: 'Diesel' },
  { value: 'gpl', label: 'GPL' },
  { value: 'metano', label: 'Metano' },
  { value: 'ibrida', label: 'Ibrida' },
  { value: 'elettrica', label: 'Elettrica' },
  { value: 'altro', label: 'Altro' },
];

const BODY_OPTIONS: { value: VehicleBodyType; label: string }[] = [
  { value: 'berlina', label: 'Automobile / Berlina' },
  { value: 'suv', label: 'SUV / Crossover' },
  { value: 'furgone', label: 'Furgone / Van' },
];

export function VehicleFormModal({
  isOpen,
  initialVehicle,
  onClose,
  onSave,
}: VehicleFormModalProps) {
  const [tab, setTab] = useState<'general' | 'technical'>('general');

  // Informazioni generali
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [trim, setTrim] = useState('');
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [plate, setPlate] = useState('');
  const [fuelType, setFuelType] = useState<FuelType>('benzina');
  const [displacement, setDisplacement] = useState('');
  const [power, setPower] = useState('');
  const [transmission, setTransmission] = useState<TransmissionType>('manuale');
  const [currentKm, setCurrentKm] = useState('0');
  const [purchaseDate, setPurchaseDate] = useState('');
  const [color, setColor] = useState('#2563eb');
  const [bodyType, setBodyType] = useState<VehicleBodyType>('berlina');

  // Informazioni tecniche
  const [specs, setSpecs] = useState<VehicleTechnicalSpecs>(createEmptyTechnicalSpecs);

  // Validazione e stati
  const [error, setError] = useState<string | null>(null);
  const [confirmLowerKm, setConfirmLowerKm] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setTab('general');
    setError(null);
    setConfirmLowerKm(false);

    if (initialVehicle) {
      setName(initialVehicle.name);
      setBrand(initialVehicle.brand);
      setModel(initialVehicle.model);
      setTrim(initialVehicle.trim);
      setYear(String(initialVehicle.year));
      setPlate(initialVehicle.plate);
      setFuelType(initialVehicle.fuelType);
      setDisplacement(initialVehicle.displacement);
      setPower(initialVehicle.power);
      setTransmission(initialVehicle.transmission);
      setCurrentKm(String(initialVehicle.currentKm));
      setPurchaseDate(initialVehicle.purchaseDate);
      setColor(initialVehicle.color);
      setBodyType(initialVehicle.bodyType);
      setSpecs({
        ...createEmptyTechnicalSpecs(),
        ...initialVehicle.specs,
        customFields: initialVehicle.specs?.customFields
          ? initialVehicle.specs.customFields.map((f) => ({ ...f }))
          : [],
      });
    } else {
      setName('');
      setBrand('');
      setModel('');
      setTrim('');
      setYear(String(new Date().getFullYear()));
      setPlate('');
      setFuelType('benzina');
      setDisplacement('');
      setPower('');
      setTransmission('manuale');
      setCurrentKm('0');
      setPurchaseDate('');
      setColor('#2563eb');
      setBodyType('berlina');
      setSpecs(createEmptyTechnicalSpecs());
    }
  }, [isOpen, initialVehicle]);

  if (!isOpen) return null;

  const parsedKm = Number(currentKm);
  const isKmLowerThanPrevious =
    initialVehicle !== null &&
    !Number.isNaN(parsedKm) &&
    parsedKm < initialVehicle.currentKm;

  function updateSpecField<K extends keyof Omit<VehicleTechnicalSpecs, 'customFields'>>(
    key: K,
    value: string
  ) {
    setSpecs((prev) => ({ ...prev, [key]: value }));
  }

  function addCustomField() {
    const newField: CustomSpecField = {
      id: generateId(),
      label: '',
      value: '',
    };
    setSpecs((prev) => ({
      ...prev,
      customFields: [...prev.customFields, newField],
    }));
  }

  function updateCustomField(id: string, key: 'label' | 'value', val: string) {
    setSpecs((prev) => ({
      ...prev,
      customFields: prev.customFields.map((f) =>
        f.id === id ? { ...f, [key]: val } : f
      ),
    }));
  }

  function removeCustomField(id: string) {
    setSpecs((prev) => ({
      ...prev,
      customFields: prev.customFields.filter((f) => f.id !== id),
    }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!brand.trim() || !model.trim()) {
      setTab('general');
      setError('Inserisci almeno Marca e Modello del veicolo.');
      return;
    }

    const numericYear = Number(year);
    if (!Number.isInteger(numericYear) || numericYear < 1900 || numericYear > 2100) {
      setTab('general');
      setError('Inserisci un anno di immatricolazione valido.');
      return;
    }

    if (Number.isNaN(parsedKm) || parsedKm < 0) {
      setTab('general');
      setError('Il chilometraggio deve essere un numero maggiore o uguale a 0.');
      return;
    }

    if (isKmLowerThanPrevious && !confirmLowerKm) {
      setTab('general');
      setError(
        `Il chilometraggio (${parsedKm.toLocaleString('it-IT')} km) è inferiore al precedente (${initialVehicle?.currentKm.toLocaleString('it-IT')} km). Spunta la conferma qui sotto se vuoi procedere comunque.`
      );
      return;
    }

    const now = new Date().toISOString();
    const cleanCustomFields = specs.customFields.filter(
      (f) => f.label.trim() !== '' || f.value.trim() !== ''
    );

    const vehicleData: Vehicle = {
      id: initialVehicle?.id ?? generateId(),
      name: name.trim() || `${brand.trim()} ${model.trim()}`,
      brand: brand.trim(),
      model: model.trim(),
      trim: trim.trim(),
      year: numericYear,
      plate: plate.trim().toUpperCase(),
      fuelType,
      displacement: displacement.trim(),
      power: power.trim(),
      transmission,
      currentKm: Math.round(parsedKm),
      purchaseDate,
      color,
      bodyType,
      specs: {
        ...specs,
        customFields: cleanCustomFields,
      },
      createdAt: initialVehicle?.createdAt ?? now,
      updatedAt: now,
    };

    try {
      setSaving(true);
      await onSave(vehicleData);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Errore durante il salvataggio.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="vehicle-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2 id="vehicle-modal-title">
            {initialVehicle ? 'Modifica veicolo' : 'Nuovo veicolo'}
          </h2>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Chiudi"
          >
            <X size={18} />
          </button>
        </div>

        <div className="segmented-tabs">
          <button
            type="button"
            className={`segmented-tab ${tab === 'general' ? 'active' : ''}`}
            onClick={() => setTab('general')}
          >
            Dati generali
          </button>
          <button
            type="button"
            className={`segmented-tab ${tab === 'technical' ? 'active' : ''}`}
            onClick={() => setTab('technical')}
          >
            Scheda tecnica & ricambi
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="modal-body">
            {error && (
              <div className="alert-banner alert-danger">
                <AlertTriangle size={16} />
                <span>{error}</span>
              </div>
            )}

            {tab === 'general' ? (
              <div className="form-grid">
                <label className="form-field form-field-full">
                  <span>Nome personalizzato (es. "La mia Yaris")</span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Lascia vuoto per usare Marca + Modello"
                  />
                </label>

                <label className="form-field">
                  <span>Marca *</span>
                  <input
                    type="text"
                    required
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    placeholder="es. Toyota"
                  />
                </label>

                <label className="form-field">
                  <span>Modello *</span>
                  <input
                    type="text"
                    required
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    placeholder="es. Yaris"
                  />
                </label>

                <label className="form-field">
                  <span>Versione / Allestimento</span>
                  <input
                    type="text"
                    value={trim}
                    onChange={(e) => setTrim(e.target.value)}
                    placeholder="es. 1.0 VVT-i Lounge"
                  />
                </label>

                <label className="form-field">
                  <span>Anno immatricolazione *</span>
                  <input
                    type="number"
                    min={1900}
                    max={2100}
                    required
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                  />
                </label>

                <label className="form-field">
                  <span>Targa</span>
                  <input
                    type="text"
                    value={plate}
                    onChange={(e) => setPlate(e.target.value.toUpperCase())}
                    placeholder="es. AB123CD"
                  />
                </label>

                <label className="form-field">
                  <span>Chilometraggio attuale (km) *</span>
                  <input
                    type="number"
                    min={0}
                    required
                    value={currentKm}
                    onChange={(e) => {
                      setCurrentKm(e.target.value);
                      setConfirmLowerKm(false);
                    }}
                  />
                </label>

                {isKmLowerThanPrevious && (
                  <label className="checkbox-warning form-field-full">
                    <input
                      type="checkbox"
                      checked={confirmLowerKm}
                      onChange={(e) => setConfirmLowerKm(e.target.checked)}
                    />
                    <span>
                      Confermo di voler salvare un chilometraggio inferiore a quello
                      precedente ({initialVehicle?.currentKm.toLocaleString('it-IT')} km).
                    </span>
                  </label>
                )}

                <label className="form-field">
                  <span>Alimentazione</span>
                  <select
                    value={fuelType}
                    onChange={(e) => setFuelType(e.target.value as FuelType)}
                  >
                    {FUEL_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="form-field">
                  <span>Cambio</span>
                  <select
                    value={transmission}
                    onChange={(e) =>
                      setTransmission(e.target.value as TransmissionType)
                    }
                  >
                    <option value="manuale">Manuale</option>
                    <option value="automatico">Automatico</option>
                  </select>
                </label>

                <label className="form-field">
                  <span>Cilindrata</span>
                  <input
                    type="text"
                    value={displacement}
                    onChange={(e) => setDisplacement(e.target.value)}
                    placeholder="es. 998 cc"
                  />
                </label>

                <label className="form-field">
                  <span>Potenza</span>
                  <input
                    type="text"
                    value={power}
                    onChange={(e) => setPower(e.target.value)}
                    placeholder="es. 69 CV / 51 kW"
                  />
                </label>

                <label className="form-field">
                  <span>Tipo veicolo (per 3D)</span>
                  <select
                    value={bodyType}
                    onChange={(e) => setBodyType(e.target.value as VehicleBodyType)}
                  >
                    {BODY_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="form-field">
                  <span>Data di acquisto</span>
                  <input
                    type="date"
                    value={purchaseDate}
                    onChange={(e) => setPurchaseDate(e.target.value)}
                  />
                </label>

                <div className="form-field form-field-full">
                  <span>Colore carrozzeria</span>
                  <div className="color-picker-row">
                    {PRESET_COLORS.map((swatch) => (
                      <button
                        key={swatch.hex}
                        type="button"
                        title={swatch.name}
                        className={`color-swatch ${
                          color.toLowerCase() === swatch.hex.toLowerCase()
                            ? 'selected'
                            : ''
                        }`}
                        style={{ backgroundColor: swatch.hex }}
                        onClick={() => setColor(swatch.hex)}
                      />
                    ))}
                    <label className="custom-color-input" title="Scegli colore personalizzato">
                      <input
                        type="color"
                        value={color}
                        onChange={(e) => setColor(e.target.value)}
                      />
                      <span>Custom</span>
                    </label>
                  </div>
                </div>
              </div>
            ) : (
              <div className="form-grid">
                <label className="form-field">
                  <span>Tipo olio motore</span>
                  <input
                    type="text"
                    value={specs.oilType}
                    onChange={(e) => updateSpecField('oilType', e.target.value)}
                    placeholder="es. Sintetico ACEA C3"
                  />
                </label>

                <label className="form-field">
                  <span>Gradazione olio</span>
                  <input
                    type="text"
                    value={specs.oilViscosity}
                    onChange={(e) => updateSpecField('oilViscosity', e.target.value)}
                    placeholder="es. 5W-30"
                  />
                </label>

                <label className="form-field">
                  <span>Marca e modello olio</span>
                  <input
                    type="text"
                    value={specs.oilBrandModel}
                    onChange={(e) => updateSpecField('oilBrandModel', e.target.value)}
                    placeholder="es. Castrol EDGE LL"
                  />
                </label>

                <label className="form-field">
                  <span>Quantità olio necessaria</span>
                  <input
                    type="text"
                    value={specs.oilQuantity}
                    onChange={(e) => updateSpecField('oilQuantity', e.target.value)}
                    placeholder="es. 3,1 litri"
                  />
                </label>

                <label className="form-field">
                  <span>Filtro olio</span>
                  <input
                    type="text"
                    value={specs.oilFilter}
                    onChange={(e) => updateSpecField('oilFilter', e.target.value)}
                    placeholder="es. Mann W 68/3"
                  />
                </label>

                <label className="form-field">
                  <span>Filtro aria</span>
                  <input
                    type="text"
                    value={specs.airFilter}
                    onChange={(e) => updateSpecField('airFilter', e.target.value)}
                    placeholder="es. Bosch S0241"
                  />
                </label>

                <label className="form-field">
                  <span>Filtro abitacolo</span>
                  <input
                    type="text"
                    value={specs.cabinFilter}
                    onChange={(e) => updateSpecField('cabinFilter', e.target.value)}
                    placeholder="es. Carboni attivi CU 1919"
                  />
                </label>

                <label className="form-field">
                  <span>Filtro carburante</span>
                  <input
                    type="text"
                    value={specs.fuelFilter}
                    onChange={(e) => updateSpecField('fuelFilter', e.target.value)}
                    placeholder="es. UFI / Integrato"
                  />
                </label>

                <label className="form-field">
                  <span>Misura pneumatici</span>
                  <input
                    type="text"
                    value={specs.tireSize}
                    onChange={(e) => updateSpecField('tireSize', e.target.value)}
                    placeholder="es. 175/65 R15 84H"
                  />
                </label>

                <label className="form-field">
                  <span>Pressione consigliata</span>
                  <input
                    type="text"
                    value={specs.tirePressure}
                    onChange={(e) => updateSpecField('tirePressure', e.target.value)}
                    placeholder="es. Ant 2.2 / Post 2.1 bar"
                  />
                </label>

                <label className="form-field">
                  <span>Liquido refrigerante</span>
                  <input
                    type="text"
                    value={specs.coolantType}
                    onChange={(e) => updateSpecField('coolantType', e.target.value)}
                    placeholder="es. Rosso OAT G12+"
                  />
                </label>

                <label className="form-field">
                  <span>Liquido freni</span>
                  <input
                    type="text"
                    value={specs.brakeFluidType}
                    onChange={(e) => updateSpecField('brakeFluidType', e.target.value)}
                    placeholder="es. DOT 4"
                  />
                </label>

                <div className="form-field form-field-full">
                  <div className="custom-fields-header">
                    <span>Altre informazioni tecniche personalizzate</span>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={addCustomField}
                    >
                      <Plus size={14} />
                      Aggiungi campo
                    </button>
                  </div>

                  {specs.customFields.length === 0 ? (
                    <p className="helper-text">
                      Puoi aggiungere codici candele, lampadine, batteria, spazzole tergicristalli, ecc.
                    </p>
                  ) : (
                    <div className="custom-fields-list">
                      {specs.customFields.map((field) => (
                        <div key={field.id} className="custom-field-row">
                          <input
                            type="text"
                            placeholder="Voce (es. Batteria)"
                            value={field.label}
                            onChange={(e) =>
                              updateCustomField(field.id, 'label', e.target.value)
                            }
                          />
                          <input
                            type="text"
                            placeholder="Valore (es. Varta 45Ah 330A)"
                            value={field.value}
                            onChange={(e) =>
                              updateCustomField(field.id, 'value', e.target.value)
                            }
                          />
                          <button
                            type="button"
                            className="icon-btn icon-btn-danger"
                            onClick={() => removeCustomField(field.id)}
                            aria-label="Rimuovi campo"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Annulla
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving
                ? 'Salvataggio...'
                : initialVehicle
                  ? 'Salva modifiche'
                  : 'Aggiungi veicolo'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}