-- Agregar columnas MAC, Serie y Protocolo a la tabla equipos
ALTER TABLE equipos 
ADD COLUMN mac VARCHAR(50) NULL AFTER puerto,
ADD COLUMN serie VARCHAR(100) NULL AFTER mac,
ADD COLUMN protocolo VARCHAR(50) NULL AFTER serie;

-- También agregar las columnas faltantes que están en el frontend pero no en el SQL original
ALTER TABLE equipos 
ADD COLUMN especialidad VARCHAR(100) NULL AFTER modalidad,
ADD COLUMN ip VARCHAR(45) NULL AFTER especialidad,
ADD COLUMN puerto INT NULL AFTER ip;
