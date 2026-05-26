import { Bed } from '../types';
import { getStatusColors, cn } from '../lib/utils';
import { Check } from 'lucide-react';

export function Timeline({ beds, updateBed }: { beds: Bed[], updateBed: (id: string, updates: Partial<Bed>) => void }) {
  
  // Flatten tasks and sort by time
  const allTasks = beds.flatMap(b => b.tasks.map(t => ({ ...t, bedId: b.id, bedNumber: b.bedNumber })));
  
  const sortedTasks = allTasks.sort((a, b) => {
    // completed go bottom
    if(a.completed !== b.completed) return a.completed ? 1 : -1;
    return a.time.localeCompare(b.time);
  });

  const toggleTask = (bedId: string, taskId: string) => {
    const bed = beds.find(b => b.id === bedId);
    if (!bed) return;
    const newTasks = bed.tasks.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t);
    updateBed(bedId, { tasks: newTasks });
  };

  return (
    <div className="flex flex-col h-full bg-brand-bg">
      <div className="px-6 pt-12 pb-4">
        <h1 className="text-3xl font-bold tracking-tight text-brand-primary">Timeline</h1>
        <p className="text-gray-500 text-lg">Shift Tasks</p>
      </div>
      
      <div className="px-5 flex-1 overflow-y-auto pb-6">
        {sortedTasks.length === 0 ? (
          <div className="text-center text-gray-400 mt-10">No tasks for this shift yet.</div>
        ) : (
          <div className="flex flex-col gap-3 relative">
            <div className="absolute left-2.5 top-2 bottom-4 w-px bg-gray-200 z-0"></div>
            {sortedTasks.map((task, i) => {
              const c = getStatusColors(task.priority);
              
              return (
                <div key={`${task.bedId}-${task.id}`} className={cn("relative z-10 flex gap-4 transition-opacity items-center", task.completed && "opacity-50")}>
                   <div className="w-5 h-5 rounded-full border-4 border-white bg-white shrink-0 mt-0.5 relative z-10 flex items-center justify-center -ml-1.5">
                     <div className={cn("w-2.5 h-2.5 rounded-full", c.bg)}></div>
                   </div>
                   
                   <div className="flex-1 bg-white rounded-[16px] shadow-sm p-4 flex items-center gap-3 active:scale-[0.98] transition-transform" onClick={() => toggleTask(task.bedId, task.id)}>
                      <button 
                        className={cn("w-6 h-6 shrink-0 rounded-[4px] border-2 flex items-center justify-center transition-colors", 
                          task.completed ? "bg-brand-primary border-brand-primary" : "border-gray-300"
                        )}
                      >
                        {task.completed && <Check size={16} className="text-white" />}
                      </button>
                      <div className="flex-1 overflow-hidden">
                        <div className="flex gap-2 items-baseline mb-0.5">
                          <span className="font-bold text-gray-900 text-[15px]">{task.time}</span>
                          <span className="font-semibold text-brand-primary text-sm truncate">{task.bedNumber}</span>
                        </div>
                        <p className={cn("font-medium text-gray-700 text-sm truncate", task.completed && "line-through")}>{task.name}</p>
                      </div>
                   </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
