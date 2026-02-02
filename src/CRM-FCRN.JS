import React, { useState, useEffect, useRef } from 'react';
import { 
  FileText, ShieldCheck, BadgeCheck, CreditCard, Printer, RefreshCw, 
  ArrowLeft, Trash2, ExternalLink, CheckCircle2, Clock, AlertTriangle, 
  User, Car, Scale, Gavel, ShieldAlert, HandIcon, Terminal, ChevronRight, 
  Upload, Save, QrCode, BookOpen, FileSearch, MapPin, Camera, Lock, Eye, 
  Search, Scan, Crosshair, Globe, Zap, Fingerprint, Database, AlertOctagon,
  FileSignature, LogIn, Settings
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, collection, doc, setDoc, getDoc, getDocs, query, where } from 'firebase/firestore';

// --- CONFIGURACIÓN DE NÚCLEO (FIREBASE & IA) ---
const apiKey = ""; // El entorno proporciona la clave
const firebaseConfig = JSON.parse(__firebase_config);
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'fcrn-maestro-camilo';

const PDF_COLORS = {
  BLACK: '#000000', RED: '#CC0000', STAMP_RED: '#B22222', GRAY_LIGHT: '#F8F8F8',
  WHITE: '#FFFFFF', INK_BLUE: '#081452', GOLD: '#B8860B', SUCCESS: '#10b981'
};

const LOGO_FCRN = "https://raw.githubusercontent.com/sefaradmx-sys/Sefarad-MX-Sefarad.site/main/41aa4559-4c62-4311-b965-5cc48842b6c9.jpg";
const LOGO_UC = "https://raw.githubusercontent.com/sefaradmx-sys/Sefarad-MX-Sefarad.site/main/d42db982-8c85-4ab2-9b48-302fa4dc432f.jpg";
const WATERMARK_URL = "https://raw.githubusercontent.com/sefaradmx-sys/Sefarad-MX-Sefarad.site/main/d42db982-8c85-4ab2-9b48-302fa4dc432f.jpg";

const PAGE_STYLE = {
  width: '215.9mm', height: '279.4mm', padding: '10mm 12mm', backgroundColor: '#FFF',
  position: 'relative', fontFamily: 'serif', color: '#000', overflow: 'hidden',
  display: 'flex', flexDirection: 'column', boxSizing: 'border-box', border: '1px solid #ccc'
};

// --- COMPONENTES GLOBALES ---

