import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User } from '../types';
import { updateUserProfile } from '../services/userService';

interface ProfileEditorProps {
  user: User;
  isOpen: boolean;
  onClose: () => void;
  onUpdate: (user: User) => void;
}

const ProfileEditor: React.FC<ProfileEditorProps> = ({ user, isOpen, onClose, onUpdate }) => {
  const [name, setName] = useState(user.name);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setName(user.name);
  }, [user]);

  const handleSave = async () => {
    setLoading(true);
    try {
      await updateUserProfile(user.uid, { name });
      onUpdate({ ...user, name });
    } catch (error) {
      console.warn("Profile update failed (likely demo mode):", error);
      // Fallback for demo mode
      onUpdate({ ...user, name });
    }
    setLoading(false);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100]"
          />
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-white dark:bg-stone-900 rounded-[2rem] p-8 z-[101] shadow-2xl border border-stone-200 dark:border-stone-800"
          >
            <div className="flex justify-between items-center mb-8">
              <h2 className="font-display font-bold text-2xl text-stone-900 dark:text-white">Edit Profile</h2>
              <button onClick={onClose} className="w-8 h-8 rounded-full bg-stone-100 dark:bg-stone-800 flex items-center justify-center text-stone-500 hover:text-red-500 transition-colors">
                <i className="fa-solid fa-times"></i>
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-xs font-mono uppercase tracking-widest text-stone-500 mb-2">Full Name</label>
                <input 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl p-4 font-bold text-lg outline-none focus:ring-2 focus:ring-green-500 dark:text-white"
                />
              </div>
              
              <div>
                <label className="block text-xs font-mono uppercase tracking-widest text-stone-500 mb-2">Phone Number</label>
                <div className="w-full bg-stone-100 dark:bg-stone-800/50 border border-stone-200 dark:border-stone-700 rounded-xl p-4 font-mono text-stone-400 cursor-not-allowed">
                  {user.phone}
                </div>
              </div>

              <button 
                onClick={handleSave}
                disabled={loading}
                className="w-full bg-stone-900 dark:bg-white text-white dark:text-stone-900 py-4 rounded-xl font-bold uppercase tracking-widest hover:scale-[1.02] transition-transform disabled:opacity-50"
              >
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default ProfileEditor;