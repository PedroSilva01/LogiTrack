import { React, useState, useEffect, useCallback  } from 'react';
import PageWrapper from '@/components/layout/PageWrapper';
import ComplianceWorkbench from '@/components/compliance/ComplianceWorkbench';
import SlaPerformanceChart from '@/components/compliance/SlaPerformanceChart';
import { useData } from '@/contexts/DataContext';
import { Loader2 } from 'lucide-react';
const Compliance = () => {
    const { documents, vehicles, loading } = useData();

    if (loading) {
        return (
            <PageWrapper title="Conformidade" description="Monitore pendências críticas e o desempenho de SLA.">
                <div className="flex justify-center items-center h-64">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            </PageWrapper>
        );
    }
    
    return (
        <PageWrapper title="Conformidade" description="Monitore pendências críticas e o desempenho de SLA.">
            <div className="grid gap-8 lg:grid-cols-3 items-start">
                <div className="lg:col-span-2">
                    <ComplianceWorkbench documents={documents} vehicles={vehicles} />
                </div>
                <div className="lg:col-span-1">
                    <SlaPerformanceChart documents={documents} />
                </div>
            </div>
        </PageWrapper>
    );
};

export default Compliance;