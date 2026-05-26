import React, { useState } from 'react';
import { BedIcon, Clock, Handshake, Settings as SettingsIcon } from 'lucide-react';
import { useNurseState } from './hooks/useNurseState';
import { Dashboard } from './components/Dashboard';
import { BedDetail } from './components/BedDetail';
import { Timeline } from './components/Timeline';
import { Handoff } from './components/Handoff';
import { Settings } from './components/Settings';

export type TabState = 'beds' | 'timeline' | 'handoff' | 'settings';

export default function App() {
  const { beds, addBed, updateBed, deleteBed, clearAll } = useNurseState();
  const [currentTab, setCurrentTab] = useState<TabState>('beds');
  const [activeBedId, setActiveBedId] = useState<string | null>(null);

  const renderContent = () => {
    if (activeBedId) {
      const bed = beds.find(b => b.id === activeBedId);
      if (bed) {
        return <BedDetail bed={bed} updateBed={updateBed} goBack={() => setActiveBedId(null)} />;
      }
      setActiveBedId(null); // fallback if deleted
    }

    switch (currentTab) {
      case 'beds':
        return <Dashboard beds={beds} addBed={addBed} onSelectBed={setActiveBedId} />;
      case 'timeline':
        return <Timeline beds={beds} updateBed={updateBed} />;
      case 'handoff':
        return <Handoff beds={beds} updateBed={updateBed} />;
      case 'settings':
        return <Settings clearAll={clearAll} />;
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col h-[100dvh] w-full max-w-md mx-auto bg-brand-bg relative overflow-hidden font-sans">
      <main className="flex-1 overflow-y-auto overflow-x-hidden">
        {renderContent()}
      </main>

      {/* Bottom Navigation */}
      {!activeBedId && (
        <nav className="bg-white border-t border-gray-200 flex justify-around items-center h-[84px] pb-5 pt-2 px-2 shrink-0 z-50">
          <NavItem 
            icon={<BedIcon size={24} />} 
            label="Beds" 
            isActive={currentTab === 'beds'} 
            onClick={() => setCurrentTab('beds')} 
          />
          <NavItem 
            icon={<Clock size={24} />} 
            label="Timeline" 
            isActive={currentTab === 'timeline'} 
            onClick={() => setCurrentTab('timeline')} 
          />
          <NavItem 
            icon={<Handshake size={24} />} 
            label="Handoff" 
            isActive={currentTab === 'handoff'} 
            onClick={() => setCurrentTab('handoff')} 
          />
          <NavItem 
            icon={<SettingsIcon size={24} />} 
            label="Settings" 
            isActive={currentTab === 'settings'} 
            onClick={() => setCurrentTab('settings')} 
          />
        </nav>
      )}
    </div>
  );
}

function NavItem({ icon, label, isActive, onClick }: { icon: React.ReactNode, label: string, isActive: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`flex flex-col items-center justify-center w-full h-full gap-1 ${isActive ? 'text-brand-primary' : 'text-gray-500 hover:text-gray-700'}`}
    >
      <div className={`flex items-center justify-center w-[64px] h-[32px] rounded-full transition-colors ${isActive ? 'bg-brand-primary/10' : ''}`}>
        {icon}
      </div>
      <span className="text-[11px] font-medium">{label}</span>
    </button>
  );
}
