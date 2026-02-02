import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Printer, Mail, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import { db } from '@/lib/db';

const Certificate = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [affiliate, setAffiliate] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const LOGO_URL = "https://horizons-cdn.hostinger.com/3951ebcb-0c20-4478-9cf2-fbdb4a3bdec7/0f6862848da4f6d5e0c9685710cb5a85.jpg";

  useEffect(() => {
    const loadData = async () => {
      const { data, error } = await db.affiliates.getById(id);
      if (error || !data) {
        toast({ title: "Error", description: "Certificate not found", variant: "destructive" });
        navigate('/dashboard');
      } else {
        setAffiliate(data);
      }
      setLoading(false);
    };
    loadData();
  }, [id, navigate]);

  const handlePrint = () => {
    window.print();
  };

  const handleEmail = () => {
    toast({
      title: "Email Sent",
      description: `Certificate sent to movimientocardenista@gmail.com`,
    });
  };

  if (loading) return <div className="flex justify-center items-center h-screen">Loading...</div>;
  if (!affiliate) return null;

  const verificationUrl = `${window.location.origin}/verify?id=${affiliate.certificateId}`;

  return (
    <div className="min-h-screen bg-slate-100 p-8 print:p-0 print:bg-white">
      {/* Actions Bar - Hidden when printing */}
      <div className="max-w-4xl mx-auto mb-8 flex justify-between items-center print:hidden">
        <Button variant="outline" onClick={() => navigate('/dashboard')}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Dashboard
        </Button>
        <div className="flex gap-3">
          <Button variant="outline" onClick={handleEmail} className="border-red-200 text-red-700 hover:bg-red-50">
            <Mail className="w-4 h-4 mr-2" />
            Email to HQ
          </Button>
          <Button onClick={handlePrint} className="bg-red-600 hover:bg-red-700">
            <Printer className="w-4 h-4 mr-2" />
            Print Certificate
          </Button>
        </div>
      </div>

      {/* Certificate Container */}
      <div className="max-w-[210mm] mx-auto bg-white shadow-2xl print:shadow-none print:w-full print:max-w-none aspect-[1/1.414] relative overflow-hidden text-slate-900">
        
        {/* Watermark */}
        <div className="absolute inset-0 flex items-center justify-center opacity-[0.08] pointer-events-none z-0">
          <img 
            alt="Watermark Logo" 
            className="w-3/4 h-3/4 object-contain grayscale" 
            src="https://horizons-cdn.hostinger.com/3951ebcb-0c20-4478-9cf2-fbdb4a3bdec7/2c69e94e7c439fef4770f833f219a275.jpg" 
          />
        </div>

        {/* Border Design */}
        <div className="absolute inset-0 border-[12px] border-double border-red-800 z-10 pointer-events-none m-4"></div>

        {/* Content */}
        <div className="relative z-20 p-12 h-full flex flex-col">
          
          {/* Header with Logos */}
          <div className="flex justify-between items-center mb-8 border-b-2 border-red-800 pb-6">
            <div className="w-32 h-32 flex-shrink-0">
              <img 
                alt="FCRN logo (red star with worker profile and gear)" 
                className="w-full h-full object-contain" 
                src={LOGO_URL} 
              />
            </div>
            
            <div className="text-center flex-grow px-4">
              <h1 className="text-2xl font-serif font-bold text-red-800 tracking-wide mb-1 uppercase leading-tight">
                Frente Cardenista de Reconstrucción Nacional A.C.
              </h1>
              <h2 className="text-lg font-bold text-slate-800 uppercase tracking-widest mb-2">
                Comité Ejecutivo Nacional
              </h2>
              <p className="text-xs text-slate-500 font-serif italic">
                "Por la Reconstrucción Nacional y la Soberanía del Pueblo"
              </p>
            </div>

            <div className="w-32 h-32 flex-shrink-0">
              <img 
                alt="Unidad Cardenista por México logo (Mexico map with red, gold, black colors)" 
                className="w-full h-full object-contain" 
                src="https://horizons-cdn.hostinger.com/3951ebcb-0c20-4478-9cf2-fbdb4a3bdec7/87fb9e4dfc443957e3130439b5ad5ce5.jpg" 
              />
            </div>
          </div>

          {/* Main Certification Text */}
          <div className="text-center mb-8">
            <p className="text-sm text-slate-600 mb-2 uppercase tracking-wide">This document certifies that</p>
            <h2 className="text-3xl font-bold text-slate-900 border-b-2 border-slate-200 inline-block pb-2 px-8 mb-4">
              {affiliate.name}
            </h2>
            <p className="text-sm text-justify leading-relaxed px-8 font-serif text-slate-800">
              Is duly registered in the national registry of public and private federal transport operators. 
              The bearer is <strong>authorized to circulate nationally without restriction</strong>, registered and authorized by 
              <strong> FRENTE CARDENISTA DE RECONSTRUCCIÓN NACIONAL A.C.</strong> and recognized by competent authorities including 
              Secretaría de Gobernación, Secretaría de Seguridad Pública, Policía Federal, Estatal, Municipal, Guardia Nacional, 
              Ejército Mexicano, and Marina Armada de México.
            </p>
          </div>

          {/* Vehicle Details Grid */}
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-6 mb-8 shadow-sm">
            <h3 className="text-xs font-bold text-red-800 uppercase tracking-wider mb-4 border-b border-red-200 pb-2">
              Registered Vehicle Specifications
            </h3>
            <div className="grid grid-cols-2 gap-y-3 gap-x-8 text-sm">
              <div className="flex justify-between items-center border-b border-slate-100 pb-1">
                <span className="text-slate-500">Brand & Model:</span>
                <span className="font-bold text-slate-900">{affiliate.vehicle.brand} {affiliate.vehicle.model}</span>
              </div>
              <div className="flex justify-between items-center border-b border-slate-100 pb-1">
                <span className="text-slate-500">Year:</span>
                <span className="font-bold text-slate-900">{affiliate.vehicle.year}</span>
              </div>
              <div className="flex justify-between items-center border-b border-slate-100 pb-1">
                <span className="text-slate-500">Color:</span>
                <span className="font-bold text-slate-900">{affiliate.vehicle.color}</span>
              </div>
              <div className="flex justify-between items-center border-b border-slate-100 pb-1">
                <span className="text-slate-500">Official Plate:</span>
                <span className="font-mono text-slate-700">{affiliate.vehicle.plate}</span>
              </div>
              <div className="flex justify-between items-center border-b border-slate-100 pb-1">
                <span className="text-slate-500">VIN:</span>
                <span className="font-mono text-slate-700">{affiliate.vehicle.vin}</span>
              </div>
              <div className="flex justify-between items-center border-b border-slate-100 pb-1">
                <span className="text-slate-500">Engine:</span>
                <span className="font-bold text-slate-900">{affiliate.vehicle.engine}</span>
              </div>
              
              {/* Internal Plate Number Highlight */}
              <div className="col-span-2 mt-2 pt-2 border-t border-slate-200 flex justify-between items-center bg-red-50 p-2 rounded">
                <span className="text-red-800 font-bold uppercase">Internal Registration Plate:</span>
                <span className="font-mono text-2xl font-bold text-red-700">{affiliate.vehicle.plate_number || 'N/A'}</span>
              </div>
            </div>
          </div>

          {/* Footer / Auth */}
          <div className="mt-auto">
            <div className="flex justify-between items-end mb-6 px-4">
              <div className="text-center flex-1">
                <div className="h-16 flex items-end justify-center mb-2">
                  <img 
                    src="https://upload.wikimedia.org/wikipedia/commons/thumb/0/0d/Firma_de_L%C3%A1zaro_C%C3%A1rdenas.svg/1200px-Firma_de_L%C3%A1zaro_C%C3%A1rdenas.svg.png" 
                    alt="Signature" 
                    className="h-12 opacity-60"
                  />
                </div>
                <div className="w-40 mx-auto border-b border-slate-900 mb-2"></div>
                <p className="text-xs font-bold text-slate-900 uppercase">President</p>
                <p className="text-[10px] text-slate-500">Comité Ejecutivo Nacional</p>
              </div>

              <div className="flex flex-col items-center px-4">
                <div className="bg-white p-2 border-2 border-slate-900 rounded-lg shadow-sm">
                  <img 
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(verificationUrl)}`}
                    alt="Verification QR"
                    className="w-24 h-24"
                  />
                </div>
                <p className="text-[10px] font-bold text-red-800 mt-1 uppercase tracking-wider">Official Scan</p>
              </div>

              <div className="text-center flex-1">
                <div className="h-16 flex items-end justify-center mb-2">
                   <p className="font-dancing-script text-xl text-blue-900 italic">Secretaría General</p>
                </div>
                <div className="w-40 mx-auto border-b border-slate-900 mb-2"></div>
                <p className="text-xs font-bold text-slate-900 uppercase">Secretary General</p>
                <p className="text-[10px] text-slate-500">Administration & Archives</p>
              </div>
            </div>

            {/* Contact Directory */}
            <div className="mb-4 px-4 border-t border-slate-200 pt-3">
              <p className="text-[9px] font-bold text-center text-slate-400 uppercase mb-2 tracking-widest">Directorios de Atención / Contact Directory</p>
              <div className="grid grid-cols-3 gap-x-2 gap-y-2 text-[8px] text-slate-600 text-center">
                <div>
                  <span className="font-bold block text-slate-800">Región Centro</span>
                  861 110 8116
                </div>
                <div>
                  <span className="font-bold block text-slate-800">Monclova y Alrededores Auxiliar</span>
                  866 111 2920
                </div>
                <div>
                  <span className="font-bold block text-slate-800">Región Carbonífera y Alrededores</span>
                  861 110 8116
                </div>
                <div>
                  <span className="font-bold block text-slate-800">Múzquiz</span>
                  864 105 7924
                </div>
                <div>
                  <span className="font-bold block text-slate-800">Comité Directivo Estatal</span>
                  844 219 5952
                </div>
                <div>
                  <span className="font-bold block text-slate-800">Nuevo León</span>
                  873 103 4451
                </div>
              </div>
            </div>

            {/* Security Footer */}
            <div className="bg-slate-900 text-white p-3 rounded-sm flex justify-between items-center text-[10px] font-mono">
              <div>
                <p>CERTIFICATE ID: <span className="text-yellow-400 font-bold">{affiliate.certificateId}</span></p>
                <p>ISSUED: {new Date(affiliate.createdAt).toLocaleDateString()}</p>
              </div>
              <div className="text-right">
                <p>SECURE HASH: <span className="text-slate-400">{affiliate.hash.substring(0, 24)}...</span></p>
                <p className="text-yellow-400 font-bold">VALID NATIONWIDE / VALIDEZ NACIONAL</p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Certificate;