import React, { useState, useRef, useEffect } from 'react';
import { chatWithTeacher, generateSpeech, transcribeAudio, findNearbyPlaces } from '../services/geminiService';
import { Language, Message } from '../types';
import { translations } from '../translations';

const AITeacher: React.FC<{ language: Language }> = ({ language }) => {
  const t = translations[language].teacher;
  const [messages, setMessages] = useState<Message[]>([{ id: '1', text: t.intro, sender: 'ai', timestamp: Date.now() }]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState<string | null>(null); // ID of message playing
  const [mode, setMode] = useState<'chat' | 'maps'>('chat');
  
  const bottomRef = useRef<HTMLDivElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // --- AUDIO RECORDING ---
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
            const base64Audio = (reader.result as string).split(',')[1];
            setIsLoading(true);
            const transcription = await transcribeAudio(base64Audio);
            setIsLoading(false);
            if (transcription) setInputText(transcription);
        };
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Error accessing microphone:", err);
      alert("Microphone access denied.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  // --- TTS PLAYBACK ---
  const handleSpeak = async (msg: Message) => {
    if (isPlaying) return; // simple lock
    setIsPlaying(msg.id);
    const audioData = await generateSpeech(msg.text);
    if (audioData) {
        try {
            const binaryString = atob(audioData);
            const len = binaryString.length;
            const bytes = new Uint8Array(len);
            for (let i = 0; i < len; i++) bytes[i] = binaryString.charCodeAt(i);
            
            const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
            const buffer = await audioContext.decodeAudioData(bytes.buffer);
            const source = audioContext.createBufferSource();
            source.buffer = buffer;
            source.connect(audioContext.destination);
            source.start(0);
            source.onended = () => setIsPlaying(null);
        } catch (e) {
            console.error("Audio Playback Error", e);
            setIsPlaying(null);
        }
    } else {
        setIsPlaying(null);
    }
  };

  // --- SEND HANDLER ---
  const handleSend = async () => {
    if (!inputText.trim()) return;
    
    const userMsg: Message = { id: Date.now().toString(), text: inputText, sender: 'user', timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsLoading(true);

    if (mode === 'maps') {
        // Handle Maps Grounding Request
        if (!navigator.geolocation) {
           const result = await findNearbyPlaces(userMsg.text);
           setMessages(prev => [...prev, { id: (Date.now()+1).toString(), text: result.text, sender: 'ai', timestamp: Date.now(), groundingChunks: result.chunks }]);
           setIsLoading(false);
           return;
        }

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude } = position.coords;
                const result = await findNearbyPlaces(userMsg.text, { lat: latitude, lng: longitude });
                setMessages(prev => [...prev, { 
                    id: (Date.now()+1).toString(), 
                    text: result.text, 
                    sender: 'ai', 
                    timestamp: Date.now(),
                    groundingChunks: result.chunks
                }]);
                setIsLoading(false);
            },
            async (err) => {
                // Fallback without location
                console.warn("Geolocation denied/error", err);
                const result = await findNearbyPlaces(userMsg.text); // Try without location
                setMessages(prev => [...prev, { id: (Date.now()+1).toString(), text: result.text + " (Note: Location access was denied, results may not be near you.)", sender: 'ai', timestamp: Date.now(), groundingChunks: result.chunks }]);
                setIsLoading(false);
            }
        );
    } else {
        // Handle Chat Request (Thinking Model)
        const history = messages.map(m => ({ role: m.sender === 'user' ? 'user' : 'model', parts: [{ text: m.text }] }));
        const responseText = await chatWithTeacher(userMsg.text, language, history);
        setMessages(prev => [...prev, { id: (Date.now()+1).toString(), text: responseText, sender: 'ai', timestamp: Date.now() }]);
        setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen relative pt-24 bg-[#EAE7DC] dark:bg-[#0c0a09]">
      
      {/* Mode Toggle Header */}
      <div className="absolute top-28 left-0 right-0 z-10 flex justify-center gap-4">
        <button 
            onClick={() => setMode('chat')} 
            className={`px-6 py-2 rounded-full font-bold shadow-lg transition-all ${mode === 'chat' ? 'bg-stone-900 text-white' : 'bg-white text-stone-500'}`}
        >
            <i className="fa-solid fa-brain mr-2"></i> Guru
        </button>
        <button 
            onClick={() => setMode('maps')} 
            className={`px-6 py-2 rounded-full font-bold shadow-lg transition-all ${mode === 'maps' ? 'bg-green-600 text-white' : 'bg-white text-stone-500'}`}
        >
            <i className="fa-solid fa-map-location-dot mr-2"></i> Nearby
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-2 space-y-6 pb-32 pt-16">
        {messages.map(msg => (
          <div key={msg.id} className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
            <div className={`max-w-[85%] p-6 rounded-3xl text-lg relative group ${msg.sender === 'user' ? 'bg-stone-900 text-white rounded-br-none' : 'bg-white dark:bg-stone-800 dark:text-white border border-stone-200 dark:border-stone-700 rounded-bl-none shadow-sm'}`}>
                <div className="whitespace-pre-wrap">{msg.text}</div>

                {/* Grounding Chips (Maps & Web) */}
                {msg.groundingChunks && msg.groundingChunks.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                        {msg.groundingChunks.map((chunk: any, i: number) => {
                             // Render Web Links
                             if (chunk.web?.uri) {
                                return (
                                    <a key={i} href={chunk.web.uri} target="_blank" rel="noreferrer" className="bg-stone-100 dark:bg-stone-700 px-3 py-1 rounded-lg text-sm text-blue-600 dark:text-blue-400 font-bold hover:underline truncate max-w-[200px] block">
                                        <i className="fa-solid fa-link mr-1"></i> {chunk.web.title || "Web Link"}
                                    </a>
                                );
                             }
                             // Render Map Locations (CRITICAL FIX: This was missing!)
                             if (chunk.maps?.googleMapsUri || chunk.maps?.uri) {
                                const uri = chunk.maps.googleMapsUri || chunk.maps.uri;
                                return (
                                    <a key={i} href={uri} target="_blank" rel="noreferrer" className="bg-green-100 dark:bg-green-900/30 px-3 py-1 rounded-lg text-sm text-green-700 dark:text-green-300 font-bold hover:underline truncate max-w-[200px] block border border-green-200 dark:border-green-800">
                                        <i className="fa-solid fa-location-dot mr-1"></i> {chunk.maps.title || "Map Location"}
                                    </a>
                                );
                             }
                             return null;
                        })}
                    </div>
                )}
                
                {/* TTS Button */}
                {msg.sender === 'ai' && (
                    <button 
                        onClick={() => handleSpeak(msg)}
                        className={`absolute -bottom-8 left-0 w-8 h-8 rounded-full flex items-center justify-center transition-colors ${isPlaying === msg.id ? 'bg-green-500 text-white' : 'bg-stone-200 dark:bg-stone-700 text-stone-500'}`}
                    >
                        {isPlaying === msg.id ? <i className="fa-solid fa-volume-high animate-pulse"></i> : <i className="fa-solid fa-volume-off"></i>}
                    </button>
                )}
            </div>
          </div>
        ))}
        {isLoading && (
            <div className="text-sm text-center text-stone-500 animate-pulse font-mono flex flex-col items-center gap-2">
                <i className={`fa-solid ${mode === 'maps' ? 'fa-satellite-dish' : 'fa-brain'} fa-spin text-2xl`}></i>
                {mode === 'maps' ? 'Scanning Satellite Data...' : t.thinking}
            </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-[#EAE7DC] via-[#EAE7DC] to-transparent dark:from-[#0c0a09] dark:via-[#0c0a09]">
        <div className="max-w-4xl mx-auto flex gap-2 items-center">
          
          {/* Mic Button */}
          <button 
            onMouseDown={startRecording}
            onMouseUp={stopRecording}
            onTouchStart={startRecording}
            onTouchEnd={stopRecording}
            className={`w-14 h-14 rounded-full shadow-xl flex items-center justify-center transition-colors ${isRecording ? 'bg-red-500 text-white scale-110' : 'bg-white dark:bg-stone-800 text-stone-600 dark:text-white'}`}
          >
            <i className="fa-solid fa-microphone text-xl"></i>
          </button>

          <input 
            value={inputText} 
            onChange={e => setInputText(e.target.value)} 
            onKeyDown={e => e.key === 'Enter' && handleSend()} 
            className="flex-1 bg-white dark:bg-stone-800 p-5 rounded-full outline-none shadow-xl border border-stone-200 dark:border-stone-700 dark:text-white text-lg" 
            placeholder={mode === 'maps' ? "e.g. Nearest Mandi..." : t.placeholder} 
          />
          
          <button onClick={handleSend} className="w-16 h-16 bg-green-600 rounded-full text-white shadow-xl hover:scale-110 transition-transform flex items-center justify-center">
            <i className={`fa-solid ${mode === 'maps' ? 'fa-search' : 'fa-paper-plane'} text-xl`}></i>
          </button>
        </div>
      </div>
    </div>
  );
};
export default AITeacher;