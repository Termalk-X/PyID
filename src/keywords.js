
export const KEYWORDS = {
  // Deklarasi Variabel & Konstanta
  tetapkan: "ASSIGN",
  tetap: "CONST",
  global: "global",
  nonlokal: "nonlocal",
  hapus: "del",

  // Nilai Dasar
  benar: "True",
  salah: "False",
  kosong: "None",

  // Percabangan
  jika: "if",
  atau_jika: "elif",
  selain_itu: "else",
  cocokkan: "match",
  kasus: "case",

  // Perulangan
  selama: "while",
  untuk: "for",
  dalam: "in",
  hentikan: "break",
  lanjutkan: "continue",
  lewati: "pass",

  // Operator Logika & Identitas
  dan: "and",
  atau: "or",
  bukan: "not",
  adalah: "is",

  // Fungsi & OOP
  fungsi: "def",
  kembalikan: "return",
  hasilkan: "yield",
  lambda: "lambda",
  kelas: "class",
  diri: "self",

  // Penanganan Error
  coba: "try",
  tangkap_error: "except",
  akhirnya: "finally",
  munculkan_error: "raise",
  pastikan: "assert",

  // Context Manager
  dengan: "with",
  sebagai: "as",

  // Modul & Impor
  impor: "import",
  dari: "from",

  // Asynchronous
  async: "async",
  tunggu: "await",

  // Input & Output
  cetak: "print",
  masukan: "input",
  buka: "open",

  // Tipe Data & Konversi
  teks: "str",
  bilangan: "int",
  desimal: "float",
  daftar: "list",
  kamus: "dict",
  himpunan: "set",
  tupel: "tuple",
  tipe: "type",
  himpunan_beku: "frozenset",
  kompleks: "complex",
  bita: "bytes",
  larik_bita: "bytearray",
  memori_bita: "memoryview",

  // Utilitas Bawaan
  jangkauan: "range",
  panjang: "len",
  jumlah: "sum",
  maksimal: "max",
  minimal: "min",
  urutkan: "sorted",
  enumerasi: "enumerate",
  peta: "map",
  saring: "filter",
  gabungkan_iterasi: "zip",
  balik_iterasi: "reversed",
  semua: "all",
  ada: "any",
  mutlak: "abs",
  pembulatan: "round",
  pangkat: "pow",
  bagi_modulo: "divmod",

  // Pemeriksaan Objek
  adalah_instance: "isinstance",
  adalah_subkelas: "issubclass",
  memiliki_atribut: "hasattr",
  ambil_atribut: "getattr",
  atur_atribut: "setattr",
  hapus_atribut: "delattr",
  dapat_dipanggil: "callable",
  dapat_diiterasi: "iter",
  berikutnya: "next",
  id_objek: "id",
  hash_objek: "hash",
  super: "super",

  // Representasi & Karakter
  representasi: "repr",
  kode_karakter: "ord",
  karakter_kode: "chr",
  biner: "bin",
  heksadesimal: "hex",
  oktal: "oct",
  format_teks: "format",

  // OOP & Dekorator
  properti: "property",
  metode_statis: "staticmethod",
  metode_kelas: "classmethod",

  // Fungsi Refleksi & Eksekusi
  evaluasi: "eval",
  eksekusi: "exec",
  kompilasi: "compile",
  ruang_nama: "vars",
  atribut_objek: "dir",

  // Fungsi Tambahan
  objek: "object",
  notasi: "ascii",
};

export const METHODS = {
  // Method List
  tambah: "append",
  sisipkan: "insert",
  perluas: "extend",
  keluarkan: "pop",
  buang: "remove",
  bersihkan: "clear",
  balik: "reverse",
  urut: "sort",
  salin: "copy",
  hitung: "count",
  indeks: "index",

  // Method String
  pisah: "split",
  pisah_baris: "splitlines",
  gabung: "join",
  ganti: "replace",
  huruf_besar: "upper",
  huruf_kecil: "lower",
  kapital: "capitalize",
  judul: "title",
  pangkas: "strip",
  pangkas_kiri: "lstrip",
  pangkas_kanan: "rstrip",
  mulai_dengan: "startswith",
  akhir_dengan: "endswith",
  cari: "find",
  cari_terakhir: "rfind",
  isi_kiri: "ljust",
  isi_kanan: "rjust",
  isi_tengah: "center",
  isi_nol: "zfill",
  tukar_huruf: "swapcase",
  format_teks: "format",
  format_peta: "format_map",
  karakter: "isalpha",
  angka: "isdigit",
  alfanumerik: "isalnum",
  huruf_kecil_semua: "islower",
  huruf_besar_semua: "isupper",
  spasi: "isspace",
  judul_semua: "istitle",
  awalan: "removeprefix",
  akhiran: "removesuffix",
  enkode: "encode",

  // Method Dictionary
  kunci: "keys",
  nilai: "values",
  item: "items",
  ambil: "get",
  perbarui: "update",
  ambil_item_terakhir: "popitem",
  atur_default: "setdefault",

  // Method Set
  gabung_himpunan: "union",
  irisan: "intersection",
  selisih: "difference",
  selisih_simetris: "symmetric_difference",
  perbarui_irisan: "intersection_update",
  perbarui_selisih: "difference_update",
  irisan_tidak_ada: "isdisjoint",
  bagian_dari: "issubset",
  memuat: "issuperset",

  // Method File
  baca: "read",
  baca_baris: "readline",
  baca_semua_baris: "readlines",
  tulis: "write",
  tulis_baris: "writelines",
  tutup: "close",
  alirkan: "flush",
  cari_posisi: "seek",
  posisi: "tell",
  potong: "truncate",
  dapat_dibaca: "readable",
  dapat_ditulis: "writable",
  dapat_dicari: "seekable",

  // Method Umum
  hitung_hash: "__hash__",
  ubah_teks: "__str__",
  tampilkan_repr: "__repr__",
};
