import React from 'react';
import { ViewState } from '../types';
import { LayoutDashboard, Sprout, MessageSquareText, Stethoscope, BarChart3, Settings, Leaf } from 'lucide-react';

interface SidebarProps {
  currentView: ViewState;
  onChangeView: (view: ViewState) => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, onChangeView, isOpen, setIsOpen }) => {
  const navItems = [
    { view: ViewState.DASHBOARD, label: 'Dashboard', icon: LayoutDashboard },
    { view: ViewState.FIELDS, label: 'My Fields', icon: Sprout },
    { view: ViewState.ANALYTICS, label: 'Analytics', icon: BarChart3 },
    { view: ViewState.ADVISOR, label: 'AI Advisor', icon: MessageSquareText },
    { view: ViewState.DOCTOR, label: 'Crop Doctor', icon: Stethoscope },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-20 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed lg:static inset-y-0 left-0 z-30 w-64 bg-slate-900 text-white transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        flex flex-col h-full
      `}>
        <div className="p-6 flex items-center gap-3 border-b border-slate-800">
          <div className="bg-green-500 p-2 rounded-lg">
            <Leaf className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight">AgriFields</span>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {navItems.map((item) => (
            <button
              key={item.view}
              onClick={() => {
                onChangeView(item.view);
                setIsOpen(false);
              }}
              className={`
                w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors
                ${currentView === item.view 
                  ? 'bg-green-600 text-white shadow-lg shadow-green-900/20' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'}
              `}
            >
              <item.icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <button className="w-full flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-white transition-colors rounded-xl hover:bg-slate-800">
            <Settings className="w-5 h-5" />
            <span className="font-medium">Settings</span>
          </button>
          <div className="mt-4 px-4 py-2 bg-slate-800 rounded-lg">
            <p className="text-xs text-slate-400">Gemini Powered</p>
            <p className="text-xs text-green-400 font-mono mt-1">v2.5.0-stable</p>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
