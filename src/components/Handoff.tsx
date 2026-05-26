import React, { useState } from 'react';
import { Copy, Share, Sparkles } from 'lucide-react';
import { Bed } from '../types';
import { getStatusColors, cn } from '../lib/utils';

export function Handoff({ beds, updateBed }: { beds: Bed[], updateBed: (id: string, updates: Partial<Bed>) => void }) {
  
  const handleCopyAll = async () => {
    let text = "Handoff Summary - Day -> Night Shift\n\n";
    beds.forEach(bed => {
      text += `${bed.bedNumber} (${bed.status.toUpperCase()})\n`;
      if (bed.age) text += `Age: ${bed.age}\n`;
      text += `Dx: ${bed.handoffNotes.dx || '-'}\n`;
      text += `Watch: ${bed.handoffNotes.watch || '-'}\n`;
      text += `Pending: ${bed.handoffNotes.pending || '-'}\n`;

      const urgentTasks = bed.tasks.filter(t => !t.completed && t.priority === 'urgent');
      const normalTasksStr = bed.tasks.filter(t => !t.completed && t.priority !== 'urgent').map(t => `${t.name} ${t.time}`).join(', ');
      let taskStr = bed.handoffNotes.task || '';
      
      if (!taskStr) {
          taskStr = urgentTasks.length > 0 
            ? `[URGENT] ${urgentTasks.map(t => `${t.name} ${t.time}`).join(', ')}${normalTasksStr ? ', ' + normalTasksStr : ''}`
            : normalTasksStr || '-';
      } else {
          if (urgentTasks.length > 0) {
             taskStr = `[URGENT] ${urgentTasks.map(t => `${t.name} ${t.time}`).join(', ')} | ${taskStr}`;
          }
      }

      text += `Task: ${taskStr}\n`;
      text += `Note: ${bed.handoffNotes.note || '-'}\n\n`;
    });
    try {
      await navigator.clipboard.writeText(text);
      alert("Copied to clipboard!");
    } catch(e) {
      console.error(e);
    }
  };

  return (
    <div className="flex flex-col h-full bg-brand-bg relative">
      <div className="px-6 pt-12 pb-4 text-center shrink-0">
        <h1 className="text-2xl font-bold tracking-tight text-brand-primary">Handoff Summary</h1>
        <p className="text-gray-500 font-medium pb-2 border-b border-gray-200 mt-1">Day → Night Shift</p>
      </div>
      
      <div className="px-5 flex-1 overflow-y-auto pb-40">
        {beds.length === 0 ? (
          <div className="text-center text-gray-400 mt-10">No beds configured yet.</div>
        ) : (
          <div className="flex flex-col gap-4">
             {beds.map(bed => (
               <HandoffCard key={bed.id} bed={bed} updateBed={updateBed} />
             ))}
          </div>
        )}
      </div>

      <div className="absolute bottom-6 left-5 right-5 space-y-3 z-40 bg-brand-bg pt-2 px-1">
         <button onClick={handleCopyAll} className="w-full flex items-center justify-center gap-2 font-bold text-brand-primary bg-white border-2 border-brand-primary/20 py-3.5 rounded-xl shadow-sm hover:bg-brand-primary/5 transition-colors">
            <Copy size={20} /> Copy Text
         </button>
         <button className="w-full flex items-center justify-center gap-2 font-bold text-white bg-brand-primary py-3.5 rounded-xl shadow-md hover:bg-brand-primary/95 transition-colors">
            <Share size={20} /> Export to LINE
         </button>
      </div>
    </div>
  );
}

