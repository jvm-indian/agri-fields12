import React, { useState } from 'react';
import { User } from '../types';
import { translations } from '../translations';
import { updateUserProfile } from '../services/userService';

interface ProfilePageProps {
  user: User | null;
  onUpdateUser: (user: User) => void;
  onLogout: () => void;
}

const ProfilePage: React.FC<ProfilePageProps> = ({ user, onUpdateUser, onLogout }) => {
  const [name, setName] = useState(user?.name || '');
  const t = translations[user?.language || 'en'].profile;

  const handleUpdate = async () => {
    if (user) {
      // Mock update for demo if firebase isn't fully configured
      try {
        await updateUserProfile(user.uid, { name });
        onUpdateUser({ ...user, name });
        alert('Profile updated');
      } catch (e) {
          console.warn("Update failed, likely due to mock auth:", e);
          onUpdateUser({ ...user, name });
          alert('Profile updated (Local)');
      }
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen p-8 pt-32 bg-[#EAE7DC] dark:bg-[#0c0a09] flex flex-col items-center">
      <div className="max-w-2xl w-full bg-white dark:bg-stone-800 rounded-[2.5rem] p-8 md:p-12 shadow-2xl">
        <h1 className="text-4xl font-bold mb-8 dark:text-white">{t.title}</h1>
        
        <div className="space-y-8">
          <div>
            <label className="block text-sm font-bold text-stone-500 mb-3 ml-2 uppercase tracking-wide">{t.yourName}</label>
            <input 
              value={name} 
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-stone-100 dark:bg-stone-900 p-5 rounded-2xl dark:text-white outline-none focus:ring-2 focus:ring-green-500 font-bold text-lg"
            />
          </div>
          
          <div>
            <label className="block text-sm font-bold text-stone-500 mb-3 ml-2 uppercase tracking-wide">{t.phone}</label>
            <div className="w-full bg-stone-100 dark:bg-stone-900 p-5 rounded-2xl text-stone-500 dark:text-stone-400 cursor-not-allowed font-mono">
              {user.phone}
            </div>
          </div>

          <div className="flex gap-4 pt-4">
            <button onClick={handleUpdate} className="flex-1 bg-stone-900 dark:bg-white dark:text-stone-900 text-white py-5 rounded-2xl font-bold text-lg hover:scale-105 transition-transform">
              {t.update}
            </button>
            <button onClick={onLogout} className="px-8 py-5 border-2 border-red-100 text-red-500 rounded-2xl font-bold hover:bg-red-50 hover:border-red-200 transition-colors">
              <i className="fa-solid fa-power-off"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
export default ProfilePage;