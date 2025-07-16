import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { CheckCircle, XCircle } from 'lucide-react';

const SlaPerformanceChart = ({ documents = [] }) => {
    const performanceData = useMemo(() => {
        if (!documents || documents.length === 0) {
            return { onTime: 100, late: 0, total: 0 };
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        let lateCount = 0;
        documents.forEach(doc => {
            const expiryDate = new Date(doc.expiry_date);
            if (expiryDate < today) {
                lateCount++;
            }
        });

        const totalCount = documents.length;
        const onTimeCount = totalCount - lateCount;

        return {
            onTime: totalCount > 0 ? (onTimeCount / totalCount) * 100 : 100,
            late: totalCount > 0 ? (lateCount / totalCount) * 100 : 0,
            total: totalCount
        };
    }, [documents]);

    return (
        <Card>
            <CardHeader>
                <CardTitle>Painel de SLA x Realizado</CardTitle>
                <CardDescription>Cumprimento de prazos de renovação (últimos 90 dias).</CardDescription>
            </CardHeader>
            <CardContent>
                {performanceData.total > 0 ? (
                    <div className="space-y-4">
                        <div className="w-full bg-muted rounded-full h-8 flex overflow-hidden">
                            {performanceData.onTime > 0 && (
                                <div
                                    className="flex items-center justify-center bg-green-500 text-white font-bold text-sm transition-all duration-500"
                                    style={{ width: `${performanceData.onTime}%` }}
                                >
                                    {performanceData.onTime.toFixed(0)}%
                                </div>
                            )}
                            {performanceData.late > 0 && (
                                <div
                                    className="flex items-center justify-center bg-red-500 text-white font-bold text-sm transition-all duration-500"
                                    style={{ width: `${performanceData.late}%` }}
                                >
                                     {performanceData.late.toFixed(0)}%
                                </div>
                            )}
                        </div>
                        <div className="flex justify-between text-sm">
                            <div className="flex items-center gap-2">
                                <CheckCircle className="h-4 w-4 text-green-500" />
                                <span>No Prazo</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <XCircle className="h-4 w-4 text-red-500" />
                                <span>Atrasado</span>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="text-center text-muted-foreground py-4">
                        Nenhum documento encontrado para análise.
                    </div>
                )}
            </CardContent>
        </Card>
    );
};

export default SlaPerformanceChart;