function HandoffCard({ bed, updateBed }: { bed: Bed, updateBed: (id: string, updates: Partial<Bed>) => void, key?: React.Key }) {
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const c = getStatusColors(bed.status);
  
  // Provide sensible defaults if empty based on the Bed Detail fields
  const dx = bed.handoffNotes?.dx || bed.diagnosis || '';
  const watch = bed.handoffNotes?.watch || '';
  const pending = bed.handoffNotes?.pending || '';
  
  const urgentTasks = bed.tasks.filter(t => !t.completed && t.priority === 'urgent');
  const normalTasksStr = bed.tasks.filter(t => !t.completed && t.priority !== 'urgent').map(t => `${t.name} ${t.time}`).join(', ');

  const hasManualTaskNote = Boolean(bed.handoffNotes?.task);
  const manualTaskText = bed.handoffNotes?.task || '';

  let taskVal: React.ReactNode;
  if (hasManualTaskNote) {
     if (urgentTasks.length > 0) {
        taskVal = (
          <div className="flex flex-col gap-0.5">
            <span className="text-red-600 font-bold">[URGENT] {urgentTasks.map(t => `${t.name} ${t.time}`).join(', ')}</span>
            <span>{manualTaskText}</span>
          </div>
        );
     } else {
        taskVal = manualTaskText;
     }
  } else {
     if (urgentTasks.length > 0) {
        taskVal = (
          <div className="flex flex-col gap-0.5">
            <span className="text-red-600 font-bold">[URGENT] {urgentTasks.map(t => `${t.name} ${t.time}`).join(', ')}</span>
            {normalTasksStr && <span>{normalTasksStr}</span>}
          </div>
        );
     } else {
        taskVal = normalTasksStr;
     }
  }

  const note = bed.handoffNotes?.note || '';

  const handleCleanup = async () => {
    if(!bed.rawMessyNotes?.trim()) return;
    setLoading(true);
    try {
      const res = await fetch('/api/cleanup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messyNotes: bed.rawMessyNotes })
      });
      if(Math.floor(res.status/100) !== 2) throw new Error("API Error");
      const data = await res.json();
      
      updateBed(bed.id, {
        handoffNotes: {
          dx: data.dx || dx,
          watch: data.watch || watch,
          pending: data.pending || pending,
          task: data.task || (urgentTasks.length > 0 && !normalTasksStr ? '' : normalTasksStr), // Don't save urgent string into manual task note
          note: data.note || note
        }
      });
      setIsEditing(false);
    } catch(e) {
      console.error(e);
      alert("Failed to process rules through AI");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm">
       <div className="flex justify-between items-center mb-3">
         <div className="flex items-center gap-2">
            <div className={cn("w-3.5 h-3.5 rounded-full", c.bg)} />
            <h2 className="text-xl font-bold text-gray-900">{bed.bedNumber}</h2>
         </div>
         <button onClick={() => setIsEditing(!isEditing)} className="text-brand-primary text-sm font-semibold">
           {isEditing ? 'Cancel' : 'Edit'}
         </button>
       </div>

       {isEditing ? (
         <div className="animate-in fade-in slide-in-from-top-1">
           <div className="mb-3">
             <label className="block text-xs font-bold text-brand-primary mb-1">Age</label>
             <input 
               type="text" 
               className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2 text-sm outline-none focus:border-brand-primary/50 text-gray-700"
               placeholder="Age (e.g. ~70 yrs)"
               value={bed.age || ''}
               onChange={e => updateBed(bed.id, { age: e.target.value })}
             />
           </div>
           <p className="text-xs text-gray-500 mb-2 font-medium">Type messy thoughts, AI will organize them.</p>
           <textarea 
             className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm min-h-[100px] outline-none focus:border-brand-primary/50 text-gray-700"
             placeholder="Messy notes here... e.g. pt came in with chf, legs swollen, gave lasix at 12, need to follow up on echo. wife coming tonight."
             value={bed.rawMessyNotes || ''}
             onChange={e => updateBed(bed.id, { rawMessyNotes: e.target.value })}
           />
           <button 
             onClick={handleCleanup}
             disabled={loading}
             className="w-full mt-3 flex items-center justify-center gap-2 bg-brand-primary/10 text-brand-primary font-bold py-2.5 rounded-xl text-sm"
           >
             {loading ? 'Organizing...' : <><Sparkles size={16} /> AI Cleanup</>}
           </button>
         </div>
       ) : (
         <div className="text-sm font-medium space-y-2 mt-2">
            <Row label="Age" val={bed.age || ''} />
            <Row label="Dx" val={dx} />
            <Row label="Watch" val={watch} />
            <Row label="Pending" val={pending} />
            <Row label="Task" val={taskVal} />
            <Row label="Note" val={note} />
         </div>
       )}
    </div>
  )
}

function Row({ label, val }: { label: string, val: React.ReactNode }) {
  if(!val) return null;
  return (
    <div className="flex items-start">
      <span className="w-[72px] font-bold text-brand-primary shrink-0">{label}:</span>
      <div className="text-gray-800 flex-1">{val}</div>
    </div>
  )
}
