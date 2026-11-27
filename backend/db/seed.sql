INSERT INTO usuarios (nombre, apellido, email, telefono, rol, estado)
VALUES
    ('Andrea', 'Mendoza', 'andrea.admin@gymmanager.test', '555-0100', 'administrador', 'activo'),
    ('Carlos', 'Ramirez', 'carlos.ramirez@gymmanager.test', '555-0101', 'cliente', 'activo'),
    ('Lucia', 'Fernandez', 'lucia.fernandez@gymmanager.test', '555-0102', 'cliente', 'activo'),
    ('Mateo', 'Lopez', 'mateo.lopez@gymmanager.test', '555-0103', 'cliente', 'activo'),
    ('Sofia', 'Torres', 'sofia.torres@gymmanager.test', '555-0104', 'cliente', 'inactivo')
ON CONFLICT (email) DO NOTHING;

INSERT INTO planes (nombre, descripcion, precio, duracion_dias)
VALUES
    ('Basico', 'Acceso a la sala de musculacion en horario regular.', 29.99, 30),
    ('Trimestral', 'Acceso completo durante tres meses.', 79.99, 90),
    ('Anual', 'Acceso completo durante doce meses.', 279.99, 365)
ON CONFLICT (nombre) DO NOTHING;

INSERT INTO ejercicios (nombre, grupo_muscular, descripcion)
VALUES
    ('Sentadilla con barra', 'Piernas', 'Sentadilla controlada con barra sobre los hombros.'),
    ('Press de banca', 'Pecho', 'Empuje horizontal con barra desde un banco plano.'),
    ('Remo con mancuerna', 'Espalda', 'Remo unilateral con mancuerna y espalda neutra.'),
    ('Peso muerto rumano', 'Piernas', 'Bisagra de cadera con barra y rodillas ligeramente flexionadas.'),
    ('Plancha', 'Abdominales', 'Mantener el cuerpo alineado apoyado sobre antebrazos.')
ON CONFLICT (nombre) DO NOTHING;

INSERT INTO membresias (usuario_id, plan_id, fecha_inicio, fecha_fin, estado)
SELECT u.id, p.id, CURRENT_DATE - 10, CURRENT_DATE + 20, 'Activa'
FROM usuarios u CROSS JOIN planes p
WHERE u.email = 'carlos.ramirez@gymmanager.test' AND p.nombre = 'Basico'
  AND NOT EXISTS (
      SELECT 1 FROM membresias m WHERE m.usuario_id = u.id AND m.plan_id = p.id
  );

INSERT INTO membresias (usuario_id, plan_id, fecha_inicio, fecha_fin, estado)
SELECT u.id, p.id, CURRENT_DATE - 83, CURRENT_DATE + 7, 'Proxima a vencer'
FROM usuarios u CROSS JOIN planes p
WHERE u.email = 'lucia.fernandez@gymmanager.test' AND p.nombre = 'Trimestral'
  AND NOT EXISTS (
      SELECT 1 FROM membresias m WHERE m.usuario_id = u.id AND m.plan_id = p.id
  );

INSERT INTO membresias (usuario_id, plan_id, fecha_inicio, fecha_fin, estado)
SELECT u.id, p.id, CURRENT_DATE - 400, CURRENT_DATE - 35, 'Vencida'
FROM usuarios u CROSS JOIN planes p
WHERE u.email = 'mateo.lopez@gymmanager.test' AND p.nombre = 'Anual'
  AND NOT EXISTS (
      SELECT 1 FROM membresias m WHERE m.usuario_id = u.id AND m.plan_id = p.id
  );

INSERT INTO rutinas (usuario_id, nombre, descripcion)
SELECT u.id, 'Iniciacion de cuerpo completo', 'Rutina base para trabajar los principales grupos musculares.'
FROM usuarios u
WHERE u.email = 'carlos.ramirez@gymmanager.test'
  AND NOT EXISTS (SELECT 1 FROM rutinas r WHERE r.nombre = 'Iniciacion de cuerpo completo');

INSERT INTO rutina_ejercicios (rutina_id, ejercicio_id, series, repeticiones, orden)
SELECT r.id, e.id, x.series, x.repeticiones, x.orden
FROM (VALUES
    ('Sentadilla con barra', 3, 10, 1),
    ('Press de banca', 3, 10, 2),
    ('Remo con mancuerna', 3, 12, 3),
    ('Plancha', 3, 30, 4)
) AS x(nombre_ejercicio, series, repeticiones, orden)
JOIN ejercicios e ON e.nombre = x.nombre_ejercicio
JOIN rutinas r ON r.nombre = 'Iniciacion de cuerpo completo'
ON CONFLICT (rutina_id, ejercicio_id) DO NOTHING;

INSERT INTO asistencias (usuario_id, fecha_hora)
SELECT u.id, NOW() - x.anticipacion
FROM usuarios u
CROSS JOIN (VALUES
    (INTERVAL '2 hours'),
    (INTERVAL '1 day'),
    (INTERVAL '3 days')
) AS x(anticipacion)
WHERE u.email = 'carlos.ramirez@gymmanager.test'
  AND NOT EXISTS (
      SELECT 1 FROM asistencias a
      WHERE a.usuario_id = u.id AND a.fecha_hora >= NOW() - INTERVAL '3 days'
  );

INSERT INTO asistencias (usuario_id, fecha_hora)
SELECT u.id, NOW() - INTERVAL '5 hours'
FROM usuarios u
WHERE u.email = 'lucia.fernandez@gymmanager.test'
  AND NOT EXISTS (
      SELECT 1 FROM asistencias a
      WHERE a.usuario_id = u.id AND a.fecha_hora >= NOW() - INTERVAL '1 day'
  );
