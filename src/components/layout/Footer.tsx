import { Link } from 'react-router-dom';
export const Footer = () => {
  return (
    <footer className="bg-background/50 border-t border-border/20">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-xl font-bold mb-4">LogiTrack</h3>
            <p className="text-muted-foreground">
              A plataforma completa para gestão de frotas.
              Tecnologia, conformidade e inteligência em um só lugar.
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Soluções</h4>
            <ul className="space-y-2">
              <li><Link to="/features" className="text-muted-foreground hover:text-foreground">Funcionalidades</Link></li>
              <li><Link to="/pricing" className="text-muted-foreground hover:text-foreground">Preços</Link></li>
              <li><Link to="/business-intelligence" className="text-muted-foreground hover:text-foreground">BI & Analytics</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Empresa</h4>
            <ul className="space-y-2">
              <li><Link to="/about" className="text-muted-foreground hover:text-foreground">Sobre Nós</Link></li>
              <li><Link to="/careers" className="text-muted-foreground hover:text-foreground">Carreiras</Link></li>
              <li><Link to="/press" className="text-muted-foreground hover:text-foreground">Imprensa</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Suporte</h4>
            <ul className="space-y-2">
              <li><Link to="/support" className="text-muted-foreground hover:text-foreground">Central de Ajuda</Link></li>
              <li><Link to="/docs" className="text-muted-foreground hover:text-foreground">Documentação</Link></li>
              <li><Link to="/api" className="text-muted-foreground hover:text-foreground">API</Link></li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-border/20 mt-8 pt-8 text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} LogiTrack. Todos os direitos reservados.</p>
          <div className="mt-2 flex justify-center gap-4">
            <Link to="/privacy" className="text-muted-foreground hover:text-foreground">Política de Privacidade</Link>
            <Link to="/terms" className="text-muted-foreground hover:text-foreground">Termos de Serviço</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};


