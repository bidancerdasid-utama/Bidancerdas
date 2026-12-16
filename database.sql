-- Install only in a fresh database for one brand. Times in UTC.
CREATE TABLE members (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 login VARCHAR(190) CHARACTER SET ascii COLLATE ascii_bin NOT NULL UNIQUE,
 password_hash VARCHAR(255) NOT NULL,
 temporary_until DATETIME NULL,
 version INT NOT NULL DEFAULT 1,
 paid_until DATETIME NULL
) ENGINE=InnoDB;
CREATE TABLE history (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 member BIGINT UNSIGNED NOT NULL,
 kind ENUM('hpl','gizi','kontraksi','imunisasi','baca') NOT NULL,
 payload JSON NOT NULL,
 created DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 INDEX(member,kind,id), FOREIGN KEY(member) REFERENCES members(id)
) ENGINE=InnoDB;
CREATE TABLE payments (
 provider VARCHAR(12) NOT NULL,
 reference_id VARCHAR(120) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
 member BIGINT UNSIGNED NOT NULL, amount INT NOT NULL,
 created DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 PRIMARY KEY(provider,reference_id), FOREIGN KEY(member) REFERENCES members(id)
) ENGINE=InnoDB;
CREATE TABLE outbox (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 member BIGINT UNSIGNED NOT NULL, version INT NULL,
 channel ENUM('mail','wa') NOT NULL, sealed BLOB NOT NULL,
 attempts INT DEFAULT 0, retry_at DATETIME DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(member) REFERENCES members(id)
) ENGINE=InnoDB;
CREATE TABLE limits_ip (
 bucket CHAR(64) PRIMARY KEY, hits INT NOT NULL, expires DATETIME NOT NULL
) ENGINE=InnoDB;
