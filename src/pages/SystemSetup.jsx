import React, { useState } from 'react';
import { Shield, Users, CheckCircle, XCircle, Loader2, Terminal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { supabase } from '@/lib/customSupabaseClient';
import { toast } from '@/components/ui/use-toast';

const SystemSetup = () => {
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState([]);

  const handleSeedEmployees = async () => {
    setLoading(true);
    setLogs([]);
    
    try {
      const { data, error } = await supabase.functions.invoke('seed-employees');
      
      if (error) throw error;

      setLogs(data);
      toast({
        title: "Process Completed",
        description: "Employee account creation process finished.",
      });
    } catch (err) {
      console.error(err);
      toast({
        title: "Error",
        description: "Failed to invoke seed function: " + err.message,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-8 flex items-center justify-center">
      <Card className="w-full max-w-2xl shadow-xl">
        <CardHeader className="border-b bg-white rounded-t-xl">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Shield className="w-6 h-6 text-blue-700" />
            </div>
            <div>
              <CardTitle>System Initialization</CardTitle>
              <CardDescription>Administrative tools for system setup</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-6 space-y-6">
          <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 flex items-start gap-3">
            <Users className="w-5 h-5 text-blue-600 mt-0.5" />
            <div>
              <h3 className="font-medium text-blue-900">Seed Employee Accounts</h3>
              <p className="text-sm text-blue-700 mt-1">
                This action will create the default employee accounts (Mario, Ángel, Héctor, Raúl, Javis, Norte) in the authentication database.
                If an account already exists, it will be skipped.
              </p>
            </div>
          </div>

          <Button 
            size="lg" 
            className="w-full bg-slate-900 hover:bg-slate-800"
            onClick={handleSeedEmployees}
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Creating Accounts...
              </>
            ) : (
              <>
                <Terminal className="w-4 h-4 mr-2" />
                Initialize Employees
              </>
            )}
          </Button>

          {logs.length > 0 && (
            <div className="mt-6 border rounded-lg overflow-hidden">
              <div className="bg-slate-100 px-4 py-2 border-b text-xs font-mono text-slate-500 uppercase">
                Execution Log
              </div>
              <div className="bg-slate-950 p-4 font-mono text-sm max-h-64 overflow-y-auto">
                {logs.map((log, idx) => (
                  <div key={idx} className="flex items-center gap-2 mb-2 last:mb-0">
                    {log.status === 'created' ? (
                      <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
                    )}
                    <span className={log.status === 'created' ? 'text-green-400' : 'text-red-400'}>
                      {log.email}
                    </span>
                    <span className="text-slate-500">-</span>
                    <span className="text-slate-300">
                      {log.status === 'created' ? 'Created Successfully' : log.message}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default SystemSetup;