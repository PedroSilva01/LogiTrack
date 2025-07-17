import { type ReactNode } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { MoreHorizontal } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/use-toast';
const UserTable = ({ users }) => {
  const { toast } = useToast();

  const handleAction = () => {
    toast({
      title: "Funcionalidade avançada",
      description: "Este recurso requer uma implementação segura no servidor. Peça-me para criá-lo com Edge Functions! 🚀",
      variant: 'default',
      duration: 6000,
    });
  };

  const getRoleBadge = (role) => {
    switch (role) {
      case 'Administrador':
        return <Badge variant="destructive">Administrador</Badge>;
      case 'Gestor de Frota':
        return <Badge variant="secondary">Gestor de Frota</Badge>;
      case 'Operador':
        return <Badge variant="outline">Operador</Badge>;
      default:
        return <Badge>{role}</Badge>;
    }
  };

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Nome</TableHead>
          <TableHead>Email</TableHead>
          <TableHead>Função</TableHead>
          <TableHead className="text-right">Ações</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {users.map((user) => (
          <TableRow key={user.id}>
            <TableCell className="font-medium">{user.name}</TableCell>
            <TableCell>{user.email}</TableCell>
            <TableCell>{getRoleBadge(user.role)}</TableCell>
            <TableCell className="text-right">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="h-8 w-8 p-0">
                    <span className="sr-only">Abrir menu</span>
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={handleAction}>Editar Permissões</DropdownMenuItem>
                  <DropdownMenuItem onClick={handleAction} className="text-red-600">Remover Usuário</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};

export default UserTable;
