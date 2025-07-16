
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Calendar as CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useToast } from '@/components/ui/use-toast';

const AddEditTrackingDialog = ({ isOpen, setIsOpen, company, onSave }) => {
  const [formData, setFormData] = useState({
    name: '',
    url: '',
    login: '',
    password: '',
    expiry_date: null,
  });
  const { toast } = useToast();

  useEffect(() => {
    if (company) {
      setFormData({ ...company, expiry_date: company.expiry_date ? new Date(company.expiry_date) : null });
    } else {
      setFormData({ name: '', url: '', login: '', password: '', expiry_date: null });
    }
  }, [company, isOpen]);

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.expiry_date) {
      toast({ title: "Erro", description: "Nome e data de vencimento são obrigatórios.", variant: "destructive" });
      return;
    }
    onSave({ ...formData, id: company?.id });
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{company ? 'Editar Empresa' : 'Adicionar Empresa'}</DialogTitle>
          <DialogDescription>
            Preencha os dados da empresa de rastreamento.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div><Label htmlFor="name">Nome da Empresa</Label><Input id="name" value={formData.name} onChange={handleChange} /></div>
          <div><Label htmlFor="url">URL de Acesso</Label><Input id="url" type="url" value={formData.url} onChange={handleChange} /></div>
          <div><Label htmlFor="login">Login</Label><Input id="login" value={formData.login} onChange={handleChange} /></div>
          <div><Label htmlFor="password">Senha</Label><Input id="password" type="password" value={formData.password} onChange={handleChange} /></div>
          <div><Label>Vencimento do Contrato</Label><Popover><PopoverTrigger asChild><Button variant="outline" className="w-full justify-start text-left font-normal"><CalendarIcon className="mr-2 h-4 w-4" />{formData.expiry_date ? format(formData.expiry_date, 'PPP', { locale: ptBR }) : <span>Escolha uma data</span>}</Button></PopoverTrigger><PopoverContent className="w-auto p-0"><Calendar mode="single" selected={formData.expiry_date} onSelect={(date) => setFormData(p => ({...p, expiry_date: date}))} initialFocus /></PopoverContent></Popover></div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>Cancelar</Button>
            <Button type="submit">Salvar</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddEditTrackingDialog;
