export type Flashcard = { id: string; deck: string; front: string; back: string; code?: string }

export const decks = ["Modelo relacional", "Mapeo MER → MR", "Normalización", "SQL Server", "T-SQL", "Subconsultas y rutinas"] as const

export const flashcards: Flashcard[] = [
  // Modelo relacional
  { id: "f1", deck: "Modelo relacional", front: "Terminología formal: fila, columna y tabla", back: "Fila → tupla · Columna → atributo · Tabla → relación." },
  { id: "f2", deck: "Modelo relacional", front: "¿Qué es un dominio?", back: "Un conjunto de valores atómicos. Se especifica con un nombre (lógico), un tipo de datos y un formato." },
  { id: "f3", deck: "Modelo relacional", front: "¿Qué es el grado de una relación?", back: "La cantidad de atributos de su esquema R(A1, …, An). La cantidad de tuplas se llama cardinalidad." },
  { id: "f4", deck: "Modelo relacional", front: "Superclave vs. clave vs. clave candidata", back: "Superclave: conjunto de atributos sin valores repetidos entre tuplas. Clave: superclave mínima (no se le puede quitar ningún atributo). Las claves candidatas son todas las claves; una se elige como PK." },
  { id: "f5", deck: "Modelo relacional", front: "Restricción de integridad de entidad", back: "Ningún valor de clave primaria puede ser NULL." },
  { id: "f6", deck: "Modelo relacional", front: "Restricción de integridad referencial", back: "Un valor de FK debe coincidir con una PK existente de la relación referenciada, o ser NULL." },
  { id: "f7", deck: "Modelo relacional", front: "Las 4 restricciones del modelo relacional", back: "Dominio · Clave · Integridad de entidad · Integridad referencial." },
  { id: "f8", deck: "Modelo relacional", front: "Significados posibles de un NULL", back: "No aplica (el atributo no corresponde) o desconocido (valor faltante / se duda si existe). Ej.: Estatura de un paciente en NULL → faltante." },
  { id: "f9", deck: "Modelo relacional", front: "¿Qué problemas pueden rechazar una INSERCIÓN?", back: "Clave duplicada (PK), FK inexistente o valores fuera de dominio." },
  { id: "f10", deck: "Modelo relacional", front: "Álgebra relacional: σ, π, ρ", back: "σ Selección: filtra tuplas (WHERE). π Proyección: elige atributos (SELECT lista). ρ Renombre." },
  { id: "f11", deck: "Modelo relacional", front: "Condición de unión (UNION, INTERSECT, EXCEPT)", back: "Misma cantidad de atributos, dominios compatibles y mismo orden." },
  { id: "f12", deck: "Modelo relacional", front: "¿Selección es conmutativa? ¿Y proyección?", back: "Selección (σ) es unaria y conmutativa. Proyección (π) es unaria y NO conmutativa." },

  // Mapeo
  { id: "f13", deck: "Mapeo MER → MR", front: "Paso 1 · Entidad fuerte", back: "Tabla con sus atributos simples y la PK (clave de la entidad). Los compuestos se descomponen en sus partes." },
  { id: "f14", deck: "Mapeo MER → MR", front: "Paso 2 · Entidad débil", back: "Tabla con sus atributos; PK = PK de la fuerte (también FK) + clave parcial.", code: "ED(cod_EF (pk)(fk), nro_ED (pk), atr1, atr2)" },
  { id: "f15", deck: "Mapeo MER → MR", front: "Paso 3 · Vínculo binario 1:1", back: "Se elige una de las tablas (preferentemente la de participación total) y se le agrega la PK de la otra como FK." },
  { id: "f16", deck: "Mapeo MER → MR", front: "Paso 4 · Vínculo binario 1:N", back: "La PK del lado 1 se agrega como FK en la tabla del lado N. No se crea tabla nueva." },
  { id: "f17", deck: "Mapeo MER → MR", front: "Paso 5 · Vínculo binario N:N", back: "Tabla nueva con las PK de ambas entidades como PK compuesta y como FK, más los atributos del vínculo.", code: "UTILIZA(id_receta (pk)(fk), id_ingrediente (pk)(fk), Cant)" },
  { id: "f18", deck: "Mapeo MER → MR", front: "Paso 6 · Atributo multivaluado", back: "Tabla nueva: PK = atributo multivaluado + PK de la entidad (que además es FK).", code: "USUARIO_TELEFONO(e_mail (pk)(fk), teléfono (pk))" },
  { id: "f19", deck: "Mapeo MER → MR", front: "Paso 7 · Vínculo n-ario", back: "Tabla nueva con las PK de todas las entidades participantes como PK y FK, más los atributos del vínculo." },
  { id: "f20", deck: "Mapeo MER → MR", front: "Paso 8 · Gen/Esp: 4 alternativas", back: "1) Varias tablas: super + subtipos. 2) Varias tablas: solo subtipos (requiere total). 3) Una tabla con un atributo de tipo (requiere disjunta). 4) Una tabla con varios atributos de tipo (admite solapada)." },
  { id: "f21", deck: "Mapeo MER → MR", front: "Vínculo recursivo 1:N (ej. receta original → variantes)", back: "Se agrega en la misma tabla una FK a sí misma con el rol del lado 1.", code: "RECETA(id_receta (pk), …, id_receta_original (fk → RECETA))" },
  { id: "f22", deck: "Mapeo MER → MR", front: "Paso 9 · Agregación", back: "Tabla por el vínculo dentro de la agregación y otra tabla por el vínculo externo, que referencia a la PK de la agregación (la PK compuesta del vínculo interno, como una FK compuesta).", code: "PREPARA(id_cocinero (pk)(fk), id_receta (pk)(fk), Tiempo)\nCALIFICA(e_mail (pk)(fk), id_cocinero (pk), id_receta (pk), Puntaje)\n  FK (id_cocinero, id_receta) → PREPARA" },

  // Normalización
  { id: "f23", deck: "Normalización", front: "1FN", back: "Todos los dominios de los atributos son atómicos (sin multivaluados ni compuestos)." },
  { id: "f24", deck: "Normalización", front: "2FN", back: "Cumple 1FN y todo atributo no clave depende de la clave primaria COMPLETA (sin dependencias parciales)." },
  { id: "f25", deck: "Normalización", front: "3FN", back: "Cumple 2FN y los atributos no clave dependen directamente de la PK (sin dependencias transitivas)." },
  { id: "f26", deck: "Normalización", front: "En Linea_comprobante, Nombre_producto depende solo de Codigo_producto. ¿Qué FN viola?", back: "2FN: es una dependencia parcial (depende de una parte de la PK compuesta). Se resuelve creando PRODUCTO." },

  // SQL Server
  { id: "f27", deck: "SQL Server", front: "Bases de datos de sistema", back: "master (metadatos de la instancia) · model (plantilla) · tempdb (temporal) · msdb (SQL Server Agent: jobs, alertas) · resource (oculta, objetos sys)." },
  { id: "f28", deck: "SQL Server", front: "Archivos .mdf, .ndf y .ldf", back: ".mdf: datos primario (uno y solo uno). .ndf: datos secundarios (opcionales). .ldf: registro de transacciones (al menos uno)." },
  { id: "f29", deck: "SQL Server", front: "Instancia predeterminada vs. con nombre", back: "Predeterminada: se accede con el nombre del servidor (MI_PC). Con nombre: Servidor\\Instancia (MI_PC\\SQL2022)." },
  { id: "f30", deck: "SQL Server", front: "¿Qué es un esquema?", back: "Contenedor lógico dentro de una BD para agrupar objetos y manejar permisos por grupo. dbo es el predeterminado." },
  { id: "f31", deck: "SQL Server", front: "DDL · DML · DCL/TCL", back: "DDL: CREATE, ALTER, DROP. DML: SELECT, INSERT, UPDATE, DELETE. DCL/TCL: GRANT, REVOKE, COMMIT, ROLLBACK." },
  { id: "f32", deck: "SQL Server", front: "Tipos numéricos exactos vs. aproximados", back: "Exactos: bit, tinyint, smallint, int, bigint, decimal/numeric, money. Aproximados: float, real." },
  { id: "f33", deck: "SQL Server", front: "Columna autoincremental en T-SQL", back: "IDENTITY(semilla, incremento).", code: "idCliente INT IDENTITY(1,1) PRIMARY KEY" },

  // T-SQL
  { id: "f34", deck: "T-SQL", front: "Orden lógico de ejecución de un SELECT", back: "FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY. Por eso el alias del SELECT sirve en ORDER BY pero no en WHERE." },
  { id: "f35", deck: "T-SQL", front: "TOP n WITH TIES", back: "Devuelve n filas más las que empaten con la última según el ORDER BY (obligatorio).", code: "SELECT TOP 4 WITH TIES * FROM Producto ORDER BY ListPrice;" },
  { id: "f36", deck: "T-SQL", front: "Paginación con OFFSET / FETCH", back: "Requiere ORDER BY.", code: "ORDER BY nombre\nOFFSET 10 ROWS FETCH NEXT 5 ROWS ONLY;" },
  { id: "f37", deck: "T-SQL", front: "Comodines de LIKE", back: "% cualquier cadena · _ un carácter · [abc] uno del conjunto · [^abc] ninguno del conjunto." },
  { id: "f38", deck: "T-SQL", front: "10 <> NULL, 10 > NULL, 10 IS NULL", back: "Las dos primeras dan UNKNOWN (lógica de 3 valores). Solo 10 IS NULL da FALSE." },
  { id: "f39", deck: "T-SQL", front: "ANSI_NULLS ON vs. OFF", back: "ON (por defecto, recomendado): comparar con NULL solo con IS NULL / IS NOT NULL. OFF: columna = NULL puede devolver filas, rompe ANSI." },
  { id: "f40", deck: "T-SQL", front: "INNER vs LEFT vs RIGHT vs FULL JOIN", back: "INNER: solo coincidencias. LEFT/RIGHT: además las no coincidentes del lado izquierdo/derecho. FULL (= FULL OUTER): las no coincidentes de ambos lados." },
  { id: "f41", deck: "T-SQL", front: "CROSS JOIN", back: "Producto cartesiano: combina cada fila de una tabla con cada fila de la otra, sin condición." },
  { id: "f42", deck: "T-SQL", front: "WHERE vs HAVING", back: "WHERE filtra filas antes de agrupar; HAVING filtra grupos (puede usar funciones de agregación)." },
  { id: "f43", deck: "T-SQL", front: "COUNT(*) vs COUNT(columna)", back: "COUNT(*) cuenta filas; COUNT(columna) ignora NULL. Clave en LEFT JOIN para obtener 0." },
  { id: "f44", deck: "T-SQL", front: "Rango de fechas «a partir de mañana, 3 días»", back: "Truncar la hora y usar límite superior exclusivo.", code: "fecha >= DATEADD(DAY,1,CAST(GETDATE() AS DATE))\nAND fecha < DATEADD(DAY,4,CAST(GETDATE() AS DATE))" },
  { id: "f45", deck: "T-SQL", front: "Edad en años", back: "DATEDIFF cuenta los límites de año cruzados.", code: "DATEDIFF(YEAR, fechaNacimiento, GETDATE())" },
  { id: "f46", deck: "T-SQL", front: "CASE: ¿sentencia o expresión?", back: "Expresión escalar condicional (no es un IF). Devuelve un valor y puede usarse en SELECT, WHERE, ORDER BY, dentro de SUM…" },

  // Subconsultas y rutinas
  { id: "f47", deck: "Subconsultas y rutinas", front: "Tipos de subconsultas por cantidad de valores", back: "Escalar (1 valor) · Multivaluada / lista (1 columna, con IN, ANY, ALL) · Tabular (en el FROM, como tabla derivada)." },
  { id: "f48", deck: "Subconsultas y rutinas", front: "Autocontenida vs. correlacionada", back: "Autocontenida: se ejecuta una vez, independiente. Correlacionada: referencia a la consulta externa y se evalúa una vez por fila." },
  { id: "f49", deck: "Subconsultas y rutinas", front: "ALL vs ANY (SOME)", back: "ALL: todos los elementos de la lista cumplen la condición. ANY = SOME: al menos uno la cumple." },
  { id: "f50", deck: "Subconsultas y rutinas", front: "Funciones definidas por el usuario (UDF)", back: "0 a N parámetros SOLO de entrada · siempre retornan algo · escalares o tabulares (inline / multisentencia) · sin efectos secundarios · se usan en SELECT/WHERE/FROM, no con EXECUTE." },
  { id: "f51", deck: "Subconsultas y rutinas", front: "Procedimientos almacenados", back: "Parámetros de entrada y salida (OUTPUT) · permiten efectos secundarios · manejo de errores · múltiples resultados · se ejecutan con EXEC · no se invocan desde un SELECT." },
  { id: "f52", deck: "Subconsultas y rutinas", front: "Triggers (desencadenadores)", back: "Procedimiento especial vinculado a un evento; no se ejecuta explícitamente. DML: AFTER o INSTEAD OF; DDL: solo AFTER. Se ejecuta por sentencia, no por fila." },
  { id: "f53", deck: "Subconsultas y rutinas", front: "Tablas inserted y deleted", back: "inserted: valores nuevos (INSERT, UPDATE). deleted: valores viejos (DELETE, UPDATE)." },
]
