import { React, createContext, useContext, useCallback  } from 'react';
import PropTypes from 'prop-types';
// Cria um contexto para o formulário
const FormContext = createContext({});

export const useForm = () => {
  const context = useContext(FormContext);
  if (!context) {
    throw new Error('useForm deve ser usado dentro de um FormProvider');
  }
  return context;
};

const Form = ({
  children,
  onSubmit,
  initialValues = {},
  validate,
  className = '',
  formRef,
  ...props
}) => {
  const [values, setValues] = React.useState(initialValues);
  const [errors, setErrors] = React.useState({});
  const [touched, setTouched] = React.useState({});
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  // Atualiza os valores iniciais quando eles mudam
  React.useEffect(() => {
    setValues(initialValues);
  }, [initialValues]);

  // Função para validar o formulário
  const validateForm = useCallback(() => {
    if (validate) {
      const validationErrors = validate(values);
      setErrors(validationErrors || {});
      return Object.keys(validationErrors || {}).length === 0;
    }
    return true;
  }, [validate, values]);

  // Manipulador de mudança de campo
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    setValues(prevValues => ({
      ...prevValues,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  // Manipulador de desfoco de campo
  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched(prevTouched => ({
      ...prevTouched,
      [name]: true
    }));
    
    // Valida apenas o campo que perdeu o foco
    if (validate) {
      const fieldError = validate({ [name]: values[name] });
      setErrors(prevErrors => ({
        ...prevErrors,
        [name]: fieldError ? fieldError[name] : null
      }));
    }
  };

  // Manipulador de envio do formulário
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Marca todos os campos como tocados para exibir os erros
    const allTouched = {};
    Object.keys(values).forEach(key => {
      allTouched[key] = true;
    });
    setTouched(allTouched);
    
    // Valida o formulário
    const isValid = validateForm();
    
    if (isValid) {
      setIsSubmitting(true);
      try {
        await onSubmit(values, { setErrors, setValues, setTouched });
      } catch (error) {
        console.error('Erro ao enviar formulário:', error);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  // Função para definir valores manualmente
  const setFieldValue = (name, value) => {
    setValues(prevValues => ({
      ...prevValues,
      [name]: value
    }));
  };

  // Função para definir erros manualmente
  const setFieldError = (name, error) => {
    setErrors(prevErrors => ({
      ...prevErrors,
      [name]: error
    }));
  };

  // Função para definir toques manualmente
  const setFieldTouched = (name, isTouched = true) => {
    setTouched(prevTouched => ({
      ...prevTouched,
      [name]: isTouched
    }));
  };

  // Função para redefinir o formulário
  const resetForm = (newValues = {}) => {
    setValues({ ...initialValues, ...newValues });
    setErrors({});
    setTouched({});
  };

  // Valor do contexto
  const formikBag = {
    values,
    errors,
    touched,
    isSubmitting,
    handleChange,
    handleBlur,
    handleSubmit,
    setFieldValue,
    setFieldError,
    setFieldTouched,
    resetForm,
    setValues,
    setErrors,
    setTouched,
    isValid: Object.keys(errors).length === 0 && Object.keys(touched).length > 0,
    dirty: JSON.stringify(values) !== JSON.stringify(initialValues)
  };

  return (
    <FormContext.Provider value={formikBag}>
      <form 
        onSubmit={handleSubmit} 
        className={className}
        ref={formRef}
        {...props}
      >
        {typeof children === 'function' ? children(formikBag) : children}
      </form>
    </FormContext.Provider>
  );
};

// Prop Types
Form.propTypes = {
  children: PropTypes.oneOfType([
    PropTypes.node,
    PropTypes.func
  ]).isRequired,
  onSubmit: PropTypes.func.isRequired,
  initialValues: PropTypes.object,
  validate: PropTypes.func,
  className: PropTypes.string,
  formRef: PropTypes.oneOfType([
    PropTypes.func,
    PropTypes.shape({ current: PropTypes.instanceOf(Element) })
  ])
};

export default Form;
