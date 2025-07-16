import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  ArrowRight, 
  Check, 
  ChevronDown, 
  ChevronUp, 
  ChevronLeft, 
  ChevronRight, 
  Search, 
  Menu, 
  X, 
  Star, 
  Zap, 
  Truck, 
  ShieldCheck, 
  BarChart3, 
  CheckCircle,
  Users,
  Globe,
  Bot,
  Clock,
  MapPin,
  Shield,
  Settings,
  Mail,
  Phone,
  Smartphone,
  TrendingUp,
  MessageSquare,
  Twitter,
  Facebook,
  Linkedin,
  Instagram
} from 'lucide-react';
import { cn } from '@/lib/utils';

// Testimonial data
const testimonials = [
  {
    name: 'Carlos Mendes',
    role: 'Gerente de Frota',
    company: 'Transportes Rápido',
    content: 'Reduzimos nossos custos operacionais em 35% após implementar o LogiTrack. A gestão de manutenção nunca foi tão fácil!',
    rating: 5,
    avatar: 'https://randomuser.me/api/portraits/men/32.jpg'
  },
  {
    name: 'Juliana Santos',
    role: 'Diretora de Operações',
    company: 'Logística Expressa',
    content: 'A plataforma é intuitiva e poderosa. Conseguimos rastrear nossa frota em tempo real e melhorar significativamente nossa eficiência.',
    rating: 5,
    avatar: 'https://randomuser.me/api/portraits/women/44.jpg'
  },
  {
    name: 'Roberto Almeida',
    role: 'Proprietário',
    company: 'Frota Segura',
    content: 'O suporte é excepcional e o ROI foi alcançado em apenas 3 meses. Recomendo fortemente para qualquer empresa de transporte.',
    rating: 5,
    avatar: 'https://randomuser.me/api/portraits/men/75.jpg'
  }
];

// Pricing plans
const pricingPlans = [
  {
    name: 'Básico',
    price: 'R$ 99',
    period: '/mês por veículo',
    description: 'Ideal para pequenas frotas',
    features: [
      'Até 10 veículos',
      'Rastreamento em tempo real',
      'Alertas de manutenção',
      'Relatórios básicos',
      'Suporte por e-mail',
    ],
    cta: 'Começar agora',
    popular: false
  },
  {
    name: 'Profissional',
    price: 'R$ 199',
    period: '/mês por veículo',
    description: 'Para frotas em crescimento',
    features: [
      'Até 50 veículos',
      'Tudo do Básico +',
      'Análise de rota',
      'Relatórios avançados',
      'Suporte prioritário',
      'Integração com ERP',
    ],
    cta: 'Teste grátis por 14 dias',
    popular: true
  },
  {
    name: 'Empresarial',
    price: 'Sob consulta',
    period: '',
    description: 'Solução personalizada',
    features: [
      'Frota ilimitada',
      'Tudo do Profissional +',
      'Personalização avançada',
      'Suporte 24/7 dedicado',
      'Treinamento in loco',
      'API personalizada',
    ],
    cta: 'Fale com vendas',
    popular: false
  }
];

// Features with icons
const features = [
  { 
      icon: <Truck className="h-8 w-8 text-emerald-600 dark:text-emerald-400" />, 
    title: "Gestão Centralizada", 
    description: "Controle total sobre sua frota, motoristas e documentos em um único painel intuitivo." 
  },
  { 
    icon: <ShieldCheck className="h-8 w-8 text-indigo-600 dark:text-indigo-400" />, 
    title: "Compliance Automatizado", 
    description: "Alertas inteligentes para vencimento de documentos e manutenções preventivas." 
  },
  { 
    icon: <BarChart3 className="h-8 w-8 text-amber-600 dark:text-amber-400" />, 
    title: "BI Inteligente", 
    description: "Dashboards personalizados e relatórios detalhados para tomada de decisão estratégica." 
  },
  { 
    icon: <CheckCircle className="h-8 w-8 text-cyan-600 dark:text-cyan-400" />, 
    title: "Operações Otimizadas", 
    description: "Planejamento de rotas e acompanhamento em tempo real para máxima eficiência." 
  },
  { 
    icon: <TrendingUp className="h-8 w-8 text-pink-600 dark:text-pink-400" />, 
    title: "Redução de Custos", 
    description: "Identifique oportunidades de economia e otimize seus recursos com nossas ferramentas analíticas." 
  },
  { 
    icon: <Smartphone className="h-8 w-8 text-gray-700 dark:text-gray-200" />, 
    title: "Acesso Móvel", 
    description: "Gerencie sua frota de qualquer lugar com nosso aplicativo móvel completo." 
  }
];

