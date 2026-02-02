import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Edit2, Trash2, Search, Users, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

const EmployeeManagement = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [employeeToDelete, setEmployeeToDelete] = useState(null);

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'employee')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setEmployees(data || []);
    } catch (error) {
      console.error('Error fetching employees:', error);
      toast({
        title: 'Error',
        description: 'Failed to load employees from database.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const handleAddEmployee = () => {
    // Since we are using Supabase Auth, we can't just "insert" a user easily from client side
    // without logging out the current admin. We direct them to the setup page or show info.
    toast({
      title: "System Notice",
      description: "To add new employees, please use the System Setup page (/setup) or the Admin Console to ensure secure credential generation.",
    });
    setIsAddModalOpen(false);
  };

  const handleDeleteEmployee = async () => {
    if (employeeToDelete) {
      // Note: Deleting from 'profiles' doesn't delete from Auth. 
      // Real deletion requires an Edge Function. For now we just simulate or warn.
      toast({
        title: "Restricted Action",
        description: "Deleting users requires Admin API access. Please contact system administrator.",
        variant: "destructive"
      });
    }
    setDeleteDialogOpen(false);
    setEmployeeToDelete(null);
  };

  const openDeleteDialog = (id) => {
    setEmployeeToDelete(id);
    setDeleteDialogOpen(true);
  };

  const filteredEmployees = employees.filter(
    (emp) =>
      (emp.full_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (emp.email || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-7xl mx-auto"
      >
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <Users className="w-10 h-10 text-blue-400" />
            <h1 className="text-4xl font-bold text-white">Employee Management</h1>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={fetchEmployees}
              variant="outline"
              className="border-slate-600 text-slate-300 hover:bg-slate-800"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button
              onClick={() => setIsAddModalOpen(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white transition-all duration-300 hover:scale-105"
            >
              <Plus className="w-5 h-5 mr-2" />
              Add Employee
            </Button>
          </div>
        </div>

        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search employees by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-slate-800/50 border border-slate-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-300"
            />
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12 text-white">Loading employees...</div>
        ) : (
          <div className="grid gap-6">
            {filteredEmployees.map((employee, index) => (
              <motion.div
                key={employee.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6 hover:border-blue-500 transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/20"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="text-2xl font-semibold text-white mb-2">{employee.full_name || 'Unknown Name'}</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-gray-300">
                      <div>
                        <span className="text-gray-400">Role:</span> <span className="capitalize">{employee.role}</span>
                      </div>
                      <div>
                        <span className="text-gray-400">Email:</span> {employee.email}
                      </div>
                      <div>
                        <span className="text-gray-400">Joined:</span> {new Date(employee.created_at).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 ml-4">
                    <Button
                      onClick={() => openDeleteDialog(employee.id)}
                      variant="outline"
                      size="icon"
                      className="border-red-500 text-red-400 hover:bg-red-500 hover:text-white transition-all duration-300"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {!loading && filteredEmployees.length === 0 && (
          <div className="text-center py-12">
            <Users className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400 text-lg">No employees found in database</p>
          </div>
        )}
      </motion.div>

      {/* Add Employee Modal Info */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-slate-800 rounded-lg p-6 max-w-md w-full border border-slate-700"
          >
            <h2 className="text-2xl font-bold text-white mb-4">Add New Employee</h2>
            <p className="text-gray-300 mb-6">
              To ensure security, new employee accounts must be created via the System Setup page or the Supabase Dashboard.
            </p>
            <div className="flex gap-3">
              <Button
                onClick={() => window.location.href = '/setup'}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
              >
                Go to Setup
              </Button>
              <Button
                onClick={() => setIsAddModalOpen(false)}
                variant="outline"
                className="flex-1 border-slate-600 text-gray-300 hover:bg-slate-700"
              >
                Close
              </Button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="bg-slate-800 border-slate-700">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Restricted Action</AlertDialogTitle>
            <AlertDialogDescription className="text-gray-300">
              Deleting users directly from this interface is currently restricted for security. Please use the database dashboard to remove user access.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-slate-700 text-white hover:bg-slate-600 border-slate-600">
              Close
            </AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default EmployeeManagement;