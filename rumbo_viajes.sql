-- =============================================================
--  Rumbo Viajes (Tula de Allende, Hgo.) - Script de la base de datos
--  Base de datos: rumbo_viajes   |   Tabla: paquetes
-- =============================================================

-- 1) Crear la base de datos
CREATE DATABASE IF NOT EXISTS rumbo_viajes
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

-- 2) Usarla
USE rumbo_viajes;

-- 3) Tabla de paquetes de viaje
CREATE TABLE IF NOT EXISTS paquetes (
    id            INT AUTO_INCREMENT PRIMARY KEY,     -- Identificador único
    destino       VARCHAR(100)  NOT NULL,             -- Ej. Cancún
    categoria     VARCHAR(50)   NOT NULL,             -- Playa | Pueblos mágicos y naturaleza | Internacional
    descripcion   VARCHAR(255)  NOT NULL,             -- Qué incluye el paquete
    duracion_dias INT           NOT NULL,             -- Días del viaje
    precio        DECIMAL(10,2) NOT NULL,             -- Precio por persona (MXN)
    lugares       INT           NOT NULL,             -- Lugares disponibles
    reservados    INT           NOT NULL DEFAULT 0,   -- Lugares reservados (reto adicional)
    imagen        VARCHAR(500)  NULL,                 -- URL de la foto (Unsplash)

    CONSTRAINT chk_categoria  CHECK (categoria IN ('Playa', 'Pueblos mágicos y naturaleza', 'Internacional')),
    CONSTRAINT chk_duracion   CHECK (duracion_dias BETWEEN 1 AND 60),
    CONSTRAINT chk_precio     CHECK (precio > 0),
    CONSTRAINT chk_lugares    CHECK (lugares >= 0),
    CONSTRAINT chk_reservados CHECK (reservados >= 0)
);

-- 4) Datos iniciales: los mismos paquetes que ya tenía el sitio
INSERT INTO paquetes (destino, categoria, descripcion, duracion_dias, precio, lugares, reservados, imagen) VALUES
('Cancún', 'Playa', 'Hotel todo incluido y vuelo redondo.', 5, 11900, 20, 3,
 'https://images.unsplash.com/photo-1582514627939-b527e3797e8d?w=900&q=80&auto=format&fit=crop'),
('Puerto Vallarta', 'Playa', 'Hotel con desayuno y tour en barco.', 4, 9450, 15, 0,
 'https://images.unsplash.com/photo-1613109746855-81bdf19c0d86?w=900&q=80&auto=format&fit=crop'),
('Riviera Maya', 'Playa', 'Hotel frente al mar y traslados.', 4, 8900, 12, 0,
 'https://images.unsplash.com/photo-1679599767221-4e1128c941ee?w=900&q=80&auto=format&fit=crop'),
('Guanajuato', 'Pueblos mágicos y naturaleza', 'Autobús, hotel y guía.', 3, 4850, 25, 5,
 'https://images.unsplash.com/photo-1578451555390-b115f419f7ac?w=900&q=80&auto=format&fit=crop'),
('Huasteca Potosina', 'Pueblos mágicos y naturaleza', 'Cascadas, cabañas y actividades.', 4, 5300, 18, 0,
 'https://images.unsplash.com/photo-1634433153947-30099fd27f06?w=900&q=80&auto=format&fit=crop'),
('Mérida y Chichén Itzá', 'Pueblos mágicos y naturaleza', 'Vuelo, hotel y entradas.', 4, 8700, 10, 0,
 'https://images.unsplash.com/photo-1503187680590-525b6e7a793f?w=900&q=80&auto=format&fit=crop'),
('España', 'Internacional', 'Madrid y Barcelona con vuelo y hotel.', 7, 32400, 8, 2,
 'https://images.unsplash.com/photo-1569310173768-65d611b7f517?w=900&q=80&auto=format&fit=crop'),
('Nueva York', 'Internacional', 'Hotel en Manhattan y vuelo.', 5, 27800, 6, 0,
 'https://images.unsplash.com/photo-1764344793554-12da6166d940?w=900&q=80&auto=format&fit=crop'),
('Canadá', 'Internacional', 'Banff y lago Louise.', 8, 38900, 0, 0,
 'https://images.unsplash.com/photo-1713393448914-495e816b8b4c?w=900&q=80&auto=format&fit=crop');

-- 5) Comprobación
SELECT * FROM paquetes;
