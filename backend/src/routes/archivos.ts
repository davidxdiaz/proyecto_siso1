import { Router } from 'express';

export interface EntradaFAT {
  bloque: number;
  estado: 'Ocupado' | 'Libre' | 'Dañado';
  archivo: string | null;
  siguiente: number | 'EOF' | null;
}

export interface ArchivoSimulado {
  nombre: string;
  tamanoKB: number;
  bloqueInicial: number;
  cadenaBloques: number[];
  integridad: 'OK' | 'Corrupto';
}

export function crearRouterArchivos(): Router {
  const router = Router();

  // GET /archivos -> Simula sistema de archivos estilo tabla FAT
  router.get('/archivos', (req, res) => {
    // Tabla FAT simulada de 16 bloques (4 KB por bloque)
    const tablaFAT: EntradaFAT[] = [
      { bloque: 0, estado: 'Ocupado', archivo: 'kernel.sys', siguiente: 1 },
      { bloque: 1, estado: 'Ocupado', archivo: 'kernel.sys', siguiente: 4 },
      { bloque: 2, estado: 'Ocupado', archivo: 'usuarios.db', siguiente: 5 },
      { bloque: 3, estado: 'Libre', archivo: null, siguiente: null },
      { bloque: 4, estado: 'Ocupado', archivo: 'kernel.sys', siguiente: 'EOF' },
      { bloque: 5, estado: 'Ocupado', archivo: 'usuarios.db', siguiente: 8 },
      { bloque: 6, estado: 'Ocupado', archivo: 'reporte_corrupto.log', siguiente: 9 },
      { bloque: 7, estado: 'Libre', archivo: null, siguiente: null },
      { bloque: 8, estado: 'Ocupado', archivo: 'usuarios.db', siguiente: 'EOF' },
      { bloque: 9, estado: 'Dañado', archivo: 'reporte_corrupto.log', siguiente: 6 }, // Bucle / sector dañado
      { bloque: 10, estado: 'Libre', archivo: null, siguiente: null },
      { bloque: 11, estado: 'Ocupado', archivo: 'config.json', siguiente: 'EOF' },
      { bloque: 12, estado: 'Libre', archivo: null, siguiente: null },
      { bloque: 13, estado: 'Libre', archivo: null, siguiente: null },
      { bloque: 14, estado: 'Libre', archivo: null, siguiente: null },
      { bloque: 15, estado: 'Libre', archivo: null, siguiente: null },
    ];

    const archivos: ArchivoSimulado[] = [
      {
        nombre: 'kernel.sys',
        tamanoKB: 12,
        bloqueInicial: 0,
        cadenaBloques: [0, 1, 4],
        integridad: 'OK',
      },
      {
        nombre: 'usuarios.db',
        tamanoKB: 12,
        bloqueInicial: 2,
        cadenaBloques: [2, 5, 8],
        integridad: 'OK',
      },
      {
        nombre: 'config.json',
        tamanoKB: 4,
        bloqueInicial: 11,
        cadenaBloques: [11],
        integridad: 'OK',
      },
      {
        nombre: 'reporte_corrupto.log',
        tamanoKB: 8,
        bloqueInicial: 6,
        cadenaBloques: [6, 9, 6],
        integridad: 'Corrupto',
      },
    ];

    const bloquesLibres = tablaFAT.filter(b => b.estado === 'Libre').length;
    const bloquesOcupados = tablaFAT.filter(b => b.estado === 'Ocupado').length;
    const bloquesDanados = tablaFAT.filter(b => b.estado === 'Dañado').length;

    return res.json({
      sistemaArchivos: 'FAT16 Simulado',
      tamanoBloqueKB: 4,
      resumen: {
        totalBloques: tablaFAT.length,
        ocupados: bloquesOcupados,
        libres: bloquesLibres,
        danados: bloquesDanados,
      },
      archivos,
      tablaFAT,
    });
  });

  return router;
}