import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogFooter, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import Input from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { CalendarIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useToast } from '@/components/ui/use-toast';

interface Company {
  id?: number;
  name: string;
  url: string;
  login: string;
  password: string;
  expiry_date: Date | null;
}

interface AddEditTrackingDialogProps {
  company?: Company;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (company: Company) => void;
}

export function AddEditTrackingDialog({ company, isOpen, onClose, onSubmit }: AddEditTrackingDialogProps) {
  const [formData, setFormData] = useState<Company>({
    name: company?.name || '',
    url: company?.url || '',
    login: company?.login || '',
    password: company?.password || '',
    expiry_date: company?.expiry_date || null,
  });

  const { toast } = useToast();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'expiry_date' ? new Date(value) : value,
    } as Company));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
    onClose();
    toast({
      title: 'Sucesso',
      description: company ? 'Empresa atualizada com sucesso!' : 'Empresa adicionada com sucesso!',
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader className="flex flex-col space-y-1.5 text-center sm:text-left">
          <DialogTitle>{company ? 'Editar Empresa' : 'Adicionar Empresa'}</DialogTitle>
          <DialogDescription>
            Preencha os dados da empresa de rastreamento.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <Label htmlFor="name">Nome</Label>
              <Input
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
              />
            </div>
            <div>
              <Label htmlFor="url">URL</Label>
              <Input
                id="url"
                name="url"
                type="url"
                value={formData.url}
                onChange={handleChange}
              />
            </div>
            <div>
              <Label htmlFor="login">Login</Label>
              <Input
                id="login"
                name="login"
                value={formData.login}
                onChange={handleChange}
              />
            </div>
            <div>
              <Label htmlFor="password">Senha</Label>
              <Input
                id="password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
              />
            </div>
            <div>
              <Label htmlFor="expiry_date">Data de Vencimento</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !formData.expiry_date && "text-muted-foreground"
                    )}
                  >
                    {formData.expiry_date ?
                      format(formData.expiry_date, "PPP", { locale: ptBR }) :
                      <span>Pick date</span>
                    }
                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={formData.expiry_date}
                    onSelect={(date: Date | null) => setFormData(prev => ({ ...prev, expiry_date: date } as Company))}
                    initialFocus
                    className="rounded-md border"
                    classNames={{
                      month: 'flex flex-col space-y-4 p-4 sm:p-6',
                      day: 'p-2 text-center text-sm font-medium rounded-md',
                      dayInMonth: 'h-9 w-9 p-0',
                      dayOutside: 'text-muted-foreground opacity-50',
                      daySelected: 'bg-primary text-primary-foreground',
                      dayToday: 'bg-accent text-accent-foreground',
                      dayRange: 'bg-accent text-accent-foreground',
                      dayRangeStart: 'rounded-tl-md rounded-bl-md',
                      dayRangeEnd: 'rounded-tr-md rounded-br-md',
                      dayPlaceholder: 'opacity-50',
                      header: 'flex items-center justify-between px-4',
                      headerLabel: 'text-sm font-normal',
                      headerIcon: 'w-4 h-4',
                      navButton: 'h-7 w-7 bg-transparent p-0 hover:bg-transparent focus-visible:ring-0',
                      navButtonPrevious: 'mr-2',
                      navButtonNext: 'ml-2',
                      table: 'w-full border-collapse space-y-1',
                      week: 'flex',
                      weekNumber: 'text-muted-foreground text-sm',
                      weekDay: 'text-muted-foreground text-xs',
                      caption: 'flex items-center justify-center space-x-1 py-1',
                      captionPrevious: 'cursor-pointer hover:opacity-50',
                      captionNext: 'cursor-pointer hover:opacity-50',
                      captionLabel: 'text-sm font-medium',
                      iconButton: 'h-7 w-7 bg-transparent p-0 hover:bg-transparent focus-visible:ring-0',
                    }}
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
            <Button type="submit">Salvar</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
