import React from 'react';
import { LayoutDashboard, BookOpen, GraduationCap, Settings, ClipboardList } from 'lucide-react';
import { cn } from '@/src/lib/utils';

interface NavButtonProps {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick: () => void;
}

const NavButton = ({ icon, label, active, onClick }: NavButtonProps) => (
  <button
    onClick={onClick}
    className={cn(
      "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group w-full",
      active 
        ? "bg-black text-white" 
        : "text-gray-500 hover:bg-gray-100 hover:text-black"
    )}
  >
    <div className={cn("transition-transform duration-200", active ? "scale-110" : "group-hover:scale-110")}>
      {icon}
    </div>
    <span className="font-medium text-sm">{label}</span>
  </button>
);

export default function Navigation({ activeTab, onTabChange }: { activeTab: string, onTabChange: (tab: string) => void }) {
  return (
    <div className="w-64 h-screen border-r border-gray-200 bg-white flex flex-col p-6 fixed left-0 top-0">
      <div className="flex items-center gap-2 mb-10 px-2">
        <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
          <GraduationCap className="text-white w-5 h-5" />
        </div>
        <h1 className="text-xl font-bold tracking-tight">ExamCraft</h1>
      </div>

      <nav className="flex-1 space-y-2">
        <NavButton 
          icon={<LayoutDashboard size={20} />} 
          label="Dashboard" 
          active={activeTab === 'dashboard'} 
          onClick={() => onTabChange('dashboard')} 
        />
        <NavButton 
          icon={<ClipboardList size={20} />} 
          label="Exam Simulator" 
          active={activeTab === 'simulator'} 
          onClick={() => onTabChange('simulator')} 
        />
        <NavButton 
          icon={<BookOpen size={20} />} 
          label="Revision Hub" 
          active={activeTab === 'revision'} 
          onClick={() => onTabChange('revision')} 
        />
      </nav>

      <div className="pt-6 border-t border-gray-100 italic text-[10px] text-gray-400 font-mono">
        v1.0.4-PROD_AI_ENABLED
      </div>
    </div>
  );
}
