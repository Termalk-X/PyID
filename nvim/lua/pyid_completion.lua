local cmp = require("cmp")


local keywords = {
    -- Deklarasi Variabel & Konstanta
    "tetapkan",
    "tetap",
    "global",
    "nonlokal",
    "hapus",

    -- Nilai Dasar
    "benar",
    "salah",
    "kosong",

    -- Percabangan
    "jika",
    "atau_jika",
    "selain_itu",
    "cocokkan",
    "kasus",

    -- Perulangan
    "selama",
    "untuk",
    "dalam",
    "hentikan",
    "lanjutkan",
    "lewati",

    -- Operator Logika & Identitas
    "dan",
    "atau",
    "bukan",
    "adalah",

    -- Fungsi & OOP
    "fungsi",
    "kembalikan",
    "hasilkan",
    "lambda",
    "kelas",
    "diri",

    -- Penanganan Error
    "coba",
    "tangkap_error",
    "akhirnya",
    "munculkan_error",
    "pastikan",

    -- Context Manager
    "dengan",
    "sebagai",

    -- Modul & Impor
    "impor",
    "dari",

    -- Asynchronous
    "async",
    "tunggu",

    -- Input & Output
    "cetak",
    "masukan",
    "buka",

    -- Tipe Data & Konversi
    "teks",
    "bilangan",
    "desimal",
    "daftar",
    "kamus",
    "himpunan",
    "tupel",
    "tipe",
    "himpunan_beku",
    "kompleks",
    "bita",
    "larik_bita",
    "memori_bita",

    -- Utilitas Bawaan
    "jangkauan",
    "panjang",
    "jumlah",
    "maksimal",
    "minimal",
    "urutkan",
    "enumerasi",
    "peta",
    "saring",
    "gabungkan_iterasi",
    "balik_iterasi",
    "semua",
    "ada",
    "mutlak",
    "pembulatan",
    "pangkat",
    "bagi_modulo",

    -- Pemeriksaan Objek
    "adalah_instance",
    "adalah_subkelas",
    "memiliki_atribut",
    "ambil_atribut",
    "atur_atribut",
    "hapus_atribut",
    "dapat_dipanggil",
    "dapat_diiterasi",
    "berikutnya",
    "id_objek",
    "hash_objek",
    "super",

    -- Representasi & Karakter
    "representasi",
    "kode_karakter",
    "karakter_kode",
    "biner",
    "heksadesimal",
    "oktal",
    "format_teks",

    -- OOP & Dekorator
    "properti",
    "metode_statis",
    "metode_kelas",

    -- Fungsi Refleksi & Eksekusi
    "evaluasi",
    "eksekusi",
    "kompilasi",
    "ruang_nama",
    "atribut_objek",

    -- Fungsi Tambahan
    "objek",
    "notasi",
}

local source = {}

source.complete = function(_, _, callback)
    local items = {}

    for _, keyword in ipairs(keywords) do
        table.insert(items, {
            label = keyword,
            kind = cmp.lsp.CompletionItemKind.Keyword,
        })
    end

    callback({
        items = items,
        isIncomplete = false,
    })
end

cmp.register_source("pyid", source)

return source
