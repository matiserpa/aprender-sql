import type { Base } from '../../tipos';

/** Sistema de entradas para eventos inventado. Todos los datos son ficticios. */
export const eventos: Base = {
  id: 'eventos',
  nombre: 'Entradas para eventos',
  descripcion: 'Eventos, asistentes, entradas vendidas y pagos de una boletería inventada.',
  sql: `
CREATE TABLE eventos (
  id INTEGER PRIMARY KEY,
  nombre TEXT NOT NULL,
  ciudad TEXT NOT NULL,
  fecha TEXT NOT NULL,
  capacidad INTEGER NOT NULL,
  precio REAL NOT NULL
);
CREATE TABLE asistentes (
  id INTEGER PRIMARY KEY,
  nombre TEXT NOT NULL,
  email TEXT,
  pais TEXT NOT NULL
);
CREATE TABLE entradas (
  id INTEGER PRIMARY KEY,
  evento_id INTEGER NOT NULL REFERENCES eventos(id),
  asistente_id INTEGER REFERENCES asistentes(id),
  codigo TEXT NOT NULL,
  tipo TEXT NOT NULL,
  usada INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE pagos (
  id INTEGER PRIMARY KEY,
  entrada_id INTEGER NOT NULL REFERENCES entradas(id),
  monto REAL NOT NULL,
  medio TEXT NOT NULL,
  estado TEXT NOT NULL,
  fecha TEXT NOT NULL
);

INSERT INTO eventos VALUES
 (1,'Congreso de Diseño Austral','Bariloche','2026-10-10',300,120.00),
 (2,'Encuentro de Datos Abiertos','Mendoza','2026-08-22',150,0.00),
 (3,'Feria de Emprendedores del Sur','Neuquén','2026-09-05',500,15.00),
 (4,'Jornada de Testing Ágil','Córdoba','2026-11-14',80,45.00),
 (5,'Festival de Música Lacustre','Bariloche','2026-12-19',1000,60.00);

INSERT INTO asistentes VALUES
 (1,'Ana Ferreyra','ana.ferreyra@example.com','Argentina'),
 (2,'Diego Benítez','diego.benitez@example.com','Uruguay'),
 (3,'Paula Sosa',NULL,'Argentina'),
 (4,'Andrés Cabral','andres.cabral@example.com','Chile'),
 (5,'Florencia Ríos','flor.rios@example.com','Argentina'),
 (6,'Nicolás Peralta','nico.peralta@example.com','Paraguay'),
 (7,'Julieta Méndez','juli.mendez@example.com','Argentina'),
 (8,'Santiago Luna',NULL,'Uruguay');

INSERT INTO entradas VALUES
 (1,1,1,'CDA-001','general',1),
 (2,1,2,'CDA-002','vip',1),
 (3,1,3,'CDA-003','general',0),
 (4,2,1,'EDA-001','general',1),
 (5,2,4,'EDA-002','general',0),
 (6,3,5,'FES-001','general',1),
 (7,3,6,'FES-002','general',0),
 (8,4,7,'JTA-001','vip',0),
 (9,4,1,'JTA-002','general',0),
 (10,5,8,'FML-001','general',0),
 (11,5,2,'FML-002','vip',0),
 (12,1,NULL,'CDA-004','general',0);

INSERT INTO pagos VALUES
 (1,1,120.00,'tarjeta','aprobado','2026-07-01'),
 (2,2,180.00,'transferencia','aprobado','2026-07-02'),
 (3,3,120.00,'tarjeta','rechazado','2026-07-03'),
 (4,3,120.00,'tarjeta','aprobado','2026-07-03'),
 (5,6,15.00,'efectivo','aprobado','2026-08-10'),
 (6,7,15.00,'tarjeta','pendiente','2026-08-11'),
 (7,8,70.00,'transferencia','aprobado','2026-09-01'),
 (8,9,45.00,'tarjeta','aprobado','2026-09-02'),
 (9,10,60.00,'tarjeta','aprobado','2026-10-01'),
 (10,11,95.00,'tarjeta','aprobado','2026-10-02'),
 (11,11,95.00,'tarjeta','aprobado','2026-10-02');
`,
};
