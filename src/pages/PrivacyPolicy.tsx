import { type ReactNode } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
export default function PrivacyPolicy() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <Helmet>
        <title>Política de Privacidade | Nome da Empresa</title>
        <meta name="description" content="Nossa política de privacidade descreve como coletamos, usamos e protegemos seus dados pessoais em conformidade com a LGPD." />
      </Helmet>
      
      <header className="mb-12">
        <h1 className="text-3xl font-bold mb-4">Política de Privacidade</h1>
        <p className="text-muted-foreground">
          Última atualização: {new Date().toLocaleDateString('pt-BR')}
        </p>
      </header>

      <div className="prose max-w-none">
        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">1. Introdução</h2>
          <p>
            Esta Política de Privacidade descreve como coletamos, usamos, armazenamos e protegemos 
            as informações dos usuários do nosso site, em conformidade com a Lei Geral de Proteção 
            de Dados (LGPD - Lei 13.709/2018).
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">2. Dados que Coletamos</h2>
          <p>Coletamos os seguintes tipos de informações:</p>
          <ul className="list-disc pl-6 mt-2 space-y-2">
            <li>Informações de identificação (nome, e-mail, telefone, CPF)</li>
            <li>Dados de navegação (endereço IP, páginas acessadas, horário de acesso)</li>
            <li>Dados de localização (quando permitido pelo usuário)</li>
            <li>Informações de dispositivo e conexão</li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">3. Como Usamos Seus Dados</h2>
          <p>Utilizamos seus dados para:</p>
          <ul className="list-disc pl-6 mt-2 space-y-2">
            <li>Fornecer e manter nossos serviços</li>
            <li>Melhorar a experiência do usuário</li>
            <li>Enviar comunicações importantes</li>
            <li>Cumprir obrigações legais</li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">4. Compartilhamento de Dados</h2>
          <p>
            Seus dados pessoais não serão compartilhados com terceiros, exceto nas seguintes situações:
          </p>
          <ul className="list-disc pl-6 mt-2 space-y-2">
            <li>Com seu consentimento explícito</li>
            <li>Para cumprir obrigações legais</li>
            <li>Com prestadores de serviços que atuam em nosso nome</li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">5. Seus Direitos</h2>
          <p>De acordo com a LGPD, você tem direito a:</p>
          <ul className="list-disc pl-6 mt-2 space-y-2">
            <li>Confirmar a existência de tratamento de dados</li>
            <li>Acessar seus dados</li>
            <li>Corrigir dados incompletos, inexatos ou desatualizados</li>
            <li>Solicitar a anonimização, bloqueio ou eliminação de dados desnecessários</li>
            <li>Revogar o consentimento</li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">6. Medidas de Segurança</h2>
          <p>
            Implementamos medidas técnicas e organizacionais para proteger seus dados contra 
            acessos não autorizados e situações acidentais ou ilícitas de destruição, 
            perda, alteração, comunicação ou qualquer forma de tratamento inadequado ou ilícito.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">7. Contato do Encarregado de Dados</h2>
          <p>
            Para exercer seus direitos ou esclarecer dúvidas sobre esta Política de Privacidade, 
            entre em contato com nosso Encarregado de Proteção de Dados:
          </p>
          <address className="mt-4 not-italic">
            <p>E-mail: dpo@empresa.com</p>
            <p>Telefone: (XX) XXXX-XXXX</p>
          </address>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">8. Alterações nesta Política</h2>
          <p>
            Podemos atualizar nossa Política de Privacidade periodicamente. 
            A versão mais recente estará sempre disponível nesta página.
          </p>
        </section>
      </div>

      <footer className="mt-12 pt-6 border-t">
        <Link 
          to="/" 
          className="text-primary hover:underline inline-flex items-center"
        >
          ← Voltar para a página inicial
        </Link>
      </footer>
    </div>
  );
}
