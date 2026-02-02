import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, FileCheck, Users, Search, QrCode, Eye, Edit, Car, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { db } from '@/lib/db';
import { toast } from '@/components/ui/use-toast';

const Dashboard = () => {
  const navigate = useNavigate();
  const [affiliates, setAffiliates] = useState([]);
  const [scans, setScans] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [role, setRole] = useState('employee');
  const [loading, setLoading] = useState(true);
  
  // Employee specific state
  const [employeeSearchQuery, setEmployeeSearchQuery] = useState('');
  const [searchResult, setSearchResult] = useState(null);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    const init = async () => {
      const session = db.auth.getSession();
      if (!session) {
        navigate('/login');
        return;
      }
      
      const userRole = session.user.role || 'employee';
      setRole(userRole);

      if (userRole === 'admin') {
        const { data: affData } = await db.affiliates.getAll();
        const { data: scanData } = await db.scans.getHistory();
        setAffiliates(affData || []);
        setScans(scanData || []);
      }
      setLoading(false);
    };
    init();
  }, [navigate]);

  const handleEmployeeSearch = async () => {
    if (!employeeSearchQuery) return;
    setSearching(true);
    setSearchResult(null);
    
    try {
      let data, error;
      
      // Check if input looks like a plate number (FCC-XXXX)
      if (employeeSearchQuery.toUpperCase().startsWith('FCC-')) {
        const result = await db.affiliates.getByPlateNumber(employeeSearchQuery.toUpperCase());
        data = result.data;
        error = result.error;
      } else {
        // Fallback to certificate ID search
        const result = await db.affiliates.getById(employeeSearchQuery);
        data = result.data;
        error = result.error;
      }

      if (error || !data) {
        toast({
          title: "Not Found",
          description: "No certificate found with that code or plate number.",
          variant: "destructive"
        });
      } else {
        setSearchResult(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSearching(false);
    }
  };

  if (loading) return <div className="flex justify-center items-center h-screen">Loading...</div>;

  // ----------------------------------------------------------------------
  // EMPLOYEE VIEW
  // ----------------------------------------------------------------------
  if (role === 'employee') {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Employee Portal</h1>
          <p className="text-slate-500">Manage affiliates and registrations</p>
        </div>

        <div className="grid gap-8">
          {/* Quick Action: Register */}
          <Card className="border-t-4 border-t-red-600 shadow-md hover:shadow-lg transition-shadow">
            <CardContent className="p-8 flex flex-col items-center text-center">
              <div className="p-4 bg-red-100 rounded-full mb-4">
                <Plus className="w-8 h-8 text-red-600" />
              </div>
              <h2 className="text-xl font-bold mb-2">Register New Affiliate</h2>
              <p className="text-slate-500 mb-6 max-w-md">
                Create a new certificate record for a client. Requires vehicle information and documentation.
              </p>
              <Link to="/register">
                <Button size="lg" className="bg-red-600 hover:bg-red-700 w-full sm:w-auto">
                  Start Registration
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Search & Edit */}
          <Card className="shadow-md">
            <CardHeader>
              <CardTitle>Find Affiliate</CardTitle>
              <CardDescription>Search by Certificate Code (e.g., FC-...) or Plate Number (FCC-XXXX).</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2 mb-6">
                <Input 
                  placeholder="Enter Code or Plate (FCC-8000)..." 
                  value={employeeSearchQuery}
                  onChange={(e) => setEmployeeSearchQuery(e.target.value)}
                  className="text-lg uppercase"
                />
                <Button 
                  onClick={handleEmployeeSearch} 
                  disabled={searching}
                  className="bg-slate-900 hover:bg-slate-800"
                >
                  {searching ? "..." : <Search className="w-5 h-5" />}
                </Button>
              </div>

              {searchResult && (
                <div className="bg-slate-50 rounded-lg border p-6 animate-in fade-in slide-in-from-bottom-2">
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">{searchResult.name}</h3>
                      <p className="text-sm text-red-600 font-mono">{searchResult.certificateId}</p>
                      {searchResult.vehicle.plate_number && (
                        <p className="text-sm font-bold text-slate-700 mt-1">Plate: {searchResult.vehicle.plate_number}</p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Link to={`/register?edit=${searchResult.id}`}>
                        <Button variant="outline" size="sm" className="border-red-200 text-red-700 hover:bg-red-50">
                          <Edit className="w-4 h-4 mr-2" />
                          Edit
                        </Button>
                      </Link>
                      <Link to={`/certificate/${searchResult.id}`}>
                        <Button size="sm" className="bg-red-600 hover:bg-red-700">
                          <Eye className="w-4 h-4 mr-2" />
                          View Cert
                        </Button>
                      </Link>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-slate-900 font-medium border-b pb-2">
                        <User className="w-4 h-4 text-slate-500" />
                        Client Details
                      </div>
                      <div className="text-sm space-y-1">
                        <p><span className="text-slate-500">Email:</span> {searchResult.email}</p>
                        <p><span className="text-slate-500">Phone:</span> {searchResult.phone}</p>
                        <p><span className="text-slate-500">Address:</span> {searchResult.address}</p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-slate-900 font-medium border-b pb-2">
                        <Car className="w-4 h-4 text-slate-500" />
                        Vehicle Details
                      </div>
                      <div className="text-sm space-y-1">
                        <p><span className="text-slate-500">Vehicle:</span> {searchResult.vehicle.brand} {searchResult.vehicle.model} ({searchResult.vehicle.year})</p>
                        <p><span className="text-slate-500">Official Plate:</span> {searchResult.vehicle.plate}</p>
                        <p><span className="text-slate-500">VIN:</span> {searchResult.vehicle.vin}</p>
                        <p><span className="text-slate-500">Engine:</span> {searchResult.vehicle.engine}</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // ----------------------------------------------------------------------
  // ADMIN VIEW
  // ----------------------------------------------------------------------
  const filteredAffiliates = affiliates.filter(a => 
    a.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.certificateId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.vehicle.plate.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (a.vehicle.plate_number && a.vehicle.plate_number.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Admin Dashboard</h1>
          <p className="text-slate-500">Overview of affiliates and certificate verifications</p>
        </div>
        <Link to="/register">
          <Button className="bg-red-600 hover:bg-red-700">
            <Plus className="w-4 h-4 mr-2" />
            New Registration
          </Button>
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Affiliates</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{affiliates.length}</div>
            <p className="text-xs text-muted-foreground">Active members registered</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Verifications</CardTitle>
            <QrCode className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{scans.length}</div>
            <p className="text-xs text-muted-foreground">QR scans recorded</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Recent Activity</CardTitle>
            <FileCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {scans.filter(s => new Date(s.timestamp) > new Date(Date.now() - 86400000)).length}
            </div>
            <p className="text-xs text-muted-foreground">Scans in last 24 hours</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Affiliates List */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-slate-900">Registered Affiliates</h2>
            <div className="relative w-64">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-slate-400" />
              <Input 
                placeholder="Search name, plate, ID..." 
                className="pl-8 focus:ring-red-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-slate-500 font-medium border-b">
                  <tr>
                    <th className="px-6 py-3">Certificate ID</th>
                    <th className="px-6 py-3">Name</th>
                    <th className="px-6 py-3">Vehicle</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredAffiliates.length > 0 ? (
                    filteredAffiliates.map((affiliate) => (
                      <tr key={affiliate.id} className="hover:bg-slate-50/50">
                        <td className="px-6 py-4 font-medium text-red-600">
                          {affiliate.certificateId}
                          {affiliate.vehicle.plate_number && (
                            <div className="text-xs text-slate-500 font-mono">{affiliate.vehicle.plate_number}</div>
                          )}
                        </td>
                        <td className="px-6 py-4">{affiliate.name}</td>
                        <td className="px-6 py-4">
                          <div className="flex flex-col">
                            <span>{affiliate.vehicle.brand} {affiliate.vehicle.model}</span>
                            <span className="text-xs text-slate-400">{affiliate.vehicle.plate}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            Active
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <Link to={`/certificate/${affiliate.id}`}>
                            <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700 hover:bg-red-50">
                              <Eye className="w-4 h-4 mr-1" />
                              View
                            </Button>
                          </Link>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="px-6 py-8 text-center text-slate-500">
                        No affiliates found matching your search.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Recent Scans Sidebar */}
        <div className="space-y-6">
          <h2 className="text-xl font-semibold text-slate-900">Recent Verifications</h2>
          <div className="bg-white rounded-lg border shadow-sm p-4 space-y-4">
            {scans.length > 0 ? (
              scans.slice(0, 8).map((scan) => (
                <div key={scan.id} className="flex items-start gap-3 pb-3 border-b last:border-0 last:pb-0">
                  <div className={`mt-1 p-1.5 rounded-full ${scan.status === 'valid' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                    <QrCode className="w-3 h-3" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-900">
                      {scan.status === 'valid' ? 'Valid Certificate Scanned' : 'Invalid Scan Attempt'}
                    </p>
                    <p className="text-xs text-slate-500">ID: {scan.certificateId}</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {new Date(scan.timestamp).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500 text-center py-4">No scan history yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;