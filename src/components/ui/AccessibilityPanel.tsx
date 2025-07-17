import { useState  } from 'react';
import { useAccessibility } from '@/components/accessibility/AccessibilityEnhancer';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Sliders, X } from 'lucide-react';
const AccessibilityPanel = () => {
  const { 
    fontSize, 
    setFontSize, 
    contrast, 
    setContrast, 
    reduceMotion, 
    setReduceMotion 
  } = useAccessibility();
  
  const [isOpen, setIsOpen] = useState(false);
  const togglePanel = () => setIsOpen(!isOpen);

  return (
    <div className={cn('fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2')}>
      <Button 
        onClick={togglePanel} 
        aria-label={isOpen ? 'Fechar painel de acessibilidade' : 'Abrir painel de acessibilidade'}
        className="flex items-center gap-2"
      >
        {isOpen ? <X size={18} /> : <Sliders size={18} />}
        <span className="sr-only sm:not-sr-only">Acessibilidade</span>
      </Button>

      {isOpen && (
        <div className="absolute bottom-full right-0 mb-2 w-64 bg-white shadow-lg rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-bold">Acessibilidade</h3>
            <button onClick={togglePanel} aria-label="Fechar painel">
              ✕
            </button>
          </div>
          
          <div className="space-y-2">
            <div className="mt-2 p-4 bg-white dark:bg-gray-800 rounded-lg shadow-lg w-72">
              <h3 className="font-bold mb-4 text-lg">Configurações de Acessibilidade</h3>
              
              <div className="space-y-4">
                <div>
                  <label htmlFor="font-size" className="block text-sm font-medium mb-1">
                    Tamanho do texto:
                  </label>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => setFontSize(Math.max(12, fontSize - 2))}
                      className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
                      aria-label="Diminuir tamanho da fonte"
                    >
                      A-
                    </button>
                    <input
                      type="range"
                      id="font-size"
                      min="12"
                      max="24"
                      value={fontSize}
                      onChange={(e) => setFontSize(Number(e.target.value))}
                      className="flex-1"
                    />
                    <button 
                      onClick={() => setFontSize(Math.min(24, fontSize + 2))}
                      className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
                      aria-label="Aumentar tamanho da fonte"
                    >
                      A+
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Contraste:</label>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setContrast('normal')}
                      className={`px-3 py-1 rounded ${
                        contrast === 'normal' 
                          ? 'bg-blue-600 text-white' 
                          : 'bg-gray-200 dark:bg-gray-700'
                      }`}
                    >
                      Normal
                    </button>
                    <button
                      onClick={() => setContrast('high')}
                      className={`px-3 py-1 rounded ${
                        contrast === 'high' 
                          ? 'bg-blue-600 text-white' 
                          : 'bg-gray-200 dark:bg-gray-700'
                      }`}
                    >
                      Alto Contraste
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="reduce-motion"
                    checked={reduceMotion}
                    onChange={(e) => setReduceMotion(e.target.checked)}
                    className="w-4 h-4"
                  />
                  <label htmlFor="reduce-motion">Reduzir animações</label>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AccessibilityPanel;
