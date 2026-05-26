import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Plus, CheckCircle2, AlertTriangle, AlertCircle, ClipboardList } from 'lucide-react';
import { Bed } from '../types';
import { getStatusColors, cn } from '../lib/utils';
import { v4 as uuidv4 } from 'uuid';

export function Dashboard({ beds, addBed, onSelectBed }: { beds: Bed[], addBed: (bed: Bed) => void, onSelectBed: (id: string) => void }) {
  const [currentTime, setCurrentTime] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(`${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, []);
  
  const handleAddBed = () => {
    const newBed: Bed = {
      id: uuidv4(),
      bedNumber: `Bed ${beds.length + 1}`,
      patientInitial: '',
      age: '',
      diagnosis: '',
      status: 'stable',
      precautions: [],
      tasks: [],
      handoffNotes: { dx: '', watch: '', pending: '', task: '', note: '' }
    };
    addBed(newBed);
    onSelectBed(newBed.id);
  };

  return (
    <div className="flex flex-col h-full bg-brand-bg relative pb-20">
      {/* Top Bar */}
      <div className="px-6 pt-12 pb-4 flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-brand-primary">NurseBrain</h1>
          <p className="text-gray-500 text-lg">Shift Organizer</p>
        </div>
        <div className="flex items-center gap-3 mt-1">
          <span className="text-brand-primary font-medium">Day Shift</span>
          <button className="text-gray-500 hover:text-gray-800">
            <SettingsIcon size={24} />
          </button>
        </div>
      </div>

      {/* Grid */}
      <div className="px-5 py-4 flex-1 overflow-y-auto">
        {beds.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 text-gray-400 mt-10">
            <p className="text-lg mb-2">No beds assigned</p>
            <p>Tap + to add your first bed</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            {beds.map(bed => (
              <BedCard key={bed.id} bed={bed} onClick={() => onSelectBed(bed.id)} currentTime={currentTime} />
            ))}
          </div>
        )}
      </div>

      <button
        onClick={handleAddBed}
        className="fixed bottom-[100px] right-6 w-14 h-14 bg-brand-primary text-white rounded-full flex items-center justify-center shadow-lg hover:bg-brand-primary/90 transition-transform active:scale-95 z-40"
      >
        <Plus size={28} />
      </button>
    </div>
  );
}

function BedCard({ bed, onClick, currentTime }: { bed: Bed, onClick: () => void, currentTime: string, key?: React.Key }) {
  const pendingTasks = bed.tasks.filter(t => !t.completed).length;
  const hasOverdue = currentTime ? bed.tasks.some(t => !t.completed && t.time < currentTime) : false;
  const colors = getStatusColors(bed.status);

  const renderStatusIcon = () => {
    switch (bed.status) {
      case 'stable': return <CheckCircle2 size={16} />;
      case 'monitor': return <AlertTriangle size={16} />;
      case 'urgent': return <AlertCircle size={16} />;
      case 'discharge': return <ClipboardList size={16} />;
      default: return null;
    }
  };

  return (
    <button 
      onClick={onClick}
      className="bg-white rounded-[16px] shadow-sm flex overflow-hidden w-full text-left active:scale-[0.98] transition-transform"
    >
      {/* Left Color Bar */}
      <div className={`${colors.bg} w-10 flex flex-col items-center justify-center py-4 shrink-0`}>
        <div className="text-white mb-2">
          {renderStatusIcon()}
        </div>
        <div className="text-white text-xs font-bold tracking-wider" style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}>
          {bed.status.toUpperCase()}
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex-1 overflow-hidden">
        <h2 className="text-2xl font-bold text-gray-900 mb-1 truncate">{bed.bedNumber || 'New Bed'}</h2>
        <p className="font-semibold text-gray-800 text-[15px] truncate">{bed.patientInitial || 'Add initials'}</p>
        <p className="text-gray-500 text-sm truncate mb-4">{bed.diagnosis || 'Add diagnosis'}</p>
        
        <div className={cn(
          "text-[11px] font-medium px-3 py-1.5 rounded-full inline-block",
          hasOverdue ? "bg-red-100 text-red-700 animate-pulse border border-red-200" : "bg-gray-100 text-gray-600"
        )}>
          {pendingTasks} {pendingTasks === 1 ? 'task' : 'tasks'} pending {hasOverdue && '(Overdue)'}
        </div>
      </div>
    </button>
  );
}
