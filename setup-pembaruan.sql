-- Jalankan sekali di Neon (SQL Editor): tempel semua -> Run
CREATE TABLE IF NOT EXISTS pembaruan (
  id serial PRIMARY KEY, tanggal date NOT NULL, kategori text NOT NULL, isi text NOT NULL,
  dibuat timestamptz NOT NULL DEFAULT now());
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pembaruan) THEN
INSERT INTO pembaruan(tanggal,kategori,isi) VALUES ('2026-11-24','Galeri','Foto baru di dokumentasi Kajian Kitab');
INSERT INTO pembaruan(tanggal,kategori,isi) VALUES ('2026-11-24','Kehadiran','Rekap kehadiran Kajian Kitab Pekan 23-27 November 2026');
INSERT INTO pembaruan(tanggal,kategori,isi) VALUES ('2026-11-25','Galeri','2 foto baru di dokumentasi Kajian Kitab');
INSERT INTO pembaruan(tanggal,kategori,isi) VALUES ('2026-11-25','Kehadiran','Rekap kehadiran Kajian Kitab Pekan 23-27 November 2026 diperbarui (Kelas 11)');
INSERT INTO pembaruan(tanggal,kategori,isi) VALUES ('2026-11-30','Kehadiran','Rekap kehadiran Halaqah Bulan November Pekan ke-4 (Jum''at, 27 November 2026) ditambahkan');
INSERT INTO pembaruan(tanggal,kategori,isi) VALUES ('2026-11-30','Galeri','3 foto baru di dokumentasi Kajian Kitab');
INSERT INTO pembaruan(tanggal,kategori,isi) VALUES ('2026-11-30','Kehadiran','Rekap kehadiran Kajian Kitab Pekan 23-27 November 2026 diperbarui (Kelas 9, 10, & 12)');
INSERT INTO pembaruan(tanggal,kategori,isi) VALUES ('2026-11-30','Website','Tab Kehadiran dan Galeri Kegiatan sekarang dipisah per Semester 1 (Ganjil) dan Semester 2 (Genap)');
END IF; END $$;
