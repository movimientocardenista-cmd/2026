import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Wifi, WifiOff, RefreshCw, AlertCircle } from 'lucide-react';
const SupabaseStatus = () => {
  const [status, setStatus] = useState('checking'); // checking, connected, error
  const [latency, setLatency] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const checkConnection = async () => {
    setStatus('checking');
    const start = performance.now();
    try {
      // We try to fetch a simple count from certificates to verify DB access
      const {
        data,
        error
      } = await supabase.from('certificates').select('count', {
        count: 'exact',
        head: true
      });
      if (error) {
        throw error;
      }
      const end = performance.now();
      setLatency(Math.round(end - start));
      setStatus('connected');
      console.log("✅ Supabase Status Check: Connected");
    } catch (err) {
      console.error("❌ Supabase Status Check Failed:", err);
      setStatus('error');
      setErrorMessage(err.message || 'Connection failed');
    }
  };
  useEffect(() => {
    checkConnection();
    // Check every 45 seconds
    const interval = setInterval(checkConnection, 45000);
    return () => clearInterval(interval);
  }, []);
  if (status === 'connected') {
    return <div className="fixed bottom-4 right-4 z-50 animate-in fade-in slide-in-from-bottom-4">
        <div className="bg-white/90 backdrop-blur border border-green-200 text-green-700 px-3 py-2 rounded-full shadow-lg flex items-center gap-2 text-xs font-medium">
          <div className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500">Conexión Cardenista al 100%</span>
          </div>
          <span>Connected ({latency}ms)</span>
        </div>
      </div>;
  }
  if (status === 'error') {
    return <div className="fixed bottom-4 right-4 z-50 animate-in fade-in slide-in-from-bottom-4">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg shadow-lg max-w-xs">
          <div className="flex items-center gap-2 font-bold text-sm mb-1">
            <WifiOff className="w-4 h-4" />
            <span>Disconnected</span>
          </div>
          <p className="text-xs opacity-90 mb-2">
            {errorMessage.includes('fetch') ? 'Network Error' : errorMessage.slice(0, 50)}
          </p>
          <button onClick={checkConnection} className="text-xs bg-red-100 hover:bg-red-200 text-red-800 px-2 py-1 rounded flex items-center gap-1 w-full justify-center transition-colors">
            <RefreshCw className="w-3 h-3" /> Retry Connection
          </button>
        </div>
      </div>;
  }
  return <div className="fixed bottom-4 right-4 z-50">
      <div className="bg-slate-800 text-slate-200 px-3 py-2 rounded-full shadow-lg flex items-center gap-2 text-xs font-medium opacity-80">
        <RefreshCw className="w-3 h-3 animate-spin" />
        <span>Connecting...</span>
      </div>
    </div>;
};
export default SupabaseStatus;