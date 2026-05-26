import React, { useState } from 'react';
import { ArrowLeft, Plus, Check } from 'lucide-react';
import { Bed, Task, PriorityCode } from '../types';
import { getStatusColors, cn } from '../lib/utils';
import { v4 as uuidv4 } from 'uuid';

export function BedDetail({ bed, updateBed, goBack }: { bed: Bed, updateBed: (id: string, updates: Partial<Bed>) => void, goBack: () => void }) {
  const [isEditing, setIsEditing] = useState(false);

  const colors = getStatusColors(bed.status);
  const pendingCount = bed.tasks.filter(t => !t.completed).length;

  const toggleTask = (taskId: string) => {
    const updatedTasks = bed.tasks.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t);
    updateBed(bed.id, { tasks: updatedTasks });
  };

  const addTask = () => {
    // Quick Add modal should ideally open here. For now, we'll append an empty task that goes into edit mode.
    // In a real implementation we'd open a bottom sheet.
    const newTask: Task = {
      id: uuidv4(),
      name: 'New Task',
      time: '12:00',
      priority: 'monitor',
      completed: false
    };
    updateBed(bed.id, { tasks: [...bed.tasks, newTask] });
  };

  // Sort tasks: incomplete first, then by time
  const sortedTasks = [...bed.tasks].sort((a, b) => {
    if (a.completed === b.completed) {
      return a.time.localeCompare(b.time);
    }
    return a.completed ? 1 : -1;
  });

  return (
    <div className="flex flex-col h-full bg-brand-bg relative">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-4 mt-6">
        <button onClick={goBack} className="p-2 text-brand-primary">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-xl font-bold text-brand-primary">{bed.bedNumber}</h1>
        <button className="p-2 text-brand-primary font-medium" onClick={() => setIsEditing(!isEditing)}>
          {isEditing ? 'Done' : 'Edit'}
        </button>
      </div>

      <div className="px-5 flex-1 overflow-y-auto pb-32">
        {/* Info Card */}
        <div className="bg-white rounded-[20px] p-5 shadow-sm mb-6">
          <div className="flex justify-between items-start mb-2">
            <h2 className="text-4xl font-bold text-brand-primary tracking-tight">
              {isEditing ? (
                <input 
                  type="text" 
                  value={bed.bedNumber} 
                  onChange={(e) => updateBed(bed.id, { bedNumber: e.target.value })}
                  className="w-full border-b border-gray-200 outline-none"
                />
              ) : bed.bedNumber || 'Bed X'}
            </h2>
            <div className="flex items-center gap-2 mt-2 cursor-pointer" onClick={() => {
              if(isEditing) {
                const nextStatus: Record<PriorityCode, PriorityCode> = { stable: 'monitor', monitor: 'urgent', urgent: 'discharge', discharge: 'stable' };
                updateBed(bed.id, { status: nextStatus[bed.status] });
              }
            }}>
              <div className={cn("w-3.5 h-3.5 rounded-full", colors.bg)} />
              <span className={cn("font-bold text-[15px] capitalize", colors.text)}>{bed.status}</span>
            </div>
          </div>

          <div className="text-xl font-bold text-gray-900 mt-4 mb-1">
            {isEditing ? (
              <input placeholder="Initials" value={bed.patientInitial} onChange={(e) => updateBed(bed.id, { patientInitial: e.target.value })} className="w-full bg-gray-50 p-1" />
            ) : bed.patientInitial || '---'}
          </div>
          
          <div className="text-gray-500 font-medium mb-1">
            {isEditing ? (
              <input placeholder="Age (e.g. ~70 yrs)" value={bed.age} onChange={(e) => updateBed(bed.id, { age: e.target.value })} className="w-full bg-gray-50 p-1" />
            ) : bed.age || 'Age --'}
          </div>

          <div className="text-gray-600 font-medium mt-1 mb-4">
            {isEditing ? (
              <input placeholder="Diagnosis" value={bed.diagnosis} onChange={(e) => updateBed(bed.id, { diagnosis: e.target.value })} className="w-full bg-gray-50 p-1" />
            ) : bed.diagnosis || 'No diagnosis'}
          </div>

          <p className="text-xs text-gray-400 mb-4 font-medium max-w-[200px]">
            Use initials only — no real names, HN, or ID
          </p>

          <div className="flex flex-wrap gap-2">
            {/* Precautions Placeholder - ideally these are editable tags */}
            {bed.precautions.map((p, i) => (
               <Badge key={i} text={p} />
            ))}
            {isEditing && (
              <button 
                onClick={() => updateBed(bed.id, { precautions: [...bed.precautions, 'New']})}
                className="text-xs font-semibold text-brand-primary bg-brand-primary/10 px-3 py-1 rounded-md"
              >
                + Add Tag
              </button>
            )}
          </div>
        </div>

        {/* Tasks Section */}
        <div className="flex justify-between items-end mb-3 px-1">
          <h3 className="text-xl font-bold text-gray-900">Tasks</h3>
          <span className="text-sm text-gray-500 font-medium">{pendingCount} tasks</span>
        </div>

        <div className="flex flex-col gap-3">
          {sortedTasks.map(task => (
            <TaskRow 
               key={task.id} 
               task={task} 
               onToggle={() => toggleTask(task.id)}
               onChange={(updates) => {
                 const newTasks = bed.tasks.map(t => t.id === task.id ? { ...t, ...updates } : t);
                 updateBed(bed.id, { tasks: newTasks });
               }}
               isEditing={isEditing}
            />
          ))}
          {sortedTasks.length === 0 && (
            <div className="text-center text-gray-400 py-6">No tasks added yet.</div>
          )}
        </div>
      </div>

      <button
        onClick={addTask}
        className="absolute bottom-8 right-6 w-14 h-14 bg-brand-primary text-white rounded-full flex items-center justify-center shadow-lg hover:bg-brand-primary/90 transition-transform active:scale-95 z-40"
      >
        <Plus size={28} />
      </button>
    </div>
  );
}

