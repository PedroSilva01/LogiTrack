
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { Save, Loader2 } from 'lucide-react';

const initialSlaData = [
    { docType: 'CRLV', days: 30 },
    { docType: 'INMETRO', days: 60 },
    { docType: 'CNH', days: 45 },
    { docType: 'CIPP/CIV', days: 30 },
    { docType: 'ASO', days: 15 },
    { docType: 'Tacógrafo', days: 20 },
    { docType: 'MOPP', days: 30 },
    { docType: 'NR 20', days: 30 },
    { docType: 'NR 35', days: 30 },
];

const SlaManager = () => {
    const [slaSettings, setSlaSettings] = useState([]);
    const [loading, setLoading] = useState(true);
    const { toast } = useToast();
    const { user } = useAuth();

    useEffect(() => {
        const fetchSlaSettings = async () => {
            if (!user) return;
            setLoading(true);
            const { data, error } = await supabase
                .from('sla_settings')
                .select('*')
                .eq('user_id', user.id);

            if (error) {
                toast({ title: "Erro ao carregar SLAs", description: error.message, variant: "destructive" });
                setSlaSettings([]);
            } else if (data && data.length > 0) {
                setSlaSettings(data);
            } else {
                const initialSettingsToInsert = initialSlaData.map(s => ({
                    user_id: user.id,
                    document_type: s.docType,
                    days: s.days,
                }));
                
                const { data: newSettings, error: insertError } = await supabase
                    .from('sla_settings')
                    .insert(initialSettingsToInsert)
                    .select();

                if (insertError) {
                    toast({ title: "Erro ao iniciar SLAs", description: insertError.message, variant: "destructive" });
                } else {
                    setSlaSettings(newSettings || []);
                }
            }
            setLoading(false);
        };

        fetchSlaSettings();
    }, [user, toast]);

    const handleSliderChange = (id, value) => {
        setSlaSettings(prev => prev.map(item => item.id === id ? { ...item, days: value[0] } : item));
    };
    
    const handleInputChange = (id, event) => {
        const value = parseInt(event.target.value, 10);
        if (!isNaN(value) && value >= 0 && value <= 90) {
            setSlaSettings(prev => prev.map(item => item.id === id ? { ...item, days: value } : item));
        }
    };

    const handleSave = async () => {
        const settingsToUpsert = slaSettings.map(({ created_at, ...rest }) => rest);

        const { error } = await supabase
            .from('sla_settings')
            .upsert(settingsToUpsert, { onConflict: 'user_id,document_type' });

        if (error) {
            toast({ title: 'Erro ao salvar', description: error.message, variant: 'destructive' });
        } else {
            toast({
                title: 'Salvo com sucesso!',
                description: 'As configurações de SLA foram atualizadas.',
                variant: 'success'
            });
        }
    };

    if (loading) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Gerenciar SLAs de Documentos</CardTitle>
                    <CardDescription>Configure com quantos dias de antecedência você deseja ser notificado sobre o vencimento de cada documento.</CardDescription>
                </CardHeader>
                <CardContent className="flex justify-center items-center py-10">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </CardContent>
            </Card>
        );
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Gerenciar SLAs de Documentos</CardTitle>
                <CardDescription>Configure com quantos dias de antecedência você deseja ser notificado sobre o vencimento de cada documento.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[200px]">Tipo de Documento</TableHead>
                            <TableHead>Prazo para Alerta (dias)</TableHead>
                            <TableHead className="w-[100px] text-center">Dias</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {slaSettings.map(item => (
                            <TableRow key={item.id}>
                                <TableCell className="font-medium">{item.document_type}</TableCell>
                                <TableCell>
                                    <Slider
                                        value={[item.days]}
                                        onValueChange={(value) => handleSliderChange(item.id, value)}
                                        max={90}
                                        step={1}
                                    />
                                </TableCell>
                                <TableCell className="text-center">
                                    <Input 
                                        type="number" 
                                        className="w-20 text-center"
                                        value={item.days}
                                        onChange={(e) => handleInputChange(item.id, e)}
                                    />
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
                <div className="flex justify-end mt-6">
                    <Button onClick={handleSave}>
                        <Save className="mr-2 h-4 w-4" />
                        Salvar Alterações
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
};

export default SlaManager;
