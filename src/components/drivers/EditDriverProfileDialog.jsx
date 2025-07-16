import React, { useState, useEffect, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { useData } from '@/contexts/DataContext';
import { Camera, Loader2 } from 'lucide-react';

const EditDriverProfileDialog = ({ isOpen, setIsOpen, driver }) => {
  const [formData, setFormData] = useState({ name: '', cpf: '', phone: '' });
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef(null);
  const { toast } = useToast();
  const { user } = useAuth();
  const { updateDriver } = useData();

  useEffect(() => {
    if (driver) {
      setFormData({
        name: driver.name || '',
        cpf: driver.cpf || '',
        phone: driver.phone || '',

      });
      setAvatarPreview(driver.avatar_url || null);
    }
  }, [driver]);

  if (!driver) return null;

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleFormChange = (e) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };



  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.cpf) {
      toast({ title: "Erro de validação", description: "Nome e CPF são obrigatórios.", variant: "destructive" });
      return;
    }
    setIsLoading(true);

    try {
      let avatar_url = driver.avatar_url;
      if (avatarFile && user) {
        const fileExt = avatarFile.name.split('.').pop();
        const fileName = `${driver.id}-${Date.now()}.${fileExt}`;
        const filePath = `${user.id}/avatars/${fileName}`;

        const { error: uploadError } = await supabase.storage.from('documents').upload(filePath, avatarFile, { upsert: true });
        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage.from('documents').getPublicUrl(filePath);
        avatar_url = urlData.publicUrl;
      }

      const updatedData = { ...formData, avatar_url };
      
      const result = await updateDriver(driver.id, updatedData);

      if (result) {
        setIsOpen(false);
      }

    } catch (error) {
      toast({ title: 'Erro ao salvar', description: `Ocorreu um erro inesperado. ${error.message}`, variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };
  
  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Editar Perfil do Motorista</DialogTitle>
          <DialogDescription>Atualize os dados e a foto de {driver.name}.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="flex justify-center">
              <div className="relative">
                <Avatar className="w-32 h-32 border-4 border-primary/20">
                  <AvatarImage src={avatarPreview} alt={formData.name} />
                  <AvatarFallback>{formData.name?.charAt(0)}</AvatarFallback>
                </Avatar>
                <Button type="button" size="icon" className="absolute bottom-0 right-0 rounded-full" onClick={() => fileInputRef.current?.click()}>
                  <Camera className="h-4 w-4" />
                </Button>
                <Input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
              </div>
            </div>
            <div className="space-y-2"><Label htmlFor="name">Nome Completo</Label><Input id="name" value={formData.name} onChange={handleFormChange} required /></div>
            <div className="space-y-2"><Label htmlFor="cpf">CPF</Label><Input id="cpf" value={formData.cpf} onChange={handleFormChange} required /></div>
            <div className="space-y-2"><Label htmlFor="phone">Telefone</Label><Input id="phone" value={formData.phone} onChange={handleFormChange} /></div>

          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>Cancelar</Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Salvar Alterações
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EditDriverProfileDialog;