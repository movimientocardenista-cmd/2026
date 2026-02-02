import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, CheckCircle, XCircle, ShieldCheck, Car, User, MapPin, Phone, Mail, FileImage as ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/lib/customSupabaseClient';

const Verification = () => {
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const idFromUrl = searchParams.get('id');
    if (idFromUrl) {
      setQuery(idFromUrl);
      handleVerify(idFromUrl);
    }
  }, [searchParams]);

  const handleVerify = async (searchId) => {
    if (!searchId) return;
    setLoading(true);
    setResult(null);

    try {
      // Search by folio_number or plate_number
      const { data, error } = await supabase
        .from('certificates')
        .select('*')
        .or(`folio_number.eq.${searchId},plate_number.eq.${searchId}`)
        .single();
      
      if (data) {
        setResult({ valid: true, data });
      } else {
        setResult({ valid: false });
      }
    } catch (err) {
      console.error('Verification error:', err);
      setResult({ valid: false, error: true });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 flex flex-col items-center py-12 px-4">
      <div className="text-center mb-8">
        <ShieldCheck className="w-16 h-16 text-red-600 mx-auto mb-4" />
        <h1 className="text-3xl font-bold text-slate-900">Verificación de Certificado</h1>
        <p className="text-slate-500 mt-2">Ingrese Número de Folio o Placa para validar autenticidad</p>
      </div>

      <Card className="w-full max-w-md shadow-lg mb-8">
        <CardContent className="pt-6">
          <div className="flex gap-2">
            <Input 
              placeholder="ej., FCC-8001" 
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="text-lg focus:ring-red-500"
            />
            <Button onClick={() => handleVerify(query)} disabled={loading} className="bg-red-600 hover:bg-red-700">
              {loading ? "..." : <Search className="w-5 h-5" />}
            </Button>
          </div>
        </CardContent>
      </Card>

      {result && (
        <div className={`w-full max-w-2xl animate-in fade-in slide-in-from-bottom-4 duration-500`}>
          {result.valid ? (
            <Card className="border-t-4 border-t-green-500 shadow-xl">
              <CardHeader className="text-center pb-2">
                <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-2" />
                <CardTitle className="text-2xl text-green-700">Certificado Válido</CardTitle>
                <p className="text-slate-500 font-mono">{result.data.folio_number}</p>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="bg-green-50 p-4 rounded-lg text-center">
                  <p className="text-sm text-green-600 font-medium">Este certificado es auténtico y está activo.</p>
                </div>
                
                <div className="grid md:grid-cols-2 gap-6">
                  {/* Owner Details */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-slate-900 font-bold border-b pb-2">
                      <User className="w-5 h-5 text-red-600" />
                      Información del Cliente
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Nombre</span>
                        <span className="font-semibold text-right">{result.data.client_name}</span>
                      </div>
                      <div className="flex justify-between items-start">
                        <span className="text-slate-500 flex items-center gap-1"><MapPin className="w-3 h-3" /> Dirección</span>
                        <span className="font-semibold text-right max-w-[60%]">{result.data.client_address || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500 flex items-center gap-1"><Phone className="w-3 h-3" /> Teléfono</span>
                        <span className="font-semibold text-right">{result.data.client_phone || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500 flex items-center gap-1"><Mail className="w-3 h-3" /> Email</span>
                        <span className="font-semibold text-right">{result.data.client_email || 'N/A'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Vehicle Details */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-slate-900 font-bold border-b pb-2">
                      <Car className="w-5 h-5 text-red-600" />
                      Información del Vehículo
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between bg-red-50 p-2 rounded">
                        <span className="text-red-800 font-bold">Número de Placa</span>
                        <span className="font-mono font-bold text-red-600 text-right">{result.data.plate_number}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Marca</span>
                        <span className="font-semibold text-right">{result.data.vehicle_brand}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Modelo</span>
                        <span className="font-semibold text-right">{result.data.vehicle_model}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Color</span>
                        <span className="font-semibold text-right">{result.data.vehicle_color}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">VIN</span>
                        <span className="font-mono text-right text-xs">{result.data.vehicle_vin}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Motor</span>
                        <span className="font-mono text-right text-xs">{result.data.vehicle_engine}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Vehicle Photo */}
                {result.data.vehicle_photo_url && (
                  <div className="mt-6 border-t pt-4">
                    <div className="flex items-center gap-2 text-slate-900 font-bold mb-3">
                      <ImageIcon className="w-5 h-5 text-red-600" />
                      Foto del Vehículo
                    </div>
                    <div className="rounded-lg overflow-hidden border border-slate-200 bg-slate-50">
                      <img 
                        src={result.data.vehicle_photo_url} 
                        alt="Vehículo Registrado" 
                        className="w-full h-64 object-cover"
                      />
                    </div>
                  </div>
                )}

                <div className="text-center pt-4 border-t text-xs text-slate-400">
                  <p>Emitido: {new Date(result.data.created_at).toLocaleDateString()}</p>
                  <p>Última Actualización: {new Date(result.data.updated_at).toLocaleDateString()}</p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="border-t-4 border-t-red-500 shadow-xl">
              <CardHeader className="text-center pb-2">
                <XCircle className="w-16 h-16 text-red-500 mx-auto mb-2" />
                <CardTitle className="text-2xl text-red-700">Certificado No Encontrado</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <div className="bg-red-50 p-4 rounded-lg">
                  <p className="text-sm text-red-600 font-medium">
                    El Folio o Número de Placa proporcionado no se encontró en nuestros registros.
                  </p>
                </div>
                <p className="text-xs text-slate-400 mt-4">
                  Por favor verifique el número e intente nuevamente.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
};

export default Verification;