import React, { useState } from 'react';
import { analyzeCropImage } from '../services/geminiService';
import { Language } from '../types';
import { translations } from '../translations';

const CropDoctor: React.FC<{ language: Language }> = ({ language }) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const t = translations[language].doctor;

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => { setSelectedImage(reader.result as string); setAnalysis(null); };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedImage) return;
    setLoading(true);
    const result = await analyzeCropImage(selectedImage, language);
    setAnalysis(result);
    setLoading(false);
  };

  return (
    <div className="min-h-screen p-8 pt-24 bg-[#EAE7DC] dark:bg-[#0c0a09]">
      <h2 className="text-4xl font-bold mb-8 dark:text-white">{t.title}</h2>
      <div className="max-w-3xl mx-auto">
        <div className={`bg-white dark:bg-stone-800 rounded-[3rem] p-8 text-center min-h-[400px] flex flex-col items-center justify-center border-4 border-dashed ${selectedImage ? 'border-green-500' : 'border-stone-300 dark:border-stone-700'} transition-colors relative overflow-hidden group`}>
            {!selectedImage ? (
            <label className="cursor-pointer flex flex-col items-center">
                <div className="w-24 h-24 bg-stone-100 dark:bg-stone-700 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                    <i className="fa-solid fa-camera text-4xl text-stone-400"></i>
                </div>
                <p className="font-bold text-xl text-stone-600 dark:text-stone-300">{t.tapScan}</p>
                <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
            </label>
            ) : (
            <>
                <img src={selectedImage} className="max-h-[300px] rounded-2xl mb-4 shadow-lg object-contain" />
                <button onClick={() => { setSelectedImage(null); setAnalysis(null); }} className="absolute top-6 right-6 w-10 h-10 bg-white rounded-full text-stone-900 shadow-md"><i className="fa-solid fa-times"></i></button>
            </>
            )}
        </div>
        
        {selectedImage && !analysis && !loading && (
            <button onClick={handleAnalyze} className="w-full mt-6 bg-stone-900 dark:bg-white dark:text-stone-900 text-white py-5 rounded-2xl font-bold text-xl shadow-xl hover:scale-[1.02] transition-transform">
                {t.start}
            </button>
        )}
        
        {loading && (
             <div className="mt-8 text-center">
                 <i className="fa-solid fa-circle-notch fa-spin text-3xl text-green-600 mb-2"></i>
                 <p className="font-mono text-stone-500">{t.analyzing}</p>
             </div>
        )}

        {analysis && (
            <div className="mt-8 bg-white dark:bg-stone-800 p-8 rounded-3xl border-l-8 border-green-500 shadow-2xl">
                <div className="flex items-center gap-3 mb-4 text-green-600 font-bold tracking-widest text-sm uppercase">
                    <i className="fa-solid fa-check-circle"></i> {t.complete}
                </div>
                <p className="text-lg leading-relaxed dark:text-stone-200 whitespace-pre-line">{analysis}</p>
            </div>
        )}
      </div>
    </div>
  );
};
export default CropDoctor;