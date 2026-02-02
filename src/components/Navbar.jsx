import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, User, LayoutDashboard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { db } from '@/lib/db';
import { toast } from '@/components/ui/use-toast';

const Navbar = () => {
  const navigate = useNavigate();
  const session = db.auth.getSession();
  const LOGO_URL = "https://horizons-cdn.hostinger.com/3951ebcb-0c20-4478-9cf2-fbdb4a3bdec7/0f6862848da4f6d5e0c9685710cb5a85.jpg";

  const handleLogout = async () => {
    await db.auth.logout();
    toast({ title: "Logged out successfully" });
    navigate('/login');
  };

  return (
    <nav className="bg-slate-900 border-b border-red-900 text-white print:hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="bg-white p-0.5 rounded-full h-10 w-10 flex items-center justify-center overflow-hidden transition-transform group-hover:scale-105">
              <img 
                src={LOGO_URL} 
                alt="FCRN Logo" 
                className="h-full w-full object-contain"
              />
            </div>
            <span className="font-bold text-xl tracking-tight group-hover:text-red-100 transition-colors">
              Frente Cardenista
            </span>
          </Link>

          <div className="flex items-center gap-4">
            <Link to="/verify" className="text-slate-300 hover:text-white text-sm font-medium transition-colors hidden sm:block">
              Verify Certificate
            </Link>
            
            {session ? (
              <>
                <Link to="/dashboard">
                  <Button variant="ghost" className="text-slate-300 hover:text-white hover:bg-slate-800">
                    <LayoutDashboard className="h-4 w-4 mr-2" />
                    <span className="hidden sm:inline">Dashboard</span>
                  </Button>
                </Link>
                <div className="flex items-center gap-2 pl-4 border-l border-slate-700">
                  <div className="flex flex-col items-end mr-2 hidden md:flex">
                    <span className="text-sm font-medium">{session.user.name}</span>
                    <span className="text-xs text-red-400 capitalize">{session.user.role}</span>
                  </div>
                  <Button onClick={handleLogout} variant="destructive" size="sm" className="bg-red-700 hover:bg-red-800">
                    <LogOut className="h-4 w-4" />
                  </Button>
                </div>
              </>
            ) : (
              <Link to="/login">
                <Button className="bg-red-600 hover:bg-red-700">
                  <User className="h-4 w-4 mr-2" />
                  Login
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;