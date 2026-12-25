// Daftar kota untuk memberi nama pada lokasi pengunjung (dicari yang terdekat, di perangkat sendiri).
const K = [
['Kab. Kuningan',-6.9759,108.4838],['Kota Cirebon',-6.7063,108.557],['Kab. Majalengka',-6.8364,108.2274],['Kab. Indramayu',-6.3264,108.32],['Kab. Ciamis',-7.3257,108.3535],
['Kota Banjar',-7.3706,108.5342],['Kota Tasikmalaya',-7.3274,108.2207],['Kab. Garut',-7.2279,107.9087],['Kota Bandung',-6.9175,107.6191],['Kab. Sumedang',-6.8595,107.9237],
['Kab. Subang',-6.5694,107.7603],['Kab. Purwakarta',-6.5569,107.4431],['Kab. Karawang',-6.3015,107.3076],['Kota Bekasi',-6.2383,106.9756],['Kota Bogor',-6.5971,106.806],
['Kota Depok',-6.4025,106.7942],['Kota Sukabumi',-6.9277,106.93],['Kab. Cianjur',-6.8205,107.1425],['Kota Cimahi',-6.8721,107.5423],['Kab. Pangandaran',-7.6833,108.65],
['Kab. Brebes',-6.8727,109.0431],['Kota Tegal',-6.8694,109.1402],['Kota Pekalongan',-6.8886,109.6753],['Kota Semarang',-6.9667,110.4167],['Kab. Cilacap',-7.7264,109.0154],
['Kab. Banyumas',-7.4242,109.2302],['Kota Surakarta',-7.5666,110.8167],['Kota Magelang',-7.4797,110.2177],['Kota Yogyakarta',-7.7956,110.3695],['Kota Surabaya',-7.2575,112.7521],
['Kota Malang',-7.9666,112.6326],['Kota Kediri',-7.848,112.0178],['Kota Madiun',-7.6298,111.5239],['Kab. Jember',-8.1845,113.6681],['Kab. Banyuwangi',-8.2192,114.3691],
['Jakarta',-6.2088,106.8456],['Kota Tangerang',-6.1783,106.6319],['Kota Serang',-6.1201,106.1503],['Kota Cilegon',-6.0024,106.0113],['Kab. Lebak',-6.3566,106.2437],
['Kab. Pandeglang',-6.3086,106.1058],['Kota Banda Aceh',5.5483,95.3238],['Kota Medan',3.5952,98.6722],['Kota Padang',-0.9471,100.4172],['Kota Pekanbaru',0.5071,101.4478],
['Kota Batam',1.0456,104.0305],['Kota Jambi',-1.6101,103.6131],['Kota Palembang',-2.9761,104.7754],['Kota Bengkulu',-3.8004,102.2655],['Kota Bandar Lampung',-5.45,105.2667],
['Kota Pangkalpinang',-2.1316,106.1169],['Kota Tanjungpinang',0.9186,104.4587],['Kota Pontianak',-0.0263,109.3425],['Kota Palangka Raya',-2.2161,113.9135],['Kota Banjarmasin',-3.3194,114.5908],
['Kota Balikpapan',-1.2379,116.8529],['Kota Samarinda',-0.5022,117.1536],['Kota Makassar',-5.1477,119.4327],['Kota Manado',1.4748,124.8421],['Kota Palu',-0.9003,119.8779],
['Kota Kendari',-3.9985,122.5129],['Kota Gorontalo',0.5435,123.0568],['Kab. Mamuju',-2.6748,118.8888],['Kota Denpasar',-8.6705,115.2126],['Kota Mataram',-8.5833,116.1167],
['Kota Kupang',-10.1772,123.607],['Kota Ambon',-3.6954,128.1814],['Kota Ternate',0.7833,127.3667],['Kota Jayapura',-2.5337,140.7181],['Kota Sorong',-0.8762,131.2558],
['Kab. Manokwari',-0.8615,134.062],['Kab. Merauke',-8.4932,140.4018],['Makkah',21.3891,39.8579],['Madinah',24.4686,39.6142],['Kuala Lumpur',3.139,101.6869],['Singapura',1.3521,103.8198]];
const jarak = (a, b, c, d) => { const r = Math.PI / 180, x = (c - a) * r, y = (d - b) * r, h = Math.sin(x / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin(y / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)); };
export function namaTerdekat(lat, lon) {
  let best = null, jr = 1e9; for (const [n, a, b] of K) { const j = jarak(lat, lon, a, b); if (j < jr) { jr = j; best = n; } }
  return jr <= 45 ? best : 'Lokasi Anda';
}
