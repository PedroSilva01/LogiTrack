import React, { React, { useEffect } } from 'react';
;
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/useAuth';
function ContractsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Contratos</h1>
      <div className="bg-white rounded-lg shadow p-6">
        <p>Lista de contratos aparecerá aqui.</p>
      </div>
    </div>
  );
}

export default ContractsPage;
