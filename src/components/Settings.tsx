import { useState } from 'react';
import { AlertTriangle } from 'lucide-react';

export function Settings({ clearAll }: { clearAll: () => void }) {
  const [showConfirm, setShowConfirm] = useState(false);

  return (
    <div className="flex flex-col h-full bg-brand-bg">
      <div className="px-6 pt-12 pb-4">
        <h1 className="text-3xl font-bold tracking-tight text-brand-primary">Settings</h1>
        <p className="text-gray-500 text-lg">Shift & Privacy</p>
      </div>

      <div className="px-5 flex-1 overflow-y-auto pb-6">
        <div className="bg-amber-50 border border-amber-200 rounded-[16px] p-5 mb-6 flex gap-4 text-amber-800">
          <AlertTriangle className="shrink-0 mt-0.5" />
          <div className="text-sm font-medium">
            <strong>Privacy Reminder (PDPA):</strong> Never enter real names, Hospital Numbers (HN), ID numbers, or phone numbers in this app. Use patient initials only.
          </div>
        </div>

        <div className="bg-white rounded-[16px] p-5 shadow-sm mb-6">
           <h2 className="text-lg font-bold text-gray-900 mb-3">Quick Add Presets</h2>
           <p className="text-sm text-gray-500 mb-4">You can easily add these tasks from the bed details screen.</p>
           <div className="flex flex-wrap gap-2">
             {["Med", "Lab", "V/S", "Call Doctor", "Follow up", "Discharge"].map(p => (
               <div key={p} className="px-3 py-1.5 bg-gray-100 rounded-lg text-sm font-medium text-gray-700">{p}</div>
             ))}
           </div>
        </div>

        <div className="bg-white rounded-[16px] p-5 shadow-sm border border-red-100">
           <h2 className="text-lg font-bold text-red-600 mb-2">Danger Zone</h2>
           <p className="text-sm text-gray-500 mb-6">Clear all beds and tasks to start a fresh shift.</p>
           
           {showConfirm ? (
             <div className="bg-red-50 p-4 rounded-xl border border-red-200">
               <p className="font-bold text-red-700 mb-4 text-sm">Are you sure? This cannot be undone.</p>
               <div className="flex gap-3">
                 <button className="flex-1 bg-white text-gray-700 font-bold py-3 rounded-xl border border-gray-300" onClick={() => setShowConfirm(false)}>Cancel</button>
                 <button className="flex-1 bg-red-600 text-white font-bold py-3 rounded-xl shadow-sm" onClick={() => { clearAll(); setShowConfirm(false); }}>Yes, Reset Shift</button>
               </div>
             </div>
           ) : (
             <button 
               onClick={() => setShowConfirm(true)}
               className="w-full bg-red-50 text-red-600 font-bold py-3.5 rounded-xl border border-red-100 hover:bg-red-100 transition-colors"
             >
               Reset Shift Data
             </button>
           )}
        </div>
      </div>
    </div>
  );
}
