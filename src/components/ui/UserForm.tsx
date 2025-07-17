import { type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../ui';
import Form, { FormField } from '../Form';
import { Input, Select, Checkbox, Switch, Textarea } from '../';
const UserForm = ({ initialValues, onSubmit }) => {
  const navigate = useNavigate();

  // Função de validação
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
    
    if (!values.role) {
      errors.role = 'Selecione um cargo';
    }
    
    if (!values.terms) {
      errors.terms = 'Você deve aceitar os termos';
    }
    
    return errors;
  };

  // Opções para o campo de seleção
  const roleOptions = [
    { value: '', label: 'Selecione um cargo', disabled: true },
    { value: 'admin', label: 'Administrador' },
    { value: 'editor', label: 'Editor' },
    { value: 'viewer', label: 'Visualizador' },
  ];

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white dark:bg-gray-800 rounded-lg shadow">
      <h2 className="text-2xl font-bold mb-6 text-gray-800 dark:text-white">
        {initialValues?.id ? 'Editar Usuário' : 'Novo Usuário'}
      </h2>
      
      <Form
        initialValues={initialValues || {
          name: '',
          email: '',
          role: '',
          bio: '',
          isActive: true,
          terms: false,
        }}
        validate={validate}
        onSubmit={onSubmit}
      >
        {({ handleSubmit, isSubmitting: formSubmitting, values }) => (
          <form onSubmit={handleSubmit} className="space-y-4">
            <FormField name="name" label="Nome Completo" required>
              <Input 
                placeholder="Digite seu nome completo"
              />
            </FormField>
            
            <FormField name="email" label="E-mail" required>
              <Input 
                type="email" 
                placeholder="seu@email.com"
              />
            </FormField>
            
            <FormField name="role" label="Cargo" required>
              <Select 
                options={roleOptions}
              />
            </FormField>
            
            <FormField name="bio" label="Biografia">
              <Textarea 
                rows={4}
                placeholder="Conte um pouco sobre você..."
              />
            </FormField>
            
            <div className="flex items-center space-x-4">
              <FormField name="isActive" label="Ativo">
                <Switch />
              </FormField>
              
              <FormField name="newsletter" label="Receber notícias">
                <Checkbox />
              </FormField>
            </div>
            
            <FormField name="terms" required>
              <Checkbox 
                label="Eu concordo com os termos de uso e política de privacidade"
              />
            </FormField>
            
            <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
              <Button 
                type="button" 
                variant="secondary"
                onClick={() => navigate(-1)}
                disabled={formSubmitting}
              >
                Cancelar
              </Button>
              
              <Button 
                type="submit" 
                variant="primary"
                loading={formSubmitting}
              >
                {initialValues?.id ? 'Atualizar' : 'Cadastrar'}
              </Button>
            </div>
            
            {/* Debug - remover em produção */}
            <div className="mt-8 p-4 bg-gray-100 dark:bg-gray-700 rounded">
              <h3 className="font-medium mb-2">Dados do formulário:</h3>
              <pre className="text-xs overflow-auto">
                {JSON.stringify(values, null, 2)}
              </pre>
            </div>
          </form>
        )}
      </Form>
    </div>
  );
};

export default UserForm;
