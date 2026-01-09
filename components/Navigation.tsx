import React from 'react';
import { AppView, Language, User } from '../types';
import { translations } from '../translations';

interface NavigationProps {
  currentView: AppView; setView: (view: AppView) => void; language: Language; setLanguage: (lang: Language) => void; user: User | null; darkMode: boolean; toggleTheme: () => void;
}

const Navigation: React.FC<NavigationProps> = ({ currentView, setView, language, setLanguage, user, darkMode, toggleTheme }) => {
  const t = translations[language].nav;
  return (
    <>
      <nav className="fixed top-6 left-0 right-0 z-50 hidden md:flex justify-center px-4 pointer-events-none">
        <div className="glass rounded-full px-6 py-3 flex items-center justify-between gap-8 pointer-events-auto shadow-2xl max-w-5xl w-full bg-white/10 backdrop-blur-md">
          <div className="flex items-center cursor-pointer" onClick={() => setView(AppView.LANDING)}>
            <div className="w-10 h-10 bg-green-600 rounded-xl flex items-center justify-center text-white mr-3"><i className="fa-solid fa-leaf"></i></div>
            <span className="font-display font-bold text-xl dark:text-white">AgriFields</span>
          </div>
          {user && user.role === 'farmer' && (
            <div className="flex gap-2">
              <button onClick={() => setView(AppView.DASHBOARD)} className={`px-4 py-2 rounded-full font-medium transition-colors ${currentView === AppView.DASHBOARD ? 'bg-white text-green-700' : 'text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-white'}`}>{t.home}</button>
              <button onClick={() => setView(AppView.TEACHER)} className={`px-4 py-2 rounded-full font-medium transition-colors ${currentView === AppView.TEACHER ? 'bg-white text-green-700' : 'text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-white'}`}>{t.guru}</button>
              <button onClick={() => setView(AppView.DOCTOR)} className={`px-4 py-2 rounded-full font-medium transition-colors ${currentView === AppView.DOCTOR ? 'bg-white text-green-700' : 'text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-white'}`}>{t.doctor}</button>
            </div>
          )}
          <div className="flex gap-4 items-center">
            <button onClick={toggleTheme} className="text-stone-600 dark:text-stone-300"><i className={`fa-solid ${darkMode ? 'fa-sun' : 'fa-moon'}`}></i></button>
            <select value={language} onChange={(e) => setLanguage(e.target.value as Language)} className="bg-transparent border-none outline-none font-bold text-stone-700 dark:text-stone-300">
              <option value="en">EN</option><option value="hi">HI</option><option value="te">TE</option><option value="ta">TA</option><option value="kn">KN</option><option value="mr">MR</option>
            </select>
            {!user ? (
              <button onClick={() => setView(AppView.AUTH)} className="bg-stone-900 dark:bg-white dark:text-stone-900 text-white px-6 py-2 rounded-full font-bold">{t.login}</button>
            ) : (
              <button onClick={() => setView(AppView.PROFILE)} className="w-8 h-8 bg-green-600 rounded-full text-white flex items-center justify-center font-bold">{user.name.charAt(0)}</button>
            )}
          </div>
        </div>
      </nav>
      {/* Mobile Nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-white dark:bg-stone-900 border-t border-stone-200 dark:border-stone-800 p-4 flex justify-around">
        <button onClick={() => setView(AppView.LANDING)} className="text-stone-500 dark:text-stone-400"><i className="fa-solid fa-home"></i></button>
        {user && (
            <>
                <button onClick={() => setView(AppView.TEACHER)} className="text-stone-500 dark:text-stone-400"><i className="fa-solid fa-graduation-cap"></i></button>
                <button onClick={() => setView(AppView.DOCTOR)} className="w-12 h-12 bg-green-600 rounded-full text-white -mt-8 flex items-center justify-center shadow-lg"><i className="fa-solid fa-stethoscope"></i></button>
                <button onClick={() => setView(AppView.DASHBOARD)} className="text-stone-500 dark:text-stone-400"><i className="fa-solid fa-chart-line"></i></button>
                <button onClick={() => setView(AppView.PROFILE)} className="text-stone-500 dark:text-stone-400"><i className="fa-solid fa-user"></i></button>
            </>
        )}
        {!user && <button onClick={() => setView(AppView.AUTH)} className="text-stone-500 dark:text-stone-400"><i className="fa-solid fa-sign-in"></i></button>}
      </nav>
    </>
  );
};
export default Navigation;