-- ABM de ejercicios: catálogo general + biblioteca de cada gimnasio.
-- Se ejecuta en cada arranque, así que todo tiene que poder repetirse sin romper nada.
ALTER TABLE ejercicios ADD COLUMN IF NOT EXISTS grupo_muscular VARCHAR(40);
ALTER TABLE ejercicios ADD COLUMN IF NOT EXISTS gimnasio_id INT REFERENCES gimnasios(id) ON DELETE CASCADE; -- NULL = general
ALTER TABLE ejercicios ADD COLUMN IF NOT EXISTS creado_por INT REFERENCES usuarios(id) ON DELETE SET NULL;
ALTER TABLE ejercicios ADD COLUMN IF NOT EXISTS activo BOOLEAN NOT NULL DEFAULT TRUE; -- baja lógica
ALTER TABLE ejercicios ADD COLUMN IF NOT EXISTS semilla VARCHAR(60) UNIQUE; -- identifica a los de ejemplo

-- Los cinco que ya traían los datos de ejemplo
UPDATE ejercicios SET semilla = v.semilla, grupo_muscular = v.grupo
FROM (VALUES
  (1, 'Press de banca', 'press-banca', 'Pecho'),
  (2, 'Dominadas', 'dominadas', 'Espalda'),
  (3, 'Sentadilla', 'sentadilla', 'Piernas'),
  (4, 'Press militar', 'press-militar', 'Hombros'),
  (5, 'Remo con barra', 'remo-barra', 'Espalda')
) AS v(id, nombre, semilla, grupo)
WHERE ejercicios.id = v.id AND ejercicios.nombre = v.nombre AND ejercicios.semilla IS NULL
  AND NOT EXISTS (SELECT 1 FROM ejercicios x WHERE x.semilla = v.semilla);

