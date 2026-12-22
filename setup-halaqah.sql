-- Jalankan sekali di Neon (SQL Editor): tempel semua -> Run
CREATE TABLE IF NOT EXISTS halaqah_pekan (
  id serial PRIMARY KEY, semester smallint NOT NULL CHECK (semester IN (1,2)),
  tanggal date NOT NULL, label text NOT NULL);
CREATE TABLE IF NOT EXISTS halaqah_nilai (
  pekan_id int NOT NULL REFERENCES halaqah_pekan(id) ON DELETE CASCADE, kelas smallint NOT NULL,
  murabbi text NOT NULL, santri text NOT NULL, PRIMARY KEY (pekan_id, kelas));
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM halaqah_pekan) THEN
INSERT INTO halaqah_pekan(semester,tanggal,label) VALUES (1,'2026-07-17','Bulan Juli Pekan ke-3 (Jum''at, 17 Juli 2026)');
INSERT INTO halaqah_nilai(pekan_id,kelas,murabbi,santri) VALUES (lastval(),9,'92%','80%'),(lastval(),10,'87%','81%'),(lastval(),11,'97%','92%'),(lastval(),12,'77%','62%');
INSERT INTO halaqah_pekan(semester,tanggal,label) VALUES (1,'2026-07-24','Bulan Juli Pekan ke-4 (Jum''at, 24 Juli 2026)');
INSERT INTO halaqah_nilai(pekan_id,kelas,murabbi,santri) VALUES (lastval(),9,'100%','93%'),(lastval(),10,'85%','80%'),(lastval(),11,'94%','86%'),(lastval(),12,'80%','51%');
INSERT INTO halaqah_pekan(semester,tanggal,label) VALUES (1,'2026-07-31','Bulan Juli Pekan ke-5 (Jum''at, 31 Juli 2026)');
INSERT INTO halaqah_nilai(pekan_id,kelas,murabbi,santri) VALUES (lastval(),7,'50%','49%'),(lastval(),8,'75%','72%'),(lastval(),9,'92%','87%'),(lastval(),10,'97%','88%'),(lastval(),11,'91%','76%'),(lastval(),12,'92%','64%');
INSERT INTO halaqah_pekan(semester,tanggal,label) VALUES (1,'2026-08-07','Bulan Agustus Pekan ke-1 (Jum''at, 07 Agustus 2026)');
INSERT INTO halaqah_nilai(pekan_id,kelas,murabbi,santri) VALUES (lastval(),7,'17%','14%'),(lastval(),8,'33%','28%'),(lastval(),9,'100%','96%'),(lastval(),10,'95%','84%'),(lastval(),11,'94%','81%'),(lastval(),12,'72%','56%');
INSERT INTO halaqah_pekan(semester,tanggal,label) VALUES (1,'2026-08-14','Bulan Agustus Pekan ke-2 (Jum''at, 14 Agustus 2026)');
INSERT INTO halaqah_nilai(pekan_id,kelas,murabbi,santri) VALUES (lastval(),7,'33%','30%'),(lastval(),8,'17%','15%'),(lastval(),9,'100%','91%'),(lastval(),10,'56%','46%'),(lastval(),11,'49%','25%'),(lastval(),12,'80%','44%');
INSERT INTO halaqah_pekan(semester,tanggal,label) VALUES (1,'2026-08-21','Bulan Agustus Pekan ke-3 (Jum''at, 21 Agustus 2026)');
INSERT INTO halaqah_nilai(pekan_id,kelas,murabbi,santri) VALUES (lastval(),7,'58%','59%'),(lastval(),8,'42%','42%'),(lastval(),9,'75%','65%'),(lastval(),10,'54%','50%'),(lastval(),11,'100%','73%'),(lastval(),12,'80%','55%');
INSERT INTO halaqah_pekan(semester,tanggal,label) VALUES (1,'2026-09-04','Bulan September Pekan ke-1 (Jum''at, 4 September 2026)');
INSERT INTO halaqah_nilai(pekan_id,kelas,murabbi,santri) VALUES (lastval(),7,'42%','32%'),(lastval(),8,'17%','16%'),(lastval(),9,'92%','86%'),(lastval(),10,'90%','77%'),(lastval(),11,'89%','70%'),(lastval(),12,'82%','51%');
INSERT INTO halaqah_pekan(semester,tanggal,label) VALUES (1,'2026-09-18','Bulan September Pekan ke-3 (Jum''at, 18 September 2026)');
INSERT INTO halaqah_nilai(pekan_id,kelas,murabbi,santri) VALUES (lastval(),7,'50%','48%'),(lastval(),8,'42%','40%'),(lastval(),9,'100%','87%'),(lastval(),10,'54%','52%'),(lastval(),11,'94%','68%'),(lastval(),12,'67%','43%');
INSERT INTO halaqah_pekan(semester,tanggal,label) VALUES (1,'2026-09-25','Bulan September Pekan ke-4 (Jum''at, 25 September 2026)');
INSERT INTO halaqah_nilai(pekan_id,kelas,murabbi,santri) VALUES (lastval(),7,'25%','19%'),(lastval(),8,'33%','27%'),(lastval(),9,'75%','57%'),(lastval(),10,'77%','48%'),(lastval(),11,'100%','52%'),(lastval(),12,'25%','12%');
INSERT INTO halaqah_pekan(semester,tanggal,label) VALUES (1,'2026-10-02','Bulan Oktober Pekan ke-1 (Jum''at, 2 Oktober 2026)');
INSERT INTO halaqah_nilai(pekan_id,kelas,murabbi,santri) VALUES (lastval(),7,'25%','21%'),(lastval(),8,'42%','35%'),(lastval(),9,'83%','74%'),(lastval(),10,'85%','71%'),(lastval(),11,'100%','78%'),(lastval(),12,'60%','37%');
INSERT INTO halaqah_pekan(semester,tanggal,label) VALUES (1,'2026-10-09','Bulan Oktober Pekan ke-2 (Jum''at, 9 Oktober 2026)');
INSERT INTO halaqah_nilai(pekan_id,kelas,murabbi,santri) VALUES (lastval(),7,'33%','25%'),(lastval(),8,'Diliburkan (camping)','Diliburkan (camping)'),(lastval(),9,'Diliburkan (camping)','Diliburkan (camping)'),(lastval(),10,'72%','58%'),(lastval(),11,'83%','53%'),(lastval(),12,'70%','47%');
INSERT INTO halaqah_pekan(semester,tanggal,label) VALUES (1,'2026-10-16','Bulan Oktober Pekan ke-3 (Jum''at, 16 Oktober 2026)');
INSERT INTO halaqah_nilai(pekan_id,kelas,murabbi,santri) VALUES (lastval(),7,'42%','38%'),(lastval(),8,'42%','29%'),(lastval(),9,'92%','77%'),(lastval(),10,'92%','71%'),(lastval(),11,'91%','59%'),(lastval(),12,'70%','44%');
INSERT INTO halaqah_pekan(semester,tanggal,label) VALUES (1,'2026-10-23','Bulan Oktober Pekan ke-4 (Jum''at, 23 Oktober 2026)');
INSERT INTO halaqah_nilai(pekan_id,kelas,murabbi,santri) VALUES (lastval(),7,'50%','42%'),(lastval(),8,'50%','43%'),(lastval(),9,'83%','69%'),(lastval(),10,'87%','64%'),(lastval(),11,'88%','63%'),(lastval(),12,'72%','48%');
INSERT INTO halaqah_pekan(semester,tanggal,label) VALUES (1,'2026-10-30','Bulan Oktober Pekan ke-5 (Jum''at, 30 Oktober 2026)');
INSERT INTO halaqah_nilai(pekan_id,kelas,murabbi,santri) VALUES (lastval(),7,'25%','22%'),(lastval(),8,'33%','26%'),(lastval(),9,'58%','46%'),(lastval(),10,'79%','60%'),(lastval(),11,'94%','73%'),(lastval(),12,'80%','52%');
INSERT INTO halaqah_pekan(semester,tanggal,label) VALUES (1,'2026-11-06','Bulan November Pekan ke-1 (Jum''at, 6 November 2026)');
INSERT INTO halaqah_nilai(pekan_id,kelas,murabbi,santri) VALUES (lastval(),7,'25%','21%'),(lastval(),8,'33%','31%'),(lastval(),9,'92%','80%'),(lastval(),10,'72%','61%'),(lastval(),11,'83%','65%'),(lastval(),12,'70%','41%');
INSERT INTO halaqah_pekan(semester,tanggal,label) VALUES (1,'2026-11-13','Bulan November Pekan ke-2 (Jum''at, 13 November 2026)');
INSERT INTO halaqah_nilai(pekan_id,kelas,murabbi,santri) VALUES (lastval(),7,'50%','42%'),(lastval(),8,'25%','22%'),(lastval(),9,'100%','94%'),(lastval(),10,'87%','73%'),(lastval(),11,'91%','69%'),(lastval(),12,'80%','42%');
INSERT INTO halaqah_pekan(semester,tanggal,label) VALUES (1,'2026-11-20','Bulan November Pekan ke-3 (Jum''at, 20 November 2026)');
INSERT INTO halaqah_nilai(pekan_id,kelas,murabbi,santri) VALUES (lastval(),7,'25%','25%'),(lastval(),8,'25%','24%'),(lastval(),9,'75%','68%'),(lastval(),10,'56%','48%'),(lastval(),11,'91%','64%'),(lastval(),12,'75%','41%');
INSERT INTO halaqah_pekan(semester,tanggal,label) VALUES (1,'2026-11-27','Bulan November Pekan ke-4 (Jum''at, 27 November 2026)');
INSERT INTO halaqah_nilai(pekan_id,kelas,murabbi,santri) VALUES (lastval(),7,'25%','21%'),(lastval(),8,'8%','8%'),(lastval(),9,'92%','80%'),(lastval(),10,'85%','62%'),(lastval(),11,'88%','62%'),(lastval(),12,'62%','34%');
END IF; END $$;
