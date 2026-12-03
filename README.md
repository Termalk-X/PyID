
# 🇮🇩 PyID

<p align="center">
  <strong>Programming in Indonesian.</strong><br>
  Bahasa pemrograman dengan sintaks Bahasa Indonesia.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Language-JavaScript-yellow?style=for-the-badge&logo=javascript">
  <img src="https://img.shields.io/badge/Runtime-Node.js-green?style=for-the-badge&logo=node.js">
  <img src="https://img.shields.io/badge/Status-Development-orange?style=for-the-badge">
</p>

---

## 📦 1. Installation

### Requirements

Sebelum menggunakan PyID, pastikan kamu mempunyai **Acode** dan sudah menginstal:

- Node.js
- npm
- Python 3

### Clone Repository

Download source code PyID dari GitHub:

```bash
git clone https://github.com/Termalk-X/PyID.git
```

Masuk ke direktori proyek:

```bash
cd PyID
```

### Install Nodejs dan npm (jika belum)

```bash
apk add nodejs npm
nodejs -v
npm -v
```

### Install Dependencies

```bash
npm install
```

### Link PyID Globally

Daftarkan PyID agar perintah `pyindo` dapat digunakan secara global:

```bash
npm link
```

Jika berhasil, PyID siap digunakan melalui terminal.

### Verify Installation

```bash
pyindo --help
```

---

## 🚀 2. Quick Start

Buat file baru bernama `main.pyid`.

Tulis program berikut:

```python
tetapkan nama = "PyID"
tetapkan umur = 13

cetak("Halo, " + nama)
cetak("Umur:", umur)
```

Jalankan program:

```bash
pyindo main.pyid
```

---

## 📖 3. About PyID

**PyID** adalah bahasa pemrograman yang dikembangkan menggunakan JavaScript dengan sintaks yang terinspirasi dari Bahasa Indonesia.

PyID memiliki compiler sendiri yang menerjemahkan kode PyID menjadi Python.

Tujuan utama PyID adalah membuat pemrograman lebih mudah dipahami oleh pengguna Bahasa Indonesia.

---

## ✨ 4. Features

- 🇮🇩 Indonesian programming syntax
- ⚙️ PyID to Python compiler
- 💻 Command Line Interface (CLI)
- 📦 Variables and data types
- ➗ Arithmetic operators
- 🔀 Conditional statements
- 🔁 Loops
- 🧩 Functions and parameters
- 📚 Arrays
- ⏭️ Break and continue
- 📱 Acode syntax highlighting plugin

---

## 🧠 5. Language Syntax

### Variables

Gunakan `tetapkan` untuk membuat variabel.

```python
tetapkan nama = "Nyxun"
tetapkan umur = 13
tetapkan aktif = benar
tetapkan data = kosong
```

### Output

Gunakan `cetak()` untuk menampilkan output.

```python
cetak("Halo, Dunia!")
cetak("Selamat datang di PyID")
```

### Conditional Statements

PyID menggunakan:

- `jika`
- `kalauTidakJika`
- `kalauTidak`

Contoh:

```python
tetapkan nilai = 85

jika nilai >= 90:
    cetak("Sangat baik")
kalauTidakJika nilai >= 75:
    cetak("Baik")
kalauTidak:
    cetak("Tetap semangat!")
```

### For Loop

Gunakan `untuk` dan `dalam`.

```python
untuk angka dalam jangkauan(1, 6):
    cetak(angka)
```

### While Loop

Gunakan `selama` untuk perulangan berdasarkan kondisi.

```python
tetapkan angka = 1

selama angka <= 5:
    cetak(angka)
    angka += 1
```

### Functions

Gunakan `fungsi` untuk membuat fungsi dan `kembalikan` untuk mengembalikan nilai.

```python
fungsi tambah(a, b):
    kembalikan a + b

tetapkan hasil = tambah(10, 20)

cetak(hasil)
```

### Arrays

```python
tetapkan angka = [10, 20, 30, 40]

untuk item dalam angka:
    cetak(item)
```

### Break and Continue

Gunakan `hentikan` untuk menghentikan perulangan dan `lanjutkan` untuk melewati iterasi saat ini.

```python
untuk angka dalam jangkauan(1, 11):
    jika angka == 5:
        lanjutkan

    jika angka == 8:
        hentikan

    cetak(angka)
```

---

## 🧩 6. Acode Support

PyID juga menyediakan plugin untuk editor Acode.

### Features

- Syntax highlighting untuk file `.pyid`
- Keyword highlighting
- String highlighting
- Number highlighting
- Comment highlighting
- Operator highlighting

Direktori plugin:

```text
acode-plugin/
```

---

## 📂 7. Project Structure

```text
PyID/
│
├── src/
│   ├── keywords.js
│   ├── tokenizer.js
│   ├── parser.js
│   ├── emitter.js
│   ├── runner.js
│   └── compiler.js
│
├── syntax/
│
├── acode-plugin/
│
├── pyid.js
├── package.json
└── README.md
```

---

## 🛠️ 8. Development

Untuk menjalankan PyID langsung dari source code tanpa menggunakan instalasi global:

```bash
node pyid.js main.pyid
```

Setelah mengubah source code, kamu dapat menggunakan kembali perintah:

```bash
npm link
```

---

## 🗺️ 9. Roadmap

- [x] Tokenizer
- [x] Parser
- [x] Python emitter
- [x] Compiler
- [x] CLI
- [x] Variables
- [x] Conditional statements
- [x] Loops
- [x] Functions
- [x] Arrays
- [x] Acode syntax highlighting
- [ ] Improved error messages
- [ ] Standard library
- [ ] More built-in functions
- [ ] Package ecosystem

---

## 🤝 10. Contributing

Contributions, ideas, and suggestions are welcome!

You can help improve PyID by:

- Reporting bugs
- Suggesting new features
- Improving documentation
- Contributing code

Feel free to fork this repository and submit a pull request.

---

## 📜 11. License

No license has been specified yet.

---

## 👨‍💻 Developer

Created and developed by **[Termalk-X](https://github.com/Termalk-X)**.

---

<p align="center">
  <strong>PyID 🇮🇩</strong><br>
  <em>Programming in Indonesian.</em>
</p>