function TaskRow({ task, onToggle, onChange, isEditing }: { task: Task, onToggle: () => void, onChange: (u: Partial<Task>) => void, isEditing: boolean, key?: React.Key }) {
  const c = getStatusColors(task.priority);
  
  return (
    <div className={cn("bg-white rounded-xl p-4 shadow-sm flex items-center gap-4 transition-opacity", task.completed && "opacity-50")}>
      <button 
        onClick={onToggle}
        className={cn("w-6 h-6 shrink-0 rounded-[4px] border-2 flex items-center justify-center transition-colors", 
          task.completed ? "bg-brand-primary border-brand-primary" : "border-gray-300"
        )}
      >
        {task.completed && <Check size={16} className="text-white" />}
      </button>

      <div className="flex flex-1 items-center justify-between overflow-hidden gap-2">
        {isEditing ? (
          <input className="font-semibold text-[15px] flex-1 bg-gray-50 min-w-0" value={task.name} onChange={e => onChange({name: e.target.value})} />
        ) : (
          <span className={cn("font-semibold text-[15px] truncate", task.completed && "line-through text-gray-500")}>
            {task.name}
          </span>
        )}

        <div className="flex items-center gap-3 shrink-0">
          {isEditing ? (
             <input type="time" className="text-gray-500 font-medium text-sm bg-gray-50" value={task.time} onChange={e => onChange({time: e.target.value})} />
          ) : (
             <span className="text-gray-500 font-medium text-sm">{task.time}</span>
          )}
          
          <div 
             className={cn("w-1.5 h-6 rounded-full cursor-pointer", c.bg)} 
             onClick={() => {
               if(isEditing) {
                 const next: Record<PriorityCode, PriorityCode> = { stable: 'monitor', monitor: 'urgent', urgent: 'stable', discharge: 'stable' };
                 onChange({ priority: next[task.priority] });
               }
             }}
          />
        </div>
      </div>
    </div>
  );
}

function Badge({ text }: { text: string, key?: React.Key }) {
  // Try to match image colors
  let colorClass = "text-gray-600 border-gray-300 bg-gray-50";
  if (text.toLowerCase().includes('fall')) {
    colorClass = "text-amber-500 border-amber-200 bg-amber-50";
  } else if (text.toLowerCase().includes('npo')) {
    colorClass = "text-blue-500 border-blue-200 bg-blue-50";
  } else if (text.toLowerCase().includes('isol')) {
    colorClass = "text-red-500 border-red-200 bg-red-50";
  }
  
  return (
    <div className={cn("px-2.5 py-1 text-xs font-semibold rounded-md flex gap-1.5 items-center border", colorClass)}>
      {text}
    </div>
  );
}