// Stats - More realistic numbers
const stats = [
  { value: '95%', label: 'Clientes satisfeitos' },
  { value: '500+', label: 'Veículos monitorados' },
  { value: '30%', label: 'Redução média de custos' },
  { value: '12h', label: 'Tempo médio de resposta' },
];

// FAQ items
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

const LandingPage = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  const [openFaq, setOpenFaq] = useState(null);
  const [showPrivacy, setShowPrivacy] = useState(false);

  const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const nextTestimonial = () => {
    setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
  };

  const prevTestimonial = () => {
    setCurrentTestimonial((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  const featureAnimation = {
    hidden: { opacity: 0, y: 20 },
    visible: (i) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: i * 0.1,
        duration: 0.5,
      },
    }),
  };

  return (
    <>
      <Helmet>
        <title>LogiTrack - O Futuro da Gestão de Frotas</title>
        <meta name="description" content="Otimize suas operações, garanta a conformidade e tome decisões inteligentes com a plataforma de gestão de frotas mais completa do mercado." />
      </Helmet>
      <div className="bg-background text-foreground min-h-screen flex flex-col">
        {/* Header */}
        <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-sm border-b border-border/40">
          <div className="container mx-auto flex h-20 items-center justify-between px-4">
            <Link to="/" className="flex items-center gap-2 font-bold text-2xl">
              <Bot className="h-8 w-8 text-primary" />
              <span className="bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                LogiTrack
              </span>
            </Link>
            
            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-sm font-medium hover:text-primary transition-colors">Recursos</a>
              <a href="#solutions" className="text-sm font-medium hover:text-primary transition-colors">Soluções</a>
              <a href="#pricing" className="text-sm font-medium hover:text-primary transition-colors">Preços</a>
              <a href="#testimonials" className="text-sm font-medium hover:text-primary transition-colors">Depoimentos</a>
              <Button variant="ghost" asChild className="ml-4">
                <Link to="/login">Entrar</Link>
              </Button>
              <Button asChild className="bg-primary hover:bg-primary/90 text-primary-foreground">
                <Link to="/signup">Comece Agora</Link>
              </Button>
            </nav>
            
            {/* Mobile menu button */}
            <button 
              className="md:hidden p-2 rounded-md hover:bg-accent"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <div className="space-y-1.5">
                  <div className="h-0.5 w-6 bg-foreground"></div>
                  <div className="h-0.5 w-6 bg-foreground"></div>
                  <div className="h-0.5 w-4 bg-foreground"></div>
                </div>
              )}
            </button>
          </div>
          
          {/* Mobile menu */}
          <AnimatePresence>
            {isMenuOpen && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="md:hidden overflow-hidden"
              >
                <div className="px-4 py-6 space-y-4 border-t border-border/40">
                  <a 
                    href="#features" 
                    className="block py-2 hover:text-primary transition-colors"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Recursos
                  </a>
                  <a 
                    href="#solutions" 
                    className="block py-2 hover:text-primary transition-colors"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Soluções
                  </a>
                  <a 
                    href="#pricing" 
                    className="block py-2 hover:text-primary transition-colors"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Preços
                  </a>
                  <a 
                    href="#testimonials" 
                    className="block py-2 hover:text-primary transition-colors"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Depoimentos
                  </a>
                  <div className="pt-4 space-y-2">
                    <Button variant="outline" className="w-full" asChild>
                      <Link to="/login" onClick={() => setIsMenuOpen(false)}>Entrar</Link>
                    </Button>
                    <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground" asChild>
                      <Link to="/signup" onClick={() => setIsMenuOpen(false)}>Comece Agora</Link>
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        <main className="flex-1">
          {/* Hero Section */}
          <motion.section
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            className="relative pt-32 pb-20 md:pt-48 md:pb-32 flex items-center justify-center text-center bg-grid-pattern"
          >
            <div className="absolute inset-0 bg-gradient-to-b from-background via-background/80 to-background z-0"></div>
            <div className="container mx-auto px-4 z-10">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="inline-block px-3 py-1 text-xs font-medium rounded-full bg-primary/10 text-primary mb-4"
              >
                🚀 Soluções personalizadas para o mercado brasileiro
              </motion.div>
              
              <motion.h1 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="text-4xl md:text-6xl lg:text-7xl font-extrabold tracking-tight leading-tight"
              >
                O Futuro da <span className="bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">Gestão de Frotas</span> Começa Aqui
              </motion.h1>
              
              <motion.p 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                className="mt-6 max-w-3xl mx-auto text-lg md:text-xl text-gray-800 dark:text-gray-200"
              >
                Otimize suas operações, garanta a conformidade e tome decisões inteligentes com a plataforma mais completa do mercado para gestão de frotas e logística.
              </motion.p>
              
              <motion.div 
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.6 }}
                className="mt-8 flex flex-col sm:flex-row justify-center gap-4"
              >
                <Button 
                  size="lg" 
                  className="bg-primary hover:bg-primary/90 text-primary-foreground text-lg px-8 py-6 group"
                  asChild
                >
                  <Link to="/signup">
                    Comece Agora - Grátis por 14 dias
                    <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                  </Link>
                </Button>
                <Button 
                  variant="outline" 
                  size="lg" 
                  className="text-lg px-8 py-6"
                  asChild
                >
                  <a href="#solutions">
                    Ver Soluções
                  </a>
                </Button>
              </motion.div>
            </div>
            
            <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-background to-transparent"></div>
          </motion.section>

          {/* Stats Section */}
          <section className="py-16 bg-muted/30">
            <div className="container mx-auto px-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                {stats.map((stat, i) => (
                  <motion.div 
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: i * 0.1 }}
                    viewport={{ once: true }}
                    className="text-center"
                  >
                    <div className="text-3xl md:text-4xl font-bold text-primary">{stat.value}</div>
                    <p className="mt-2 text-sm md:text-base text-muted-foreground">{stat.label}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* Features Section */}
          <section id="features" className="py-20">
            <div className="container mx-auto px-4">
              <motion.div 
                className="text-center mb-16"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
              >
                <span className="inline-block px-3 py-1 text-xs font-medium rounded-full bg-primary/10 text-primary mb-4">
                  RECURSOS PODEROSOS
                </span>
                <h2 className="text-3xl md:text-4xl font-bold mb-4">Tudo que você precisa, em um só lugar</h2>
                <p className="max-w-2xl mx-auto text-muted-foreground">
                  LogiTrack centraliza e automatiza suas tarefas mais críticas, economizando tempo e reduzindo custos.
                </p>
              </motion.div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {features.map((feature, i) => (
                  <motion.div 
                    key={i} 
                    custom={i}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: "-100px" }}
                    variants={featureAnimation}
                  >
                    <Card className="h-full hover:shadow-lg transition-shadow duration-300 border-border/50">
                      <CardHeader>
                        <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 text-primary p-3">
                          {feature.icon}
                        </div>
                        <CardTitle className="mt-4">{feature.title}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-muted-foreground">{feature.description}</p>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
              
              <motion.div 
                className="mt-12 text-center"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.3 }}
              >
                <Button 
                  variant="outline" 
                  size="lg" 
                  className="group"
                  asChild
                >
                  <Link to="/features">
                    Ver todos os recursos
                    <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </Button>
              </motion.div>
            </div>
          </section>

          {/* Solutions Section */}
          <section id="solutions" className="py-20 bg-muted/30">
            <div className="container mx-auto px-4">
              <div className="text-center mb-16">
                <span className="inline-block px-3 py-1 text-xs font-medium rounded-full bg-primary/10 text-primary mb-4">
                  SOLUÇÕES COMPLETAS
                </span>
                <h2 className="text-3xl md:text-4xl font-bold mb-4">Soluções para cada necessidade</h2>
                <p className="max-w-2xl mx-auto text-muted-foreground">
                  Oferecemos soluções personalizadas para diferentes segmentos e tamanhos de frota.
                </p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {[
                  {
                    title: 'Pequenas Empresas',
                    description: 'Solução acessível para frotas de até 20 veículos, com todos os recursos essenciais para gestão eficiente.',
                    icon: <Users className="h-6 w-6 text-primary" />,
                    features: ['Até 20 veículos', 'Rastreamento em tempo real', 'Gestão de manutenção', 'Relatórios básicos']
                  },
                  {
                    title: 'Médias Empresas',
                    description: 'Solução completa para frotas de 20 a 100 veículos, com recursos avançados de análise e otimização.',
                    icon: <BarChart3 className="h-6 w-6 text-primary" />,
                    features: ['Até 100 veículos', 'Otimização de rotas', 'Análise de desempenho', 'Suporte prioritário']
                  },
                  {
                    title: 'Grandes Frotas',
                    description: 'Solução empresarial personalizada para frotas com mais de 100 veículos, com recursos sob medida.',
                    icon: <Globe className="h-6 w-6 text-primary" />,
                    features: ['Frota ilimitada', 'Personalização total', 'Suporte dedicado', 'Integrações avançadas']
                  }
                ].map((solution, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                  >
                    <Card className="h-full hover:shadow-lg transition-shadow duration-300 border-border/50">
                      <CardHeader>
                        <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 text-primary p-3 mb-4">
                          {solution.icon}
                        </div>
                        <CardTitle>{solution.title}</CardTitle>
                        <p className="text-muted-foreground">{solution.description}</p>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2">
                          {solution.features.map((feature, j) => (
                            <li key={j} className="flex items-start">
                              <Check className="h-5 w-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                              <span>{feature}</span>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                      <CardFooter>
                        <Button variant="outline" className="w-full" asChild>
                          <Link to="/contact">Solicitar Demonstração</Link>
                        </Button>
                      </CardFooter>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* Testimonials Section */}
          <section id="testimonials" className="py-20">
            <div className="container mx-auto px-4">
              <div className="text-center mb-16">
                <span className="inline-block px-3 py-1 text-xs font-medium rounded-full bg-primary/10 text-primary mb-4">
                  DEPOIMENTOS
                </span>
                <h2 className="text-3xl md:text-4xl font-bold mb-4">O que nossos clientes dizem</h2>
                <p className="max-w-2xl mx-auto text-muted-foreground">
                  Empresas de todos os tamanhos confiam no LogiTrack para gerenciar suas frotas com eficiência.
                </p>
              </div>
              
              <div className="relative max-w-4xl mx-auto">
                <div className="overflow-hidden">
                  <motion.div 
                    className="flex transition-transform duration-300 ease-in-out"
                    style={{ transform: `translateX(-${currentTestimonial * 100}%)` }}
                  >
                    {testimonials.map((testimonial, i) => (
                      <div key={i} className="w-full flex-shrink-0 px-4">
                        <Card className="p-8 text-center">
                          <div className="flex justify-center mb-6">
                            {[...Array(5)].map((_, i) => (
                              <Star key={i} className="h-5 w-5 text-yellow-400 fill-current" />
                            ))}
                          </div>
                          <blockquote className="text-lg md:text-xl font-medium text-muted-foreground mb-6">
                            "{testimonial.content}"
                          </blockquote>
                          <div className="flex items-center justify-center space-x-4">
                            <img 
                              src={testimonial.avatar} 
                              alt={testimonial.name} 
                              className="h-12 w-12 rounded-full object-cover"
                            />
                            <div className="text-left">
                              <p className="font-medium">{testimonial.name}</p>
                              <p className="text-sm text-muted-foreground">{testimonial.role}, {testimonial.company}</p>
                            </div>
                          </div>
                        </Card>
                      </div>
                    ))}
                  </motion.div>
                </div>
                
                <button 
                  onClick={prevTestimonial}
                  className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-12 p-2 rounded-full bg-background border border-border shadow-md hover:bg-accent transition-colors"
                  aria-label="Previous testimonial"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button 
                  onClick={nextTestimonial}
                  className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-12 p-2 rounded-full bg-background border border-border shadow-md hover:bg-accent transition-colors"
                  aria-label="Next testimonial"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
                
                <div className="flex justify-center mt-8 space-x-2">
                  {testimonials.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setCurrentTestimonial(i)}
                      className={`h-2 w-2 rounded-full transition-colors ${i === currentTestimonial ? 'bg-primary w-6' : 'bg-border'}`}
                      aria-label={`Go to testimonial ${i + 1}`}
                    />
                  ))}
                </div>
              </div>
              
              <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'Empresas que confiam', value: '500+' },
                  { label: 'Veículos monitorados', value: '10K+' },
                  { label: 'KM rastreados/mês', value: '50M+' },
                  { label: 'Suporte 24/7', value: '100%' },
                ].map((stat, i) => (
                  <motion.div 
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                    className="text-center p-6 bg-background rounded-lg border border-border/50"
                  >
                    <div className="text-3xl font-bold text-primary mb-2">{stat.value}</div>
                    <div className="text-sm text-muted-foreground">{stat.label}</div>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>
        </main>

        {/* Pricing Section */}
        <section id="pricing" className="py-20 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <span className="inline-block px-3 py-1 text-xs font-medium rounded-full bg-primary/10 text-primary mb-4">
                PREÇOS SIMPLES
              </span>
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Planos que se adaptam a você</h2>
              <p className="max-w-2xl mx-auto text-muted-foreground">
                Escolha o plano que melhor atende às necessidades da sua frota. Sem taxas ocultas, cancele quando quiser.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
              {pricingPlans.map((plan, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className={cn(
                    "relative rounded-xl border bg-background shadow-sm transition-all hover:shadow-md",
                    plan.popular ? "border-primary/50 ring-2 ring-primary/20" : "border-border"
                  )}
                >
                  {plan.popular && (
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                      <span className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                        <Zap className="h-3 w-3 mr-1 fill-current" />
                        Mais Popular
                      </span>
                    </div>
                  )}
                  
                  <div className="p-6">
                    <h3 className="text-xl font-bold">{plan.name}</h3>
                    <p className="mt-2 text-muted-foreground">{plan.description}</p>
                    
                    <div className="mt-6">
                      <div className="flex items-baseline">
                        <span className="text-4xl font-extrabold">{plan.price}</span>
                        {plan.period && (
                          <span className="ml-1 text-muted-foreground">{plan.period}</span>
                        )}
                      </div>
                      
                      <Button 
                        className={cn(
                          "w-full mt-6",
                          plan.popular 
                            ? "bg-primary hover:bg-primary/90 text-primary-foreground" 
                            : "bg-secondary hover:bg-secondary/80"
                        )}
                        size="lg"
                        asChild
                      >
                        <Link to="/signup">
                          {plan.cta}
                        </Link>
                      </Button>
                    </div>
                    
                    <ul className="mt-8 space-y-3">
                      {plan.features.map((feature, j) => (
                        <li key={j} className="flex items-start">
                          <Check className="h-5 w-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                          <span className="text-muted-foreground">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              ))}
            </div>
            
            <div className="mt-12 text-center">
              <p className="text-muted-foreground">Precisa de um plano personalizado? <a href="#" className="text-primary hover:underline">Fale com nossa equipe</a></p>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="bg-primary/5 py-20">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">Pronto para otimizar sua frota?</h2>
            <p className="max-w-2xl mx-auto text-lg text-muted-foreground mb-8">
              Comece hoje mesmo e experimente gratuitamente por 14 dias. Sem cartão de crédito necessário.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground text-lg px-8 py-6">
                <Link to="/signup">Comece Agora - Grátis por 14 dias</Link>
              </Button>
              <Button variant="outline" size="lg" className="text-lg px-8 py-6">
                <Link to="/demo">Agendar Demonstração</Link>
              </Button>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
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
                <div key={i} className="border rounded-lg overflow-hidden">
                  <button
                    onClick={() => toggleFaq(i)}
                    className="w-full px-6 py-4 text-left flex justify-between items-center hover:bg-muted/50 transition-colors"
                    aria-expanded={openFaq === i}
                    aria-controls={`faq-${i}`}
                  >
                    <span className="font-medium">{faq.question}</span>
                    {openFaq === i ? (
                      <ChevronUp className="h-5 w-5 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="h-5 w-5 text-muted-foreground" />
                    )}
                  </button>
                  <AnimatePresence>
                    {openFaq === i && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                        id={`faq-${i}`}
                        className="overflow-hidden"
                      >
                        <div className="px-6 pb-4 text-muted-foreground">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-background border-t">
          <div className="container mx-auto px-4 py-12">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <Bot className="h-8 w-8 text-primary" />
                  <span className="text-xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                    LogiTrack
                  </span>
                </div>
                <p className="text-muted-foreground mb-4">
                  A solução completa para gestão de frotas e logística empresarial.
                </p>
                <div className="flex space-x-4">
                  {['twitter', 'facebook', 'linkedin', 'instagram'].map((social) => (
                    <a 
                      key={social} 
                      href={`https://${social}.com/logitrack`} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-muted-foreground hover:text-primary transition-colors"
                      aria-label={social}
                    >
                      <span className="sr-only">{social}</span>
                      <div className="h-5 w-5">
                        {/* Replace with actual icons */}
                        <svg fill="currentColor" viewBox="0 0 24 24">
                          <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2z" />
                        </svg>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
              
              <div>
                <h3 className="font-semibold mb-4">Produto</h3>
                <ul className="space-y-2">
                  {[
                    { name: 'Recursos', href: '#features' },
                    { name: 'Preços', href: '#pricing' },
                    { name: 'Soluções', href: '#solutions' },
                    { name: 'Depoimentos', href: '#testimonials' },
                  ].map((item) => (
                    <li key={item.name}>
                      <a href={item.href} className="text-muted-foreground hover:text-primary transition-colors">
                        {item.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
              
              <div>
                <h3 className="font-semibold mb-4">Empresa</h3>
                <ul className="space-y-2">
                  {[
                    { name: 'Sobre Nós', href: '/about' },
                    { name: 'Blog', href: '/blog' },
                    { name: 'Carreiras', href: '/careers' },
                    { name: 'Contato', href: '/contact' },
                  ].map((item) => (
                    <li key={item.name}>
                      <a href={item.href} className="text-muted-foreground hover:text-primary transition-colors">
                        {item.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
              
              <div>
                <h3 className="font-semibold mb-4">Suporte</h3>
                <ul className="space-y-2">
                  {[
                    { name: 'Central de Ajuda', href: '/help' },
                    { name: 'Documentação', href: '/docs' },
                    { name: 'Status', href: '/status' },
                    { name: 'Fale Conosco', href: '/contact' },
                  ].map((item) => (
                    <li key={item.name}>
                      <a href={item.href} className="text-muted-foreground hover:text-primary transition-colors">
                        {item.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            
            <div className="pt-8 border-t border-border/50 flex flex-col md:flex-row justify-between items-center">
              <p className="text-sm text-muted-foreground mb-4 md:mb-0">
                &copy; {new Date().getFullYear()} LogiTrack. Todos os direitos reservados.
              </p>
              <div className="flex space-x-6">
                <button
                  type="button"
                  className="text-sm text-muted-foreground hover:text-primary transition-colors focus:outline-none"
                  onClick={() => setShowPrivacy(true)}
                >
                  Política de Privacidade
                </button>
                <a href="/terms" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Termos de Serviço
                </a>
                <a href="/cookies" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Cookies
                </a>
              </div>
            </div>
          </div>
        </footer>
      </div>
      {/* Privacy Policy Modal */}
      <AnimatePresence>
        {showPrivacy && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowPrivacy(false)}
          >
            <motion.div
              className="bg-white dark:bg-gray-900 rounded-2xl shadow-xl max-w-lg w-full p-8 relative max-h-screen overflow-y-auto"
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={e => e.stopPropagation()}
            >
              <button
                className="absolute top-4 right-4 text-gray-500 hover:text-primary text-xl font-bold focus:outline-none"
                onClick={() => setShowPrivacy(false)}
                aria-label="Fechar"
              >
                ×
              </button>
              <h2 className="text-2xl font-bold mb-4">Política de Privacidade</h2>
              <p className="mb-2">Sua privacidade é importante para nós. Esta política explica como coletamos, usamos, armazenamos e protegemos seus dados pessoais em conformidade com a Lei Geral de Proteção de Dados (LGPD).</p>
              <h3 className="font-semibold mt-4 mb-2">Coleta de Dados</h3>
              <p className="mb-2">Coletamos apenas os dados necessários para o funcionamento do sistema, como informações de login, preferências e dados de navegação. Não coletamos dados sensíveis sem seu consentimento explícito.</p>
              <h3 className="font-semibold mt-4 mb-2">Uso de Cookies</h3>
              <p className="mb-2">Utilizamos cookies para melhorar sua experiência. Você pode aceitar ou recusar o uso de cookies a qualquer momento.</p>
              <h3 className="font-semibold mt-4 mb-2">Compartilhamento de Dados</h3>
              <p className="mb-2">Não compartilhamos seus dados pessoais com terceiros, exceto quando exigido por lei ou para o funcionamento do serviço.</p>
              <h3 className="font-semibold mt-4 mb-2">Seus Direitos</h3>
              <ul className="list-disc pl-6 mb-2">
                <li>Acessar seus dados pessoais</li>
                <li>Solicitar correção ou exclusão de dados</li>
                <li>Revogar consentimento</li>
                <li>Solicitar portabilidade dos dados</li>
              </ul>
              <h3 className="font-semibold mt-4 mb-2">Contato</h3>
              <p className="mb-2">Para exercer seus direitos ou tirar dúvidas, entre em contato pelo e-mail: <a href="mailto:contato@logitrack.com" className="text-primary underline">contato@logitrack.com</a></p>
              <h3 className="font-semibold mt-4 mb-2">Acessibilidade</h3>
              <p>Esta página segue as diretrizes de acessibilidade WCAG 2.2, incluindo navegação por teclado, contraste adequado e uso de landmarks semânticos.</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default LandingPage;