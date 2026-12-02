import express from 'express';
import http from 'http';
import cors from 'cors';
import path from 'path';
import { Server } from 'socket.io';
import { crearRouterPlanificar } from './routes/planificar';
import { crearRouterProcesos } from './routes/procesos';
import { Proceso, procesosIniciales } from './models/proceso';
import { crearRouterMemoria } from './routes/memoria';
import { crearRouterArchivos } from './routes/archivos';
import { crearRouterAlertas } from './routes/alertas';

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

app.use(cors());
app.use(express.json());

// Cargamos los procesos iniciales en memoria
const procesos: Proceso[] = [...procesosIniciales];

// Rutas de la API (Edin y Gerardo)
app.use('/', crearRouterProcesos(procesos, io));
app.use('/', crearRouterPlanificar(procesos, io));
app.use(crearRouterMemoria(procesos));
app.use(crearRouterArchivos());
app.use(crearRouterAlertas(procesos));
app.use(express.static(path.join(__dirname, '../../frontend')));

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Servidor SentinelOS corriendo en http://localhost:${PORT}`);
});