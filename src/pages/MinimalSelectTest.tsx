import { type ReactNode } from 'react';
import * as React from 'react';
import Select from '@/components/ui/select';

export default function MinimalSelectTest() {
  const options = [
    { value: 'opcao1', label: 'Opção 1' },
    { value: 'opcao2', label: 'Opção 2' },
    { value: 'opcao3', label: 'Opção 3' },
  ];

  return (
    <div style={{ padding: 40 }}>
      <h2 className="mb-4 text-xl font-bold">Minimal Select Test</h2>
      <Select
        options={options}
        placeholder="Selecione uma opção"
        className="w-[200px]"
        onChange={(e) => console.log('Selected:', e.target.value)}
      />
    </div>
  );
}
