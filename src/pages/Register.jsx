import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, Upload, Car, User, FileText, CheckCircle2, Image as ImageIcon, Loader2, AlertCircle, Camera, ScanText, Smartphone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from '@/components/ui/use-toast';
import { db } from '@/lib/db';
import { supabase } from '@/lib/customSupabaseClient';
import { performOCR, parseINE, parseAddressProof, parseVehicleDoc } from '@/lib/ocr';

const Register = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState({}); // Track uploading state per field
  const [ocrProcessing, setOcrProcessing] = useState(false);
  const [ocrProgress, setOcrProgress] = useState(0);
  const [activeTab, setActiveTab] = useState("personal");
  
  // Refs for file inputs to trigger them programmatically
  const fileInputRefs = useRef({});

  const [formData, setFormData] = useState({
    client: {
      name: '',
      address: '',
      phone: '',
      email: ''
    },
    vehicle: {
      brand: '',
      model: '',
      year: '',
      plate_number: '',
      color: '',
      type: '',
      vin: '',
      engine: '',
      transmission: '',
      photoUrl: ''
    },
    documents: {
      license: null,
      invoice: null,
      title: null,
      proof: null,
      identification: null // Added for INE
    }
  });

  // Listen for Chatbot Auto-fill events
  useEffect(() => {
    const handleAutoFill = (e) => {
      const data = e.detail;
      if (data) {
        setFormData(prev => ({
          ...prev,
          client: { ...prev.client, ...data.client },
          vehicle: { ...prev.vehicle, ...data.vehicle }
        }));
        toast({ 
          title: "Autocompletado por el Asistente", 
          description: "Los detalles del formulario han sido actualizados. Por favor revise y suba los documentos.",
          duration: 5000
        });
        setActiveTab("vehicle"); // Switch to vehicle tab to show progress
      }
    };

    window.addEventListener('chat-autofill', handleAutoFill);
    return () => window.removeEventListener('chat-autofill', handleAutoFill);
  }, []);

  const handleInputChange = (section, field, value) => {
    setFormData(prev => ({
      ...prev,
      [section]: { ...prev[section], [field]: value }
    }));
  };

  const uploadFileToStorage = async (file, prefix) => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${prefix}-${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
    
    const { error: uploadError } = await supabase.storage
      .from('vehicle-docs')
      .upload(fileName, file);

    if (uploadError) throw uploadError;

    const { data: { publicUrl } } = supabase.storage
      .from('vehicle-docs')
      .getPublicUrl(fileName);
      
    return publicUrl;
  };

  const handleSmartScan = async (e, type) => {
    const file = e.target.files[0];
    if (!file) return;

    setOcrProcessing(true);
    setOcrProgress(0);
    
    try {
      // 1. Upload the file first
      const publicUrl = await uploadFileToStorage(file, type);
      
      // Update document state
      const docKey = type === 'ine' ? 'identification' : type;
      setFormData(prev => ({
        ...prev,
        documents: { ...prev.documents, [docKey]: publicUrl }
      }));

      // 2. Perform OCR
      toast({ title: "Procesando Documento", description: "Extrayendo información..." });
      const text = await performOCR(file, (progress) => setOcrProgress(Math.round(progress * 100)));
      
      // 3. Parse and Fill Data
      let extractedData = {};
      let message = "Información extraída exitosamente.";

      if (type === 'ine') {
        const { name, address } = parseINE(text);
        if (name) handleInputChange('client', 'name', name);
        if (address) handleInputChange('client', 'address', address);
        extractedData = { name, address };
      } else if (type === 'proof') {
        const { address } = parseAddressProof(text);
        if (address && !formData.client.address) handleInputChange('client', 'address', address);
        extractedData = { address };
      } else if (type === 'title' || type === 'license') {
        // Try to extract vehicle info or name from license
        const { vin } = parseVehicleDoc(text);
        if (vin) handleInputChange('vehicle', 'vin', vin);
        
        // If license, maybe check name
        if (type === 'license') {
           const { name } = parseINE(text); // Reuse INE parser for name heuristic
           if (name && !formData.client.name) handleInputChange('client', 'name', name);
        }
      }

      toast({
        title: "Escaneo Completado",
        description: message,
        variant: "default"
      });

    } catch (error) {
      console.error("Smart Scan Error:", error);
      toast({
        title: "Error de Escaneo",
        description: "No se pudo procesar el documento automáticamente. Por favor ingrese los datos manualmente.",
        variant: "destructive"
      });
    } finally {
      setOcrProcessing(false);
      setOcrProgress(0);
    }
  };

  const handleDocumentUpload = async (e, docType) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(prev => ({ ...prev, [docType]: true }));
    try {
      const publicUrl = await uploadFileToStorage(file, docType);

      setFormData(prev => ({
        ...prev,
        documents: { ...prev.documents, [docType]: publicUrl }
      }));
      
      // Trigger OCR silently for these uploads too, just in case
      if (['title', 'license'].includes(docType)) {
         handleSmartScan({ target: { files: [file] } }, docType);
      } else {
         toast({
          title: "Documento Subido",
          description: "Archivo adjuntado exitosamente.",
        });
      }

    } catch (error) {
      console.error(error);
      toast({ 
        title: "Error de Subida", 
        description: error.message || "No se pudo subir el documento. Intente nuevamente.", 
        variant: "destructive" 
      });
    } finally {
      setUploading(prev => ({ ...prev, [docType]: false }));
    }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(prev => ({ ...prev, photo: true }));
    try {
      const publicUrl = await uploadFileToStorage(file, 'vehicle-photo');

      handleInputChange('vehicle', 'photoUrl', publicUrl);
      
      toast({ title: "Foto del vehículo subida exitosamente" });
    } catch (error) {
      console.error(error);
      toast({ 
        title: "Error de Subida", 
        description: error.message || "Verifique su conexión e intente nuevamente.", 
        variant: "destructive" 
      });
    } finally {
      setUploading(prev => ({ ...prev, photo: false }));
    }
  };

  const handleSubmit = async () => {
    // Validation
    if (!formData.client.name || !formData.vehicle.vin) {
      toast({
        title: "Información Faltante",
        description: "Por favor complete todos los campos requeridos (Nombre, VIN).",
        variant: "destructive"
      });
      return;
    }

    // Plate Validation
    const plateRegex = /^FCC-\d{4}$/;
    if (!formData.vehicle.plate_number || !plateRegex.test(formData.vehicle.plate_number)) {
      toast({
        title: "Formato de Placa Inválido",
        description: "La placa debe tener el formato FCC-XXXX (4 dígitos).",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await db.certificates.create(formData);
      
      if (error) throw error;

      toast({
        title: "Registro Exitoso",
        description: `Certificado ${data.certificateId} generado.`,
      });
      navigate(`/certificate/${data.certificateId}`);
    } catch (err) {
      toast({
        title: "Error de Registro",
        description: err.message || "Falló el registro del afiliado.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const triggerFileInput = (id) => {
    if (fileInputRefs.current[id]) {
      fileInputRefs.current[id].click();
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Registro de Nuevo Afiliado</h1>
        <p className="text-slate-500">Complete el formulario a continuación para generar un nuevo certificado.</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3 mb-8">
          <TabsTrigger value="personal">1. Datos Personales</TabsTrigger>
          <TabsTrigger value="vehicle">2. Datos del Vehículo</TabsTrigger>
          <TabsTrigger value="documents">3. Documentos</TabsTrigger>
        </TabsList>

        <TabsContent value="personal">
          <div className="grid gap-6">
            {/* Smart Scan Section */}
            <Card className="bg-blue-50 border-blue-200">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <ScanText className="w-5 h-5 text-blue-600" />
                  <CardTitle className="text-lg text-blue-800">Escaneo Inteligente (Auto-llenado)</CardTitle>
                </div>
                <CardDescription className="text-blue-600/80">
                  Tome una foto de su INE o Comprobante para llenar los datos automáticamente.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-4">
                  <div className="relative">
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      className="hidden"
                      ref={el => fileInputRefs.current['scan-ine'] = el}
                      onChange={(e) => handleSmartScan(e, 'ine')}
                    />
                    <Button 
                      variant="outline" 
                      className="bg-white border-blue-300 text-blue-700 hover:bg-blue-100"
                      onClick={() => triggerFileInput('scan-ine')}
                      disabled={ocrProcessing}
                    >
                      {ocrProcessing ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Camera className="w-4 h-4 mr-2" />}
                      Escanear INE
                    </Button>
                  </div>

                  <div className="relative">
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      className="hidden"
                      ref={el => fileInputRefs.current['scan-proof'] = el}
                      onChange={(e) => handleSmartScan(e, 'proof')}
                    />
                    <Button 
                      variant="outline" 
                      className="bg-white border-blue-300 text-blue-700 hover:bg-blue-100"
                      onClick={() => triggerFileInput('scan-proof')}
                      disabled={ocrProcessing}
                    >
                      {ocrProcessing ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Camera className="w-4 h-4 mr-2" />}
                      Escanear Comprobante
                    </Button>
                  </div>
                </div>
                {ocrProcessing && (
                  <div className="mt-4 space-y-2">
                    <div className="flex justify-between text-xs text-blue-700">
                      <span>Procesando imagen...</span>
                      <span>{ocrProgress}%</span>
                    </div>
                    <div className="h-2 bg-blue-200 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-blue-600 transition-all duration-300" 
                        style={{ width: `${ocrProgress}%` }}
                      />
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Información del Cliente</CardTitle>
                <CardDescription>Ingrese los datos personales del afiliado.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Nombre Completo *</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                      <Input 
                        className="pl-10" 
                        placeholder="Juan Pérez"
                        value={formData.client.name}
                        onChange={(e) => handleInputChange('client', 'name', e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Número de Teléfono</Label>
                    <Input 
                      placeholder="+52 (555) 123-4567"
                      value={formData.client.phone}
                      onChange={(e) => handleInputChange('client', 'phone', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Correo Electrónico</Label>
                    <Input 
                      placeholder="cliente@ejemplo.com"
                      value={formData.client.email}
                      onChange={(e) => handleInputChange('client', 'email', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label>Dirección</Label>
                    <Input 
                      placeholder="Av. Principal 123, Ciudad, Estado"
                      value={formData.client.address}
                      onChange={(e) => handleInputChange('client', 'address', e.target.value)}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="vehicle">
          <Card>
            <CardHeader>
              <CardTitle>Información del Vehículo</CardTitle>
              <CardDescription>Ingrese las especificaciones técnicas.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Marca</Label>
                  <Input 
                    placeholder="Nissan"
                    value={formData.vehicle.brand}
                    onChange={(e) => handleInputChange('vehicle', 'brand', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Modelo</Label>
                  <Input 
                    placeholder="Versa"
                    value={formData.vehicle.model}
                    onChange={(e) => handleInputChange('vehicle', 'model', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Año</Label>
                  <Input 
                    placeholder="2023"
                    value={formData.vehicle.year}
                    onChange={(e) => handleInputChange('vehicle', 'year', e.target.value)}
                  />
                </div>
                
                {/* Updated Plate Input */}
                <div className="space-y-2">
                  <Label>Número de Placa *</Label>
                  <div className="flex items-center">
                    <span className="bg-slate-100 border border-r-0 border-slate-300 text-slate-500 px-3 py-1 rounded-l-md text-sm font-medium h-9 flex items-center select-none">
                      FCC-
                    </span>
                    <Input 
                      placeholder="0000"
                      className="rounded-l-none uppercase font-mono"
                      maxLength={4}
                      value={formData.vehicle.plate_number ? formData.vehicle.plate_number.replace('FCC-', '') : ''}
                      onChange={(e) => {
                        // Allow only digits and max 4 chars
                        const val = e.target.value.replace(/\D/g, '').slice(0, 4);
                        handleInputChange('vehicle', 'plate_number', `FCC-${val}`);
                      }}
                    />
                  </div>
                  <p className="text-xs text-slate-500">Ingrese los 4 dígitos consecutivos (Ej: 0001).</p>
                </div>

                <div className="space-y-2">
                  <Label>Color</Label>
                  <Input 
                    placeholder="Plata"
                    value={formData.vehicle.color}
                    onChange={(e) => handleInputChange('vehicle', 'color', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Tipo</Label>
                  <Input 
                    placeholder="Sedán"
                    value={formData.vehicle.type}
                    onChange={(e) => handleInputChange('vehicle', 'type', e.target.value)}
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>VIN (Número de Serie) *</Label>
                  <Input 
                    placeholder="3N1CN7AP..."
                    className="uppercase"
                    value={formData.vehicle.vin}
                    onChange={(e) => handleInputChange('vehicle', 'vin', e.target.value.toUpperCase())}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Transmisión</Label>
                  <Input 
                    placeholder="Automática"
                    value={formData.vehicle.transmission}
                    onChange={(e) => handleInputChange('vehicle', 'transmission', e.target.value)}
                  />
                </div>
                <div className="space-y-2 md:col-span-3">
                  <Label>Motor</Label>
                  <Input 
                    placeholder="1.6L 4-Cilindros"
                    value={formData.vehicle.engine}
                    onChange={(e) => handleInputChange('vehicle', 'engine', e.target.value)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="documents">
          <Card>
            <CardHeader>
              <CardTitle>Documentación Requerida</CardTitle>
              <CardDescription>Suba copias digitales o tome fotos de los documentos.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              
              {/* Vehicle Photo Upload Section */}
              <div className="p-4 border rounded-lg bg-blue-50 border-blue-100">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-full ${formData.vehicle.photoUrl ? 'bg-green-100 text-green-600' : 'bg-blue-200 text-blue-600'}`}>
                      {formData.vehicle.photoUrl ? <CheckCircle2 className="w-5 h-5" /> : <ImageIcon className="w-5 h-5" />}
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">Foto del Vehículo</p>
                      <p className="text-xs text-slate-500">
                        Suba una foto clara del vehículo (JPG/PNG)
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="flex gap-4 items-center">
                  <Input 
                    type="file" 
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    disabled={uploading.photo}
                    className="bg-white"
                  />
                  {uploading.photo && <Loader2 className="w-5 h-5 animate-spin text-blue-600" />}
                </div>
                
                {formData.vehicle.photoUrl && (
                  <div className="mt-4 relative w-32 h-24 rounded-md overflow-hidden border border-slate-200">
                    <img 
                      src={formData.vehicle.photoUrl} 
                      alt="Vista Previa" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>

              <div className="border-t my-4"></div>

              {[
                { id: 'license', label: 'Licencia de Conducir', allowCamera: true },
                { id: 'title', label: 'Título del Vehículo', allowCamera: true },
                { id: 'invoice', label: 'Factura del Vehículo', allowCamera: false },
                { id: 'proof', label: 'Comprobante de Domicilio', allowCamera: true },
                { id: 'identification', label: 'Identificación Oficial (INE)', allowCamera: true }
              ].map((doc) => (
                <div key={doc.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border rounded-lg bg-slate-50 gap-4">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-full ${formData.documents[doc.id] ? 'bg-green-100 text-green-600' : 'bg-slate-200 text-slate-500'}`}>
                      {formData.documents[doc.id] ? <CheckCircle2 className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">{doc.label}</p>
                      <p className="text-xs text-slate-500">
                        {formData.documents[doc.id] ? 'Subido exitosamente' : 'Requerido'}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    {/* Hidden Inputs for Camera and File */}
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      className="hidden"
                      ref={el => fileInputRefs.current[`${doc.id}-cam`] = el}
                      onChange={(e) => doc.allowCamera ? handleSmartScan(e, doc.id) : handleDocumentUpload(e, doc.id)}
                    />
                    <input
                      type="file"
                      accept="image/*,application/pdf"
                      className="hidden"
                      ref={el => fileInputRefs.current[`${doc.id}-file`] = el}
                      onChange={(e) => handleDocumentUpload(e, doc.id)}
                    />

                    {/* Buttons */}
                    {doc.allowCamera && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => triggerFileInput(`${doc.id}-cam`)}
                        disabled={uploading[doc.id] || ocrProcessing}
                        title="Tomar Foto y Escanear"
                      >
                        <Camera className="w-4 h-4" />
                      </Button>
                    )}
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => triggerFileInput(`${doc.id}-file`)}
                      disabled={uploading[doc.id] || ocrProcessing}
                      title="Subir Archivo"
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      Subir
                    </Button>

                    {(uploading[doc.id] || (ocrProcessing && ['license', 'title', 'ine', 'proof'].includes(doc.id))) && (
                      <Loader2 className="w-4 h-4 animate-spin text-slate-500" />
                    )}
                  </div>
                </div>
              ))}
              
              <div className="pt-6 flex justify-end">
                <Button 
                  size="lg" 
                  className="bg-red-600 hover:bg-red-700 w-full md:w-auto"
                  onClick={handleSubmit}
                  disabled={loading || Object.values(uploading).some(Boolean) || ocrProcessing}
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Generando Certificado...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Completar Registro
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Register;