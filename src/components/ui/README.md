# Componentes de UI

Esta biblioteca de componentes de interface do usuário foi projetada para fornecer uma experiência consistente e acessível em toda a aplicação. Os componentes são construídos com React e estilizados com Tailwind CSS.

## Componentes Disponíveis

### Alert
Exibe mensagens de feedback para o usuário, como erros, avisos, sucessos e informações.

```jsx
import { Alert } from './ui';

// Uso básico
<Alert 
  type="success" 
  title="Operação concluída" 
  message="Os dados foram salvos com sucesso!"
  autoClose
  autoCloseDuration={5000}
/>
```

### Breadcrumb
Navegação hierárquica que mostra o caminho de navegação atual.

```jsx
import { Breadcrumb } from './ui';

// O Breadcrumb é automaticamente preenchido com base na rota atual
<Breadcrumb />
```

### Button
Botão personalizável com várias variantes e tamanhos.

```jsx
import { Button } from './ui';

<Button 
  variant="primary"
  size="md"
  onClick={() => console.log('Botão clicado')}
  loading={isLoading}
  disabled={isDisabled}
>
  Clique aqui
</Button>
```

### DataTable
Tabela de dados com ordenação, paginação e estilização responsiva.

```jsx
import { DataTable } from './ui';

const columns = [
  { key: 'id', title: 'ID' },
  { 
    key: 'name', 
    title: 'Nome',
    render: (value, row) => <strong>{value}</strong>
  },
  { key: 'email', title: 'E-mail' },
];

<DataTable 
  columns={columns}
  data={users}
  loading={isLoading}
  pagination
  pageSize={10}
  onRowClick={(row) => console.log('Linha clicada:', row)}
/>
```

### Loading
Indicador de carregamento personalizável.

```jsx
import { Loading } from './ui';

// Tela cheia
<Loading fullScreen message="Carregando dados..." />

// Embutido
<Loading message="Processando..." />
```

### Modal
Janela modal personalizável.

```jsx
import { Modal } from './ui';

const [isOpen, setIsOpen] = useState(false);

<button onClick={() => setIsOpen(true)}>Abrir Modal</button>

<Modal
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
  title="Título do Modal"
  size="md"
>
  <p>Conteúdo do modal aqui</p>
  
  <div className="mt-4 flex justify-end space-x-2">
    <Button variant="secondary" onClick={() => setIsOpen(false)}>
      Cancelar
    </Button>
    <Button variant="primary" onClick={handleSubmit}>
      Salvar
    </Button>
  </div>
</Modal>
```

### ProgressBar
Barra de progresso para indicar o andamento de uma operação.

```jsx
import { ProgressBar } from './ui';

<ProgressBar 
  value={75} 
  max={100} 
  color="primary" 
  showPercentage 
  label="Progresso"
/>
```

### Tabs
Navegação por abas.

```jsx
import { Tabs } from './ui';

<Tabs>
  <Tabs.Tab title="Aba 1">
    Conteúdo da Aba 1
  </Tabs.Tab>
  <Tabs.Tab title="Aba 2">
    Conteúdo da Aba 2
  </Tabs.Tab>
  <Tabs.Tab title="Aba 3" disabled>
    Conteúdo da Aba 3 (desabilitado)
  </Tabs.Tab>
</Tabs>
```

## Utilitários

### useConfirm
Hook para exibir diálogos de confirmação.

```jsx
import { useConfirm } from './ui';

const { confirm, ConfirmDialog } = useConfirm();

const handleDelete = async () => {
  const confirmed = await confirm({
    title: 'Confirmar exclusão',
    message: 'Tem certeza que deseja excluir este item?',
    confirmText: 'Excluir',
    cancelText: 'Cancelar',
    danger: true,
  });
  
  if (confirmed) {
    // Lógica de exclusão
  }
};

// Renderize o ConfirmDialog em algum lugar do seu aplicativo
<ConfirmDialog />
```

## Personalização

### Temas
Os componentes suportam temas claro e escuro automaticamente com base nas classes do Tailwind CSS.

### Estilização
Você pode personalizar a aparência dos componentes usando as classes do Tailwind CSS através das props `className`.

## Dependências

- React 17+
- Tailwind CSS 3+
- Heroicons (para ícones)
- uuid (para geração de IDs únicos)
- tailwind-merge (para mesclagem de classes)

## Boas Práticas

1. **Acessibilidade**: Todos os componentes são construídos com acessibilidade em mente, incluindo atributos ARIA e suporte a navegação por teclado.

2. **Responsividade**: Os componentes são responsivos por padrão e se adaptam a diferentes tamanhos de tela.

3. **Desempenho**: Utilize o `React.memo` para componentes que não precisam ser renderizados frequentemente.

4. **Documentação**: Adicione documentação clara para cada componente, incluindo exemplos de uso e props disponíveis.

5. **Testes**: Escreva testes para garantir que os componentes funcionem conforme o esperado.
