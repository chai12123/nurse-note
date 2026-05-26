import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const getStatusColors = (status: string) => {
  switch (status) {
    case 'stable': return { bg: 'bg-[#62A844]', text: 'text-[#62A844]', border: 'border-[#62A844]', fill: '#62A844' };
    case 'monitor': return { bg: 'bg-[#ECA009]', text: 'text-[#ECA009]', border: 'border-[#ECA009]', fill: '#ECA009' };
    case 'urgent': return { bg: 'bg-[#D02F24]', text: 'text-[#D02F24]', border: 'border-[#D02F24]', fill: '#D02F24' };
    case 'discharge': return { bg: 'bg-[#7E8A96]', text: 'text-[#7E8A96]', border: 'border-[#7E8A96]', fill: '#7E8A96' };
    default: return { bg: 'bg-gray-400', text: 'text-gray-400', border: 'border-gray-400', fill: '#9ca3af' };
  }
};
