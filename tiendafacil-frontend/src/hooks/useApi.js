// Hook propio: ejecuta una función del servicio y maneja los estados cargando, error y datos
import { useCallback, useEffect, useState } from 'react';

export default function useApi(funcionServicio) {
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const recargar = useCallback(() => {
    setCargando(true);
    setError('');
    return funcionServicio()
      .then(setDatos)
      .catch((e) => setError(e.message))
      .finally(() => setCargando(false));
  }, [funcionServicio]);

  useEffect(() => {
    recargar();
  }, [recargar]);

  return { datos, cargando, error, recargar };
}
