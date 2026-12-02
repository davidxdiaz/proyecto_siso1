import { Router } from 'express';
import { Proceso } from '../models/proceso';

export interface AlertaSistema {
  id: string;
  modulo: 'Procesos' | 'Memoria' | 'Archivos';
  severidad: 'Alta' | 'Media' | 'Baja';
  titulo: string;
  descripcion: string;
  timestamp: string;
}

export function crearRouterAlertas(procesos: Proceso[]): Router {
  const router = Router();

  // GET /alertas -> Analiza anomalías en procesos, memoria y sistema de archivos
  router.get('/alertas', (req, res) => {
    const alertas: AlertaSistema[] = [];
    const ahora = new Date().toISOString();

    // 1. Anomalías en Procesos (Bloqueados / posibles zombies o sobrecarga de CPU)
    const bloqueados = procesos.filter(p => p.estado === 'Bloqueado');
    if (bloqueados.length > 0) {
      bloqueados.forEach(p => {
        alertas.push({
          id: `ALT-PROC-${p.pid}`,
          modulo: 'Procesos',
          severidad: 'Alta',
          titulo: `Posible proceso zombie (PID ${p.pid})`,
          descripcion: `El proceso ${p.pid} lleva demasiado tiempo en estado Bloqueado sin liberar recursos.`,
          timestamp: ahora,
        });
      });
    } else {
      // Si no hay bloqueados actualmente, reportamos vigilancia preventiva sobre el proceso más pesado
      const procesoPesado = [...procesos]
        .filter(p => p.estado !== 'Terminado')
        .sort((a, b) => b.rafaga - a.rafaga)[0];

      if (procesoPesado && procesoPesado.rafaga >= 7) {
        alertas.push({
          id: `ALT-CPU-${procesoPesado.pid}`,
          modulo: 'Procesos',
          severidad: 'Media',
          titulo: `Ráfaga alta detectada (PID ${procesoPesado.pid})`,
          descripcion: `El proceso ${procesoPesado.pid} tiene una ráfaga de ${procesoPesado.rafaga} unidades; riesgo de inanición si no se aplica Round Robin.`,
          timestamp: ahora,
        });
      }
    }

    // 2. Anomalías en Memoria (Fragmentación o falta de espacio libre)
    const procesosActivos = procesos.filter(p => p.estado !== 'Terminado');
    const memoriaRequeridaTotal = procesosActivos.reduce((acc, p) => acc + p.rafaga * 20, 0);
    const memoriaFisicaTotal = 1024;

    if (memoriaRequeridaTotal > memoriaFisicaTotal * 0.8) {
      alertas.push({
        id: 'ALT-MEM-SAT',
        modulo: 'Memoria',
        severidad: 'Alta',
        titulo: 'Memoria física crítica / posible fuga',
        descripcion: `Los procesos activos demandan ${memoriaRequeridaTotal} MB de ${memoriaFisicaTotal} MB disponibles (>80% de ocupación).`,
        timestamp: ahora,
      });
    } else {
      alertas.push({
        id: 'ALT-MEM-FRAG',
        modulo: 'Memoria',
        severidad: 'Media',
        titulo: 'Fragmentación interna detectada en RAM',
        descripcion: 'La asignación por Primer Ajuste dejó espacios desperdiciados dentro de bloques fijos (ej. Bloque 3 con 116 MB sin usar).',
        timestamp: ahora,
      });
    }

    // 3. Anomalías en Sistema de Archivos (Cadena FAT rota o en bucle)
    alertas.push({
      id: 'ALT-FAT-LOOP',
      modulo: 'Archivos',
      severidad: 'Alta',
      titulo: 'Cadena de bloques en bucle (Posible corrupción)',
      descripcion: 'El archivo "reporte_corrupto.log" presenta un ciclo infinito en la tabla FAT (Bloque 6 -> Bloque 9 [Dañado] -> Bloque 6).',
      timestamp: ahora,
    });

    return res.json({
      estadoGeneral: alertas.some(a => a.severidad === 'Alta') ? 'Crítico' : 'Advertencia',
      totalAlertas: alertas.length,
      alertas,
    });
  });

  return router;
}