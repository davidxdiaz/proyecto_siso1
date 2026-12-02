import { Router } from 'express';
import { Proceso } from '../models/proceso';

interface BloqueMemoria {
  id: number;
  tamanoMB: number;
  estado: 'Libre' | 'Ocupado';
  pidAsignado: number | string | null;
  usoMB: number;
  fragmentacionInternaMB: number;
}

export function crearRouterMemoria(procesos: Proceso[]): Router {
  const router = Router();

  // GET /memoria -> Simula asignación de bloques con Primer Ajuste (First Fit)
  router.get('/memoria', (req, res) => {
    // 1. Definimos 8 bloques físicos de memoria (Total: 1024 MB)
    const bloques: BloqueMemoria[] = [
      { id: 1, tamanoMB: 64, estado: 'Libre', pidAsignado: null, usoMB: 0, fragmentacionInternaMB: 0 },
      { id: 2, tamanoMB: 128, estado: 'Libre', pidAsignado: null, usoMB: 0, fragmentacionInternaMB: 0 },
      { id: 3, tamanoMB: 256, estado: 'Libre', pidAsignado: null, usoMB: 0, fragmentacionInternaMB: 0 },
      { id: 4, tamanoMB: 64, estado: 'Libre', pidAsignado: null, usoMB: 0, fragmentacionInternaMB: 0 },
      { id: 5, tamanoMB: 192, estado: 'Libre', pidAsignado: null, usoMB: 0, fragmentacionInternaMB: 0 },
      { id: 6, tamanoMB: 128, estado: 'Libre', pidAsignado: null, usoMB: 0, fragmentacionInternaMB: 0 },
      { id: 7, tamanoMB: 128, estado: 'Libre', pidAsignado: null, usoMB: 0, fragmentacionInternaMB: 0 },
      { id: 8, tamanoMB: 64, estado: 'Libre', pidAsignado: null, usoMB: 0, fragmentacionInternaMB: 0 },
    ];

    // 2. Filtramos los procesos que NO han terminado
    const procesosActivos = procesos.filter(p => p.estado !== 'Terminado');
    const sinAsignar: Array<{ pid: number | string; memoriaRequeridaMB: number }> = [];

    // 3. Aplicamos Primer Ajuste (First Fit)
    for (const proc of procesosActivos) {
      // Calculamos una memoria requerida basada en su ráfaga (ej. rafaga * 20 MB)
      const memoriaRequerida = proc.rafaga * 20;

      // Busca el PRIMER bloque libre donde quepa el proceso
      const bloqueEncontrado = bloques.find(
        b => b.estado === 'Libre' && b.tamanoMB >= memoriaRequerida
      );

      if (bloqueEncontrado) {
        bloqueEncontrado.estado = 'Ocupado';
        bloqueEncontrado.pidAsignado = proc.pid;
        bloqueEncontrado.usoMB = memoriaRequerida;
        bloqueEncontrado.fragmentacionInternaMB = bloqueEncontrado.tamanoMB - memoriaRequerida;
      } else {
        sinAsignar.push({ pid: proc.pid, memoriaRequeridaMB: memoriaRequerida });
      }
    }

    const totalMB = bloques.reduce((acc, b) => acc + b.tamanoMB, 0);
    const usadaMB = bloques.reduce((acc, b) => acc + b.usoMB, 0);
    const fragmentacionTotalMB = bloques.reduce((acc, b) => acc + b.fragmentacionInternaMB, 0);

    return res.json({
      algoritmo: 'Primer Ajuste (First Fit)',
      resumen: {
        totalMB,
        usadaMB,
        libreMB: totalMB - usadaMB,
        fragmentacionInternaMB: fragmentacionTotalMB,
      },
      bloques,
      sinAsignar,
    });
  });

  return router;
}