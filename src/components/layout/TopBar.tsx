import { useEffect, useRef, useState } from 'react';
import {
  Car,
  Check,
  ChevronDown,
  Plus,
  Settings,
  Truck,
  WifiOff,
} from 'lucide-react';
import { useGarage } from '../../context/GarageContext';
import type { VehicleBodyType } from '../../types/models';

function VehicleIcon({ bodyType }: { bodyType: VehicleBodyType }) {
  if (bodyType === 'furgone') return <Truck size={16} />;
  return <Car size={16} />;
}

export function TopBar() {
  const {
    vehicles,
    selectedVehicle,
    selectVehicle,
    openCreateVehicleModal,
    setActiveSection,
  } = useGarage();

  const [menuOpen, setMenuOpen] = useState(false);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOffline = () => setIsOffline(true);
    const onOnline = () => setIsOffline(false);
    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
    return () => {
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') setMenuOpen(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [menuOpen]);

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="vehicle-dropdown-wrap" ref={dropdownRef}>
          <button
            type="button"
            className="vehicle-switcher-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
          >
            {selectedVehicle ? (
              <>
                <span
                  className="color-dot"
                  style={{ backgroundColor: selectedVehicle.color }}
                />
                <span className="switcher-text">
                  <span className="switcher-title">{selectedVehicle.name}</span>
                  <span className="switcher-sub">
                    {selectedVehicle.brand} {selectedVehicle.model}
                    {selectedVehicle.plate ? ` · ${selectedVehicle.plate}` : ''}
                  </span>
                </span>
              </>
            ) : (
              <>
                <span className="color-dot color-dot-empty" />
                <span className="switcher-text">
                  <span className="switcher-title">Garage Tracker</span>
                  <span className="switcher-sub">Nessun veicolo</span>
                </span>
              </>
            )}
            <ChevronDown
              size={18}
              className={`switcher-chevron ${menuOpen ? 'open' : ''}`}
            />
          </button>

          {menuOpen && (
            <div className="dropdown-panel" role="menu">
              <div className="dropdown-section-label">I tuoi veicoli</div>

              {vehicles.length === 0 ? (
                <div className="dropdown-empty">
                  Nessun veicolo registrato nel garage.
                </div>
              ) : (
                <div className="dropdown-vehicle-list">
                  {vehicles.map((vehicle) => {
                    const isSelected = vehicle.id === selectedVehicle?.id;
                    return (
                      <button
                        key={vehicle.id}
                        type="button"
                        role="menuitem"
                        className={`dropdown-item ${isSelected ? 'active' : ''}`}
                        onClick={() => {
                          selectVehicle(vehicle.id);
                          setMenuOpen(false);
                        }}
                      >
                        <span
                          className="dropdown-vehicle-icon"
                          style={{ borderColor: vehicle.color, color: vehicle.color }}
                        >
                          <VehicleIcon bodyType={vehicle.bodyType} />
                        </span>
                        <span className="dropdown-item-info">
                          <span className="dropdown-item-name">{vehicle.name}</span>
                          <span className="dropdown-item-meta">
                            {vehicle.brand} {vehicle.model} ·{' '}
                            {vehicle.currentKm.toLocaleString('it-IT')} km
                          </span>
                        </span>
                        {isSelected && <Check size={16} color="var(--accent-primary)" />}
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="dropdown-divider" />

              <button
                type="button"
                role="menuitem"
                className="dropdown-action"
                onClick={() => {
                  setMenuOpen(false);
                  openCreateVehicleModal();
                }}
              >
                <Plus size={16} />
                <span>Aggiungi nuovo veicolo</span>
              </button>

              <button
                type="button"
                role="menuitem"
                className="dropdown-action"
                onClick={() => {
                  setMenuOpen(false);
                  setActiveSection('settings');
                }}
              >
                <Settings size={16} />
                <span>Impostazioni generali</span>
              </button>
            </div>
          )}
        </div>

        <div className="topbar-right">
          {isOffline && (
            <span className="badge badge-warn" title="Funzionamento offline attivo">
              <WifiOff size={13} />
              Offline
            </span>
          )}
          <button
            type="button"
            className="icon-btn"
            aria-label="Impostazioni"
            onClick={() => setActiveSection('settings')}
          >
            <Settings size={18} />
          </button>
        </div>
      </div>
    </header>
  );
}