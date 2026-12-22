-- Jalankan sekali di Neon (SQL Editor): tempel semua -> Run
CREATE TABLE IF NOT EXISTS kegiatan (
  id serial PRIMARY KEY, nama text NOT NULL UNIQUE, tag_kelas text NOT NULL,
  tag_label text NOT NULL, waktu text NOT NULL DEFAULT '', urut int NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS foto (
  id serial PRIMARY KEY, kegiatan_id int NOT NULL REFERENCES kegiatan(id),
  semester smallint NOT NULL CHECK (semester IN (1,2)), kunci text NOT NULL UNIQUE,
  dibuat timestamptz NOT NULL DEFAULT now());
INSERT INTO kegiatan(nama,tag_kelas,tag_label,waktu,urut) VALUES
('Kajian Kitab','masjid','Kemakmuran Masjid','Pekanan',0),
('Rapat Urusan','koordinasi','Koordinasi','Pekanan',1),
('Rapat Dengan BSO DARUH','koordinasi','Koordinasi','2 Pekanan',2),
('Liqo Murabbi','koordinasi','Koordinasi','Bulanan',3),
('Pelaksanaan Halaqah Tarbawiyah','halaqah','Halaqah','Pekanan',4),
('Dauroh Bulanan Santri (Per Level)','dauroh','Dauroh','Bulanan',5),
('Mabit Halaqah Tarbawiyah Per Marhalah','dauroh','Dauroh','Bulanan',6),
('Maulid Nabi','phbi','Peringatan Hari Besar Islam (PHBI)','Tahunan',7),
('Pendampingan & Pengawasan Santri Di Masjid','masjid','Kemakmuran Masjid','Harian',8),
('Pembacaan surat al kahfi','masjid','Kemakmuran Masjid','Pekanan',9),
('Qiyamul Lail','masjid','Kemakmuran Masjid','Insidental',10)
ON CONFLICT (nama) DO NOTHING;
