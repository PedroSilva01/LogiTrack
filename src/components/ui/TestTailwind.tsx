import { type ReactNode } from 'react';
const TestTailwind = () => {
  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-center mb-8">Teste de Tailwind CSS</h1>
      
      <div className="space-y-6">
        {/* Teste de cores de fundo */}
        <div className="bg-white p-4 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-3">Cores de Fundo</h2>
          <div className="flex flex-wrap gap-4">
            <div className="w-24 h-24 bg-blue-500 rounded flex items-center justify-center text-white">Azul</div>
            <div className="w-24 h-24 bg-red-500 rounded flex items-center justify-center text-white">Vermelho</div>
            <div className="w-24 h-24 bg-green-500 rounded flex items-center justify-center text-white">Verde</div>
            <div className="w-24 h-24 bg-yellow-500 rounded flex items-center justify-center text-black">Amarelo</div>
          </div>
        </div>
        
        {/* Teste de tipografia */}
        <div className="bg-white p-4 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-3">Tipografia</h2>
          <div className="space-y-2">
            <h1 className="text-4xl font-bold">Título 1</h1>
            <h2 className="text-3xl font-bold">Título 2</h2>
            <h3 className="text-2xl font-semibold">Título 3</h3>
            <p className="text-lg">Parágrafo com texto um pouco maior.</p>
            <p className="text-base">Parágrafo com tamanho padrão.</p>
            <p className="text-sm text-gray-600">Texto pequeno em cinza.</p>
          </div>
        </div>
        
        {/* Teste de botões */}
        <div className="bg-white p-4 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-3">Botões</h2>
          <div className="flex flex-wrap gap-4">
            <button className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors">
              Botão Primário
            </button>
            <button className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-100 transition-colors">
              Botão Secundário
            </button>
            <button className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition-colors">
              Botão de Ação
            </button>
          </div>
        </div>
        
        {/* Teste de cards */}
        <div className="bg-white p-4 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-3">Cards</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((item) => (
              <div key={item} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="h-32 bg-gray-200 rounded mb-3 flex items-center justify-center">
                  Imagem {item}
                </div>
                <h3 className="font-semibold text-lg">Card {item}</h3>
                <p className="text-gray-600 text-sm mt-1">Descrição do card {item} com um pouco mais de texto.</p>
                <button className="mt-3 text-blue-500 hover:text-blue-700 text-sm font-medium">
                  Ver mais →
                </button>
              </div>
            ))}
          </div>
        </div>
        
        {/* Teste de formulário */}
        <div className="bg-white p-4 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-3">Formulário</h2>
          <form className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">Nome</label>
              <input
                type="text"
                id="name"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Digite seu nome"
              />
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">E-mail</label>
              <input
                type="email"
                id="email"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="seu@email.com"
              />
            </div>
            <div>
              <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">Mensagem</label>
              <textarea
                id="message"
                rows="3"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Digite sua mensagem"
              ></textarea>
            </div>
            <div className="flex items-center">
              <input
                id="terms"
                type="checkbox"
                className="h-4 w-4 text-blue-500 focus:ring-blue-400 border-gray-300 rounded"
              />
              <label htmlFor="terms" className="ml-2 block text-sm text-gray-700">
                Concordo com os termos e condições
              </label>
            </div>
            <button
              type="submit"
              className="w-full bg-blue-500 text-white py-2 px-4 rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              Enviar Mensagem
            </button>
          </form>
        </div>
      </div>
      
      <div className="mt-8 p-4 bg-yellow-50 border-l-4 border-yellow-400">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-yellow-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <p className="text-sm text-yellow-700">
              Se todos os estilos acima estiverem sendo exibidos corretamente, o Tailwind CSS está funcionando perfeitamente!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestTailwind;
