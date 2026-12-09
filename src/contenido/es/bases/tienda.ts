import type { Base } from '../../tipos';

/** Tienda online inventada. Nombres, correos y datos son ficticios (dominio reservado example.com). */
export const tienda: Base = {
  id: 'tienda',
  nombre: 'Tienda online',
  descripcion: 'Clientes, productos, pedidos y el detalle de cada pedido de una tienda inventada.',
  sql: `
CREATE TABLE clientes (
  id INTEGER PRIMARY KEY,
  nombre TEXT NOT NULL,
  apellido TEXT NOT NULL,
  email TEXT,
  ciudad TEXT,
  fecha_alta TEXT NOT NULL
);
CREATE TABLE productos (
  id INTEGER PRIMARY KEY,
  nombre TEXT NOT NULL,
  categoria TEXT NOT NULL,
  precio REAL NOT NULL,
  stock INTEGER NOT NULL
);
CREATE TABLE pedidos (
  id INTEGER PRIMARY KEY,
  cliente_id INTEGER REFERENCES clientes(id),
  fecha TEXT NOT NULL,
  estado TEXT NOT NULL
);
CREATE TABLE detalle_pedido (
  id INTEGER PRIMARY KEY,
  pedido_id INTEGER NOT NULL REFERENCES pedidos(id),
  producto_id INTEGER NOT NULL REFERENCES productos(id),
  cantidad INTEGER NOT NULL,
  precio_unitario REAL NOT NULL
);

INSERT INTO clientes VALUES
 (1,'Lucía','Paredes','lucia.paredes@example.com','Córdoba','2026-01-14'),
 (2,'Tomás','Ibarra','tomas.ibarra@example.com','Montevideo','2026-01-20'),
 (3,'Valentina','Rossi','valen.rossi@example.com','Rosario','2026-02-03'),
 (4,'Mateo','Quiroga',NULL,'Lima','2026-02-11'),
 (5,'Camila','Duarte','camila.duarte@example.com','Bogotá','2026-02-28'),
 (6,'Joaquín','Salas','joaquin.salas@example.com',NULL,'2026-03-09'),
 (7,'Martina','Aguirre','martina.aguirre@example.com','Santiago','2026-03-22'),
 (8,'Benjamín','Ortega','benja.ortega@example.com','Córdoba','2026-04-05'),
 (9,'Sofía','Navarro','sofia.navarro@example.com','Ciudad de México','2026-04-18'),
 (10,'Emiliano','Vera',NULL,'Rosario','2026-05-02'),
 (11,'Renata','Molina','renata.molina@example.com','Montevideo','2026-05-30'),
 (12,'Lucía','Paredes','lucia.paredes@example.com','Córdoba','2026-06-12');

INSERT INTO productos VALUES
 (1,'Auriculares inalámbricos','Audio',45.90,30),
 (2,'Parlante portátil','Audio',59.00,12),
 (3,'Teclado mecánico','Computación',89.50,8),
 (4,'Mouse ergonómico','Computación',32.00,25),
 (5,'Monitor 24 pulgadas','Computación',179.99,5),
 (6,'Cable USB-C','Accesorios',9.50,120),
 (7,'Funda para notebook','Accesorios',24.00,40),
 (8,'Cámara web HD','Computación',54.75,0),
 (9,'Lámpara de escritorio','Hogar',38.00,15),
 (10,'Silla de oficina','Hogar',210.00,3),
 (11,'Cargador rápido','Accesorios',19.90,60),
 (12,'Micrófono de mesa','Audio',72.40,9);

INSERT INTO pedidos VALUES
 (1,1,'2026-06-01','entregado'),
 (2,2,'2026-06-03','entregado'),
 (3,3,'2026-06-05','cancelado'),
 (4,1,'2026-06-10','entregado'),
 (5,5,'2026-06-12','enviado'),
 (6,7,'2026-06-15','entregado'),
 (7,8,'2026-06-18','pendiente'),
 (8,9,'2026-06-20','enviado'),
 (9,2,'2026-06-22','entregado'),
 (10,11,'2026-06-25','pendiente'),
 (11,4,'2026-06-27','entregado'),
 (12,99,'2026-06-28','pendiente');

INSERT INTO detalle_pedido VALUES
 (1,1,1,1,45.90),
 (2,1,6,2,9.50),
 (3,2,3,1,89.50),
 (4,2,4,1,32.00),
 (5,3,10,1,210.00),
 (6,4,11,3,19.90),
 (7,5,5,1,179.99),
 (8,5,7,1,24.00),
 (9,6,2,2,59.00),
 (10,7,9,1,38.00),
 (11,7,6,4,9.50),
 (12,8,12,1,72.40),
 (13,9,1,2,45.90),
 (14,10,4,1,32.00),
 (15,11,7,2,24.00),
 (16,11,11,1,19.90),
 (17,12,6,1,9.50);
`,
};
