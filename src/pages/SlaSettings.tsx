import { type ReactNode } from 'react';
import PageWrapper from '@/components/layout/PageWrapper';
import SlaManager from '@/components/settings/SlaManager';
const SlaSettings = () => {
    return (
        <PageWrapper title="Configuração de SLA" description="Defina os prazos de alerta para cada tipo de documento.">
            <SlaManager />
        </PageWrapper>
    );
};

export default SlaSettings;