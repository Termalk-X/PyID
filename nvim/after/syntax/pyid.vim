" =========================================
" PyID Syntax Highlighting - VS Code Dark+
" =========================================

syntax clear

" Keywords / Statements - Blue
syntax keyword PyIDStatement tetapkan tetap global nonlokal hapus
syntax keyword PyIDStatement jika atau_jika selain_itu cocokkan kasus
syntax keyword PyIDStatement selama untuk dalam hentikan lanjutkan lewati
syntax keyword PyIDStatement dan atau bukan adalah
syntax keyword PyIDStatement fungsi kembalikan hasilkan lambda kelas diri
syntax keyword PyIDStatement coba tangkap_error akhirnya munculkan_error pastikan
syntax keyword PyIDStatement dengan sebagai impor dari async tunggu

" Built-in functions - Yellow
syntax keyword PyIDFunction cetak masukan buka
syntax keyword PyIDFunction teks bilangan desimal daftar kamus himpunan tupel tipe
syntax keyword PyIDFunction himpunan_beku kompleks bita larik_bita memori_bita
syntax keyword PyIDFunction jangkauan panjang jumlah maksimal minimal urutkan
syntax keyword PyIDFunction enumerasi peta saring gabungkan_iterasi balik_iterasi
syntax keyword PyIDFunction semua ada mutlak pembulatan pangkat bagi_modulo
syntax keyword PyIDFunction adalah_instance adalah_subkelas memiliki_atribut
syntax keyword PyIDFunction ambil_atribut atur_atribut hapus_atribut
syntax keyword PyIDFunction dapat_dipanggil dapat_diiterasi berikutnya
syntax keyword PyIDFunction id_objek hash_objek super representasi
syntax keyword PyIDFunction kode_karakter karakter_kode biner heksadesimal
syntax keyword PyIDFunction oktal format_teks properti metode_statis metode_kelas
syntax keyword PyIDFunction evaluasi eksekusi kompilasi ruang_nama atribut_objek
syntax keyword PyIDFunction objek notasi

" Methods - Yellow
syntax keyword PyIDMethod tambah sisipkan perluas keluarkan buang bersihkan
syntax keyword PyIDMethod balik urut salin hitung indeks
syntax keyword PyIDMethod pisah pisah_baris gabung ganti huruf_besar huruf_kecil
syntax keyword PyIDMethod kapital judul pangkas pangkas_kiri pangkas_kanan
syntax keyword PyIDMethod mulai_dengan akhir_dengan cari cari_terakhir
syntax keyword PyIDMethod isi_kiri isi_kanan isi_tengah isi_nol tukar_huruf
syntax keyword PyIDMethod format_peta karakter angka alfanumerik huruf_kecil_semua
syntax keyword PyIDMethod huruf_besar_semua spasi judul_semua awalan akhiran enkode
syntax keyword PyIDMethod kunci nilai item ambil perbarui ambil_item_terakhir
syntax keyword PyIDMethod atur_default gabung_himpunan irisan selisih
syntax keyword PyIDMethod selisih_simetris perbarui_irisan perbarui_selisih
syntax keyword PyIDMethod irisan_tidak_ada bagian_dari memuat
syntax keyword PyIDMethod baca baca_baris baca_semua_baris tulis tulis_baris
syntax keyword PyIDMethod tutup alirkan cari_posisi posisi potong
syntax keyword PyIDMethod dapat_dibaca dapat_ditulis dapat_dicari
syntax keyword PyIDMethod hitung_hash ubah_teks tampilkan_repr

" Boolean and None - Blue
syntax keyword PyIDBoolean benar salah kosong

" Function and class names
syntax match PyIDFunctionName /\<fungsi\s\+\zs[A-Za-z_][A-Za-z0-9_]*/
syntax match PyIDClassName /\<kelas\s\+\zs[A-Za-z_][A-Za-z0-9_]*/

" Strings
syntax region PyIDString start=/"/ skip=/\\./ end=/"/
syntax region PyIDString start=/'/ skip=/\\./ end=/'/

" Numbers
syntax match PyIDNumber /\<\d\+\(\.\d\+\)\?\>/

" Operators
syntax match PyIDOperator /+\|-\|\*\|\/\|\/\/\|%\|==\|!=\|<=\|>=\|<\|>\|=\|+=\|-=/

" Brackets
syntax match PyIDBracket /[(){}\[\]]/

" Comments
syntax match PyIDComment /#.*$/

" =========================================
" VS Code Dark+ Colors
" =========================================

highlight PyIDStatement guifg=#569CD6 ctermfg=Blue
highlight PyIDFunction guifg=#DCDCAA ctermfg=Yellow
highlight PyIDMethod guifg=#DCDCAA ctermfg=Yellow
highlight PyIDFunctionName guifg=#DCDCAA ctermfg=Yellow
highlight PyIDClassName guifg=#4EC9B0 ctermfg=Cyan
highlight PyIDBoolean guifg=#569CD6 ctermfg=Blue
highlight PyIDString guifg=#CE9178 ctermfg=DarkYellow
highlight PyIDNumber guifg=#B5CEA8 ctermfg=Green
highlight PyIDOperator guifg=#D4D4D4 ctermfg=White
highlight PyIDBracket guifg=#FFD700 ctermfg=Yellow
highlight PyIDComment guifg=#6A9955 ctermfg=Green
