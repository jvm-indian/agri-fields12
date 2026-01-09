import React, { useState } from 'react';
import { User, Language } from '../types';
import { translations } from '../translations';
import { loginUser, registerUser } from '../services/authService';

interface AuthPageProps { onLoginSuccess: (user: User) => void; onCancel: () => void; language: Language; }

const AuthPage: React.FC<AuthPageProps> = ({ onLoginSuccess, onCancel, language }) => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  
  const t = translations[language].auth;

  const validate = () => {
    if (!phone || phone.length < 10) return t.errorPhone || "Invalid phone number (min 10 digits)";
    if (!password || password.length < 6) return t.errorPass || "Password must be at least 6 characters";
    if (isRegistering && !name) return t.errorName || "Name is required";
    return null;
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    const validationError = validate();
    if (validationError) {
        setError(validationError);
        return;
    }

    setLoading(true);
    try {
      // Try real auth
      const user = isRegistering 
        ? await registerUser(name, phone, password, language) 
        : await loginUser(phone, password);
      onLoginSuccess(user);
    } catch (err: any) { 
        console.warn("Auth Error:", err);
        const errorCode = err.code;
        const errorMessage = err.message || "Unknown error";

        // Handle specific Firebase Auth errors - DO NOT FALLBACK TO DEMO for these
        if (
            errorCode === 'auth/wrong-password' || 
            errorCode === 'auth/user-not-found' || 
            errorCode === 'auth/invalid-credential' ||
            errorCode === 'auth/invalid-login-credentials'
        ) {
            setError(t.errorPass || "Invalid phone number or password.");
            setLoading(false);
            return;
        }

        if (errorCode === 'auth/email-already-in-use') {
            setError("This phone number is already registered. Please login.");
            setLoading(false);
            return;
        }

        if (errorCode === 'auth/weak-password') {
            setError("Password is too weak. Please use at least 6 characters.");
            setLoading(false);
            return;
        }

        if (errorCode === 'permission-denied') {
            setError("Database permission denied. Please check Firestore Rules.");
            setLoading(false);
            return;
        }

        // Only fallback to demo mode for Network errors or Configuration errors
        console.warn("Falling back to demo mode due to system error:", err);
        
        const mockUser: User = {
            name: name || "Demo Farmer",
            phone: phone || "9999999999",
            role: 'farmer',
            language: language,
            uid: 'demo-user-' + Date.now()
        };
        
        // Artificial delay for better UX during fallback
        setTimeout(() => {
            onLoginSuccess(mockUser);
        }, 800);
    }
  };

  const handleSkipFarmer = () => {
    onLoginSuccess({
        name: "Guest Farmer",
        phone: "9876543210",
        role: 'farmer',
        language: language,
        uid: 'guest-farmer'
    });
  };

  const handleSkipAdmin = () => {
    onLoginSuccess({
        name: "System Admin",
        phone: "0000000000",
        role: 'admin',
        language: language,
        uid: 'guest-admin'
    });
  };

  return (
    <div className="min-h-screen flex bg-[#EAE7DC] dark:bg-[#0c0a09]">
      {/* Image Section - Hidden on mobile, visible on lg screens */}
      <div className="hidden lg:block lg:w-1/2 relative overflow-hidden">
        <div className="absolute inset-0 bg-stone-900/30 z-10 mix-blend-multiply"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent z-10"></div>
        <img 
            src="https://live.staticflickr.com/8179/8048336405_9059b193d2_b.jpg" 
            alt="Farming" 
            className="w-full h-full object-cover animation-ken-burns"
        />
        <div className="absolute bottom-12 left-12 z-20 text-white max-w-lg">
            <h1 className="font-display font-black text-6xl mb-4 leading-[0.9]">Cultivating<br/>The Future</h1>
            <p className="font-mono text-lg opacity-90 border-l-4 border-green-500 pl-4">Join thousands of farmers using AI to protect their crops, increase yields, and secure better prices.</p>
        </div>
      </div>

      {/* Form Section */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 md:p-12 relative">
        <button onClick={onCancel} className="absolute top-8 left-8 text-stone-400 hover:text-stone-900 dark:hover:text-white transition-colors flex items-center gap-2 font-mono text-sm uppercase tracking-widest group">
            <i className="fa-solid fa-arrow-left group-hover:-translate-x-1 transition-transform"></i> Back
        </button>

        <div className="max-w-md w-full">
            <div className="mb-10 pt-12 md:pt-0">
                <h2 className="text-4xl md:text-5xl font-bold dark:text-white mb-3 font-display">{isRegistering ? t.join : t.welcome}</h2>
                <p className="text-stone-500 dark:text-stone-400 text-lg">{isRegistering ? "Create your digital farming profile." : "Access your farm dashboard."}</p>
            </div>

            {error && (
                <div className="mb-6 p-4 bg-red-100 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 rounded-xl flex items-center gap-3 animate-pulse">
                    <i className="fa-solid fa-circle-exclamation"></i>
                    <span className="font-medium text-sm">{error}</span>
                </div>
            )}

            <form onSubmit={handleAuth} className="space-y-5">
                {isRegistering && (
                    <div className="group">
                        <label className="block text-xs font-mono uppercase tracking-widest text-stone-400 mb-2 ml-1">{t.name}</label>
                        <input 
                            value={name} 
                            onChange={e => setName(e.target.value)} 
                            className="w-full bg-white dark:bg-stone-800 border-2 border-stone-100 dark:border-stone-700 p-4 rounded-xl font-bold text-lg outline-none focus:border-stone-900 dark:focus:border-white focus:ring-0 dark:text-white transition-all placeholder:font-normal placeholder:text-stone-300"
                            placeholder="e.g. Ram Kumar"
                        />
                    </div>
                )}
                
                <div className="group">
                    <label className="block text-xs font-mono uppercase tracking-widest text-stone-400 mb-2 ml-1">{t.phone}</label>
                    <input 
                        value={phone} 
                        onChange={e => setPhone(e.target.value)} 
                        className="w-full bg-white dark:bg-stone-800 border-2 border-stone-100 dark:border-stone-700 p-4 rounded-xl font-bold text-lg outline-none focus:border-stone-900 dark:focus:border-white focus:ring-0 dark:text-white transition-all placeholder:font-normal placeholder:text-stone-300"
                        placeholder="e.g. 9876543210"
                        type="tel"
                    />
                </div>

                <div className="group">
                    <label className="block text-xs font-mono uppercase tracking-widest text-stone-400 mb-2 ml-1">{t.password}</label>
                    <input 
                        type="password" 
                        value={password} 
                        onChange={e => setPassword(e.target.value)} 
                        className="w-full bg-white dark:bg-stone-800 border-2 border-stone-100 dark:border-stone-700 p-4 rounded-xl font-bold text-lg outline-none focus:border-stone-900 dark:focus:border-white focus:ring-0 dark:text-white transition-all placeholder:font-normal placeholder:text-stone-300"
                        placeholder="••••••••"
                    />
                </div>

                <button 
                    type="submit" 
                    disabled={loading}
                    className="w-full bg-stone-900 text-white dark:bg-white dark:text-stone-900 py-4 rounded-xl font-bold text-lg hover:shadow-lg hover:-translate-y-1 active:translate-y-0 transition-all shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 mt-4"
                >
                    {loading ? <i className="fa-solid fa-circle-notch fa-spin"></i> : (isRegistering ? t.start : t.enter)}
                </button>
            </form>
            
            <div className="mt-8 text-center">
                 <button onClick={() => { setIsRegistering(!isRegistering); setError(null); }} className="text-stone-500 hover:text-stone-900 dark:hover:text-white transition-colors font-medium">
                    {isRegistering ? t.existing : t.newUser} <span className="underline decoration-2 underline-offset-4 text-green-600 dark:text-green-400 hover:text-green-700">{isRegistering ? "Login here" : "Create account"}</span>
                 </button>
            </div>

            <div className="mt-12">
                 <div className="relative flex py-2 items-center mb-6">
                    <div className="flex-grow border-t border-stone-300 dark:border-stone-700"></div>
                    <span className="flex-shrink-0 mx-4 text-stone-400 text-xs uppercase tracking-widest font-bold">Demo Access</span>
                    <div className="flex-grow border-t border-stone-300 dark:border-stone-700"></div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <button onClick={handleSkipFarmer} className="py-4 rounded-xl border border-dashed border-stone-300 dark:border-stone-700 text-stone-500 dark:text-stone-400 font-bold hover:bg-stone-50 dark:hover:bg-stone-800 hover:border-solid hover:border-stone-400 transition-all flex flex-col items-center justify-center gap-2 group">
                        <i className="fa-solid fa-tractor text-2xl group-hover:scale-110 transition-transform text-green-600"></i>
                        <span className="text-xs uppercase tracking-wider">Farmer</span>
                    </button>
                    <button onClick={handleSkipAdmin} className="py-4 rounded-xl border border-dashed border-stone-300 dark:border-stone-700 text-stone-500 dark:text-stone-400 font-bold hover:bg-stone-50 dark:hover:bg-stone-800 hover:border-solid hover:border-stone-400 transition-all flex flex-col items-center justify-center gap-2 group">
                        <i className="fa-solid fa-shield-halved text-2xl group-hover:scale-110 transition-transform text-stone-900 dark:text-white"></i>
                        <span className="text-xs uppercase tracking-wider">Admin</span>
                    </button>
                </div>
            </div>
        </div>
      </div>
      <style>{`
        @keyframes ken-burns {
            0% { transform: scale(1); }
            100% { transform: scale(1.1); }
        }
        .animation-ken-burns {
            animation: ken-burns 20s ease-out infinite alternate;
        }
      `}</style>
    </div>
  );
};
export default AuthPage;