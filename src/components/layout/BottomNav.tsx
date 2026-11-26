import { useState, type ReactNode } from 'react';
import {
  CalendarClock,
  Car,
  ClipboardCheck,
  Fuel,
  Grid2x2,
  History,
  LayoutDashboard,
  Settings,
  Wallet,
  Wrench,
  X,
} from 'lucide-react';
import { useGarage } from '../../context/GarageContext';
import type { AppSection } from '../../types/navigation';

interface NavEntry {
  id: AppSection;
  label: string;
  icon: ReactNode;
}

const PRIMARY_TABS: NavEntry[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
  { id: 'vehicle', label: 'Veicolo', icon: <Car size={20} /> },
  { id: 'maintenance', label: 'Officina', icon: <Wrench size={20} /> },
  { id: 'deadlines', label: 'Scadenze', icon: <CalendarClock size={20} /> },
];

const SECONDARY_SECTIONS: NavEntry[] = [
  { id: 'fuel', label: 'Rifornimenti', icon: <Fuel size={20} /> },
  { id: 'expenses', label: 'Spese', icon: <Wallet size={20} /> },
  { id: 'checklists', label: 'Checklist', icon: <ClipboardCheck size={20} /> },
  { id: 'history', label: 'Storico', icon: <History size={20} /> },
  { id: 'settings', label: 'Impostazioni', icon: <Settings size={20} /> },
];

export function BottomNav() {
  const { activeSection, setActiveSection } = useGarage();
  const [moreOpen, setMoreOpen] = useState(false);

  const isSecondaryActive = SECONDARY_SECTIONS.some((s) => s.id === activeSection);

  return (
    <>
      {moreOpen && (
        <div className="sheet-backdrop" onClick={() => setMoreOpen(false)}>
          <div className="bottom-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-header">
              <h3>Tutte le sezioni</h3>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setMoreOpen(false)}
                aria-label="Chiudi menu"
              >
                <X size={18} />
              </button>
            </div>
            <div className="sheet-grid">
              {SECONDARY_SECTIONS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`sheet-tile ${activeSection === item.id ? 'active' : ''}`}
                  onClick={() => {
                    setActiveSection(item.id);
                    setMoreOpen(false);
                  }}
                >
                  <span className="sheet-tile-icon">{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <nav className="bottom-nav" aria-label="Navigazione principale">
        <div className="bottom-nav-inner">
          {PRIMARY_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`bottom-nav-btn ${activeSection === tab.id ? 'active' : ''}`}
              onClick={() => {
                setActiveSection(tab.id);
                setMoreOpen(false);
              }}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}

          <button
            type="button"
            className={`bottom-nav-btn ${moreOpen || isSecondaryActive ? 'active' : ''}`}
            onClick={() => setMoreOpen((prev) => !prev)}
          >
            <Grid2x2 size={20} />
            <span>Altro</span>
          </button>
        </div>
      </nav>
    </>
  );
}