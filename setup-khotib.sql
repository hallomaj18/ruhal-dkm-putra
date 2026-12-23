-- Jalankan sekali di Neon (SQL Editor): tempel semua -> Run
CREATE TABLE IF NOT EXISTS khotib (
  id serial PRIMARY KEY, nama text NOT NULL, asal text NOT NULL DEFAULT '',
  bio text NOT NULL DEFAULT '', foto text);
CREATE TABLE IF NOT EXISTS jadwal_jumat (
  tanggal date PRIMARY KEY, khotib_id int NOT NULL REFERENCES khotib(id) ON DELETE CASCADE);
