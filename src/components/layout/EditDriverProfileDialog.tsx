import { useState, useEffect, useRef } from 'react';
import type { ChangeEvent } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import Input from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Camera, Loader2 } from 'lucide-react';
import { useDataContext } from '@/contexts/DataContext';

interface Driver {
  id: string;
  name: string;
  cpf: string;
  phone: string;
  avatar_url?: string | null;
}

interface EditDriverProfileDialogProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  driver: Driver | null;
}

const EditDriverProfileDialog = ({ isOpen, setIsOpen, driver }: EditDriverProfileDialogProps) => {
  const { toast } = useToast();
  const { updateDriver } = useDataContext();
  const [formData, setFormData] = useState({
    name: '',
    cpf: '',
    phone: ''
  });
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (driver) {
      setFormData({
        name: driver.name || '',
        cpf: driver.cpf || '',
        phone: driver.phone || ''
      });

      if (driver.avatar_url) {
        setAvatarPreview(driver.avatar_url);
      } else {
        setAvatarPreview(null);
      }
    }
  }, [driver]);

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!driver) return;

    setIsLoading(true);

    try {
      let avatarUrl = driver.avatar_url || null;

      // Here you would typically upload the avatar file to your storage
      // and get the URL, then update the driver with the new URL

      const result = await updateDriver(driver.id, {
        ...formData,
        avatar_url: avatarUrl
      });

      if (result?.error) {
        throw result.error;
      }

      toast({
        title: "Perfil atualizado",
        description: "As alterações foram salvas com sucesso.",
        variant: "default"
      });

      setIsOpen(false);
    } catch (error) {
      console.error('Error updating driver profile:', error);
      toast({
        title: "Erro",
        description: "Ocorreu um erro ao atualizar o perfil. Tente novamente.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Editar Perfil do Motorista</DialogTitle>
          <DialogDescription>
            Atualize as informações do motorista. Clique em salvar quando terminar.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="flex flex-col items-center gap-4 py-4">
            <div className="relative">
              <Avatar className="h-24 w-24">
                <AvatarImage src={avatarPreview || ''} alt={formData.name} />
                <AvatarFallback>
                  {formData.name ? formData.name.charAt(0).toUpperCase() : 'M'}
                </AvatarFallback>
              </Avatar>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute -right-2 -bottom-2 bg-primary text-primary-foreground p-2 rounded-full hover:bg-primary/90 transition-colors"
              >
                <Camera className="h-4 w-4" />
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleAvatarChange}
                  accept="image/*"
                  className="hidden"
                />
              </button>
            </div>
          </div>

          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">
                Nome
              </Label>
              <Input
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className="col-span-3"
                disabled={isLoading}
              />
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="cpf" className="text-right">
                CPF
              </Label>
              <Input
                id="cpf"
                name="cpf"
                value={formData.cpf}
                onChange={handleInputChange}
                className="col-span-3"
                placeholder="000.000.000-00"
                disabled={isLoading}
              />
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="phone" className="text-right">
                Telefone
              </Label>
              <Input
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                className="col-span-3"
                placeholder="(00) 00000-0000"
                disabled={isLoading}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsOpen(false)}
              disabled={isLoading}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Salvando...
                </>
              ) : (
                'Salvar alterações'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EditDriverProfileDialog;