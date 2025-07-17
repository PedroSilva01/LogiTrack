# Componentes de Formulário

Esta biblioteca de componentes de formulário foi projetada para fornecer uma experiência consistente e acessível para coleta de dados em sua aplicação. Os componentes são construídos com React e estilizados com Tailwind CSS.

## Componentes Disponíveis

### Form
O componente principal que gerencia o estado do formulário, validação e submissão.

```jsx
import { Form, FormField } from './forms';
import { Input, Select, Checkbox } from './forms';

const MyForm = ({ onSubmit }) => {
  const validate = (values) => {
    const errors = {};
    if (!values.name) errors.name = 'O nome é obrigatório';
    if (!values.email) errors.email = 'O e-mail é obrigatório';
    return errors;
  };

  return (
    <Form
      initialValues={{ name: '', email: '' }}
      validate={validate}
      onSubmit={onSubmit}
    >
      {({ handleSubmit, isSubmitting }) => (
        <form onSubmit={handleSubmit}>
          <FormField name="name" label="Nome" required>
            <Input placeholder="Digite seu nome" />
          </FormField>
          
          <FormField name="email" label="E-mail" required>
            <Input type="email" placeholder="seu@email.com" />
          </FormField>
          
          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Enviando...' : 'Enviar'}
          </button>
        </form>
      )}
    </Form>
  );
};
```

### Input
Campo de entrada de texto, e-mail, senha, etc.

```jsx
import { Input } from './forms';

<Input
  name="username"
  type="text"
  placeholder="Nome de usuário"
  value={value}
  onChange={handleChange}
  error={error}
  disabled={isDisabled}
  required
/>
```

### Select
Menu suspenso para seleção de opções.

```jsx
import { Select } from './forms';

const options = [
  { value: '', label: 'Selecione...', disabled: true },
  { value: 'option1', label: 'Opção 1' },
  { value: 'option2', label: 'Opção 2' },
];

<Select
  name="option"
  options={options}
  value={selectedOption}
  onChange={handleChange}
  error={error}
  required
/>
```

### Checkbox
Caixa de seleção para opções booleanas ou múltipla escolha.

```jsx
import { Checkbox } from './forms';

// Checkbox simples
<Checkbox
  name="terms"
  label="Aceito os termos de uso"
  checked={accepted}
  onChange={handleChange}
  required
/>

// Múltiplas opções
{options.map(option => (
  <Checkbox
    key={option.value}
    name="interests"
    label={option.label}
    value={option.value}
    checked={selectedOptions.includes(option.value)}
    onChange={handleOptionChange}
  />
))}
```

### Radio
Botões de opção para seleção única.

```jsx
import { Radio } from './forms';

{options.map(option => (
  <Radio
    key={option.value}
    name="gender"
    label={option.label}
    value={option.value}
    checked={selectedValue === option.value}
    onChange={handleChange}
  />
))}
```

### Switch
Interruptor para alternar entre dois estados.

```jsx
import { Switch } from './forms';

<Switch
  name="notifications"
  label="Receber notificações"
  checked={notificationsEnabled}
  onChange={handleToggle}
/>
```

### Textarea
Área de texto para entradas longas.

```jsx
import { Textarea } from './forms';

<Textarea
  name="bio"
  label="Biografia"
  placeholder="Conte um pouco sobre você..."
  value={bio}
  onChange={handleChange}
  rows={4}
/>
```

## Validação

O componente `Form` suporta validação através da prop `validate`, que deve ser uma função que recebe os valores atuais do formulário e retorna um objeto de erros.

```jsx
const validate = (values) => {
  const errors = {};
  
  if (!values.name) {
    errors.name = 'O nome é obrigatório';
  }
  
  if (!values.email) {
    errors.email = 'O e-mail é obrigatório';
  } else if (!/\S+@\S+\.\S+/.test(values.email)) {
    errors.email = 'E-mail inválido';
  }
  
  return errors;
};

<Form validate={validate}>
  {/* campos do formulário */}
</Form>
```

## Uso com FormField

O componente `FormField` ajuda a agrupar labels, campos e mensagens de erro de forma consistente.

```jsx
<FormField 
  name="email" 
  label="E-mail" 
  required
  errorClassName="text-sm text-red-500"
>
  <Input type="email" placeholder="seu@email.com" />
</FormField>
```

## Estilização

Todos os componentes aceitam classes personalizadas através de props como `className`, `inputClassName`, `labelClassName`, etc.

## Acessibilidade

Os componentes incluem atributos ARIA e suporte a navegação por teclado para melhor acessibilidade.

## Exemplo Completo

Veja um exemplo completo de uso na pasta `examples/UserForm.jsx`.

## Dependências

- React 17+
- Tailwind CSS 3+
- PropTypes (para validação de props)

## Boas Práticas

1. **Validação**: Sempre valide os dados do lado do cliente e do servidor.
2. **Feedback**: Forneça feedback claro para o usuário sobre o status do envio.
3. **Acessibilidade**: Certifique-se de que todos os campos tenham rótulos adequados e mensagens de erro descritivas.
4. **Desempenho**: Use `React.memo` para componentes de formulário que não precisam ser renderizados frequentemente.
5. **Testes**: Escreva testes para garantir que a validação e o comportamento do formulário funcionem conforme o esperado.
