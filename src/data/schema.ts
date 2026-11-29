export type SchemaTable = {
  name: string
  cols: { name: string; type: string; pk?: boolean; fk?: string; nullable?: boolean }[]
}

export const schema: SchemaTable[] = [
  {
    name: "Cliente",
    cols: [
      { name: "idCliente", type: "INT", pk: true },
      { name: "nombre", type: "NVARCHAR(60)" },
      { name: "apellido", type: "NVARCHAR(60)" },
      { name: "telefono", type: "VARCHAR(25)", nullable: true },
      { name: "email", type: "VARCHAR(100)", nullable: true },
    ],
  },
  {
    name: "Mascota",
    cols: [
      { name: "idMascota", type: "INT", pk: true },
      { name: "nombre", type: "NVARCHAR(60)" },
      { name: "fechaNacimiento", type: "DATE", nullable: true },
      { name: "idCliente", type: "INT", fk: "Cliente" },
      { name: "idEspecie", type: "INT", fk: "Especie" },
    ],
  },
  {
    name: "Especie",
    cols: [
      { name: "idEspecie", type: "INT", pk: true },
      { name: "nombre", type: "NVARCHAR(50)" },
    ],
  },
  {
    name: "Consulta",
    cols: [
      { name: "idConsulta", type: "INT", pk: true },
      { name: "idMascota", type: "INT", fk: "Mascota" },
      { name: "idVeterinario", type: "INT", fk: "Veterinario" },
      { name: "fechaConsulta", type: "DATETIME2(0)" },
      { name: "motivo", type: "NVARCHAR(120)" },
      { name: "observaciones", type: "NVARCHAR(250)", nullable: true },
      { name: "estado", type: "VARCHAR(15)" },
    ],
  },
  {
    name: "Veterinario",
    cols: [
      { name: "idVeterinario", type: "INT", pk: true },
      { name: "nombre", type: "NVARCHAR(60)" },
      { name: "apellido", type: "NVARCHAR(60)" },
      { name: "especialidad", type: "NVARCHAR(80)", nullable: true },
    ],
  },
  {
    name: "ConsultaTratamiento",
    cols: [
      { name: "idConsulta", type: "INT", pk: true, fk: "Consulta" },
      { name: "idTratamiento", type: "INT", pk: true, fk: "Tratamiento" },
    ],
  },
  {
    name: "Tratamiento",
    cols: [
      { name: "idTratamiento", type: "INT", pk: true },
      { name: "nombre", type: "NVARCHAR(90)" },
      { name: "descripcion", type: "NVARCHAR(250)", nullable: true },
      { name: "costo", type: "DECIMAL(12,2)" },
    ],
  },
]

