-- All tables are prefixed sg_ and additive: no existing table is altered here.
CREATE TABLE IF NOT EXISTS sg_settings (
  k VARCHAR(64) NOT NULL PRIMARY KEY,
  v TEXT NOT NULL,
  updated_at DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS sg_projects (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(120) NOT NULL,
  title VARCHAR(200) NOT NULL,
  client_name VARCHAR(200) NOT NULL DEFAULT '',
  category ENUM('Commercial','Residential','Healthcare','Special Projects') NOT NULL,
  location VARCHAR(200) NOT NULL DEFAULT '',
  summary TEXT NOT NULL,
  client_requirement TEXT NOT NULL,
  sg_solution TEXT NOT NULL,
  result TEXT NOT NULL,
  highlights TEXT NOT NULL,
  testimonial TEXT NULL,
  seo_title VARCHAR(200) NOT NULL DEFAULT '',
  seo_description VARCHAR(320) NOT NULL DEFAULT '',
  internal_note VARCHAR(500) NOT NULL DEFAULT '',
  status ENUM('draft','published') NOT NULL DEFAULT 'draft',
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  sort_order INT NOT NULL DEFAULT 0,
  import_key VARCHAR(160) NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  UNIQUE KEY uq_sg_projects_slug (slug),
  UNIQUE KEY uq_sg_projects_import (import_key),
  KEY ix_sg_projects_public (status, sort_order, id),
  KEY ix_sg_projects_order (sort_order, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS sg_project_media (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  project_id INT UNSIGNED NOT NULL,
  kind ENUM('image','video') NOT NULL,
  role ENUM('gallery','cover','clear','private') NOT NULL DEFAULT 'gallery',
  url VARCHAR(255) NOT NULL,
  alt VARCHAR(255) NOT NULL DEFAULT '',
  width INT UNSIGNED NULL,
  height INT UNSIGNED NULL,
  bytes BIGINT UNSIGNED NOT NULL DEFAULT 0,
  content_sha256 CHAR(64) NOT NULL,
  import_key VARCHAR(160) NULL,
  sort_order INT NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL,
  UNIQUE KEY uq_sg_media_content (project_id, content_sha256, role),
  UNIQUE KEY uq_sg_media_import (import_key),
  KEY ix_sg_media_order (project_id, sort_order, id),
  KEY ix_sg_media_url (url),
  CONSTRAINT fk_sg_media_project FOREIGN KEY (project_id) REFERENCES sg_projects (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS sg_slug_redirects (
  old_slug VARCHAR(120) NOT NULL PRIMARY KEY,
  project_id INT UNSIGNED NOT NULL,
  created_at DATETIME NOT NULL,
  KEY ix_sg_redirect_project (project_id),
  CONSTRAINT fk_sg_redirect_project FOREIGN KEY (project_id) REFERENCES sg_projects (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS sg_admin_state (
  admin_id VARCHAR(64) NOT NULL PRIMARY KEY,
  must_change_password TINYINT(1) NOT NULL DEFAULT 0,
  password_changed_at DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS sg_sessions (
  token_hash CHAR(64) NOT NULL PRIMARY KEY,
  admin_id VARCHAR(64) NOT NULL,
  created_at DATETIME NOT NULL,
  last_seen_at DATETIME NOT NULL,
  expires_at DATETIME NOT NULL,
  KEY ix_sg_sessions_admin (admin_id),
  KEY ix_sg_sessions_expiry (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS sg_login_attempts (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  bucket CHAR(64) NOT NULL,
  created_at DATETIME NOT NULL,
  KEY ix_sg_attempts_bucket (bucket, created_at),
  KEY ix_sg_attempts_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS sg_audit_log (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  admin_id VARCHAR(64) NULL,
  action VARCHAR(64) NOT NULL,
  target VARCHAR(160) NOT NULL DEFAULT '',
  created_at DATETIME NOT NULL,
  KEY ix_sg_audit_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
