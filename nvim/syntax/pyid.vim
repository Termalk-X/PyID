if exists("b:current_syntax")
    finish
endif

" Deklarasi Variabel & Konstanta
syntax keyword pyidKeyword tetapkan tetap global nonlokal hapus

" Nilai Dasar
syntax keyword pyidConstant benar salah kosong

" Percabangan
syntax keyword pyidKeyword jika atau_jika selain_itu cocokkan kasus

" Perulangan
syntax keyword pyidKeyword selama untuk dalam hentikan lanjutkan lewati

" Operator Logika & Identitas
syntax keyword pyidOperator dan atau bukan adalah

" Fungsi & OOP
syntax keyword pyidKeyword fungsi kembalikan hasilkan lambda kelas diri

" Penanganan Error
syntax keyword pyidKeyword coba tangkap_error akhirnya munculkan_error pastikan

" Context Manager
syntax keyword pyidKeyword dengan sebagai

" Modul & Impor
syntax keyword pyidKeyword impor dari

" Asynchronous
syntax keyword pyidKeyword async tunggu

" Input & Output
syntax keyword pyidBuiltin cetak masukan buka

" Tipe Data & Konversi
syntax keyword pyidBuiltin teks bilangan desimal daftar kamus himpunan
syntax keyword pyidBuiltin tupel tipe himpunan_beku kompleks
syntax keyword pyidBuiltin bita larik_bita memori_bita

" Utilitas Bawaan
syntax keyword pyidBuiltin jangkauan panjang jumlah maksimal minimal
syntax keyword pyidBuiltin urutkan enumerasi peta saring gabungkan_iterasi
syntax keyword pyidBuiltin balik_iterasi semua ada mutlak pembulatan
syntax keyword pyidBuiltin pangkat bagi_modulo

" Pemeriksaan Objek
syntax keyword pyidBuiltin adalah_instance adalah_subkelas
syntax keyword pyidBuiltin memiliki_atribut ambil_atribut atur_atribut
syntax keyword pyidBuiltin hapus_atribut dapat_dipanggil dapat_diiterasi
syntax keyword pyidBuiltin berikutnya id_objek hash_objek super

" Representasi & Karakter
syntax keyword pyidBuiltin representasi kode_karakter karakter_kode
syntax keyword pyidBuiltin biner heksadesimal oktal format_teks

" OOP & Dekorator
syntax keyword pyidBuiltin properti metode_statis metode_kelas

" Fungsi Refleksi & Eksekusi
syntax keyword pyidBuiltin evaluasi eksekusi kompilasi ruang_nama atribut_objek

" Fungsi Tambahan
syntax keyword pyidBuiltin objek notasi

" Functions
syntax match pyidFunction "\<[A-Za-z_][A-Za-z0-9_]*\ze\s*("

" Strings
syntax region pyidString start=+"+ skip=+\\.+ end=+"+
syntax region pyidString start=+'+ skip=+\\.+ end=+'+

" Numbers
syntax match pyidNumber "\<\d\+\(\.\d\+\)\?\>"

" Comments
syntax match pyidComment "#.*$"

" Decorators
syntax match pyidDecorator "@[A-Za-z_][A-Za-z0-9_]*"

" Operators
syntax match pyidOperator "[-+*/%=<>!]"

" Highlight colors - VS Code Dark+
highlight pyidKeyword guifg=#C586C0 ctermfg=176
highlight pyidConstant guifg=#569CD6 ctermfg=74
highlight pyidBuiltin guifg=#DCDCAA ctermfg=187
highlight pyidFunction guifg=#DCDCAA ctermfg=187
highlight pyidString guifg=#CE9178 ctermfg=173
highlight pyidNumber guifg=#B5CEA8 ctermfg=151
highlight pyidComment guifg=#6A9955 ctermfg=65
highlight pyidDecorator guifg=#DCDCAA ctermfg=187
highlight pyidOperator guifg=#D4D4D4 ctermfg=188

let b:current_syntax = "pyid"
