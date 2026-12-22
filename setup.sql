-- Jalankan sekali di Neon: SQL Editor -> tempel semua -> Run
CREATE TABLE IF NOT EXISTS kelas_total (kelas smallint PRIMARY KEY, total int NOT NULL);
INSERT INTO kelas_total VALUES (7,104),(8,103),(9,100),(10,386),(11,326),(12,382) ON CONFLICT DO NOTHING;
CREATE TABLE IF NOT EXISTS kajian_pekan (
  id serial PRIMARY KEY, semester smallint NOT NULL CHECK (semester IN (1,2)),
  mulai date NOT NULL, label text NOT NULL, keseluruhan smallint);
CREATE TABLE IF NOT EXISTS kajian_nilai (
  pekan_id int NOT NULL REFERENCES kajian_pekan(id) ON DELETE CASCADE, kelas smallint NOT NULL,
  status text NOT NULL CHECK (status IN ('hadir','libur','menunggu')),
  persen smallint, hadir int, total int, PRIMARY KEY (pekan_id, kelas));
-- Data lama dari index.html (hanya dimasukkan bila tabel masih kosong)
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM kajian_pekan) THEN
INSERT INTO kajian_pekan(semester,mulai,label,keseluruhan) VALUES (1,'2026-07-13','Pekan 3-7 Agustus 2026',89);
INSERT INTO kajian_nilai(pekan_id,kelas,status,persen) VALUES (lastval(),7,'hadir',85),(lastval(),8,'hadir',90),(lastval(),9,'hadir',78),(lastval(),10,'hadir',88),(lastval(),11,'hadir',91),(lastval(),12,'hadir',93);
INSERT INTO kajian_pekan(semester,mulai,label,keseluruhan) VALUES (1,'2026-07-20','Pekan 20-24 Juli 2026',75);
INSERT INTO kajian_nilai(pekan_id,kelas,status,persen) VALUES (lastval(),7,'hadir',99),(lastval(),8,'hadir',96),(lastval(),9,'hadir',84),(lastval(),10,'hadir',93),(lastval(),11,'hadir',92),(lastval(),12,'hadir',30);
INSERT INTO kajian_pekan(semester,mulai,label,keseluruhan) VALUES (1,'2026-07-27','Pekan 27-31 Juli 2026',58);
INSERT INTO kajian_nilai(pekan_id,kelas,status,persen) VALUES (lastval(),7,'hadir',64),(lastval(),8,'hadir',75),(lastval(),9,'hadir',74),(lastval(),10,'hadir',87),(lastval(),11,'hadir',43),(lastval(),12,'hadir',32);
INSERT INTO kajian_pekan(semester,mulai,label,keseluruhan) VALUES (1,'2026-08-03','Pekan 3-7 Agustus 2026',42);
INSERT INTO kajian_nilai(pekan_id,kelas,status,persen) VALUES (lastval(),7,'hadir',84),(lastval(),8,'hadir',53),(lastval(),9,'libur',NULL),(lastval(),10,'hadir',49),(lastval(),11,'hadir',30),(lastval(),12,'hadir',30);
INSERT INTO kajian_pekan(semester,mulai,label,keseluruhan) VALUES (1,'2026-08-10','Pekan 10-14 Agustus 2026',59);
INSERT INTO kajian_nilai(pekan_id,kelas,status,persen) VALUES (lastval(),7,'hadir',84),(lastval(),8,'hadir',66),(lastval(),9,'hadir',55),(lastval(),10,'hadir',77),(lastval(),11,'hadir',37),(lastval(),12,'hadir',51);
INSERT INTO kajian_pekan(semester,mulai,label,keseluruhan) VALUES (1,'2026-08-17','Pekan 17-21 Agustus 2026',55);
INSERT INTO kajian_nilai(pekan_id,kelas,status,persen) VALUES (lastval(),7,'hadir',96),(lastval(),8,'hadir',90),(lastval(),9,'hadir',66),(lastval(),10,'hadir',50),(lastval(),11,'hadir',33),(lastval(),12,'libur',NULL);
INSERT INTO kajian_pekan(semester,mulai,label,keseluruhan) VALUES (1,'2026-08-24','Pekan 24-28 Agustus 2026',60);
INSERT INTO kajian_nilai(pekan_id,kelas,status,persen) VALUES (lastval(),7,'hadir',95),(lastval(),8,'hadir',86),(lastval(),9,'hadir',68),(lastval(),10,'hadir',66),(lastval(),11,'libur',NULL),(lastval(),12,'hadir',36);
INSERT INTO kajian_pekan(semester,mulai,label,keseluruhan) VALUES (1,'2026-08-31','Pekan 31 Agustus - 4 September 2026',48);
INSERT INTO kajian_nilai(pekan_id,kelas,status,persen) VALUES (lastval(),7,'hadir',89),(lastval(),8,'hadir',94),(lastval(),9,'hadir',55),(lastval(),10,'hadir',49),(lastval(),11,'hadir',25),(lastval(),12,'hadir',41);
INSERT INTO kajian_pekan(semester,mulai,label,keseluruhan) VALUES (1,'2026-09-07','Pekan 7-11 September 2026',50);
INSERT INTO kajian_nilai(pekan_id,kelas,status,persen) VALUES (lastval(),7,'hadir',93),(lastval(),8,'hadir',85),(lastval(),9,'hadir',54),(lastval(),10,'hadir',66),(lastval(),11,'hadir',23),(lastval(),12,'hadir',36);
INSERT INTO kajian_pekan(semester,mulai,label,keseluruhan) VALUES (1,'2026-09-14','Pekan 14-18 September 2026',49);
INSERT INTO kajian_nilai(pekan_id,kelas,status,persen) VALUES (lastval(),7,'hadir',86),(lastval(),8,'hadir',60),(lastval(),9,'hadir',20),(lastval(),10,'hadir',66),(lastval(),11,'hadir',30),(lastval(),12,'hadir',34);
INSERT INTO kajian_pekan(semester,mulai,label,keseluruhan) VALUES (1,'2026-10-05','Pekan 5-9 Oktober 2026',18);
INSERT INTO kajian_nilai(pekan_id,kelas,status,persen) VALUES (lastval(),7,'libur',NULL),(lastval(),8,'libur',NULL),(lastval(),9,'libur',NULL),(lastval(),10,'libur',NULL),(lastval(),11,'libur',NULL),(lastval(),12,'hadir',18);
INSERT INTO kajian_pekan(semester,mulai,label,keseluruhan) VALUES (1,'2026-10-12','Pekan 12-16 Oktober 2026',50);
INSERT INTO kajian_nilai(pekan_id,kelas,status,persen) VALUES (lastval(),7,'hadir',90),(lastval(),8,'hadir',68),(lastval(),9,'hadir',58),(lastval(),10,'hadir',42),(lastval(),11,'hadir',17),(lastval(),12,'hadir',24);
INSERT INTO kajian_pekan(semester,mulai,label,keseluruhan) VALUES (1,'2026-10-26','Pekan 26-30 Oktober 2026',59);
INSERT INTO kajian_nilai(pekan_id,kelas,status,persen) VALUES (lastval(),7,'hadir',89),(lastval(),8,'hadir',85),(lastval(),9,'hadir',46),(lastval(),10,'hadir',58),(lastval(),11,'hadir',19),(lastval(),12,'libur',NULL);
INSERT INTO kajian_pekan(semester,mulai,label,keseluruhan) VALUES (1,'2026-11-02','Pekan 2-6 November 2026',29);
INSERT INTO kajian_nilai(pekan_id,kelas,status,persen) VALUES (lastval(),7,'libur',NULL),(lastval(),8,'libur',NULL),(lastval(),9,'libur',NULL),(lastval(),10,'hadir',49),(lastval(),11,'hadir',19),(lastval(),12,'hadir',20);
INSERT INTO kajian_pekan(semester,mulai,label,keseluruhan) VALUES (1,'2026-11-09','Pekan 9-13 November 2026',32);
INSERT INTO kajian_nilai(pekan_id,kelas,status,persen) VALUES (lastval(),7,'libur',NULL),(lastval(),8,'hadir',40),(lastval(),9,'hadir',51),(lastval(),10,'hadir',33),(lastval(),11,'hadir',16),(lastval(),12,'hadir',20);
INSERT INTO kajian_pekan(semester,mulai,label,keseluruhan) VALUES (1,'2026-11-16','Pekan 16-20 November 2026',47);
INSERT INTO kajian_nilai(pekan_id,kelas,status,persen) VALUES (lastval(),7,'hadir',90),(lastval(),8,'hadir',81),(lastval(),9,'hadir',42),(lastval(),10,'hadir',38),(lastval(),11,'hadir',13),(lastval(),12,'hadir',17);
INSERT INTO kajian_pekan(semester,mulai,label,keseluruhan) VALUES (1,'2026-11-23','Pekan 23-27 November 2026',53);
INSERT INTO kajian_nilai(pekan_id,kelas,status,persen) VALUES (lastval(),7,'hadir',92),(lastval(),8,'hadir',76),(lastval(),9,'hadir',56),(lastval(),10,'hadir',33),(lastval(),11,'hadir',9),(lastval(),12,'libur',NULL);
END IF; END $$;
