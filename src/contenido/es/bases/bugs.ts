import type { Base } from '../../tipos';

/** Tablero de bugs inventado: proyectos, testers, releases y bugs. Todos los datos son ficticios. */
export const bugs: Base = {
  id: 'bugs',
  nombre: 'Tablero de bugs',
  descripcion: 'Bugs reportados por testers en proyectos inventados, con sus releases.',
  sql: `
CREATE TABLE proyectos (
  id INTEGER PRIMARY KEY,
  nombre TEXT NOT NULL,
  equipo TEXT NOT NULL
);
CREATE TABLE testers (
  id INTEGER PRIMARY KEY,
  nombre TEXT NOT NULL,
  email TEXT NOT NULL,
  seniority TEXT NOT NULL
);
CREATE TABLE releases (
  id INTEGER PRIMARY KEY,
  proyecto_id INTEGER NOT NULL REFERENCES proyectos(id),
  version TEXT NOT NULL,
  fecha TEXT NOT NULL
);
CREATE TABLE bugs (
  id INTEGER PRIMARY KEY,
  proyecto_id INTEGER NOT NULL REFERENCES proyectos(id),
  tester_id INTEGER REFERENCES testers(id),
  release_id INTEGER REFERENCES releases(id),
  titulo TEXT NOT NULL,
  severidad TEXT NOT NULL,
  estado TEXT NOT NULL,
  creado TEXT NOT NULL,
  cerrado TEXT
);

INSERT INTO proyectos VALUES
 (1,'App de turnos','Salud'),
 (2,'Portal de pagos','Finanzas'),
 (3,'Tienda móvil','Comercio');

INSERT INTO testers VALUES
 (1,'Carla Vidal','carla.vidal@example.com','senior'),
 (2,'Iván Torres','ivan.torres@example.com','semi senior'),
 (3,'Micaela Gómez','mica.gomez@example.com','junior'),
 (4,'Federico Paz','fede.paz@example.com','junior');

INSERT INTO releases VALUES
 (1,1,'1.0.0','2026-05-04'),
 (2,1,'1.1.0','2026-06-15'),
 (3,2,'2.3.0','2026-05-20'),
 (4,2,'2.4.0','2026-07-01'),
 (5,3,'0.9.0','2026-06-30');

INSERT INTO bugs VALUES
 (1,1,1,1,'El calendario no muestra los sábados','alta','cerrado','2026-05-05','2026-05-09'),
 (2,1,3,2,'Botón Confirmar turno sin texto en lectores de pantalla','media','abierto','2026-06-16',NULL),
 (3,1,3,2,'Botón Confirmar turno sin texto en lectores de pantalla','media','duplicado','2026-06-17','2026-06-17'),
 (4,2,2,3,'Pago con tarjeta queda en pendiente','crítica','cerrado','2026-05-21','2026-05-23'),
 (5,2,1,4,'El comprobante muestra mal los decimales','baja','abierto','2026-07-02',NULL),
 (6,2,2,4,'Timeout al confirmar transferencia','alta','en curso','2026-07-03',NULL),
 (7,3,4,5,'La foto del producto se ve estirada','baja','abierto','2026-07-01',NULL),
 (8,3,4,5,'El carrito se vacía al rotar el celular','alta','en curso','2026-07-02',NULL),
 (9,3,NULL,5,'Error 500 al buscar con tildes','crítica','abierto','2026-07-04',NULL),
 (10,1,2,9,'Notificación duplicada de recordatorio','media','abierto','2026-07-05',NULL);
`,
};
