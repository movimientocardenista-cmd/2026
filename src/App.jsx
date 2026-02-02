import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from '@/components/ui/toaster';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Login from '@/pages/Login';
import Dashboard from '@/pages/Dashboard';
import Register from '@/pages/Register';
import Certificate from '@/pages/Certificate';
import Verification from '@/pages/Verification';
import SystemSetup from '@/pages/SystemSetup';
import SupabaseStatus from '@/components/SupabaseStatus';
import ChatAssistant from '@/components/ChatAssistant';
import InstallPWA from '@/components/InstallPWA';
import { db } from '@/lib/db';
import { supabase } from '@/lib/customSupabaseClient';

// Protected Route Wrapper
const ProtectedRoute = ({ children }) => {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check active session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    // Listen for changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return <div className="flex h-screen items-center justify-center">Loading...</div>;
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

function App() {
  useEffect(() => {
    db.init();
    
    // Explicit Connection Test on App Mount
    const runConnectionDiagnostics = async () => {
      console.group("🔍 Runtime Connection Test");
      
      try {
        // 1. Check URL and Key availability
        const url = import.meta.env.VITE_SUPABASE_URL;
        if (!url) console.error("❌ App.jsx: VITE_SUPABASE_URL is undefined");

        // 2. Attempt simple query
        console.log("Attempting to fetch from 'certificates' table...");
        const { data, error, count } = await supabase
          .from('certificates')
          .select('*', { count: 'exact', head: true });
        
        if (error) {
          console.error("❌ Connection Test Failed:", error);
          console.error("   Message:", error.message);
          console.error("   Hint:", error.hint);
        } else {
          console.log("✅ Connection Test Passed!");
          console.log(`   Table 'certificates' is accessible. Row count: ${count}`);
        }
      } catch (err) {
        console.error("❌ Unexpected Error during connection test:", err);
      }
      console.groupEnd();
    };
    
    runConnectionDiagnostics();
  }, []);

  return (
    <Router>
      <div className="min-h-screen bg-slate-50 font-sans text-slate-900 flex flex-col">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Navigate to="/verify" replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/verify" element={<Verification />} />
            <Route path="/setup" element={<SystemSetup />} />
            
            {/* Protected Routes */}
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } />
            <Route path="/register" element={
              <ProtectedRoute>
                <Register />
              </ProtectedRoute>
            } />
            <Route path="/certificate/:id" element={
              <ProtectedRoute>
                <Certificate />
              </ProtectedRoute>
            } />
          </Routes>
        </main>
        <Footer />
        <ChatAssistant />
        <InstallPWA />
        <SupabaseStatus />
        <Toaster />
      </div>
    </Router>
  );
}

export default App;