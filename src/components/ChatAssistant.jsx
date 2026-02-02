import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { MessageCircle, X, Send, Minimize2, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AnimatePresence, motion } from 'framer-motion';

const ChatAssistant = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  
  // Registration Wizard State
  const [wizardActive, setWizardActive] = useState(false);
  const [wizardStep, setWizardStep] = useState(0);
  const [collectedData, setCollectedData] = useState({});

  const location = useLocation();
  const scrollRef = useRef(null);
  
  const MASCOT_IMAGE = "https://horizons-cdn.hostinger.com/3951ebcb-0c20-4478-9cf2-fbdb4a3bdec7/f4b34f937684d2302b540690c94be231.jpg";

  const WIZARD_STEPS = [
    { field: 'name', question: "¡Comencemos! ¿Cuál es el nombre completo del cliente?", section: 'client' },
    { field: 'phone', question: "Genial. ¿Cuál es su número de teléfono?", section: 'client' },
    { field: 'address', question: "¿Cuál es su dirección?", section: 'client' },
    { field: 'plate_number', question: "Ahora vamos con el vehículo. ¿Cuál es el número de placa?", section: 'vehicle' },
    { field: 'brand', question: "¿Cuál es la marca del vehículo (ej. Toyota)?", section: 'vehicle' },
    { field: 'model', question: "¿Y el modelo (ej. Corolla)?", section: 'vehicle' },
    { field: 'year', question: "¿Cuál es el año del vehículo?", section: 'vehicle' },
    { field: 'vin', question: "Casi terminamos. Por favor ingresa el VIN (Número de Serie).", section: 'vehicle' },
  ];

  // Initial Context Message
  useEffect(() => {
    setMessages([]); // Clear on route change
    setWizardActive(false);
    setWizardStep(0);
    setCollectedData({});

    let contextMsg = "👋 ¡Hola! Somos Manchitas y Puñetón, tus asistentes del Frente Cardenista. ¿En qué podemos ayudarte hoy?";
    
    if (location.pathname.includes('/register')) {
      contextMsg = "📝 Vemos que estás registrando un nuevo afiliado. ¿Te gustaría que te ayudemos a llenar el formulario paso a paso? Solo di 'Sí' o 'Empezar'.";
      setTimeout(() => setIsOpen(true), 800); // Auto-open on register page
    } else if (location.pathname.includes('/verify')) {
      contextMsg = "👋 ¡Hola! Ingresa un número de placa o folio en el cuadro de búsqueda para verificar un certificado.";
    }

    addBotMessage(contextMsg);
  }, [location.pathname]);

  // Auto-scroll
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, isTyping]);

  const addBotMessage = (text) => {
    setMessages(prev => [...prev, { id: Date.now(), text, sender: 'bot' }]);
  };

  const addUserMessage = (text) => {
    setMessages(prev => [...prev, { id: Date.now(), text, sender: 'user' }]);
  };

  const handleWizardStep = (userInput) => {
    const currentStep = WIZARD_STEPS[wizardStep];
    
    // Save data
    const newData = { ...collectedData };
    if (!newData[currentStep.section]) newData[currentStep.section] = {};
    newData[currentStep.section][currentStep.field] = userInput;
    setCollectedData(newData);

    // Move to next step
    if (wizardStep < WIZARD_STEPS.length - 1) {
      setWizardStep(prev => prev + 1);
      setTimeout(() => {
        addBotMessage(WIZARD_STEPS[wizardStep + 1].question);
      }, 500);
    } else {
      // Finish
      setWizardActive(false);
      setTimeout(() => {
        addBotMessage("✅ ¡Perfecto! Hemos recopilado toda la información. Estamos llenando el formulario por ti ahora. Por favor revisa los detalles y sube los documentos requeridos.");
        
        // Dispatch event to Register component
        const event = new CustomEvent('chat-autofill', { detail: newData });
        window.dispatchEvent(event);
      }, 800);
    }
  };

  const processMessage = (text) => {
    const lowerText = text.toLowerCase();

    // Wizard Logic
    if (wizardActive) {
      handleWizardStep(text);
      return;
    }

    // Start Wizard Trigger
    if (location.pathname.includes('/register') && (lowerText.includes('si') || lowerText.includes('sí') || lowerText.includes('empezar') || lowerText.includes('comenzar') || lowerText.includes('ayuda'))) {
      setWizardActive(true);
      setWizardStep(0);
      setCollectedData({});
      setTimeout(() => addBotMessage(WIZARD_STEPS[0].question), 500);
      return;
    }

    // Standard Responses
    if (lowerText.includes('documento') || lowerText.includes('subir') || lowerText.includes('carga')) {
      setTimeout(() => addBotMessage("Para subir documentos, ve a la pestaña 'Documentos' en el formulario. Necesitas Licencia, Factura, Título y Comprobante de Domicilio. Se aceptan imágenes o PDFs."), 500);
      return;
    }

    if (lowerText.includes('verificar') || lowerText.includes('checar') || lowerText.includes('revisar')) {
      setTimeout(() => addBotMessage("Puedes verificar certificados en la página de Verificación usando el número de placa o folio."), 500);
      return;
    }

    setTimeout(() => addBotMessage("Podemos ayudarte a registrar afiliados, verificar placas o responder preguntas generales. ¡En la página de Registro, incluso podemos llenar el formulario por ti!"), 500);
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    addUserMessage(inputValue);
    setInputValue('');
    setIsTyping(true);

    // Simulate thinking
    setTimeout(() => {
      setIsTyping(false);
      processMessage(inputValue);
    }, 600);
  };

  return (
    <div className="fixed bottom-20 right-4 z-50 flex flex-col items-end gap-4 print:hidden">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="origin-bottom-right"
          >
            <Card className="w-[350px] h-[500px] shadow-2xl border-slate-200 flex flex-col overflow-hidden">
              <CardHeader className="bg-slate-900 text-white p-4 flex flex-row items-center justify-between space-y-0 shrink-0">
                <div className="flex items-center gap-3">
                  <div className="relative w-10 h-10 rounded-full overflow-hidden border-2 border-white/20 bg-white">
                    <img 
                      src={MASCOT_IMAGE} 
                      alt="Manchitas y Puñetón" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <CardTitle className="text-sm font-bold">Manchitas y Puñetón</CardTitle>
                    <p className="text-xs text-slate-300">
                      {wizardActive ? 'Asistentes de Registro' : 'En línea'}
                    </p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-6 w-6 text-slate-300 hover:text-white hover:bg-slate-800"
                    onClick={() => setIsOpen(false)}
                  >
                    <Minimize2 className="w-4 h-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-6 w-6 text-slate-300 hover:text-white hover:bg-slate-800"
                    onClick={() => setIsOpen(false)}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </CardHeader>

              <CardContent className="flex-1 p-0 flex flex-col overflow-hidden bg-slate-50">
                <ScrollArea className="flex-1 p-4">
                  <div className="space-y-4">
                    {messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex gap-2 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        {msg.sender === 'bot' && (
                          <div className="w-8 h-8 rounded-full overflow-hidden border border-slate-200 shrink-0 mt-1 bg-white">
                            <img 
                              src={MASCOT_IMAGE} 
                              alt="Bot" 
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                        <div
                          className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm shadow-sm ${
                            msg.sender === 'user'
                              ? 'bg-red-600 text-white rounded-br-none'
                              : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none'
                          }`}
                        >
                          {msg.text}
                        </div>
                      </div>
                    ))}
                    {isTyping && (
                      <div className="flex justify-start gap-2">
                        <div className="w-8 h-8 rounded-full overflow-hidden border border-slate-200 shrink-0 mt-1 bg-white">
                          <img 
                            src={MASCOT_IMAGE} 
                            alt="Bot" 
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="bg-white border border-slate-200 rounded-2xl rounded-bl-none px-4 py-3 shadow-sm">
                          <div className="flex gap-1">
                            <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                            <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                            <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                          </div>
                        </div>
                      </div>
                    )}
                    <div ref={scrollRef} />
                  </div>
                </ScrollArea>

                <div className="p-3 bg-white border-t border-slate-200">
                  <form onSubmit={handleSendMessage} className="flex gap-2">
                    <Input
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      placeholder={wizardActive ? "Escribe tu respuesta..." : "Haz una pregunta..."}
                      className="flex-1 focus-visible:ring-red-500"
                      autoFocus
                    />
                    <Button 
                      type="submit" 
                      size="icon"
                      disabled={!inputValue.trim() || isTyping}
                      className="bg-red-600 hover:bg-red-700 shrink-0"
                    >
                      {wizardActive ? <ChevronRight className="w-4 h-4" /> : <Send className="w-4 h-4" />}
                    </Button>
                  </form>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <Button
        onClick={() => setIsOpen(!isOpen)}
        className={`h-16 w-16 rounded-full shadow-xl transition-all duration-300 p-0 overflow-hidden border-4 border-white ${
          isOpen 
            ? 'bg-slate-800 hover:bg-slate-900 rotate-90' 
            : 'bg-white hover:scale-110'
        }`}
      >
        {isOpen ? (
          <X className="w-6 h-6 text-white" />
        ) : (
          <img 
            src={MASCOT_IMAGE} 
            alt="Manchitas y Puñetón" 
            className="w-full h-full object-cover"
          />
        )}
      </Button>
    </div>
  );
};

export default ChatAssistant;