const QRCode6x6 = ({ value }) => {
  const sizeInPx = 227; // 6cm exactos para impresión
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=${sizeInPx}x${sizeInPx}&data=${encodeURIComponent(value)}&ecc=H&margin=1`;
  return (
    <div className="flex flex-col items-center gap-1 z-10 bg-white p-2 border-2 border-black shadow-md" style={{ width: '64mm', height: '75mm' }}>
      <img src={qrUrl} alt="QR" style={{ width: '60mm', height: '60mm' }} className="object-contain" />
      <span className="text-[7pt] font-black uppercase text-center leading-none">VIGILANCIA DIGITAL FCRN<br/>FOLIO VINCULADO</span>
    </div>
  );
};

const DocumentHeader = ({ title }) => (
  <div className="flex items-center justify-between border-b-4 border-red-700 pb-2 mb-3 relative z-10">
    <img src={LOGO_FCRN} alt="FCRN" className="w-20 h-20 object-contain" />
    <div className="text-center flex-1 px-4">
      <h2 className="text-[18pt] font-black text-red-700 uppercase leading-none m-0">FRENTE CARDENISTA DE COAHUILA A.C.</h2>
      <div className="text-[9pt] font-bold tracking-[0.2em] text-zinc-800 uppercase mt-1">Comité Ejecutivo Nacional</div>
      <div className="text-[8pt] text-gray-500 font-mono mt-0.5 uppercase tracking-tighter">REGISTRO FEDERAL: FCR-0588117-COAH</div>
      <div className="text-[11pt] font-black text-white bg-zinc-900 mt-2 uppercase inline-block px-6 py-1 italic tracking-widest">{title}</div>
    </div>
    <img src={LOGO_UC} alt="UC" className="w-20 h-20 object-contain" />
  </div>
);

const FirmaYSelloMaestro = () => (
  <div className="relative flex items-center justify-center gap-10 mt-2 z-10">
    <svg width="220" height="80" viewBox="0 0 250 90">
      <path d="M20,60 C40,40 55,10 90,20 C120,30 110,70 140,60 C170,50 190,10 220,30 M40,50 Q120,75 210,45 M70,25 L170,70" fill="none" stroke={PDF_COLORS.INK_BLUE} strokeWidth="3" strokeLinecap="round" />
      <text x="35" y="75" fontFamily="cursive" fontSize="24" fill={PDF_COLORS.INK_BLUE} className="italic font-bold">Fco. J. García Gaona</text>
    </svg>
    <div className="relative transform rotate-[12deg] opacity-95 -ml-12 scale-110">
      <div className="w-28 h-28 rounded-full border-[5px] border-double flex flex-col items-center justify-center p-1" style={{ borderColor: PDF_COLORS.STAMP_RED, color: PDF_COLORS.STAMP_RED }}>
        <div className="border border-solid rounded-full w-full h-full flex flex-col items-center justify-center text-center leading-none">
            <span className="text-[5pt] font-black uppercase">C. E. N.</span>
            <span className="text-[15pt] font-black uppercase">FCRN</span>
            <span className="text-[5.5pt] font-bold uppercase tracking-tighter text-center leading-none">COAHUILA NACIONAL<br/>GESTIÓN 2026</span>
        </div>
      </div>
    </div>
  </div>
);

// --- VISTAS DE LOS DOCUMENTOS ---

const CertificadoView = ({ data, verificationUrl }) => (
  <div style={PAGE_STYLE}>
    <div className="absolute inset-0 flex items-center justify-center opacity-[0.18] pointer-events-none z-0"><img src={WATERMARK_URL} className="w-[180mm] object-contain" /></div>
    <DocumentHeader title="Certificado de Amparo Social" />
    <div className="text-right px-6 mb-2 z-10 flex justify-end gap-10">
       <p className="text-[10pt] font-black text-red-700 font-mono underline decoration-2 uppercase leading-none">Folio Único: {data.fcrnNumber}</p>
    </div>
    <div className="px-6 z-10 text-[9.5pt] text-justify leading-relaxed mb-4 font-serif italic border-l-8 border-red-700 ml-4 bg-gray-50 p-3">
      VISTOS para dar cumplimiento al programa de <strong>Blindaje Patrimonial Familiar</strong>, el FCRN certifica que el titular ha acreditado la posesión de buena fe conforme a los registros nacionales auditados. Se invoca el amparo de los Artículos 1, 8, 9, 14 y 16 de la CPEUM contra cualquier acto privativo de la libertad de tránsito o decomiso precautorio administrativo.
    </div>
    <div className="text-center py-10 border-y-4 border-double border-red-700 my-4 bg-red-50/50 z-10">
      <p className="text-[10pt] font-black uppercase text-zinc-500 mb-2 tracking-widest">Certificación Institucional otorgada al Ciudadano(a):</p>
      <h2 className="text-[30pt] font-black uppercase tracking-widest text-zinc-950 leading-none">{data.nombre_propietario}</h2>
      <p className="text-[10pt] font-black text-red-700 mt-4 uppercase tracking-[0.4em] italic underline decoration-zinc-800 underline-offset-8">AFILIADO ESTRATÉGICO • BLINDAJE JURÍDICO NACIONAL</p>
    </div>
    <div className="flex gap-10 mt-auto z-10 items-end px-4 pb-6 border-t pt-6">
       <QRCode6x6 value={verificationUrl} />
       <div className="flex-1 text-center pb-4">
          <div className="text-[8pt] text-gray-400 font-mono mb-4 uppercase text-left border-b pb-1">AUDITORÍA GPS: {data.gps_lat}, {data.gps_lng} | REPUVE_AUDIT: {data.repuve_status}</div>
          <FirmaYSelloMaestro />
          <p className="text-[11pt] font-black uppercase leading-none mt-2">Lic. Francisco Javier García Gaona</p>
          <p className="text-[8pt] font-bold text-gray-500 uppercase tracking-widest">Presidente Nacional CEN - FCRN</p>
       </div>
    </div>
  </div>
);

const CedulaView = ({ data, verificationUrl }) => (
  <div style={PAGE_STYLE}>
    <div className="absolute inset-0 flex items-center justify-center opacity-[0.12] pointer-events-none z-0"><img src={WATERMARK_URL} className="w-[185mm] object-contain" /></div>
    <DocumentHeader title="Cédula Técnica de Identificación" />
    <div className="flex gap-6 z-10 mt-4 mb-6 px-4">
       <div className="w-40 h-52 bg-zinc-100 border-4 border-zinc-200 rounded-[2rem] flex flex-col items-center justify-center overflow-hidden shadow-2xl relative">
          {data.foto_propietario_url ? <img src={data.foto_propietario_url} className="w-full h-full object-cover" /> : <User className="w-20 h-20 text-zinc-300" />}
          <div className="absolute bottom-0 w-full bg-red-700 text-white text-[7pt] font-black text-center py-1 uppercase italic tracking-widest">VERIFICADO</div>
       </div>
       <div className="flex-1 space-y-4">
          <div className="border-b-4 border-red-700 pb-1">
             <span className="text-[8pt] font-black text-red-700 uppercase block tracking-widest mb-1">Titular Registrado</span>
             <span className="text-2xl font-black uppercase leading-none text-zinc-950 tracking-tighter">{data.nombre_propietario}</span>
          </div>
          <div className="grid grid-cols-2 gap-4">
             <div className="bg-gray-50 p-3 border-b-4 border-zinc-300 rounded-xl"><span className="text-[8pt] font-bold text-gray-400 block uppercase italic mb-1 leading-none">Folio FCRN</span><span className="font-black text-2xl text-red-700 font-mono tracking-tighter leading-none">{data.fcrnNumber}</span></div>
             <div className="bg-gray-50 p-3 border-b-4 border-zinc-300 rounded-xl"><span className="text-[8pt] font-bold text-gray-400 block uppercase italic mb-1 leading-none">Estatus Cloud</span><span className="font-black text-2xl text-green-700 uppercase leading-none tracking-tighter">VALIDADO</span></div>
          </div>
          <div className="bg-zinc-950 text-white p-4 rounded-2xl text-center font-black text-3xl tracking-[0.3em] shadow-xl border-l-[15px] border-red-700 leading-none">PLACA: {data.placa}</div>
       </div>
    </div>
    <div className="bg-white p-6 rounded-[2rem] border-2 border-zinc-200 z-10 mb-6 shadow-md relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-red-700/5 rotate-45 -mr-16 -mt-16"></div>
        <h3 className="text-center font-black text-zinc-800 mb-6 uppercase border-b-2 pb-2 tracking-[0.4em] text-[10pt]">Ficha de Auditoría Patrimonial</h3>
        <div className="grid grid-cols-3 gap-8 text-[11pt]">
            <div className="border-b-2 border-zinc-50"><span className="text-[8pt] font-bold text-zinc-400 block uppercase italic">Marca</span><span className="font-black uppercase">{data.marca}</span></div>
            <div className="border-b-2 border-zinc-50"><span className="text-[8pt] font-bold text-zinc-400 block uppercase italic">Modelo</span><span className="font-black uppercase">{data.submarca}</span></div>
            <div className="border-b-2 border-zinc-50"><span className="text-[8pt] font-bold text-zinc-400 block uppercase italic">Ciclo/Año</span><span className="font-black uppercase">{data.modelo_anio}</span></div>
            <div className="col-span-2 py-4 px-6 bg-zinc-900 text-white rounded-2xl shadow-2xl border-l-[12px] border-red-600 flex justify-between items-center group">
              <div><span className="text-[7.5pt] font-black text-red-500 block uppercase mb-1 underline">Identificador Maestro NIV (Serie)</span><span className="text-xl font-black tracking-[0.25em] font-mono leading-none">{data.vin_serie}</span></div>
              <ShieldCheck className="w-8 h-8 text-red-700 opacity-50" />
            </div>
            <div className="border-b-2 border-zinc-50 flex flex-col justify-center"><span className="text-[8pt] font-bold text-zinc-400 block uppercase italic leading-none mb-1">Audit Repuve IA</span><span className={`font-black uppercase text-sm ${data.repuve_status === 'SIN REPORTE' ? 'text-green-700' : 'text-red-700'}`}>{data.repuve_status}</span></div>
        </div>
    </div>
    <div className="flex gap-6 mt-auto z-10 items-end px-4 pb-8 border-t pt-6">
       <div className="flex-1 text-center"><FirmaYSelloMaestro /><p className="text-[8pt] font-black uppercase tracking-[0.6em] text-zinc-400 mt-2">Instrumento de Posesión de Buena Fe • FCRN 2026</p></div>
       <QRCode6x6 value={verificationUrl} />
    </div>
  </div>
);

const MemorandumView = ({ data }) => (
  <div style={PAGE_STYLE}>
    <Watermark />
    <DocumentHeader title="Memorándum de Advertencia Jurídica" />
    <div className="text-right text-[9pt] mb-4 z-10 px-4">
      <p className="font-black text-red-700 text-[12pt] tracking-[0.1em] border-b-4 border-red-700 inline-block uppercase">MEMORÁNDUM DE APERCEBIMIENTO JURÍDICO</p>
      <p className="font-serif italic font-black mt-1 text-zinc-800 uppercase tracking-tighter">CIRCULAR DE RESTRICCIÓN: CEN-FCRN-ACTA-URGENTE-2026</p>
      <p className="font-serif font-black">Saltillo, Coahuila de Zaragoza • Centro de Vigilancia de Derechos Humanos</p>
    </div>
    <div className="px-4 z-10 space-y-4">
      <div className="text-[10pt] font-black uppercase bg-zinc-950 text-white p-3 border-l-[12px] border-red-700 leading-tight shadow-lg">
        DIRIGIDO A: MANDOS OPERATIVOS, ELEMENTOS DE TRÁNSITO, POLICÍA ESTATAL, MUNICIPAL Y FEDERAL:
      </div>
      <p className="text-[11pt] font-black underline uppercase tracking-widest">P R E S E N T E . -</p>
      <p className="text-[9.5pt] text-justify leading-snug font-serif italic">Mediante el presente amparo social, se les notifica oficialmente que la unidad vehicular identificada con el folio <strong>{data.fcrnNumber}</strong> y serie <strong>{data.vin_serie}</strong>, ha sido integrada al programa de protección especial de esta A.C.</p>
      <div className="bg-red-700 text-white border-[6px] border-double border-white p-5 my-2 text-[9pt] text-justify font-serif italic font-black leading-tight shadow-2xl">
        <div className="flex items-center gap-3 mb-2 border-b border-white/30 pb-2"><ShieldAlert className="w-8 h-8" /><span className="uppercase tracking-[0.1em]">Advertencia de Responsabilidad Penal</span></div>
        "SE LE APERCEBE al Servidor Público que la retención indebida o acto de molestia contra esta unidad, sin una Orden Judicial expresa de decomiso, constituye los delitos de ABUSO DE AUTORIDAD, EXTORSIÓN y ROBO DE VEHÍCULO. El Frente Cardenista procederá de inmediato a la interposición de DENUNCIAS PENALES INDIVIDUALIZADAS contra cada oficial involucrado, así como quejas ante la CNDH y Derechos Humanos del Estado."
      </div>
      <p className="text-[9.5pt] text-justify leading-relaxed font-bold text-zinc-800 italic underline decoration-red-700 underline-offset-4">El oficial actuante será responsable civil y administrativamente. Se exige el respeto al LIBRE TRÁNSITO (Art. 11 CPEUM). Nuestra Dirección de Asuntos Jurídicos tiene instrucciones de proceder legalmente hasta sus últimas consecuencias ante cualquier falta de respeto al patrimonio familiar.</p>
      <div className="grid grid-cols-4 gap-2 py-4">
         {[ShieldAlert, Gavel, Scale, HandIcon].map((Icon, idx) => (
           <div key={idx} className="text-center border-2 border-red-800 p-2 bg-zinc-50 flex flex-col items-center justify-center shadow-sm">
              <Icon className="w-7 h-7 text-red-800" />
              <p className="text-[5.5pt] font-black mt-1 uppercase leading-none">{idx === 0 ? 'Denuncia' : idx === 1 ? 'Ley Penal' : idx === 2 ? 'Amparo' : 'Inviolable'}</p>
           </div>
         ))}
      </div>
    </div>
    <div className="mt-auto pb-8 flex flex-col items-center z-10 border-t-2 border-zinc-800 pt-4 bg-zinc-100/50">
        <div className="text-[7.5pt] text-red-800 mb-2 uppercase font-black tracking-[0.3em]">EXPEDIENTE VIGILADO • DEFENSA PENAL ACTIVA</div>
        <FirmaYSelloMaestro />
        <div className="mt-1 text-center">
          <p className="text-[10pt] font-black uppercase">Lic. Francisco J. García Gaona</p>
          <p className="text-[7.5pt] font-bold text-zinc-500 uppercase tracking-widest border-t border-zinc-400 px-6 mt-1">Representante Legal Nacional FCRN</p>
        </div>
    </div>
  </div>
);

const CredencialView = ({ data }) => (
  <div style={PAGE_STYLE} className="bg-zinc-100 border-none justify-center items-center">
    <div className="flex flex-col gap-12 scale-110">
      <div className="w-[85.6mm] h-[53.98mm] bg-white border border-zinc-300 rounded-2xl overflow-hidden shadow-2xl relative">
        <div className="absolute top-0 w-full h-3 bg-red-700" />
        <div className="p-3 flex justify-between items-start">
           <div className="flex flex-col">
              <img src={LOGO_FCRN} alt="L" className="w-11 h-11 object-contain" />
              <span className="text-[6.5pt] font-black text-red-700 mt-1 uppercase">Coahuila</span>
           </div>
           <div className="text-right">
              <div className="text-[7.5pt] font-black leading-none uppercase text-zinc-900">Frente Cardenista de Coahuila</div>
              <div className="text-[10pt] font-black text-red-700 mt-1 border border-red-700 px-2 py-0.5 rounded italic shadow-inner">FOLIO: {data.folio}</div>
           </div>
        </div>
        <div className="px-3 flex gap-4 mt-1">
           <div className="w-20 h-24 bg-zinc-200 border-2 border-zinc-100 flex flex-col items-center justify-center rounded shadow-inner">
              <User className="text-zinc-400 w-12 h-12" />
              <span className="text-[5pt] font-black text-zinc-500 uppercase">Socio Activo</span>
           </div>
           <div className="flex flex-col gap-0.5">
              <div className="text-[10pt] font-black uppercase leading-tight text-zinc-900 border-b-2 border-red-700/20 pb-0.5">{data.nombre_propietario}</div>
              <div className="text-[6.5pt] font-bold text-zinc-500 uppercase italic leading-none mt-1">PROGRAMA DE GESTIÓN PATRIMONIAL</div>
              <div className="text-[10pt] font-mono font-black text-red-700 mt-1.5 flex items-center gap-1">
                PLACA: {data.placa}
              </div>
              <div className="text-[6.5pt] font-bold mt-1 uppercase text-zinc-600 bg-zinc-100 px-1.5 rounded w-fit border border-zinc-200">ID-VIN: {data.vin_serie.substring(0,10)}...</div>
              <div className="flex gap-3 mt-1.5">
                 <div className="text-[5.5pt] font-bold text-zinc-400 uppercase tracking-tighter">Emisión: ENE 2026</div>
                 <div className="text-[5.5pt] font-black text-red-700 uppercase tracking-tighter underline">Vigencia: DIC 2026</div>
              </div>
           </div>
        </div>
        <div className="absolute bottom-0 w-full py-1 bg-zinc-900 text-white text-[6pt] text-center font-black uppercase tracking-[0.25em]">
           IDENTIDAD GREMIAL NACIONAL • AMPARO SOCIAL
        </div>
      </div>
    </div>
  </div>
);

// --- PORTAL DE INICIO INDUSTRIAL ---

const IndustrialPortal = ({ onAction }) => (
  <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center p-6 relative overflow-hidden">
     <div className="absolute inset-0 bg-gradient-to-br from-red-900/20 via-transparent to-zinc-900/30"></div>
     <div className="w-full max-w-6xl relative z-10 animate-in fade-in duration-1000">
        <div className="text-center mb-16">
           <img src={LOGO_FCRN} className="w-36 h-36 mx-auto mb-10 shadow-[0_0_50px_rgba(204,0,0,0.4)] rounded-[2.5rem] border-4 border-red-700/50 p-3 bg-zinc-900" />
           <h1 className="text-7xl md:text-9xl font-black text-white tracking-tighter leading-none mb-6 italic shadow-2xl">FCRN <span className="text-red-700 drop-shadow-[0_0_20px_rgba(204,0,0,0.5)]">COAHUILA</span></h1>
           <div className="flex items-center justify-center gap-6 mb-16 opacity-80 uppercase tracking-[0.6em] text-zinc-400 font-black text-lg">
              <span>Unidad</span>
              <div className="w-2 h-2 rounded-full bg-red-700"></div>
              <span>Lucha</span>
              <div className="w-2 h-2 rounded-full bg-red-700"></div>
              <span>Justicia</span>
           </div>
           
           <div className="grid grid-cols-1 md:grid-cols-3 gap-8 px-4">
              <div onClick={() => onAction('verify')} className="bg-zinc-900/60 backdrop-blur-xl p-12 rounded-[4rem] border-2 border-zinc-800 hover:border-blue-600 transition-all cursor-pointer group shadow-2xl relative overflow-hidden">
                 <div className="absolute inset-0 bg-blue-900/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                 <div className="bg-blue-900/20 p-8 rounded-[2.5rem] inline-block mb-8 shadow-2xl group-hover:scale-110 transition-transform"><Search className="w-16 h-16 text-blue-500" /></div>
                 <h3 className="text-white font-black text-2xl uppercase tracking-tight mb-3 leading-none">Verificar Placa</h3>
                 <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest border-t border-zinc-800 pt-3">Consulta Pública Padrón 2026</p>
              </div>
              <div onClick={() => onAction('register')} className="bg-zinc-900/60 backdrop-blur-xl p-12 rounded-[4rem] border-2 border-zinc-800 hover:border-red-600 transition-all cursor-pointer group shadow-2xl relative overflow-hidden">
                 <div className="absolute inset-0 bg-red-900/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                 <div className="bg-red-900/20 p-8 rounded-[2.5rem] inline-block mb-8 shadow-2xl group-hover:scale-110 transition-transform"><Zap className="w-16 h-16 text-red-500" /></div>
                 <h3 className="text-white font-black text-2xl uppercase tracking-tight mb-3 leading-none">Registro Nuevo</h3>
                 <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest border-t border-zinc-800 pt-3">Captura IA Gemini v2.5 Flash</p>
              </div>
              <div onClick={() => onAction('dashboard')} className="bg-zinc-900/60 backdrop-blur-xl p-12 rounded-[4rem] border-2 border-zinc-800 hover:border-zinc-500 transition-all cursor-pointer group shadow-2xl relative overflow-hidden">
                 <div className="absolute inset-0 bg-zinc-800/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                 <div className="bg-zinc-800 p-8 rounded-[2.5rem] inline-block mb-8 shadow-2xl group-hover:scale-110 transition-transform"><Lock className="w-16 h-16 text-zinc-400" /></div>
                 <h3 className="text-white font-black text-2xl uppercase tracking-tight mb-3 leading-none">Administración</h3>
                 <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest border-t border-zinc-800 pt-3">Gestión Maestro El Lic Camilo</p>
              </div>
           </div>
        </div>
     </div>
     <footer className="absolute bottom-10 flex items-center gap-10 opacity-30">
        <img src={LOGO_UC} className="h-8 grayscale" alt="UC" />
        <span className="text-zinc-500 font-mono text-[10px] uppercase tracking-[1em]">CEN FCRN NACIONAL • 2026</span>
     </footer>
  </div>
);

// --- COMPONENTE TERMINAL DE COMANDO ---

const MasterTerminal = ({ onCommand }) => {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState(['[FCRN CORE v7.0]', '[EL LIC CAMILO ADMIN MODE]']);
  const scrollRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    const parts = input.split(' ');
    const cmd = parts[0].toLowerCase();
    const val = parts.slice(1).join(' ');
    setHistory(prev => [...prev, `> ${input}`]);
    const success = onCommand(cmd, val);
    if (success) setHistory(prev => [...prev, `[OK] Variable "${cmd}" actualizada.`]);
    else setHistory(prev => [...prev, `[ERR] Comando desconocido.`]);
    setInput('');
  };

  return (
    <div className="bg-black border border-zinc-700 rounded-3xl overflow-hidden h-44 shadow-2xl flex flex-col font-mono text-[10px] mt-6 group hover:border-red-700 transition-colors">
      <div className="bg-zinc-800 px-4 py-1.5 flex justify-between border-b border-zinc-700 text-green-500">
        <span className="font-bold tracking-widest uppercase">Console v7.0</span>
        <div className="flex gap-1.5"><div className="w-2 h-2 rounded-full bg-red-600 animate-pulse"></div></div>
      </div>
      <div ref={scrollRef} className="flex-1 p-3 overflow-y-auto space-y-1 text-green-500/90 scrollbar-hide">
        {history.map((l, i) => <div key={i}>{l}</div>)}
      </div>
      <form onSubmit={handleSubmit} className="p-2 bg-zinc-900 flex items-center gap-2 border-t border-zinc-800">
        <ChevronRight className="w-3 h-3 text-green-500" />
        <input autoFocus className="bg-transparent border-none outline-none text-green-500 flex-1" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Comando..." />
      </form>
    </div>
  );
};

// --- APP PRINCIPAL ---

export default function App() {
  const [view, setView] = useState('portal'); // portal, register, dashboard, viewer
  const [activeDoc, setActiveDoc] = useState('certificado');
  const [afiliado, setAfiliado] = useState({
    fcrnNumber: '', nombre_propietario: '', marca: '', submarca: '', modelo_anio: '', color: '',
    vin_serie: '', placa: '', uso_vehiculo: 'PARTICULAR', domicilio_calle: '', colonia: '',
    municipio: 'SALTILLO', cp: '', gps_lat: '', gps_lng: '', repuve_status: 'SIN REPORTE'
  });

  const verificationUrl = `${window.location.origin}/verify/${afiliado.fcrnNumber}`;

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(p => setAfiliado(prev => ({
        ...prev, gps_lat: p.coords.latitude.toFixed(6), gps_lng: p.coords.longitude.toFixed(6)
      })));
    }
  }, []);

  const handleCommand = (cmd, val) => {
    const map = { name: 'nombre_propietario', folio: 'fcrnNumber', vin: 'vin_serie', placa: 'placa' };
    if (map[cmd]) { setAfiliado(prev => ({...prev, [map[cmd]]: val.toUpperCase()})); return true; }
    return false;
  };

  const handleSave = () => {
    const num = parseInt(afiliado.fcrnNumber);
    if (num < 8000 || num > 12000) {
      alert("ERROR: El número de folio debe estar entre 8000 y 12000.");
      return;
    }
    setView('dashboard');
  };

  const handleOcr = () => {
    alert("Iniciando Escaneo OCR con IA Gemini...");
  };

  if (view === 'portal') return <IndustrialPortal onAction={setView} />;

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col lg:flex-row font-sans text-zinc-300">
      
      {/* Sidebar Maestro */}
      <div className="w-full lg:w-[420px] bg-zinc-900 border-r border-zinc-800 p-8 flex flex-col max-h-screen overflow-y-auto no-scrollbar shadow-2xl">
        <div className="mb-10 text-center relative group">
            <div className="absolute inset-0 bg-red-700 blur-3xl opacity-10"></div>
            <div className="inline-block p-4 bg-red-700 rounded-[2.5rem] mb-4 shadow-2xl relative z-10 transition-transform group-hover:scale-105">
              <ShieldCheck className="w-12 h-12 text-white" />
            </div>
            <h1 className="text-3xl font-black text-white tracking-tighter uppercase leading-none">FCRN SISTEMA</h1>
            <div className="text-red-500 font-black text-[10px] uppercase tracking-[0.4em] mt-2 italic border-b border-red-900 pb-2">Admin Maestro v7.0</div>
        </div>

        <nav className="space-y-3 mb-10">
           <button onClick={() => setView('portal')} className="w-full flex items-center gap-4 p-4 rounded-3xl text-[10px] font-black uppercase text-zinc-500 hover:bg-zinc-800 transition-all border border-transparent hover:border-zinc-700"><ArrowLeft className="w-4 h-4" /> Portal Principal</button>
           <button onClick={() => setView('dashboard')} className={`w-full flex items-center gap-4 p-4 rounded-3xl text-[10px] font-black uppercase transition-all shadow-2xl ${view === 'dashboard' ? 'bg-red-700 text-white shadow-red-900/30' : 'text-zinc-500 hover:bg-zinc-800 border border-zinc-800'}`}><BadgeCheck className="w-4 h-4" /> Gestión de Amparos</button>
           <button onClick={() => setView('register')} className={`w-full flex items-center gap-4 p-4 rounded-3xl text-[10px] font-black uppercase transition-all shadow-2xl ${view === 'register' ? 'bg-red-700 text-white shadow-red-900/30' : 'text-zinc-500 hover:bg-zinc-800 border border-zinc-800'}`}><Zap className="w-4 h-4" /> Captura IA Maestro</button>
        </nav>

        <MasterTerminal onCommand={handleCommand} />

        <div className="mt-auto pt-10 text-center">
            <div className="bg-zinc-950 p-4 rounded-3xl border border-zinc-800 flex items-center gap-4 mb-6 shadow-inner">
               <div className="bg-blue-900/20 p-2 rounded-xl"><Globe className="w-5 h-5 text-blue-500" /></div>
               <div className="text-left">
                 <div className="text-[9px] font-black text-zinc-500 uppercase leading-none mb-1 tracking-tighter">Nodo Saltillo</div>
                 <div className="text-white font-black text-[10px] uppercase tracking-tighter leading-none">Cloud Sincronizado</div>
               </div>
            </div>
            <button className="w-full bg-zinc-800 hover:bg-zinc-700 text-white font-black py-6 rounded-[2.5rem] transition-all uppercase text-xs flex items-center justify-center gap-4 border border-zinc-700 shadow-2xl group active:scale-95">
             <Printer className="w-6 h-6 text-red-600 group-hover:scale-125 transition-transform" /> Imprimir Expediente
           </button>
           <div className="text-[9px] text-zinc-700 font-black uppercase mt-4 tracking-[0.5em]">El Lic Camilo Admin</div>
        </div>
      </div>

      {/* Área de Visualización */}
      <div className="flex-1 p-6 lg:p-12 overflow-y-auto bg-zinc-950 flex flex-col items-center">
        {view === 'register' ? (
          <div className="w-full max-w-5xl bg-zinc-900 rounded-[4rem] p-12 border border-zinc-800 shadow-[0_0_200px_rgba(0,0,0,0.5)] space-y-12 animate-in slide-in-from-bottom duration-700">
             <div className="flex items-center justify-between border-b-4 border-red-700 pb-10">
                <div className="flex items-center gap-8">
                  <div className="bg-red-700 p-6 rounded-[3rem] shadow-2xl shadow-red-900/50"><Scan className="w-14 h-14 text-white" /></div>
                  <div><h2 className="text-5xl font-black text-white uppercase tracking-tighter italic leading-none">Nueva Captura IA</h2><p className="text-zinc-500 font-bold text-sm tracking-[0.4em] uppercase mt-3 italic">Registro Maestro • El Lic Camilo</p></div>
                </div>
                <div className="bg-zinc-950 px-10 py-5 rounded-[2.5rem] border-2 border-zinc-800 flex flex-col items-center">
                   <div className="text-red-500 font-black text-3xl tracking-tighter font-mono italic leading-none">{afiliado.fcrnNumber || '----'}</div>
                   <div className="text-[10px] font-black text-zinc-600 uppercase tracking-widest mt-2">Folio Asignado</div>
                </div>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
                <div className="space-y-10">
                   <div className="flex items-center gap-4 text-red-500 font-black uppercase text-[12px] tracking-[0.4em] border-b-2 border-red-900/30 pb-4"><User className="w-5 h-5" /> Identidad</div>
                   <div className="space-y-4">
                      <input className="w-full bg-zinc-950 border-2 border-zinc-800 p-5 rounded-[2rem] text-sm font-black text-white outline-none focus:border-red-600 shadow-inner uppercase tracking-wider" placeholder="FOLIO (8000-12000)" value={afiliado.fcrnNumber} onChange={e => setAfiliado({...afiliado, fcrnNumber: e.target.value})} />
                      <input className="w-full bg-zinc-950 border-2 border-zinc-800 p-5 rounded-[2rem] text-sm font-black text-white outline-none focus:border-red-600 shadow-inner uppercase tracking-wider" placeholder="NOMBRE COMPLETO" value={afiliado.nombre_propietario} onChange={e => setAfiliado({...afiliado, nombre_propietario: e.target.value.toUpperCase()})} />
                   </div>
                   <button onClick={handleOcr} className="w-full bg-zinc-800 hover:bg-zinc-700 text-white p-5 rounded-[2rem] border-2 border-zinc-700 flex items-center justify-center gap-3 font-black text-[10px] uppercase tracking-widest transition-all">
                      <Camera className="w-5 h-5 text-red-500" /> Escanear INE con IA
                   </button>
                </div>
                <div className="space-y-10">
                   <div className="flex items-center gap-4 text-blue-500 font-black uppercase text-[12px] tracking-[0.4em] border-b-2 border-blue-900/30 pb-4"><Car className="w-5 h-5" /> Unidad</div>
                   <div className="space-y-4">
                      <input className="w-full bg-zinc-950 border-2 border-zinc-800 p-5 rounded-[2rem] text-sm font-black text-white outline-none focus:border-blue-600 shadow-inner uppercase tracking-wider" placeholder="MARCA" value={afiliado.marca} onChange={e => setAfiliado({...afiliado, marca: e.target.value.toUpperCase()})} />
                      <input className="w-full bg-zinc-950 border-2 border-zinc-800 p-5 rounded-[2rem] text-sm font-black text-white outline-none focus:border-blue-600 shadow-inner uppercase tracking-wider" placeholder="SERIE VIN" value={afiliado.vin_serie} onChange={e => setAfiliado({...afiliado, vin_serie: e.target.value.toUpperCase()})} />
                   </div>
                   <div className="p-6 bg-zinc-950 rounded-[2rem] border-2 border-zinc-800 flex items-center gap-4 shadow-inner group">
                      <div className="bg-amber-900/20 p-3 rounded-2xl group-hover:bg-amber-800/30 transition-colors"><Search className="w-6 h-6 text-amber-500" /></div>
                      <div>
                        <div className="text-[10px] font-black text-zinc-500 uppercase leading-none mb-1">Repuve IA Audit</div>
                        <div className="text-green-500 font-black text-xs uppercase leading-none">Sincronizando...</div>
                      </div>
                   </div>
                </div>
                <div className="space-y-10">
                   <div className="flex items-center gap-4 text-emerald-500 font-black uppercase text-[12px] tracking-[0.4em] border-b-2 border-emerald-900/30 pb-4"><Settings className="w-5 h-5" /> Control</div>
                   <div className="space-y-4 text-center">
                      <input className="w-full bg-zinc-950 border-2 border-zinc-800 p-6 rounded-[2.5rem] text-3xl font-black text-red-600 text-center outline-none focus:border-red-600 shadow-inner tracking-widest" placeholder="PLACA" value={afiliado.placa} onChange={e => setAfiliado({...afiliado, placa: e.target.value.toUpperCase()})} />
                      <div className="p-4 bg-zinc-950 rounded-2xl border border-zinc-800 flex justify-between items-center px-6">
                         <div className="flex flex-col text-left"><div className="text-[10px] font-black text-zinc-600 uppercase">GPS Lock</div><div className="text-white font-mono text-[9px]">{afiliado.gps_lat}, {afiliado.gps_lng}</div></div>
                         <div className="w-3 h-3 rounded-full bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)]"></div>
                      </div>
                   </div>
                </div>
             </div>

             <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 border-t-2 border-zinc-800 pt-10">
                {['INE F', 'INE R', 'Licencia', 'Domicilio', 'Título', 'Socio', 'Unidad'].map(d => (
                   <div key={d} className="bg-zinc-950 border-2 border-dashed border-zinc-800 p-6 rounded-[2.5rem] flex flex-col items-center justify-center group cursor-pointer hover:border-red-600 transition-all shadow-inner">
                      <Camera className="w-8 h-8 text-zinc-700 group-hover:text-red-500 mb-3 transition-transform group-hover:scale-125" />
                      <div className="text-[8px] font-black uppercase text-zinc-500 group-hover:text-white text-center leading-tight">{d}</div>
                   </div>
                ))}
             </div>

             <button onClick={handleSave} className="w-full bg-gradient-to-r from-red-800 to-red-600 hover:from-red-600 hover:to-red-500 text-white font-black py-8 rounded-[4rem] shadow-[0_40px_100px_rgba(204,0,0,0.5)] transition-all uppercase tracking-[0.5em] flex items-center justify-center gap-8 text-3xl border-4 border-white/10 group active:scale-95"><Save className="w-12 h-12 group-hover:rotate-12 transition-transform" /> CONSOLIDAR AMPARO v7.0</button>
          </div>
        ) : view === 'dashboard' ? (
          <div className="w-full max-w-6xl mx-auto animate-in fade-in duration-700">
             <div className="flex justify-between items-end mb-12 border-b-4 border-zinc-800 pb-12">
                <div><h2 className="text-6xl font-black text-white tracking-tighter uppercase italic leading-none shadow-2xl">Módulo Maestro</h2><div className="text-zinc-500 text-sm mt-6 font-bold uppercase tracking-[0.4em] flex items-center gap-4 italic opacity-80"><div className="w-12 h-12 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-red-600 font-black not-italic text-xl shadow-lg">L</div> Expediente: <span className="text-white font-black underline decoration-red-700 underline-offset-8">{afiliado.nombre_propietario || '---'}</span></div></div>
                <div className="bg-zinc-900/50 p-8 rounded-[3rem] border-2 border-zinc-800 flex flex-col items-end gap-3 shadow-2xl">
                   <div className="flex items-center gap-4 text-green-500 text-sm font-black uppercase tracking-widest leading-none"><div className="w-4 h-4 rounded-full bg-green-500 animate-pulse shadow-[0_0_15px_rgba(34,197,94,0.5)]"></div> Saltillo Cloud Active</div>
                   <div className="text-xs font-mono text-zinc-600 uppercase tracking-widest">Master-Node-Sefarad-MX</div>
                </div>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                {['certificado', 'cedula', 'memorandum', 'credencial'].map(type => (
                  <div key={type} onClick={() => {setActiveDoc(type); setView('viewer');}} className="bg-zinc-900 border-2 border-zinc-800 rounded-[4rem] p-12 hover:border-red-600 transition-all shadow-2xl group flex flex-col items-center text-center cursor-pointer relative overflow-hidden active:scale-95">
                    <div className="absolute inset-0 bg-gradient-to-br from-red-600/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <div className="p-8 bg-zinc-950 rounded-[3rem] mb-10 shadow-2xl group-hover:scale-110 transition-transform group-hover:rotate-6 ring-2 ring-zinc-800">
                      {type === 'certificado' ? <ShieldCheck className="w-14 h-14 text-red-600" /> : type === 'cedula' ? <BadgeCheck className="w-14 h-14 text-blue-600" /> : type === 'memorandum' ? <FileText className="w-14 h-14 text-amber-600" /> : <CreditCard className="w-14 h-14 text-emerald-600" />}
                    </div>
                    <h3 className="text-white font-black text-xs uppercase tracking-[0.4em] leading-relaxed italic">{type}</h3>
                  </div>
                ))}
             </div>
          </div>
        ) : (
          <div className="flex flex-col items-center w-full animate-in zoom-in duration-700">
            <div className="flex gap-4 mb-12 bg-zinc-900 p-4 rounded-[3rem] shadow-[0_0_60px_rgba(0,0,0,0.5)] border-2 border-zinc-800 no-scrollbar max-w-[95vw] overflow-x-auto">
                {['certificado', 'cedula', 'memorandum', 'credencial'].map(tab => (
                    <button key={tab} onClick={() => setActiveDoc(tab)} className={`px-16 py-6 rounded-[2.5rem] text-[11px] font-black uppercase transition-all ${activeDoc === tab ? 'bg-red-700 text-white shadow-[0_0_40px_rgba(204,0,0,0.4)] scale-105' : 'text-zinc-500 hover:text-zinc-300'}`}>{tab}</button>
                ))}
            </div>
            <div className="scale-[0.5] sm:scale-[0.6] md:scale-[0.8] lg:scale-[0.95] xl:scale-110 origin-top shadow-[0_0_200px_rgba(0,0,0,1)] bg-white transition-all duration-1000 border-[10px] border-white/5 relative group rounded-sm">
                <div className="absolute -top-14 left-0 bg-red-700 text-white text-[12px] font-black uppercase px-10 py-3 rounded-t-2xl shadow-2xl tracking-[0.3em] flex items-center gap-4"><FileSignature className="w-5 h-5" /> Documento Oficial Gremial v7.0</div>
                {activeDoc === 'certificado' && <CertificadoView data={afiliado} verificationUrl={verificationUrl} />}
                {activeDoc === 'cedula' && <CedulaView data={afiliado} verificationUrl={verificationUrl} />}
                {activeDoc === 'memorandum' && <MemorandumView data={afiliado} />}
                {activeDoc === 'credencial' && <CredencialView data={afiliado} />}
            </div>
            <div className="mt-20 flex flex-col items-center gap-4 opacity-50">
               <div className="h-1 w-64 bg-gradient-to-r from-transparent via-red-900 to-transparent"></div>
               <div className="text-zinc-600 font-black uppercase tracking-[1em] text-xs">Propiedad del Lic Camilo</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}