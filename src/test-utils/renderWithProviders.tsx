import { type ReactNode } from 'react';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { Toaster } from 'sonner';
// Create a custom render function that includes all the necessary providers
const AllTheProviders = ({ children, initialEntries = ['/'] }) => {
  return (
    <HelmetProvider>
      <MemoryRouter initialEntries={initialEntries}>
        {children}
        <Toaster position="top-right" />
      </MemoryRouter>
    </HelmetProvider>
  );
};

const customRender = (ui, options = {}) => {
  const { initialEntries, ...renderOptions } = options;
  
  return render(ui, {
    wrapper: (props) => (
      <AllTheProviders initialEntries={initialEntries} {...props} />
    ),
    ...renderOptions,
  });
};

// Re-export everything
export * from '@testing-library/react';
// Override render method
export { customRender as render };