-- Catálogo general. Si el administrador edita o borra uno, no se vuelve a crear.
INSERT INTO ejercicios (semilla, nombre, grupo_muscular, musculos, equipamiento, dificultad, descripcion)
SELECT v.semilla, v.nombre, v.grupo, v.musculos, v.equipo, v.dificultad::dificultad_type, v.descripcion
FROM (VALUES
  ('press-banca', 'Press de banca', 'Pecho', 'Pectoral mayor, tríceps, hombro anterior', 'Barra y banco plano', 'media', 'Acostado en el banco, bajá la barra al pecho y empujala hasta estirar los brazos.'),
  ('press-inclinado', 'Press inclinado con mancuernas', 'Pecho', 'Pectoral superior, tríceps', 'Mancuernas y banco inclinado', 'media', 'Con el banco a unos 30°, empujá las mancuernas hacia arriba y bajalas controlando.'),
  ('aperturas', 'Aperturas con mancuernas', 'Pecho', 'Pectoral mayor', 'Mancuernas y banco', 'media', 'Abrí los brazos en arco con los codos apenas flexionados y volvé a juntarlos.'),
  ('flexiones', 'Flexiones de brazos', 'Pecho', 'Pectoral mayor, tríceps, core', 'Peso corporal', 'baja', 'Con el cuerpo en línea recta, bajá el pecho hasta cerca del piso y empujá.'),
  ('dominadas', 'Dominadas', 'Espalda', 'Dorsal ancho, bíceps', 'Barra de dominadas', 'alta', 'Colgado de la barra, subí hasta que la barbilla la pase y bajá controlando.'),
  ('remo-barra', 'Remo con barra', 'Espalda', 'Dorsal, espalda media, bíceps', 'Barra y discos', 'media', 'Con el torso inclinado y la espalda recta, llevá la barra hacia el abdomen.'),
  ('jalon-pecho', 'Jalón al pecho', 'Espalda', 'Dorsal ancho, bíceps', 'Polea alta', 'baja', 'Sentado, tirá la barra hacia la parte alta del pecho sin balancear el cuerpo.'),
  ('remo-mancuerna', 'Remo con mancuerna', 'Espalda', 'Dorsal, espalda media', 'Mancuerna y banco', 'baja', 'Apoyando una rodilla en el banco, llevá la mancuerna hacia la cadera.'),
  ('peso-muerto', 'Peso muerto', 'Espalda', 'Lumbares, glúteos, femorales', 'Barra y discos', 'alta', 'Con la espalda recta, levantá la barra del piso extendiendo cadera y rodillas.'),
  ('sentadilla', 'Sentadilla', 'Piernas', 'Cuádriceps, glúteos, core', 'Barra y soporte', 'media', 'Con la barra en los hombros, flexioná cadera y rodillas y volvé a subir.'),
  ('prensa', 'Prensa de piernas', 'Piernas', 'Cuádriceps, glúteos', 'Máquina de prensa', 'baja', 'Empujá la plataforma sin trabar las rodillas y bajá hasta los 90°.'),
  ('zancadas', 'Zancadas', 'Piernas', 'Cuádriceps, glúteos', 'Mancuernas', 'media', 'Dá un paso largo y bajá la rodilla de atrás hacia el piso; alterná las piernas.'),
  ('extension-cuadriceps', 'Extensión de cuádriceps', 'Piernas', 'Cuádriceps', 'Máquina de extensiones', 'baja', 'Sentado, estirá las rodillas y bajá lento.'),
  ('curl-femoral', 'Curl femoral', 'Piernas', 'Femorales', 'Máquina de curl femoral', 'baja', 'Flexioná las rodillas llevando los talones hacia los glúteos.'),
  ('gemelos', 'Elevación de talones', 'Piernas', 'Gemelos y sóleo', 'Máquina o mancuernas', 'baja', 'Subí en puntas de pie, sostené un segundo y bajá.'),
  ('hip-thrust', 'Hip thrust', 'Glúteos', 'Glúteo mayor, femorales', 'Barra y banco', 'media', 'Con la espalda alta en el banco, subí la cadera hasta alinear el tronco con los muslos.'),
  ('puente-gluteos', 'Puente de glúteos', 'Glúteos', 'Glúteo mayor', 'Peso corporal', 'baja', 'Acostado boca arriba, elevá la cadera apretando los glúteos.'),
  ('press-militar', 'Press militar', 'Hombros', 'Deltoides, tríceps', 'Barra y discos', 'media', 'De pie, empujá la barra desde los hombros hasta estirar los brazos.'),
  ('elevaciones-laterales', 'Elevaciones laterales', 'Hombros', 'Deltoides lateral', 'Mancuernas', 'baja', 'Subí los brazos hacia los costados hasta la altura de los hombros.'),
  ('pajaros', 'Pájaros', 'Hombros', 'Deltoides posterior', 'Mancuernas', 'baja', 'Con el torso inclinado, abrí los brazos hacia los costados.'),
  ('face-pull', 'Face pull', 'Hombros', 'Deltoides posterior, trapecio', 'Polea con soga', 'baja', 'Tirá la soga hacia la cara separando las manos, con los codos altos.'),
  ('curl-biceps', 'Curl de bíceps con barra', 'Brazos', 'Bíceps', 'Barra', 'baja', 'Con los codos pegados al cuerpo, subí la barra y bajá lento.'),
  ('curl-martillo', 'Curl martillo', 'Brazos', 'Bíceps, antebrazo', 'Mancuernas', 'baja', 'Subí las mancuernas con las palmas enfrentadas.'),
  ('triceps-polea', 'Extensión de tríceps en polea', 'Brazos', 'Tríceps', 'Polea alta', 'baja', 'Con los codos quietos, estirá los brazos hacia abajo.'),
  ('fondos', 'Fondos en paralelas', 'Brazos', 'Tríceps, pectoral', 'Paralelas', 'alta', 'Bajá flexionando los codos hasta los 90° y empujá hasta arriba.'),
  ('plancha', 'Plancha', 'Core', 'Abdomen y lumbares', 'Peso corporal', 'baja', 'Apoyado en antebrazos y puntas de pie, mantené el cuerpo recto.'),
  ('crunch', 'Abdominales (crunch)', 'Core', 'Recto abdominal', 'Colchoneta', 'baja', 'Boca arriba, despegá los hombros del piso acercando el pecho a las rodillas.'),
  ('elevacion-piernas', 'Elevación de piernas', 'Core', 'Abdomen inferior, flexores de cadera', 'Colchoneta o barra', 'media', 'Subí las piernas estiradas sin despegar la zona lumbar y bajalas lento.'),
  ('giro-ruso', 'Giro ruso', 'Core', 'Oblicuos', 'Disco o peso corporal', 'media', 'Sentado con el torso inclinado, girá llevando las manos de un lado al otro.'),
  ('cinta', 'Caminata o trote en cinta', 'Cardio', 'Piernas, sistema cardiovascular', 'Cinta', 'baja', 'Mantené un ritmo que te permita respirar con control.'),
  ('bicicleta', 'Bicicleta fija', 'Cardio', 'Piernas, sistema cardiovascular', 'Bicicleta fija', 'baja', 'Pedaleá a ritmo constante o alternando intervalos.'),
  ('soga', 'Saltar la soga', 'Cardio', 'Gemelos, sistema cardiovascular', 'Soga', 'media', 'Saltá con las puntas de los pies girando la soga con las muñecas.'),
  ('burpees', 'Burpees', 'Cuerpo completo', 'Piernas, pecho, core', 'Peso corporal', 'alta', 'Agachate, llevá los pies atrás, hacé una flexión, volvé y saltá.'),
  ('swing-kettlebell', 'Swing con pesa rusa', 'Cuerpo completo', 'Glúteos, femorales, espalda', 'Pesa rusa', 'media', 'Impulsá la pesa hasta la altura del pecho con un golpe de cadera.')
) AS v(semilla, nombre, grupo, musculos, equipo, dificultad, descripcion)
ON CONFLICT (semilla) DO NOTHING;
