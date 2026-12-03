# PyID
Bahasa Pemrograman Python, tapi versi Indonesia nya
PyID 🇮🇩

PyID adalah bahasa pemrograman yang menggunakan sintaks berbahasa Indonesia dan dikembangkan dengan JavaScript. PyID dirancang agar pemrograman terasa lebih mudah dipahami oleh pengguna bahasa Indonesia.

✨ Features

- Sintaks menggunakan bahasa Indonesia.
- Compiler PyID ke Python.
- CLI untuk menjalankan file ".pyid".
- Variabel dan tipe data dasar.
- Operator aritmatika dan logika.
- Percabangan ("jika", "kalauTidakJika", "kalauTidak").
- Perulangan ("selama", "untuk").
- Fungsi dan parameter.
- Array.
- "hentikan" dan "lanjutkan".
- Acode syntax highlighting plugin.

📦 Installation

Requirements

- Node.js
- npm
- Python 3

Install from GitHub

npm install -g github:Termalk-X/PyID

«Pastikan repository sudah memiliki "package.json" dan konfigurasi CLI yang sesuai.»

Verify Installation

pyindo --help

🚀 Getting Started

Buat file bernama "main.pyid".

tetapkan nama = "Nyxun"
tetapkan umur = 13

cetak("Halo, " + nama)
cetak("Umur:", umur)

Jalankan:

pyindo main.pyid

📚 Syntax Examples

Variables

tetapkan nama = "PyID"
tetapkan angka = 100
tetapkan aktif = benar
tetapkan data = kosong

Conditional Statements

tetapkan nilai = 85

jika nilai >= 90:
    cetak("Sangat baik")
kalauTidakJika nilai >= 75:
    cetak("Baik")
kalauTidak:
    cetak("Tetap semangat!")

Loops

untuk angka dalam jangkauan(1, 6):
    cetak(angka)

While Loop

tetapkan angka = 1

selama angka <= 5:
    cetak(angka)
    angka += 1

Functions

fungsi tambah(a, b):
    kembalikan a + b

tetapkan hasil = tambah(10, 20)
cetak(hasil)

Arrays

tetapkan angka = [10, 20, 30, 40]

untuk item dalam angka:
    cetak(item)

Break and Continue

untuk angka dalam jangkauan(1, 11):
    jika angka == 5:
        lanjutkan

    jika angka == 8:
        hentikan

    cetak(angka)

🧩 Acode Support

PyID also provides an Acode plugin for syntax highlighting.

Plugin directory:

acode-plugin/

The plugin supports the ".pyid" file extension.

📁 Project Structure

PyID/
├── src/
│   ├── keywords.js
│   ├── tokenizer.js
│   ├── parser.js
│   ├── emitter.js
│   ├── runner.js
│   └── compiler.js
├── syntax/
├── acode-plugin/
├── pyid.js
├── package.json
└── README.md

🛠️ Development

Clone the repository:

git clone https://github.com/Termalk-X/PyID.git
cd PyID

Install dependencies:

npm install

Run a PyID program:

node pyid.js main.pyid

🎯 Project Goals

PyID aims to:

- Make programming more accessible to Indonesian speakers.
- Provide an Indonesian-inspired programming syntax.
- Build a programming language and compiler from scratch.
- Grow into an open-source project.

📜 License

License has not been specified yet.

👨‍💻 Developer

Created and developed by Termalk-X.

---

PyID — Programming in Indonesian. 🇮🇩
