import { type ReactNode } from 'react';
const TailwindTest = () => {
  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-800 mb-8">Teste de Tailwind CSS</h1>
        
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-2xl font-semibold text-gray-700 mb-4">Cores</h2>
          <div className="flex flex-wrap gap-4 mb-6">
            {['bg-red-500', 'bg-blue-500', 'bg-green-500', 'bg-yellow-500', 'bg-purple-500'].map((color) => (
              <div key={color} className={`w-16 h-16 ${color} rounded-md shadow`}></div>
            ))}
          </div>

          <h2 className="text-2xl font-semibold text-gray-700 mb-4">Tipografia</h2>
          <div className="space-y-4 mb-6">
            <h1 className="text-4xl font-bold">Cabeçalho 1</h1>
            <h2 className="text-3xl font-semibold">Cabeçalho 2</h2>
            <h3 className="text-2xl font-medium">Cabeçalho 3</h3>
            <p className="text-base text-gray-600">
              Este é um parágrafo de exemplo para demonstrar a tipografia. O Tailwind CSS está funcionando corretamente se você estiver vendo este texto estilizado.
            </p>
          </div>

          <h2 className="text-2xl font-semibold text-gray-700 mb-4">Botões</h2>
          <div className="flex flex-wrap gap-4 mb-6">
            <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
              Botão Primário
            </button>
            <button className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
              Botão Secundário
            </button>
            <button className="px-4 py-2 text-blue-600 hover:text-blue-800 focus:outline-none">
              Botão de Texto
            </button>
          </div>

          <h2 className="text-2xl font-semibold text-gray-700 mb-4">Cards</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
            {[1, 2, 3].map((item) => (
              <div key={item} className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-200">
                <div className="h-40 bg-gray-200"></div>
                <div className="p-4">
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Card {item}</h3>
                  <p className="text-gray-600 text-sm">
                    Este é um card de exemplo usando Tailwind CSS.
                  </p>
                  <div className="mt-4">
                    <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                      Ver mais →
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <h2 className="text-2xl font-semibold text-gray-700 mb-4">Formulário</h2>
          <form className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                Nome
              </label>
              <input
                type="text"
                id="name"
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Digite seu nome"
              />
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                E-mail
              </label>
              <input
                type="email"
                id="email"
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Digite seu e-mail"
              />
            </div>
            <div>
              <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">
                Mensagem
              </label>
              <textarea
                id="message"
                rows="4"
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Digite sua mensagem"
              ></textarea>
            </div>
            <div>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Enviar Mensagem
              </button>
            </div>
          </form>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-semibold text-gray-700 mb-4">Responsividade</h2>
          <div className="bg-blue-100 p-4 rounded-md">
            <p className="text-center text-blue-800">
              Redimensione a janela para ver o layout responsivo em ação!
            </p>
          </div>
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {['sm', 'md', 'lg'].map((size) => (
              <div 
                key={size} 
                className="bg-gray-200 p-4 rounded-md text-center font-medium text-gray-700"
              >
                {size.toUpperCase()}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TailwindTest;
