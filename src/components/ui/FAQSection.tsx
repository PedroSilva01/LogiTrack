import React, { React, { useState, useCallback, memo } } from 'react';
;
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp } from 'lucide-react';
const FaqItem = memo(function FaqItem({ faq, index, isOpen, onToggle }) {
  return (
    <div className="border rounded-lg overflow-hidden">
      <button
        onClick={() => onToggle(index)}
        className="w-full px-6 py-4 text-left flex justify-between items-center hover:bg-muted/50 transition-colors"
        aria-expanded={isOpen}
        aria-controls={`faq-${index}`}
      >
        <span className="font-medium">{faq.question}</span>
        {isOpen ? (
          <ChevronUp className="h-5 w-5 text-muted-foreground" />
        ) : (
          <ChevronDown className="h-5 w-5 text-muted-foreground" />
        )}
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-6 pb-4 pt-0 text-muted-foreground">
              {faq.answer}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});

const FAQSection = () => {
  const [openFaq, setOpenFaq] = useState(null);

  const faqs = [
    {
      question: 'Como funciona o período de teste gratuito?',
      answer: 'Oferecemos 14 dias gratuitos para você testar todos os recursos da plataforma sem compromisso. Não é necessário cartão de crédito para começar.'
    },
    {
      question: 'Posso migrar meus dados de outro sistema?',
      answer: 'Sim, nossa equipe de suporte pode ajudar na migração dos seus dados de outros sistemas para o LogiTrack de forma segura e sem perda de informações.'
    },
    {
      question: 'Quais são os requisitos técnicos?',
      answer: 'O LogiTrack é uma plataforma web responsiva que funciona em qualquer navegador moderno. Também oferecemos aplicativos móveis para iOS e Android.'
    },
    {
      question: 'Como é o suporte ao cliente?',
      answer: 'Oferecemos suporte por e-mail, chat e telefone, além de uma base de conhecimento completa. Planos superiores incluem suporte prioritário 24/7.'
    },
    {
      question: 'É possível personalizar a plataforma?',
      answer: 'Sim, nosso plano Empresarial oferece opções avançadas de personalização para atender às necessidades específicas do seu negócio.'
    }
  ];

  const toggleFaq = useCallback((index) => {
    setOpenFaq(prev => prev === index ? null : index);
  }, []);

  return (
    <section className="py-20">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <span className="inline-block px-3 py-1 text-xs font-medium rounded-full bg-primary/10 text-primary mb-4">
            PERGUNTAS FREQUENTES
          </span>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Tire suas dúvidas</h2>
          <p className="max-w-2xl mx-auto text-muted-foreground">
            Aqui estão as respostas para as perguntas mais comuns sobre nossa plataforma.
          </p>
        </div>

        <div className="max-w-3xl mx-auto space-y-4">
          {faqs.map((faq, i) => (
            <FaqItem
              key={i}
              faq={faq}
              index={i}
              isOpen={openFaq === i}
              onToggle={toggleFaq}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default FAQSection;
