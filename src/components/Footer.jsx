import React from 'react';

const Footer = () => {
  const LOGO_URL = "https://horizons-cdn.hostinger.com/3951ebcb-0c20-4478-9cf2-fbdb4a3bdec7/0f6862848da4f6d5e0c9685710cb5a85.jpg";

  return (
    <footer className="bg-slate-900 text-slate-300 py-8 border-t border-red-900 print:hidden mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center gap-4">
          <div className="bg-white p-1 rounded-full h-12 w-12 flex items-center justify-center overflow-hidden">
            <img 
              src={LOGO_URL} 
              alt="FCRN Logo" 
              className="h-full w-full object-contain"
            />
          </div>
          <div>
            <p className="font-bold text-white text-lg leading-none">Frente Cardenista</p>
            <p className="text-xs text-slate-400">de Reconstrucción Nacional A.C.</p>
          </div>
        </div>
        
        <div className="text-center md:text-right space-y-1">
          <p className="text-sm">&copy; {new Date().getFullYear()} FCRN System. All rights reserved.</p>
          <p className="text-xs text-slate-500">
            Sistema de Registro y Verificación Vehicular
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;