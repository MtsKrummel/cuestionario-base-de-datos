import type { TheoryQuestion } from "@/lib/types"

export const theoryQuestions: TheoryQuestion[] = [
  {
    kind: "multi",
    id: "t1",
    topic: "TOP WITH TIES",
    prompt:
      "Dado el siguiente listado de Productos que se encuentra ordenado de manera descendente por ListPrice",
    extra: "top-ties",
    prompt2: "Indique hasta qué fila se mostraría si se aplica la cláusula TOP 4 WITH TIES",
    options: [
      { id: "a", text: "6" },
      { id: "b", text: "5" },
      { id: "c", text: "4" },
    ],
    correct: ["b"],
    explanation:
      "TOP 4 corta en la fila 4 (ListPrice 4,99). WITH TIES agrega todas las filas que empatan con el último valor del ORDER BY: la fila 5 también vale 4,99, así que se muestran 5 filas. La fila 6 (7,95) ya no empata.",
  },
  {
    kind: "multi",
    id: "t2",
    topic: "UNION",
    prompt: "Marque las opciones correctas acerca de las condiciones para aplicar UNION",
    options: [
      { id: "a", text: "Los campos a unir deben tener tipos idénticos" },
      { id: "b", text: "Los campos a unir deben estar ordenados" },
      { id: "c", text: "Los campos a unir deben tener el mismo nombre" },
      { id: "d", text: "Los campos a unir deben tener tipos compatibles" },
    ],
    correct: ["b", "d"],
    explanation:
      "Condición de unión (álgebra relacional): misma cantidad de atributos, dominios compatibles y mismo orden. Los tipos no necesitan ser idénticos (INT y BIGINT se pueden unir) y los nombres de columna del resultado los toma la primera consulta.",
  },
  {
    kind: "cloze",
    id: "t3",
    topic: "Dominio",
    before: "Un dominio debe tener un",
    after: ", un tipo de datos y un formato.",
    accepted: ["nombre", "nombre logico", "logico"],
    answerDisplay: "nombre",
    explanation:
      "Un dominio se especifica con un nombre (lógico, p. ej. «Números telefónicos»), un tipo de datos (cadena, entero…) y un formato (+dd d dddd dd-dddd).",
  },
  {
    kind: "multi",
    id: "t4",
    topic: "Tipos de datos T-SQL",
    prompt:
      "De acuerdo con Transact-SQL, ¿Cuáles de los siguientes se consideran tipos de datos numéricos exactos? (esto no se encuentra en el video)",
    options: [
      { id: "a", text: "decimal" },
      { id: "b", text: "bit" },
      { id: "c", text: "real" },
      { id: "d", text: "float" },
    ],
    correct: ["a", "b"],
    explanation:
      "Numéricos exactos: bigint, int, smallint, tinyint, bit, decimal/numeric, money, smallmoney. Numéricos aproximados: float y real (punto flotante).",
  },
  {
    kind: "multi",
    id: "t5",
    topic: "Restricciones",
    prompt: "La restricción de integridad de entidades especifica que:",
    options: [
      { id: "a", text: "Una clave primaria no puede tener valores nulos" },
      { id: "b", text: "Una clave foránea debe apuntar aun clave primaria existente" },
      { id: "c", text: "Una clave foránea no puede tener valores nulos" },
    ],
    correct: ["a"],
    explanation:
      "Integridad de entidad: ningún valor de PK puede ser NULL. Que una FK apunte a una PK existente (o sea NULL) es la integridad referencial.",
  },
  {
    kind: "multi",
    id: "t6",
    topic: "Funciones",
    prompt: "Marque las afirmaciones correctas respectos de la funciones en SQL Server",
    options: [
      { id: "a", text: "Sus parámetros son sólo de entrada" },
      { id: "b", text: "Se pueden usar en la sección FROM" },
      { id: "c", text: "Debe usarse EXECUTE para poder ejecutarlas" },
    ],
    correct: ["a", "b"],
    explanation:
      "Las funciones reciben solo parámetros de entrada y se invocan dentro de expresiones (SELECT, WHERE) o en el FROM si son tabulares. EXECUTE es para procedimientos almacenados.",
  },
  {
    kind: "multi",
    id: "t7",
    topic: "UDF",
    prompt: "Marque las afirmaciones correctas acerca las funciones definidas por el usuario (FDU) en SQL Server",
    options: [
      { id: "a", text: "Las FDU sólo pueden ser escalares" },
      { id: "b", text: "Las FDU permiten efectos secundarios" },
      { id: "c", text: "Las FDU no permiten parámetros de salida" },
    ],
    correct: ["c"],
    explanation:
      "Las UDF pueden ser escalares o tabulares (inline / multisentencia), no permiten efectos secundarios (no cambian el estado de la BD) y no tienen parámetros OUTPUT: siempre devuelven un valor o una tabla.",
  },
  {
    kind: "multi",
    id: "t8",
    topic: "JOINS",
    prompt: "Considerando las siguientes tablas y el resultado obtenido",
    prompt2: "¿Qué tipo de JOIN se aplicó?",
    extra: "join-tables",
    options: [
      { id: "a", text: "INNER JOIN" },
      { id: "b", text: "LEFT JOIN" },
      { id: "c", text: "FULL OUTER JOIN" },
      { id: "d", text: "FULL JOIN" },
    ],
    correct: ["c", "d"],
    explanation:
      "Aparecen el cliente sin facturas (Marvin Allen) y la factura sin cliente (30072): se conservan las filas no coincidentes de ambos lados. FULL JOIN es sinónimo de FULL OUTER JOIN.",
  },
  {
    kind: "multi",
    id: "t9",
    topic: "NULL",
    prompt: "Considerando el tratamiento del NULL según el estándar ANSI SQL",
    prompt2: "¿Cuáles de las siguientes comparaciones retornarían FALSO?",
    options: [
      { id: "a", text: "10 <> NULL" },
      { id: "b", text: "10 > NULL" },
      { id: "c", text: "10 IS NULL" },
    ],
    correct: ["c"],
    explanation:
      "Con lógica de tres valores, comparar contra NULL con operadores relacionales (=, <>, >) da UNKNOWN, no FALSE. Solo IS NULL / IS NOT NULL devuelven TRUE o FALSE: 10 IS NULL es FALSE.",
  },
  {
    kind: "cloze",
    id: "t10",
    topic: "Dominio",
    before: "Un dominio D es un",
    after: "de valores atómicos",
    accepted: ["conjunto"],
    answerDisplay: "conjunto",
    explanation: "Definición formal: un dominio D es un conjunto de valores atómicos (indivisibles).",
  },
  {
    kind: "short",
    id: "t11",
    topic: "DDL",
    prompt: "En TSQL para que una columna sea autoincremental debo especificarla como",
    accepted: ["identity", "identity(1,1)", "identity (1,1)", "identity(1, 1)"],
    answerDisplay: "identity",
    explanation: "Ejemplo: idCliente INT IDENTITY(1,1) PRIMARY KEY — semilla 1, incremento 1.",
  },
  {
    kind: "multi",
    id: "t12",
    topic: "DDL",
    prompt: "Marque los elementos a los que la sentencia CREATE puede aplicarse directamente",
    options: [
      { id: "a", text: "TABLE" },
      { id: "b", text: "VIEW" },
      { id: "c", text: "COLUMN" },
    ],
    correct: ["a", "b"],
    explanation:
      "CREATE se aplica a objetos: DATABASE, TABLE, VIEW, PROCEDURE, FUNCTION, TRIGGER, SCHEMA, INDEX… Una columna se agrega con ALTER TABLE … ADD.",
  },
  {
    kind: "multi",
    id: "t13",
    topic: "Álgebra relacional",
    prompt: "Si quisiese hacer un filtrado de tuplas de acuerdo con el valor de algunos de sus campos",
    prompt2: "¿Qué operación del algebra relacional usaría?",
    options: [
      { id: "a", text: "σ", big: true },
      { id: "b", text: "π", big: true },
      { id: "c", text: "ρ", big: true },
    ],
    correct: ["a"],
    explanation:
      "σ (selección) filtra tuplas por una condición — equivale al WHERE. π (proyección) elige atributos — equivale a la lista del SELECT. ρ renombra.",
  },
  {
    kind: "multi",
    id: "t14",
    topic: "NULL",
    prompt: "Suponga el caso del campo Estatura en un Paciente, el hecho de colocar NULL significaría que:",
    options: [
      { id: "a", text: "No es aplicable" },
      { id: "b", text: "No se sabe si existe" },
      { id: "c", text: "Es faltante" },
    ],
    correct: ["c"],
    explanation:
      "Todo paciente tiene estatura, así que el NULL no puede significar «no aplica» ni «no se sabe si existe»: el valor existe pero falta (desconocimiento/faltante).",
  },
  {
    kind: "multi",
    id: "t15",
    topic: "Mapeo MER → MR",
    prompt:
      "Dado el DER mostrado, seleccione todas las alternativas (tablas) que forman parte de una conversión correcta al modelo relacional según Elmasri y Navathe.",
    der: {
      kind: "binary",
      left: {
        name: "RECETA",
        attrs: [
          { name: "id_receta", key: true },
          { name: "Nombre" },
          { name: "Descripción" },
          { name: "Dificultad" },
          { name: "Tiempo_estimado" },
          { name: "Porciones" },
          { name: "Fecha_publicacion" },
        ],
      },
      right: {
        name: "PASOS",
        weak: true,
        attrs: [{ name: "Nro_paso", partial: true }, { name: "Descripción" }, { name: "Tiempo_estimado" }],
      },
      rel: { name: "IMPLICA", identifying: true, leftCard: "1", rightCard: "N" },
    },
    options: [
      {
        id: "a",
        code: true,
        text: "RECETA(id_receta, Nombre, Descripción, Dificultad, Tiempo_estimado, Porciones, Fecha_publicacion)\nPK (id_receta)",
      },
      { id: "b", code: true, text: "PASOS(Nro_paso, Descripción, Tiempo_estimado)\nPK (Nro_paso)" },
      {
        id: "c",
        code: true,
        text: "PASOS(id_receta, Nro_paso, Descripción, Tiempo_estimado)\nPK (id_receta, Nro_paso)\nFK (id_receta) → RECETA(id_receta)",
      },
      {
        id: "d",
        code: true,
        text: "RECETA(id_receta, Nombre, Descripción, Dificultad, Tiempo_estimado, Porciones, Fecha_publicacion, Nro_paso)\nPK (id_receta)\nFK (Nro_paso) → PASOS(Nro_paso)",
      },
      {
        id: "e",
        code: true,
        text: "IMPLICA(id_receta, Nro_paso)\nPK (id_receta, Nro_paso)\nFK (id_receta) → RECETA(id_receta)\nFK (Nro_paso) → PASOS(Nro_paso)",
      },
      {
        id: "f",
        code: true,
        text: "PASOS(id_receta, Nro_paso, Descripción, Tiempo_estimado)\nPK (Nro_paso)\nFK (id_receta) → RECETA(id_receta)",
      },
    ],
    correct: ["a", "c"],
    explanation:
      "Entidad débil: tabla propia con sus atributos y PK = PK de la fuerte (como FK) + clave parcial. El vínculo identificador no genera tabla.",
  },
  {
    kind: "multi",
    id: "t16",
    topic: "Mapeo MER → MR",
    prompt:
      "Dado el DER mostrado, seleccione todas las alternativas (tablas) que forman parte de una conversión correcta al modelo relacional según Elmasri y Navathe.",
    der: {
      kind: "binary",
      left: {
        name: "USUARIO",
        attrs: [
          { name: "e_mail", key: true },
          { name: "Nombre_Completo" },
          { name: "contraseña" },
          { name: "teléfono", multi: true },
        ],
      },
      right: {
        name: "RECETA",
        attrs: [
          { name: "id_receta", key: true },
          { name: "Nombre" },
          { name: "Descripción" },
          { name: "Dificultad" },
          { name: "Porciones" },
        ],
      },
      rel: { name: "PUBLICA", leftCard: "1", rightCard: "N" },
    },
    options: [
      { id: "a", code: true, text: "USUARIO(e_mail, Nombre_Completo, contraseña)\nPK (e_mail)" },
      {
        id: "b",
        code: true,
        text: "RECETA(id_receta, Nombre, Descripción, Dificultad, Porciones, e_mail)\nPK (id_receta)\nFK (e_mail) → USUARIO(e_mail)",
      },
      {
        id: "c",
        code: true,
        text: "USUARIO_TELEFONO(e_mail, teléfono)\nPK (e_mail, teléfono)\nFK (e_mail) → USUARIO(e_mail)",
      },
      { id: "d", code: true, text: "USUARIO(e_mail, Nombre_Completo, contraseña, teléfono)\nPK (e_mail)" },
      {
        id: "e",
        code: true,
        text: "PUBLICA(e_mail, id_receta)\nPK (e_mail, id_receta)\nFK (e_mail) → USUARIO(e_mail)\nFK (id_receta) → RECETA(id_receta)",
      },
      { id: "f", code: true, text: "RECETA(id_receta, Nombre, Descripción, Dificultad, Porciones)\nPK (id_receta)" },
      {
        id: "g",
        code: true,
        text: "USUARIO_TELEFONO(e_mail, teléfono)\nPK (e_mail)\nFK (e_mail) → USUARIO(e_mail)",
      },
    ],
    correct: ["a", "b", "c"],
    explanation:
      "1:N → la PK del lado 1 (e_mail) viaja como FK al lado N (RECETA); no se crea tabla para el vínculo. Atributo multivaluado → tabla nueva con PK compuesta (e_mail + teléfono).",
  },
  {
    kind: "multi",
    id: "t17",
    topic: "Mapeo MER → MR",
    prompt:
      "Dado el DER mostrado, seleccione todas las alternativas (tablas) que forman parte de una conversión correcta al modelo relacional según Elmasri y Navathe.",
    der: {
      kind: "binary",
      left: {
        name: "RECETA",
        attrs: [
          { name: "id_receta", key: true },
          { name: "Nombre" },
          { name: "Descripción" },
          { name: "Dificultad" },
          { name: "Tiempo_estimado" },
          { name: "Porciones" },
          { name: "Fecha_publicacion" },
        ],
      },
      right: {
        name: "INGREDIENTE",
        attrs: [{ name: "id_ingrediente", key: true }, { name: "Nombre" }, { name: "Tipo" }, { name: "Unidad_Medida" }],
      },
      rel: { name: "UTILIZA", leftCard: "N", rightCard: "M", attrs: ["Cant"] },
    },
    options: [
      {
        id: "a",
        code: true,
        text: "RECETA(id_receta, Nombre, Descripción, Dificultad, Tiempo_estimado, Porciones, Fecha_publicacion)\nPK (id_receta)",
      },
      {
        id: "b",
        code: true,
        text: "UTILIZA(id_receta, id_ingrediente, Cant)\nPK (id_receta, id_ingrediente)\nFK (id_receta) → RECETA(id_receta)\nFK (id_ingrediente) → INGREDIENTE(id_ingrediente)",
      },
      { id: "c", code: true, text: "INGREDIENTE(id_ingrediente, Nombre, Tipo, Unidad_Medida, Cant)\nPK (id_ingrediente)" },
      {
        id: "d",
        code: true,
        text: "RECETA(id_receta, Nombre, Descripción, Dificultad, Tiempo_estimado, Porciones, Fecha_publicacion, id_ingrediente, Cant)\nPK (id_receta)\nFK (id_ingrediente) → INGREDIENTE(id_ingrediente)",
      },
      { id: "e", code: true, text: "INGREDIENTE(id_ingrediente, Nombre, Tipo, Unidad_Medida)\nPK (id_ingrediente)" },
      {
        id: "f",
        code: true,
        text: "UTILIZA(id_receta, id_ingrediente, Cant)\nPK (id_receta)\nFK (id_receta) → RECETA(id_receta)\nFK (id_ingrediente) → INGREDIENTE(id_ingrediente)",
      },
    ],
    correct: ["a", "b", "e"],
    explanation:
      "N:M → tabla nueva con las PK de ambas entidades como PK compuesta y FK, más los atributos del vínculo (Cant). Cant no pertenece a ninguna entidad.",
  },
  {
    kind: "multi",
    id: "t18",
    topic: "Mapeo MER → MR",
    prompt:
      "Dado el DER mostrado, seleccione todas las alternativas que representan una conversión correcta al modelo relacional según las estrategias estudiadas de Elmasri y Navathe. ATENCIÓN: cada alternativa representa una transformación completa y deben considerarse TODAS LAS TABLAS indicadas.",
    der: {
      kind: "genspec",
      parent: {
        name: "PERSONA",
        attrs: [
          { name: "DNI", key: true },
          { name: "Apellido_Nombre" },
          { name: "Dirección", composite: ["calle", "número"] },
        ],
      },
      children: [
        { name: "CLIENTE", attrs: [{ name: "CUIT" }, { name: "tipo_contribuyente" }, { name: "correo" }] },
        { name: "EMPLEADOS", attrs: [{ name: "legajo" }, { name: "cargo" }, { name: "teléfono" }] },
      ],
      constraint: "d",
      total: true,
    },
    options: [
      {
        id: "a",
        code: true,
        text: "PERSONA(DNI, Apellido_Nombre, calle, número)\nPK (DNI)\n\nCLIENTE(DNI, CUIT, tipo_contribuyente, correo)\nPK (DNI)\nFK (DNI) → PERSONA(DNI)\n\nEMPLEADOS(DNI, legajo, cargo, teléfono)\nPK (DNI)\nFK (DNI) → PERSONA(DNI)",
      },
      {
        id: "b",
        code: true,
        text: "CLIENTE(DNI, Apellido_Nombre, calle, número, CUIT, tipo_contribuyente, correo)\nPK (DNI)\n\nEMPLEADOS(DNI, Apellido_Nombre, calle, número, legajo, cargo, teléfono)\nPK (DNI)",
      },
      {
        id: "c",
        code: true,
        text: "PERSONA(DNI, Apellido_Nombre, calle, número, tipo_persona, CUIT, tipo_contribuyente, correo, legajo, cargo, teléfono)\nPK (DNI)\ntipo_persona: Cliente o Empleados",
      },
      {
        id: "d",
        code: true,
        text: "PERSONA(DNI, Apellido_Nombre, calle, número)\nPK (DNI)\n\nCLIENTE(CUIT, DNI, tipo_contribuyente, correo)\nPK (CUIT)\nFK (DNI) → PERSONA(DNI)\n\nEMPLEADOS(legajo, DNI, cargo, teléfono)\nPK (legajo)\nFK (DNI) → PERSONA(DNI)",
      },
      {
        id: "e",
        code: true,
        text: "PERSONA(DNI, Apellido_Nombre, calle, número, tipo_persona, CUIT, correo, legajo, cargo, teléfono)\nPK (DNI)\ntipo_persona: Cliente o Empleados",
      },
      {
        id: "f",
        code: true,
        text: "PERSONA(DNI, Apellido_Nombre, Dirección)\nPK (DNI)\n\nCLIENTE(DNI, CUIT, tipo_contribuyente, correo)\nPK (DNI)\nFK (DNI) → PERSONA(DNI)\n\nEMPLEADOS(DNI, legajo, cargo, teléfono)\nPK (DNI)\nFK (DNI) → PERSONA(DNI)",
      },
    ],
    correct: ["a", "b", "c"],
    explanation:
      "Gen/Esp: (a) superclase + subclases con la PK de la superclase; (b) solo subclases — válido porque la especialización es total; (c) una tabla con un atributo de tipo — válido porque es disjunta. (d) cambia la PK, (e) pierde tipo_contribuyente y (f) no descompone el atributo compuesto Dirección.",
  },
  {
    kind: "multi",
    id: "t19",
    topic: "Mapeo MER → MR",
    prompt:
      "Dado el DER mostrado, seleccione todas las alternativas (tablas) que forman parte de una conversión correcta al modelo relacional según Elmasri y Navathe.",
    der: {
      kind: "recursive",
      entity: {
        name: "RECETA",
        attrs: [
          { name: "id_receta", key: true },
          { name: "Nombre" },
          { name: "Descripción" },
          { name: "Dificultad" },
          { name: "Tiempo_estimado" },
          { name: "Porciones" },
          { name: "Fecha_publicacion" },
        ],
      },
      rel: { name: "VARIA", roles: ["original", "variante"], cards: ["1", "N"] },
    },
    options: [
      {
        id: "a",
        code: true,
        text: "RECETA(id_receta, Nombre, Descripción, Dificultad, Tiempo_estimado, Porciones, Fecha_publicacion, id_receta_original)\nPK (id_receta)\nFK (id_receta_original) → RECETA(id_receta)",
      },
      {
        id: "b",
        code: true,
        text: "RECETA(id_receta, Nombre, Descripción, Dificultad, Tiempo_estimado, Porciones, Fecha_publicacion)\nPK (id_receta)",
      },
      {
        id: "c",
        code: true,
        text: "VARIA(id_receta_original, id_receta_variante)\nPK (id_receta_original, id_receta_variante)\nFK (id_receta_original) → RECETA(id_receta)\nFK (id_receta_variante) → RECETA(id_receta)",
      },
      {
        id: "d",
        code: true,
        text: "RECETA(id_receta, Nombre, Descripción, Dificultad, Tiempo_estimado, Porciones, Fecha_publicacion, id_receta_variante)\nPK (id_receta)\nFK (id_receta_variante) → RECETA(id_receta)",
      },
      {
        id: "e",
        code: true,
        text: "VARIA(id_receta_variante, id_receta_original)\nPK (id_receta_variante)\nFK (id_receta_variante) → RECETA(id_receta)\nFK (id_receta_original) → RECETA(id_receta)",
      },
      {
        id: "f",
        code: true,
        text: "RECETA(id_receta, Nombre, Descripción, Dificultad, Tiempo_estimado, Porciones, Fecha_publicacion, id_receta_original)\nPK (id_receta, id_receta_original)\nFK (id_receta_original) → RECETA(id_receta)",
      },
    ],
    correct: ["a"],
    explanation:
      "Vínculo recursivo 1:N: es un 1:N sobre la misma tabla. Cada variante guarda la PK de su receta original como FK (id_receta_original). No hace falta tabla extra ni cambiar la PK.",
  },
  {
    kind: "multi",
    id: "t21",
    topic: "Mapeo MER → MR · Agregación",
    prompt:
      "Dado el DER mostrado, seleccione todas las alternativas (tablas) que forman parte de una conversión correcta al modelo relacional. Considere que PREPARACIÓN es una agregación del vínculo PREPARA entre COCINERO y RECETA.",
    der: {
      kind: "aggregation",
      name: "PREPARACIÓN",
      left: { name: "COCINERO", attrs: [{ name: "id_cocinero", key: true }, { name: "Nombre" }, { name: "Especialidad" }] },
      right: { name: "RECETA", attrs: [{ name: "id_receta", key: true }, { name: "Nombre" }, { name: "Dificultad" }] },
      inner: { name: "PREPARA", leftCard: "N", rightCard: "M", attrs: ["Tiempo"] },
      outer: { name: "CALIFICA", aggCard: "N", entityCard: "M", attrs: ["Puntaje"] },
      entity: { name: "USUARIO", attrs: [{ name: "e_mail", key: true }, { name: "Nombre" }] },
    },
    options: [
      {
        id: "a",
        code: true,
        text: "PREPARA(id_cocinero, id_receta, Tiempo)\nPK (id_cocinero, id_receta)\nFK (id_cocinero) → COCINERO(id_cocinero)\nFK (id_receta) → RECETA(id_receta)",
      },
      {
        id: "b",
        code: true,
        text: "CALIFICA(e_mail, id_cocinero, id_receta, Puntaje)\nPK (e_mail, id_cocinero, id_receta)\nFK (e_mail) → USUARIO(e_mail)\nFK (id_cocinero, id_receta) → PREPARA(id_cocinero, id_receta)",
      },
      {
        id: "c",
        code: true,
        text: "CALIFICA(e_mail, id_receta, Puntaje)\nPK (e_mail, id_receta)\nFK (e_mail) → USUARIO(e_mail)\nFK (id_receta) → RECETA(id_receta)",
      },
      { id: "d", code: true, text: "USUARIO(e_mail, Nombre)\nPK (e_mail)" },
      {
        id: "e",
        code: true,
        text: "PREPARA(id_cocinero, id_receta, Tiempo, e_mail, Puntaje)\nPK (id_cocinero, id_receta)\nFK (id_cocinero) → COCINERO(id_cocinero)\nFK (id_receta) → RECETA(id_receta)\nFK (e_mail) → USUARIO(e_mail)",
      },
      {
        id: "f",
        code: true,
        text: "CALIFICA(e_mail, id_cocinero, id_receta, Puntaje)\nPK (e_mail, id_cocinero, id_receta)\nFK (e_mail) → USUARIO(e_mail)\nFK (id_cocinero) → COCINERO(id_cocinero)\nFK (id_receta) → RECETA(id_receta)",
      },
    ],
    correct: ["a", "b", "d"],
    explanation:
      "Agregación (paso 9): una tabla por el vínculo DENTRO de la agregación (PREPARA, un N:M con la PK compuesta de ambas entidades más su atributo Tiempo) y otra por el vínculo FUERA de la agregación (CALIFICA). La PK de la agregación es la PK de PREPARA (id_cocinero, id_receta); por eso CALIFICA la recibe completa y la referencia como UNA FK compuesta a PREPARA. Así solo se puede calificar una preparación que realmente ocurrió. La opción f no tiene esa garantía: permitiría calificar a un cocinero con una receta que nunca preparó. La c pierde al cocinero, y la e mete un N:M dentro de otra tabla.",
  },
  {
    kind: "multi",
    id: "t20",
    topic: "Normalización",
    prompt:
      "En el proceso de normalización la condición de que todo atributo de la tabla tenga dependencia de la clave completa se refiere a",
    options: [
      { id: "a", text: "La 2da forma normal" },
      { id: "b", text: "La 3era forma normal" },
      { id: "c", text: "La 1era forma normal" },
    ],
    correct: ["a"],
    explanation:
      "1FN: dominios atómicos. 2FN: 1FN + dependencia de la clave primaria completa (sin dependencias parciales). 3FN: 2FN + sin dependencias transitivas.",
  },
]
