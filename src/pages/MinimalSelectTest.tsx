import { type ReactNode } from 'react';
import * as React from 'react';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
export default function MinimalSelectTest() {
  return (
    <div style={{ padding: 40 }}>
      <h2 className="mb-4 text-xl font-bold">Minimal Radix Select Test</h2>
      <Select>
        <SelectTrigger className="w-[200px]">
          <SelectValue placeholder="Selecione uma opção" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="opcao1">Opção 1</SelectItem>
          <SelectItem value="opcao2">Opção 2</SelectItem>
          <SelectItem value="opcao3">Opção 3</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
