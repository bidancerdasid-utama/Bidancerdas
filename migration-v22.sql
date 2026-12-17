CREATE TABLE IF NOT EXISTS member_promil (
 member BIGINT UNSIGNED NOT NULL,
 entry_key VARCHAR(40) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
 payload JSON NOT NULL,
 revision CHAR(32) CHARACTER SET ascii NOT NULL,
 PRIMARY KEY(member,entry_key),
 FOREIGN KEY(member) REFERENCES members(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