export const dbScript = `/* UTN TUP - Bases de Datos I - Segundo parcial (2026)
   Ejecutar el script completo en SQL Server Management Studio.
   ATENCION: si existe una base con este nombre, se elimina y recrea. */
USE master;
GO
IF DB_ID(N'ClinicaVeterinaria_Parcial2') IS NOT NULL
BEGIN
    ALTER DATABASE ClinicaVeterinaria_Parcial2 SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
    DROP DATABASE ClinicaVeterinaria_Parcial2;
END;
GO
CREATE DATABASE ClinicaVeterinaria_Parcial2;
GO
USE ClinicaVeterinaria_Parcial2;
GO
CREATE TABLE Cliente (
    idCliente INT PRIMARY KEY,
    nombre NVARCHAR(60) NOT NULL,
    apellido NVARCHAR(60) NOT NULL,
    telefono VARCHAR(25) NULL,
    email VARCHAR(100) NULL
);
CREATE TABLE Especie (
    idEspecie INT PRIMARY KEY,
    nombre NVARCHAR(50) NOT NULL
);
CREATE TABLE Mascota (
    idMascota INT PRIMARY KEY,
    nombre NVARCHAR(60) NOT NULL,
    fechaNacimiento DATE NULL,
    idCliente INT NOT NULL REFERENCES Cliente(idCliente),
    idEspecie INT NOT NULL REFERENCES Especie(idEspecie)
);
CREATE TABLE Veterinario (
    idVeterinario INT PRIMARY KEY,
    nombre NVARCHAR(60) NOT NULL,
    apellido NVARCHAR(60) NOT NULL,
    especialidad NVARCHAR(80) NULL
);
CREATE TABLE Consulta (
    idConsulta INT PRIMARY KEY,
    idMascota INT NOT NULL REFERENCES Mascota(idMascota),
    idVeterinario INT NOT NULL REFERENCES Veterinario(idVeterinario),
    fechaConsulta DATETIME2(0) NOT NULL,
    motivo NVARCHAR(120) NOT NULL,
    observaciones NVARCHAR(250) NULL,
    estado VARCHAR(15) NOT NULL CHECK (estado IN ('Programada','Realizada','Cancelada'))
);
CREATE TABLE Tratamiento (
    idTratamiento INT PRIMARY KEY,
    nombre NVARCHAR(90) NOT NULL,
    descripcion NVARCHAR(250) NULL,
    costo DECIMAL(12,2) NOT NULL
);
CREATE TABLE ConsultaTratamiento (
    idConsulta INT NOT NULL REFERENCES Consulta(idConsulta),
    idTratamiento INT NOT NULL REFERENCES Tratamiento(idTratamiento),
    PRIMARY KEY (idConsulta, idTratamiento)
);
GO
INSERT INTO Cliente VALUES
(1,N'Ana',N'Gómez','3624001001','ana.gomez@example.com'),
(2,N'Bruno',N'García','3624001002','bruno.garcia@example.com'),
(3,N'Carla',N'Pérez','3624001003','carla.perez@example.com'),
(4,N'Diego',N'Giménez','3624001004','diego.gimenez@example.com'),
(5,N'Elena',N'Fernández','3624001005','elena.fernandez@example.com'),
(6,N'Fabio',N'López','3624001006','fabio.lopez@example.com'),
(7,N'Gabriela',N'Gutiérrez','3624001007','gabriela.gutierrez@example.com'),
(8,N'Hugo',N'Romero','3624001008','hugo.romero@example.com'),
(9,N'Inés',N'Martínez','3624001009','ines.martinez@example.com'),
(10,N'Jorge',N'Sosa','3624001010','jorge.sosa@example.com'),
(11,N'Karen',N'González','3624001011','karen.gonzalez@example.com'),
(12,N'Luis',N'Acosta','3624001012','luis.acosta@example.com'),
(13,N'María',N'Benítez','3624001013','maria.benitez@example.com'),
(14,N'Nicolás',N'Godoy','3624001014','nicolas.godoy@example.com'),
(15,N'Olivia',N'Díaz','3624001015','olivia.diaz@example.com');
INSERT INTO Especie VALUES (1,N'Perro'),(2,N'Gato'),(3,N'Conejo'),(4,N'Ave'),(5,N'Tortuga');
INSERT INTO Mascota VALUES
(1,N'Toby','2020-04-12',1,1),(2,N'Luna','2021-02-08',2,2),(3,N'Rocky','2019-11-25',3,1),
(4,N'Mora','2022-06-15',4,1),(5,N'Milo','2023-01-09',5,2),(6,N'Kira','2020-07-22',6,1),
(7,N'Nina','2024-03-17',7,3),(8,N'Bongo','2021-09-30',8,1),(9,N'Pepa','2022-12-10',9,2),
(10,N'Rex','2018-05-02',10,1),(11,N'Olaf','2023-08-19',11,1),(12,N'Coco','2020-01-28',12,4),
(13,N'Felix','2022-10-11',13,2),(14,N'Brisa','2021-04-04',14,1),(15,N'Pipo','2024-07-21',15,3),
(16,N'Uma','2019-03-13',1,2),(17,N'Tina','2023-11-09',2,1),(18,N'Zeus','2020-06-18',3,1),
(19,N'Chispa','2022-02-27',4,4),(20,N'Simba','2021-12-14',5,2),(21,N'Rita','2023-05-05',6,1),
(22,N'Duna','2020-08-01',7,5),(23,N'Copito','2024-01-23',8,3),(24,N'Frida','2022-09-16',9,2),
(25,N'Negro','2021-07-07',10,1);
INSERT INTO Veterinario VALUES
(1,N'Laura',N'Ruiz',N'Clínica general'),(2,N'Martín',N'Paz',N'Cirugía'),
(3,N'Sofía',N'Vega',N'Dermatología'),(4,N'Pablo',N'Molina',N'Clínica general'),
(5,N'Valeria',N'Ortiz',N'Animales exóticos'),(6,N'Andrés',N'Ríos',N'Odontología');
INSERT INTO Tratamiento VALUES
(1,N'Vacunación anual',N'Aplicación de vacuna anual',35000),
(2,N'Desparasitación',N'Tratamiento antiparasitario',28000),
(3,N'Limpieza dental',N'Procedimiento de higiene dental',82000),
(4,N'Curación de heridas',N'Limpieza y vendaje',45000),
(5,N'Análisis de sangre',N'Estudio de laboratorio',56000),
(6,N'Ecografía',N'Estudio de diagnóstico por imágenes',95000),
(7,N'Radiografía',N'Estudio radiológico',75000),
(8,N'Tratamiento dermatológico',N'Terapia para afecciones de piel',65000),
(9,N'Cirugía menor',N'Intervención ambulatoria',185000),
(10,N'Control nutricional',N'Asesoramiento nutricional',32000),
(11,N'Fisioterapia',N'Sesión de rehabilitación',70000),
(12,N'Endoscopía',N'Procedimiento endoscópico',220000);
GO
-- 40 consultas realizadas distribuidas entre enero y octubre de 2026.
;WITH n AS (
    SELECT 1 AS num
    UNION ALL SELECT num+1 FROM n WHERE num<40
)
INSERT INTO Consulta (idConsulta,idMascota,idVeterinario,fechaConsulta,motivo,observaciones,estado)
SELECT num, ((num*7)%25)+1, ((num-1)%6)+1,
    DATEADD(HOUR,9+(num%8),DATEADD(DAY,(num*7)%25,DATEADD(MONTH,(num-1)%10,CAST('2026-01-01' AS DATETIME2(0))))),
    CASE num%5 WHEN 0 THEN N'Control general' WHEN 1 THEN N'Vacunación' WHEN 2 THEN N'Molestias digestivas'
               WHEN 3 THEN N'Revisión preventiva' ELSE N'Control de piel' END,
    N'Atención registrada', 'Realizada'
FROM n OPTION (MAXRECURSION 40);
-- Consultas programadas para cada día del 10 al 20 de noviembre, tres turnos por día.
;WITH n AS (
    SELECT 0 AS num
    UNION ALL SELECT num+1 FROM n WHERE num<32
)
INSERT INTO Consulta (idConsulta,idMascota,idVeterinario,fechaConsulta,motivo,observaciones,estado)
SELECT 41+num, ((num*3+5)%25)+1, (num%6)+1,
    DATEADD(HOUR,9+(num%3)*3,DATEADD(DAY,num/3,CAST('2026-11-10' AS DATETIME2(0)))),
    CASE num%4 WHEN 0 THEN N'Control general' WHEN 1 THEN N'Vacunación programada'
               WHEN 2 THEN N'Revisión clínica' ELSE N'Seguimiento' END,
    NULL, 'Programada'
FROM n OPTION (MAXRECURSION 33);
-- Dos consultas canceladas, excluidas de los tratamientos aplicados.
INSERT INTO Consulta VALUES
(74,1,1,'2026-11-05T10:00:00',N'Control cancelado',NULL,'Cancelada'),
(75,2,2,'2026-11-07T11:00:00',N'Visita cancelada',NULL,'Cancelada');
-- Aplicaciones exclusivamente en consultas realizadas; frecuencias distintas.
INSERT INTO ConsultaTratamiento (idConsulta,idTratamiento)
SELECT c.idConsulta, t.idTratamiento
FROM Consulta c
CROSS JOIN (VALUES (1,23),(2,19),(3,16),(4,12),(5,10),(6,8),(7,6),(8,4),(9,3),(10,2)) t(idTratamiento,cantidad)
WHERE c.estado='Realizada' AND c.idConsulta<=t.cantidad;
-- Aplicaciones adicionales que diversifican la combinación de tratamientos.
INSERT INTO ConsultaTratamiento VALUES (24,1),(25,2),(26,3),(27,4),(28,5),(29,6),(30,7),(31,8);
GO
PRINT 'Base ClinicaVeterinaria_Parcial2 creada y poblada correctamente.';`
