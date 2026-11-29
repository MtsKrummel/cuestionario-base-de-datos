import type { SqlQuestion } from "@/lib/types"

/*
 * Las consultas del alumno se normalizan antes de evaluarse (ver lib/grading.ts):
 * mayúsculas, sin acentos, sin comentarios, sin "dbo.", sin corchetes, N'x' → 'x'
 * y espacios colapsados. Las expresiones regulares trabajan sobre ese texto.
 */

const REALIZADA = [/ESTADO\s*=\s*'REALIZADA'/, /ESTADO\s+IN\s*\(\s*'REALIZADA'\s*\)/]
const PROGRAMADA = [/ESTADO\s*=\s*'PROGRAMADA'/, /ESTADO\s+IN\s*\(\s*'PROGRAMADA'\s*\)/]
const joinTo = (t: string) => [new RegExp(`JOIN\\s+${t}\\b`), new RegExp(`(FROM|,)\\s*${t}\\b(?!\\s*\\()`)]
const CONCAT = [/NOMBRE\s*\+\s*'\s*'\s*\+\s*(\w+\.)?APELLIDO/, /APELLIDO\s*\+\s*'[ ,]*'\s*\+\s*(\w+\.)?NOMBRE/, /CONCAT(_WS)?\s*\(/]

export const sqlQuestions: SqlQuestion[] = [
  {
    kind: "sql",
    id: "s1",
    topic: "WHERE · rangos",
    title: "Consulta 1",
    prompt:
      "Obtener el número de identificación, nombre y costo de los tratamientos cuyo costo sea superior a $30.000 y no supere los $80.000. Ordenar los resultados por costo de mayor a menor.",
    reference: `SELECT idTratamiento, nombre, costo
FROM Tratamiento
WHERE costo > 30000 AND costo <= 80000
ORDER BY costo DESC;`,
    tip: "«No supere» incluye el extremo: <= 80000.",
    checks: [
      { label: "Muestra idTratamiento, nombre y costo", all: [/IDTRATAMIENTO/, /NOMBRE/, /COSTO/], weight: 0.15, comment: "Faltan mostrar campos." },
      { label: "Consulta la tabla Tratamiento", any: [/FROM\s+TRATAMIENTO\b/], weight: 0.1, comment: "La tabla a consultar es Tratamiento." },
      { label: "Costo estrictamente mayor a 30.000", any: [/COSTO\s*>\s*30000\b/, /BETWEEN\s+30001\b/], weight: 0.2, comment: "El extremo inferior es exclusivo (> 30000)." },
      { label: "Incluye el extremo superior (<= 80.000)", any: [/COSTO\s*<=\s*80000\b/, /BETWEEN\s+\S+\s+AND\s+80000\b/, /80000\s*>=\s*(\w+\.)?COSTO/], weight: 0.3, comment: "Había que incluir el extremo superior." },
      { label: "ORDER BY costo DESC", any: [/ORDER\s+BY\s+(\w+\.)?COSTO\s+DESC/], weight: 0.25, comment: "El orden debe ser por costo de mayor a menor." },
    ],
  },
  {
    kind: "sql",
    id: "s2",
    topic: "LIKE",
    title: "Consulta 2",
    prompt:
      "Obtener el número de identificación, nombre y apellido de los clientes cuyo apellido comience con la letra «G» o contenga la secuencia «ar». Ordenar alfabéticamente por apellido y nombre.",
    reference: `SELECT idCliente, nombre, apellido
FROM Cliente
WHERE apellido LIKE N'G%' OR apellido LIKE N'%ar%'
ORDER BY apellido, nombre;`,
    checks: [
      { label: "Muestra idCliente, nombre y apellido", all: [/IDCLIENTE/, /NOMBRE/, /APELLIDO/], weight: 0.15, comment: "Faltan mostrar campos." },
      { label: "apellido LIKE 'G%'", any: [/APELLIDO\s+LIKE\s+'G%'/], weight: 0.25, comment: "Para «comienza con G» el patrón es 'G%'." },
      { label: "apellido LIKE '%ar%'", any: [/APELLIDO\s+LIKE\s+'%AR%'/], weight: 0.25, comment: "Para «contiene ar» el patrón es '%ar%'." },
      { label: "Combina con OR", any: [/'G%'\s+OR\b/, /'%AR%'\s+OR\b/], weight: 0.15, comment: "Las condiciones son alternativas: van con OR." },
      { label: "ORDER BY apellido, nombre", any: [/ORDER\s+BY\s+(\w+\.)?APELLIDO(\s+ASC)?\s*,\s*(\w+\.)?NOMBRE/], weight: 0.2, comment: "Ordenar primero por apellido y luego por nombre." },
    ],
  },
  {
    kind: "sql",
    id: "s3",
    topic: "Fechas · DATEADD",
    title: "Consulta 3",
    prompt:
      "Obtener las consultas veterinarias programadas para los próximos tres días, a partir de mañana. Mostrar el número de consulta, fecha y hora, motivo y nombre completo del veterinario asignado. Ordenar cronológicamente.",
    reference: `SELECT c.idConsulta, c.fechaConsulta, c.motivo,
       v.nombre + N' ' + v.apellido AS veterinario
FROM Consulta AS c
INNER JOIN Veterinario AS v ON v.idVeterinario = c.idVeterinario
WHERE c.estado = 'Programada'
  AND c.fechaConsulta >= DATEADD(DAY, 1, CAST(GETDATE() AS DATE))
  AND c.fechaConsulta <  DATEADD(DAY, 4, CAST(GETDATE() AS DATE))
ORDER BY c.fechaConsulta;`,
    tip: "Castear GETDATE() a DATE elimina la hora; el límite superior es exclusivo (día +4).",
    checks: [
      { label: "Filtra estado = 'Programada'", any: PROGRAMADA, weight: 0.15, comment: "Faltó filtrar las consultas programadas." },
      { label: "JOIN con Veterinario", any: joinTo("VETERINARIO"), weight: 0.1, comment: "Se necesita la tabla Veterinario." },
      { label: "Comienza desde mañana (día +1)", any: [/DATEADD\s*\(\s*(DAY|DD|D)\s*,\s*1\s*,/, /BETWEEN\s+1\s+AND\s+3\b/, /\)\s*>=\s*1\b/, /\)\s*>\s*0\b/], weight: 0.2, comment: "El filtro de rango de fechas no funciona como se solicita (debe empezar mañana)." },
      { label: "Termina al tercer día (exclusivo día +4)", any: [/DATEADD\s*\(\s*(DAY|DD|D)\s*,\s*4\s*,/, /BETWEEN\s+1\s+AND\s+3\b/, /\)\s*<=\s*3\b/, /\)\s*<\s*4\b/], weight: 0.2, comment: "El filtro de rango de fechas no funciona como se solicita (límite superior)." },
      { label: "Muestra motivo", any: [/MOTIVO/], weight: 0.1, comment: "Faltan mostrar campos (motivo)." },
      { label: "Nombre completo del veterinario", any: CONCAT, weight: 0.1, comment: "Faltan mostrar campos (nombre completo del veterinario)." },
      { label: "ORDER BY fechaConsulta ascendente", any: [/ORDER\s+BY\s+(\w+\.)?FECHACONSULTA(?!\s+DESC)/], weight: 0.15, comment: "«Cronológicamente» es ascendente." },
    ],
  },
  {
    kind: "sql",
    id: "s4",
    topic: "Fechas · JOIN",
    title: "Consulta 4",
    prompt:
      "Obtener las consultas realizadas durante agosto de 2026. Mostrar el número de consulta, fecha, nombre de la mascota y nombre completo del veterinario que la atendió. Ordenar cronológicamente.",
    reference: `SELECT c.idConsulta, c.fechaConsulta, m.nombre AS mascota,
       v.nombre + N' ' + v.apellido AS veterinario
FROM Consulta AS c
INNER JOIN Mascota AS m ON m.idMascota = c.idMascota
INNER JOIN Veterinario AS v ON v.idVeterinario = c.idVeterinario
WHERE c.estado = 'Realizada'
  AND c.fechaConsulta >= '20260801'
  AND c.fechaConsulta <  '20260901'
ORDER BY c.fechaConsulta;`,
    checks: [
      { label: "Filtra estado = 'Realizada'", any: REALIZADA, weight: 0.15, comment: "Faltó filtrar las consultas realizadas." },
      { label: "Filtra el mes 8", any: [/'2026-?08/, /MONTH\s*\([^)]*\)\s*=\s*8\b/, /DATEPART\s*\(\s*(MONTH|MM|M)\s*,[^)]*\)\s*=\s*8\b/], weight: 0.15, comment: "Falta acotar a agosto." },
      { label: "Filtra el año 2026", any: [/'2026-?0[89]/, /YEAR\s*\([^)]*\)\s*=\s*2026/, /DATEPART\s*\(\s*(YEAR|YY|YYYY)\s*,[^)]*\)\s*=\s*2026/], weight: 0.15, comment: "Falta acotar al año 2026." },
      { label: "JOIN con Mascota", any: joinTo("MASCOTA"), weight: 0.15, comment: "Se necesita Mascota para el nombre." },
      { label: "JOIN con Veterinario", any: joinTo("VETERINARIO"), weight: 0.15, comment: "Se necesita Veterinario." },
      { label: "Nombre completo del veterinario", any: CONCAT, weight: 0.1, comment: "Faltan mostrar campos." },
      { label: "ORDER BY fechaConsulta", any: [/ORDER\s+BY\s+(\w+\.)?FECHACONSULTA(?!\s+DESC)/], weight: 0.15, comment: "Ordenar cronológicamente." },
    ],
  },
  {
    kind: "sql",
    id: "s5",
    topic: "GROUP BY · HAVING",
    title: "Consulta 5",
    prompt:
      "Obtener, para cada mascota que haya tenido consultas realizadas, su número de identificación, nombre y cantidad de consultas realizadas. Mostrar únicamente las mascotas que hayan tenido al menos dos consultas. Ordenar por cantidad de consultas de mayor a menor y, en caso de empate, por nombre de la mascota.",
    reference: `SELECT m.idMascota, m.nombre, COUNT(*) AS cantidadConsultas
FROM Mascota AS m
INNER JOIN Consulta AS c ON c.idMascota = m.idMascota
WHERE c.estado = 'Realizada'
GROUP BY m.idMascota, m.nombre
HAVING COUNT(*) >= 2
ORDER BY cantidadConsultas DESC, m.nombre ASC;`,
    checks: [
      { label: "JOIN Mascota–Consulta", any: joinTo("CONSULTA"), weight: 0.15, comment: "Hay que relacionar Mascota con Consulta." },
      { label: "Filtra 'Realizada' en WHERE", any: REALIZADA, weight: 0.15, comment: "Solo cuentan las consultas realizadas." },
      { label: "COUNT", any: [/COUNT\s*\(/], weight: 0.15, comment: "Falta la función de agregación COUNT." },
      { label: "GROUP BY por mascota", any: [/GROUP\s+BY\s+[^;]*IDMASCOTA/], weight: 0.15, comment: "Agrupar por idMascota (y nombre)." },
      { label: "HAVING COUNT >= 2", any: [/HAVING\s+COUNT\s*\([^)]*\)\s*(>=\s*2|>\s*1)\b/], weight: 0.2, comment: "La condición sobre el grupo va en HAVING." },
      { label: "ORDER BY cantidad DESC, nombre", any: [/ORDER\s+BY\s+\S+(\s*\([^)]*\))?\s+DESC\s*,\s*(\w+\.)?NOMBRE/], weight: 0.2, comment: "Falta el desempate por nombre o el orden descendente." },
    ],
  },
  {
    kind: "sql",
    id: "s6",
    topic: "SUM · HAVING",
    title: "Consulta 6",
    prompt:
      "Obtener, para cada tratamiento aplicado en consultas realizadas, su número de identificación, nombre y costo total acumulado de sus aplicaciones. Considerar únicamente los tratamientos cuyo costo individual sea igual o superior a $50.000 y mostrar aquellos cuyo importe acumulado supere los $250.000. Ordenar de mayor a menor importe acumulado.",
    reference: `SELECT t.idTratamiento, t.nombre,
       SUM(t.costo) AS importeAcumulado
FROM Tratamiento AS t
INNER JOIN ConsultaTratamiento AS ct ON ct.idTratamiento = t.idTratamiento
INNER JOIN Consulta AS c ON c.idConsulta = ct.idConsulta
WHERE c.estado = 'Realizada'
  AND t.costo >= 50000
GROUP BY t.idTratamiento, t.nombre
HAVING SUM(t.costo) > 250000
ORDER BY importeAcumulado DESC;`,
    checks: [
      { label: "JOIN ConsultaTratamiento", any: joinTo("CONSULTATRATAMIENTO"), weight: 0.15, comment: "La tabla intermedia es ConsultaTratamiento." },
      { label: "JOIN Consulta (para el estado)", any: joinTo("CONSULTA"), weight: 0.1, comment: "Se necesita Consulta para filtrar el estado." },
      { label: "Filtra 'Realizada'", any: REALIZADA, weight: 0.15, comment: "Solo consultas realizadas." },
      { label: "costo >= 50000 (WHERE)", any: [/COSTO\s*>=\s*50000\b/], weight: 0.15, comment: "El filtro de costo individual va en WHERE." },
      { label: "SUM(costo)", any: [/SUM\s*\(\s*(\w+\.)?COSTO\s*\)/], weight: 0.15, comment: "El acumulado es SUM(costo)." },
      { label: "HAVING SUM > 250000", any: [/HAVING\s+SUM\s*\([^)]*\)\s*>\s*250000\b/], weight: 0.15, comment: "La condición sobre el acumulado va en HAVING." },
      { label: "ORDER BY acumulado DESC", any: [/ORDER\s+BY\s+\S+(\s*\([^)]*\))?\s+DESC/], weight: 0.15, comment: "Ordenar de mayor a menor." },
    ],
  },
  {
    kind: "sql",
    id: "s7",
    topic: "Subconsulta escalar",
    title: "Consulta 7",
    prompt:
      "Obtener el número de identificación, nombre y costo de los tratamientos cuyo costo sea superior al del tratamiento denominado «Limpieza dental». Ordenar los resultados por costo de menor a mayor.",
    reference: `SELECT idTratamiento, nombre, costo
FROM Tratamiento
WHERE costo > (
    SELECT costo FROM Tratamiento WHERE nombre = N'Limpieza dental'
)
ORDER BY costo ASC;`,
    checks: [
      { label: "Subconsulta escalar en WHERE", any: [/COSTO\s*>\s*\(\s*SELECT\s+(\w+\.)?COSTO\s+FROM\s+TRATAMIENTO/], weight: 0.4, comment: "Se esperaba comparar contra una subconsulta escalar." },
      { label: "Filtra por nombre 'Limpieza dental'", any: [/NOMBRE\s*(=|LIKE)\s*'LIMPIEZA DENTAL'/], weight: 0.3, comment: "No hardcodear el costo: buscarlo por nombre." },
      { label: "ORDER BY costo ASC", any: [/ORDER\s+BY\s+(\w+\.)?COSTO(\s+ASC)?\s*;?\s*$/], weight: 0.3, comment: "Ordenar de menor a mayor." },
    ],
  },
  {
    kind: "sql",
    id: "s8",
    topic: "NOT EXISTS",
    title: "Consulta 8",
    prompt:
      "Obtener las mascotas que no registran ninguna consulta cancelada. Mostrar número de identificación, nombre de la mascota y nombre de la especie. Ordenar por nombre de la mascota.",
    reference: `SELECT m.idMascota, m.nombre AS mascota, e.nombre AS especie
FROM Mascota AS m
INNER JOIN Especie AS e ON e.idEspecie = m.idEspecie
WHERE NOT EXISTS (
    SELECT 1 FROM Consulta AS c
    WHERE c.idMascota = m.idMascota AND c.estado = 'Cancelada'
)
ORDER BY m.nombre;`,
    tip: "Con LEFT JOIN la condición de estado debe ir en el ON, no en el WHERE.",
    checks: [
      { label: "JOIN con Especie", any: joinTo("ESPECIE"), weight: 0.2, comment: "Falta el nombre de la especie." },
      {
        label: "Anti-join (NOT EXISTS / NOT IN / LEFT JOIN … IS NULL)",
        any: [/NOT\s+EXISTS\s*\(/, /NOT\s+IN\s*\(\s*SELECT/, /LEFT\s+(OUTER\s+)?JOIN\s+CONSULTA\b[\s\S]*IS\s+NULL/, /\bEXCEPT\b/],
        weight: 0.4,
        comment: "Para «no registran» se necesita un anti-join.",
      },
      { label: "Estado 'Cancelada'", any: [/'CANCELADA'/], weight: 0.2, comment: "Falta la condición sobre consultas canceladas." },
      { label: "ORDER BY nombre", any: [/ORDER\s+BY\s+(\w+\.)?(NOMBRE|MASCOTA)/], weight: 0.2, comment: "Ordenar por nombre de la mascota." },
    ],
  },
  {
    kind: "sql",
    id: "s9",
    topic: "DATEDIFF",
    title: "Consulta 9",
    prompt:
      "Listar las mascotas indicando nombre, fecha de nacimiento, edad en años (calculada a la fecha actual) y apellido del dueño. Ordenar desde la mascota de mayor edad a la de menor edad.",
    reference: `SELECT m.nombre, m.fechaNacimiento,
       DATEDIFF(YEAR, m.fechaNacimiento, GETDATE()) AS edad,
       c.apellido AS duenio
FROM Mascota AS m
INNER JOIN Cliente AS c ON c.idCliente = m.idCliente
ORDER BY edad DESC;`,
    checks: [
      { label: "DATEDIFF(YEAR, fechaNacimiento, GETDATE())", any: [/DATEDIFF\s*\(\s*(YEAR|YY|YYYY)\s*,\s*(\w+\.)?FECHANACIMIENTO\s*,\s*(GETDATE|SYSDATETIME|CURRENT_TIMESTAMP)/], weight: 0.35, comment: "La edad se calcula con DATEDIFF(YEAR, fechaNacimiento, GETDATE())." },
      { label: "Alias para la columna calculada", any: [/\)\s+(AS\s+)?EDAD\b/, /\)\s+AS\s+\w+/], weight: 0.1, comment: "Las columnas calculadas deberían tener alias." },
      { label: "JOIN con Cliente", any: joinTo("CLIENTE"), weight: 0.25, comment: "Falta el apellido del dueño." },
      { label: "Ordena de mayor a menor edad", any: [/ORDER\s+BY\s+(EDAD|DATEDIFF[^;]*?\))\s+DESC/, /ORDER\s+BY\s+(\w+\.)?FECHANACIMIENTO(\s+ASC)?\s*;?\s*$/], weight: 0.3, comment: "Mayor edad primero (edad DESC o fechaNacimiento ASC)." },
    ],
  },
  {
    kind: "sql",
    id: "s10",
    topic: "LEFT JOIN · COUNT",
    title: "Consulta 10",
    prompt:
      "Obtener todas las especies con la cantidad de mascotas registradas de cada una, incluyendo las especies que no tengan mascotas (deben mostrar 0). Ordenar por cantidad de mayor a menor.",
    reference: `SELECT e.idEspecie, e.nombre, COUNT(m.idMascota) AS cantidad
FROM Especie AS e
LEFT JOIN Mascota AS m ON m.idEspecie = e.idEspecie
GROUP BY e.idEspecie, e.nombre
ORDER BY cantidad DESC;`,
    tip: "COUNT(*) contaría 1 para las especies sin mascotas; COUNT(columna) ignora los NULL.",
    checks: [
      { label: "LEFT JOIN desde Especie", any: [/ESPECIE(\s+(AS\s+)?\w+)?\s+LEFT\s+(OUTER\s+)?JOIN\s+MASCOTA/, /MASCOTA(\s+(AS\s+)?\w+)?\s+RIGHT\s+(OUTER\s+)?JOIN\s+ESPECIE/], weight: 0.35, comment: "Para incluir especies sin mascotas se necesita un OUTER JOIN." },
      { label: "COUNT(columna) y no COUNT(*)", any: [/COUNT\s*\(\s*(\w+\.)?IDMASCOTA\s*\)/], weight: 0.3, comment: "COUNT(*) devolvería 1 en las especies sin mascotas." },
      { label: "GROUP BY especie", any: [/GROUP\s+BY\s+[^;]*(IDESPECIE|NOMBRE)/], weight: 0.2, comment: "Falta agrupar por especie." },
      { label: "ORDER BY cantidad DESC", any: [/ORDER\s+BY\s+\S+(\s*\([^)]*\))?\s+DESC/], weight: 0.15, comment: "Ordenar de mayor a menor." },
    ],
  },
  {
    kind: "sql",
    id: "s11",
    topic: "CASE",
    title: "Consulta 11",
    prompt:
      "Listar todos los tratamientos indicando código, nombre, costo y una categoría calculada: costo inferior a $40.000 → «Básico»; desde $40.000 hasta menos de $100.000 → «Intermedio»; $100.000 o más → «Complejo». Ordenar por costo ascendente.",
    reference: `SELECT idTratamiento, nombre, costo,
       CASE
           WHEN costo < 40000  THEN N'Básico'
           WHEN costo < 100000 THEN N'Intermedio'
           ELSE N'Complejo'
       END AS categoria
FROM Tratamiento
ORDER BY costo ASC;`,
    checks: [
      { label: "Expresión CASE WHEN", any: [/CASE\s+WHEN/, /CASE\s+\S+\s+WHEN/, /\bIIF\s*\(/], weight: 0.25, comment: "Se esperaba una expresión CASE." },
      { label: "Las tres categorías", all: [/'BASICO'/, /'INTERMEDIO'/, /'COMPLEJO'/], weight: 0.25, comment: "Faltan categorías." },
      { label: "Límites 40.000 y 100.000", all: [/40000/, /100000/], weight: 0.2, comment: "Revisar los límites de cada categoría." },
      { label: "Alias para la columna CASE", any: [/END\s+(AS\s+)?\w+/], weight: 0.1, comment: "La columna calculada debería tener alias." },
      { label: "ORDER BY costo ASC", any: [/ORDER\s+BY\s+(\w+\.)?COSTO(\s+ASC)?\s*;?\s*$/], weight: 0.2, comment: "Ordenar por costo ascendente." },
    ],
  },
  {
    kind: "sql",
    id: "s12",
    topic: "TOP WITH TIES",
    title: "Consulta 12",
    prompt:
      "Obtener los 3 tratamientos más costosos, incluyendo aquellos que empaten en costo con el tercero. Mostrar nombre y costo.",
    reference: `SELECT TOP 3 WITH TIES nombre, costo
FROM Tratamiento
ORDER BY costo DESC;`,
    checks: [
      { label: "TOP 3 WITH TIES", any: [/TOP\s*\(?\s*3\s*\)?\s+WITH\s+TIES/], weight: 0.5, comment: "Para incluir empates se usa TOP n WITH TIES." },
      { label: "ORDER BY costo DESC", any: [/ORDER\s+BY\s+(\w+\.)?COSTO\s+DESC/], weight: 0.35, comment: "WITH TIES requiere ORDER BY (y debe ser descendente)." },
      { label: "Muestra nombre y costo", all: [/NOMBRE/, /COSTO/], weight: 0.15, comment: "Faltan campos." },
    ],
  },
  {
    kind: "sql",
    id: "s13",
    topic: "GROUP BY · HAVING",
    title: "Consulta 13",
    prompt:
      "Obtener los clientes que tengan más de una mascota. Mostrar código, nombre completo (apellido, nombre) y cantidad de mascotas. Ordenar por apellido.",
    reference: `SELECT c.idCliente,
       c.apellido + N', ' + c.nombre AS cliente,
       COUNT(*) AS cantidadMascotas
FROM Cliente AS c
INNER JOIN Mascota AS m ON m.idCliente = c.idCliente
GROUP BY c.idCliente, c.apellido, c.nombre
HAVING COUNT(*) > 1
ORDER BY c.apellido;`,
    checks: [
      { label: "JOIN Cliente–Mascota", any: joinTo("MASCOTA"), weight: 0.15, comment: "Hay que relacionar Cliente y Mascota." },
      { label: "Nombre completo concatenado", any: CONCAT, weight: 0.15, comment: "Falta el nombre completo." },
      { label: "GROUP BY incluye las columnas no agregadas", all: [/GROUP\s+BY\s+[^;]*IDCLIENTE/, /GROUP\s+BY\s+[^;]*APELLIDO/], weight: 0.25, comment: "Toda columna no agregada del SELECT debe estar en GROUP BY." },
      { label: "HAVING COUNT > 1", any: [/HAVING\s+COUNT\s*\([^)]*\)\s*(>\s*1|>=\s*2)\b/], weight: 0.3, comment: "La condición sobre la cantidad va en HAVING." },
      { label: "ORDER BY apellido", any: [/ORDER\s+BY\s+(\w+\.)?(APELLIDO|CLIENTE)/], weight: 0.15, comment: "Ordenar por apellido." },
    ],
  },
  {
    kind: "sql",
    id: "s14",
    topic: "Agregación condicional",
    title: "Consulta 14",
    prompt:
      "Para cada veterinario mostrar su nombre completo, la cantidad de consultas realizadas y la cantidad de consultas programadas, en dos columnas distintas, usando una única consulta agrupada.",
    reference: `SELECT v.nombre + N' ' + v.apellido AS veterinario,
       SUM(CASE WHEN c.estado = 'Realizada'  THEN 1 ELSE 0 END) AS realizadas,
       SUM(CASE WHEN c.estado = 'Programada' THEN 1 ELSE 0 END) AS programadas
FROM Veterinario AS v
LEFT JOIN Consulta AS c ON c.idVeterinario = v.idVeterinario
GROUP BY v.idVeterinario, v.nombre, v.apellido;`,
    checks: [
      { label: "SUM/COUNT con CASE para 'Realizada'", any: [/(SUM|COUNT)\s*\(\s*CASE\s+WHEN\s+(\w+\.)?ESTADO\s*=\s*'REALIZADA'/, /(SUM|COUNT)\s*\(\s*IIF\s*\(\s*(\w+\.)?ESTADO\s*=\s*'REALIZADA'/], weight: 0.3, comment: "Usar agregación condicional: SUM(CASE WHEN … THEN 1 ELSE 0 END)." },
      { label: "SUM/COUNT con CASE para 'Programada'", any: [/(SUM|COUNT)\s*\(\s*CASE\s+WHEN\s+(\w+\.)?ESTADO\s*=\s*'PROGRAMADA'/, /(SUM|COUNT)\s*\(\s*IIF\s*\(\s*(\w+\.)?ESTADO\s*=\s*'PROGRAMADA'/], weight: 0.3, comment: "Falta la columna de programadas." },
      { label: "JOIN Veterinario–Consulta", any: joinTo("CONSULTA"), weight: 0.15, comment: "Relacionar Veterinario con Consulta." },
      { label: "GROUP BY veterinario", any: [/GROUP\s+BY\s+[^;]*(IDVETERINARIO|APELLIDO)/], weight: 0.15, comment: "Agrupar por veterinario." },
      { label: "Nombre completo", any: CONCAT, weight: 0.1, comment: "Falta el nombre completo." },
    ],
  },
  {
    kind: "sql",
    id: "s15",
    topic: "NOT IN",
    title: "Consulta 15",
    prompt: "Obtener los tratamientos que nunca fueron aplicados en ninguna consulta. Mostrar código, nombre y costo.",
    reference: `SELECT idTratamiento, nombre, costo
FROM Tratamiento
WHERE idTratamiento NOT IN (
    SELECT idTratamiento FROM ConsultaTratamiento
);`,
    tip: "Cuidado: NOT IN con una subconsulta que devuelva algún NULL no devuelve filas. Acá no pasa porque idTratamiento es parte de la PK.",
    checks: [
      {
        label: "Anti-join contra ConsultaTratamiento",
        any: [
          /NOT\s+IN\s*\(\s*SELECT\s+(DISTINCT\s+)?(\w+\.)?IDTRATAMIENTO\s+FROM\s+CONSULTATRATAMIENTO/,
          /NOT\s+EXISTS\s*\(\s*SELECT[\s\S]*CONSULTATRATAMIENTO/,
          /LEFT\s+(OUTER\s+)?JOIN\s+CONSULTATRATAMIENTO[\s\S]*IS\s+NULL/,
          /EXCEPT/,
        ],
        weight: 0.7,
        comment: "Se esperaba NOT IN, NOT EXISTS o LEFT JOIN … IS NULL contra ConsultaTratamiento.",
      },
      { label: "Muestra código, nombre y costo", all: [/IDTRATAMIENTO/, /NOMBRE/, /COSTO/], weight: 0.3, comment: "Faltan campos." },
    ],
  },
  {
    kind: "sql",
    id: "s16",
    topic: "IN · JOIN múltiple",
    title: "Consulta 16",
    prompt:
      "Listar las mascotas de especie «Perro» o «Gato» indicando nombre de la mascota, nombre de la especie y apellido del dueño. Usar el operador IN. Ordenar por especie y luego por nombre de la mascota.",
    reference: `SELECT m.nombre AS mascota, e.nombre AS especie, c.apellido AS duenio
FROM Mascota AS m
INNER JOIN Especie AS e ON e.idEspecie = m.idEspecie
INNER JOIN Cliente AS c ON c.idCliente = m.idCliente
WHERE e.nombre IN (N'Perro', N'Gato')
ORDER BY especie, mascota;`,
    checks: [
      { label: "IN ('Perro', 'Gato')", any: [/IN\s*\(\s*'PERRO'\s*,\s*'GATO'\s*\)/, /IN\s*\(\s*'GATO'\s*,\s*'PERRO'\s*\)/], weight: 0.35, comment: "La consigna pide usar IN." },
      { label: "JOIN con Especie", any: joinTo("ESPECIE"), weight: 0.2, comment: "Falta Especie." },
      { label: "JOIN con Cliente", any: joinTo("CLIENTE"), weight: 0.2, comment: "Falta el dueño." },
      { label: "ORDER BY especie, mascota", any: [/ORDER\s+BY\s+(\w+\.)?(ESPECIE|NOMBRE)\w*(\s+ASC)?\s*,\s*(\w+\.)?(MASCOTA|NOMBRE)/], weight: 0.25, comment: "Ordenar por especie y luego por mascota." },
    ],
  },
  {
    kind: "sql",
    id: "s17",
    topic: "Subconsulta · AVG",
    title: "Consulta 17",
    prompt:
      "Obtener los tratamientos cuyo costo supere el costo promedio de todos los tratamientos. Mostrar nombre, costo y la diferencia entre su costo y el promedio general. Ordenar por diferencia descendente.",
    reference: `SELECT nombre, costo,
       costo - (SELECT AVG(costo) FROM Tratamiento) AS diferencia
FROM Tratamiento
WHERE costo > (SELECT AVG(costo) FROM Tratamiento)
ORDER BY diferencia DESC;`,
    checks: [
      { label: "WHERE costo > (SELECT AVG(costo) …)", any: [/COSTO\s*>\s*\(\s*SELECT\s+AVG\s*\(\s*(\w+\.)?COSTO\s*\)\s+FROM\s+TRATAMIENTO/], weight: 0.45, comment: "El promedio se obtiene con una subconsulta escalar (no se puede usar AVG directamente en WHERE)." },
      { label: "Columna diferencia con subconsulta", any: [/COSTO\s*-\s*\(\s*SELECT\s+AVG/], weight: 0.35, comment: "La diferencia también requiere la subconsulta en el SELECT." },
      { label: "ORDER BY diferencia DESC", any: [/ORDER\s+BY\s+[^;]+\s+DESC/], weight: 0.2, comment: "Ordenar por diferencia descendente." },
    ],
  },
  {
    kind: "sql",
    id: "s18",
    topic: "Subconsulta correlacionada",
    title: "Consulta 18",
    prompt:
      "Listar todos los clientes (código, apellido y nombre) junto con la cantidad de mascotas que tiene cada uno, resolviendo la cantidad con una subconsulta correlacionada en el SELECT (sin GROUP BY).",
    reference: `SELECT c.idCliente, c.apellido, c.nombre,
       (SELECT COUNT(*)
        FROM Mascota AS m
        WHERE m.idCliente = c.idCliente) AS cantidadMascotas
FROM Cliente AS c
ORDER BY c.apellido, c.nombre;`,
    tip: "Una subconsulta correlacionada se ejecuta una vez por cada fila de la consulta externa.",
    checks: [
      { label: "Subconsulta COUNT en el SELECT", any: [/\(\s*SELECT\s+COUNT\s*\(/], weight: 0.4, comment: "Se pedía una subconsulta en el SELECT." },
      { label: "Correlación por idCliente", any: [/(\w+\.)?IDCLIENTE\s*=\s*\w+\.IDCLIENTE/], weight: 0.4, comment: "La subconsulta debe referenciar a la fila externa (m.idCliente = c.idCliente)." },
      { label: "Sin GROUP BY", any: [/^(?![\s\S]*GROUP\s+BY)/], weight: 0.2, comment: "La consigna pide resolverlo sin GROUP BY." },
    ],
  },
  {
    kind: "sql",
    id: "s19",
    topic: "EXISTS",
    title: "Consulta 19",
    prompt:
      "Obtener los clientes que tengan al menos una mascota con una consulta programada. Mostrar código, nombre y apellido, sin repetir clientes.",
    reference: `SELECT c.idCliente, c.nombre, c.apellido
FROM Cliente AS c
WHERE EXISTS (
    SELECT 1
    FROM Mascota AS m
    INNER JOIN Consulta AS co ON co.idMascota = m.idMascota
    WHERE m.idCliente = c.idCliente
      AND co.estado = 'Programada'
);`,
    checks: [
      { label: "Sin repetidos (EXISTS / IN / DISTINCT / GROUP BY)", any: [/\bEXISTS\s*\(/, /\bIN\s*\(\s*SELECT/, /DISTINCT/, /GROUP\s+BY/], weight: 0.3, comment: "Un JOIN directo repetiría clientes." },
      { label: "Estado 'Programada'", any: PROGRAMADA, weight: 0.25, comment: "Falta filtrar las programadas." },
      { label: "Usa Mascota para vincular cliente y consulta", any: [/MASCOTA/], weight: 0.25, comment: "Consulta no tiene idCliente: hay que pasar por Mascota." },
      { label: "Muestra código, nombre y apellido", all: [/IDCLIENTE/, /NOMBRE/, /APELLIDO/], weight: 0.2, comment: "Faltan campos." },
    ],
  },
  {
    kind: "sql",
    id: "s20",
    topic: "Función escalar (UDF)",
    title: "Consulta 20",
    prompt:
      "Crear una función escalar dbo.fn_CantidadConsultas que reciba el id de una mascota y devuelva la cantidad de consultas realizadas de esa mascota. Luego utilizarla en un SELECT que liste id, nombre y cantidad de consultas de todas las mascotas.",
    reference: `CREATE FUNCTION dbo.fn_CantidadConsultas (@idMascota INT)
RETURNS INT
AS
BEGIN
    DECLARE @cant INT;
    SELECT @cant = COUNT(*)
    FROM Consulta
    WHERE idMascota = @idMascota AND estado = 'Realizada';
    RETURN @cant;
END;
GO
SELECT idMascota, nombre,
       dbo.fn_CantidadConsultas(idMascota) AS consultas
FROM Mascota;`,
    checks: [
      { label: "CREATE FUNCTION", any: [/CREATE\s+(OR\s+ALTER\s+)?FUNCTION\s+FN_CANTIDADCONSULTAS/], weight: 0.2, comment: "Falta CREATE FUNCTION con el nombre pedido." },
      { label: "Parámetro de entrada @… INT", any: [/FN_CANTIDADCONSULTAS\s*\(\s*@\w+\s+INT/], weight: 0.15, comment: "La función recibe un parámetro INT." },
      { label: "RETURNS INT", any: [/RETURNS\s+INT\b/], weight: 0.15, comment: "Una función escalar declara RETURNS tipo." },
      { label: "RETURN del valor", any: [/\bRETURN\s+(@|\(|SELECT)/], weight: 0.15, comment: "Toda función debe retornar un valor." },
      { label: "Cuenta solo las realizadas", any: REALIZADA, weight: 0.15, comment: "Solo consultas realizadas." },
      { label: "La usa en un SELECT", any: [/SELECT[\s\S]*FN_CANTIDADCONSULTAS\s*\(\s*(\w+\.)?IDMASCOTA\s*\)/], weight: 0.2, comment: "Las funciones se invocan dentro de un SELECT (no con EXECUTE)." },
    ],
  },
  {
    kind: "sql",
    id: "s21",
    topic: "LEFT JOIN · IS NULL",
    title: "Consulta 21",
    prompt:
      "Listar los tratamientos que no fueron agregados a ninguna consulta. Mostrar código, nombre y costo, ordenados por costo de mayor a menor. Resolver con LEFT JOIN, sin subconsultas.",
    reference: `SELECT t.idTratamiento, t.nombre, t.costo
FROM Tratamiento AS t
LEFT JOIN ConsultaTratamiento AS ct
    ON ct.idTratamiento = t.idTratamiento
WHERE ct.idTratamiento IS NULL
ORDER BY t.costo DESC;`,
    tip: "El LEFT JOIN conserva todos los tratamientos. Los que no tienen ninguna fila en ConsultaTratamiento quedan con las columnas de ct en NULL, y el WHERE … IS NULL se queda solo con esos. Ojo: el IS NULL va sobre una columna de la tabla de la derecha (ct), no sobre t.",
    checks: [
      {
        label: "LEFT JOIN de Tratamiento a ConsultaTratamiento",
        any: [
          /TRATAMIENTO(\s+(AS\s+)?\w+)?\s+LEFT\s+(OUTER\s+)?JOIN\s+CONSULTATRATAMIENTO/,
          /CONSULTATRATAMIENTO(\s+(AS\s+)?\w+)?\s+RIGHT\s+(OUTER\s+)?JOIN\s+TRATAMIENTO/,
        ],
        weight: 0.35,
        comment: "Para conservar los tratamientos sin consultas hace falta un LEFT JOIN desde Tratamiento (un INNER JOIN los descarta).",
      },
      {
        label: "Condición ON por idTratamiento",
        any: [/ON\s+(\w+\.)?IDTRATAMIENTO\s*=\s*(\w+\.)?IDTRATAMIENTO/],
        weight: 0.1,
        comment: "La junta es por idTratamiento.",
      },
      {
        label: "Filtra los sin coincidencia con IS NULL",
        any: [/WHERE\s+[\s\S]*?(\w+\.)?(IDTRATAMIENTO|IDCONSULTA)\s+IS\s+NULL/],
        weight: 0.35,
        comment: "Falta WHERE ct.idTratamiento IS NULL: sin ese filtro se listan todos los tratamientos.",
      },
      { label: "Sin subconsultas", all: [/^(?![\s\S]*\(\s*SELECT)/], weight: 0.05, comment: "La consigna pide resolverlo sin subconsultas." },
      {
        label: "Código, nombre y costo ordenados por costo DESC",
        all: [/SELECT\s+[\s\S]*IDTRATAMIENTO[\s\S]*NOMBRE[\s\S]*COSTO[\s\S]*FROM/, /ORDER\s+BY\s+(\w+\.)?COSTO\s+DESC/],
        weight: 0.15,
        comment: "Mostrar código, nombre y costo, y ordenar por costo de mayor a menor.",
      },
    ],
  },
]
