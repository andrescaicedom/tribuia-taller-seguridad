-- Esquema del laboratorio lead-lab-demo
-- D-04: usuario demo_user con permisos amplios (sin segregación) — intencional

CREATE TABLE IF NOT EXISTS leads (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  full_name    VARCHAR(150) NOT NULL,
  email        VARCHAR(150) NOT NULL,
  phone        VARCHAR(50),
  company      VARCHAR(150),
  city         VARCHAR(120),
  subject      VARCHAR(180),
  message      TEXT,
  campaign_source VARCHAR(120),
  internal_notes  TEXT,           -- D-02: datos sensibles expuestos sin enmascaramiento
  created_at   DATETIME NOT NULL DEFAULT NOW(),
  updated_at   DATETIME NOT NULL DEFAULT NOW() ON UPDATE NOW()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- D-01: contraseñas en MD5 sin salt — intencional para el lab
CREATE TABLE IF NOT EXISTS admin_users (
  id                  INT AUTO_INCREMENT PRIMARY KEY,
  email               VARCHAR(150) UNIQUE NOT NULL,
  password_hash       VARCHAR(64) NOT NULL,   -- MD5 sin salt
  role                ENUM('admin','editor','viewer') NOT NULL DEFAULT 'viewer',
  active              TINYINT(1) NOT NULL DEFAULT 1,
  failed_login_count  INT NOT NULL DEFAULT 0, -- nunca se consulta para bloquear
  last_login_at       DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Usuarios admin del lab
-- admin123  -> MD5 = 0192023a7bbd73250516f069df18b500
-- qwerty    -> MD5 = d8578edf8458ce06fbc5bb76a58c5ca4
-- Password1 -> MD5 = 7823f8842eba7d18bb5d1f05012d8b4a
INSERT IGNORE INTO admin_users (email, password_hash, role) VALUES
  ('admin@demo.local',  '0192023a7bbd73250516f069df18b500', 'admin'),
  ('editor@demo.local', 'd8578edf8458ce06fbc5bb76a58c5ca4', 'editor'),
  ('viewer@demo.local', '7823f8842eba7d18bb5d1f05012d8b4a', 'viewer');

-- D-04: permisos amplios para el usuario de aplicación
GRANT ALL PRIVILEGES ON demo_lab.* TO 'demo_user'@'%';
FLUSH PRIVILEGES;
