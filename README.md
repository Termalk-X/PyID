# 🇮🇩 PyID

<p align="center">
  <strong>Programming in Indonesian.</strong><br>
  Bahasa pemrograman dengan sintaks Bahasa Indonesia.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Language-JavaScript-yellow?style=for-the-badge&logo=javascript">
  <img src="https://img.shields.io/badge/Runtime-Node.js-green?style=for-the-badge&logo=node.js">
  <img src="https://img.shields.io/badge/Compiler-Python-blue?style=for-the-badge&logo=python">
  <img src="https://img.shields.io/badge/Status-Development-orange?style=for-the-badge">
</p>

---

## 📦 1. Installation

### Requirements

Sebelum menggunakan PyID, pastikan kamu mempunyai:

- Node.js
- npm
- Python 3
- Neovim (opsional, untuk pengembangan)

### Clone Repository

```bash
git clone https://github.com/Termalk-X/PyID.git
cd PyID
```

### Install Node.js dan npm (Alpine Linux)

Jika belum terinstal:

```bash
apk add nodejs npm
```

Periksa instalasi:

```bash
node -v
npm -v
```

### Install Dependencies

```bash
npm install
```

### Link PyID Globally

```bash
npm link
```

Setelah berhasil, perintah `pyindo` dapat digunakan dari terminal.

### Verify Installation

```bash
pyindo --help
```

---

## 🖥️ 2. Neovim Installation

PyID menyediakan konfigurasi Neovim untuk mendukung penulisan dan pengembangan kode `.pyid`.

### Requirements

- Neovim
- Git
- Node.js
- npm

### Install Neovim (Alpine Linux)

```bash
apk update
apk add neovim git
```

Verifikasi instalasi:

```bash
nvim --version
git --version
```

### Clone Repository

Jika repository PyID belum diunduh:

```bash
git clone https://github.com/Termalk-X/PyID.git
```

### Install PyID Neovim Configuration

Masuk ke direktori tempat repository PyID berada, lalu salin konfigurasi:

```bash
mkdir -p ~/.config/nvim
cp -r PyID/nvim/. ~/.config/nvim/
```

> Jika folder repository PyID sudah ada di direktori saat ini, jangan clone ulang. Sesuaikan path `PyID/nvim/` dengan lokasi repository-mu. Jika sudah memiliki konfigurasi Neovim sendiri, buat backup sebelum menyalinnya.

### Launch Neovim

```bash
nvim
```

Konfigurasi menggunakan `lazy.nvim` sebagai plugin manager. Plugin yang dibutuhkan akan diunduh saat Neovim dijalankan pertama kali.

### Install Plugins

Di dalam Neovim, jalankan:

```vim
:Lazy sync
```

Tunggu hingga proses instalasi selesai, kemudian restart Neovim.

### Open PyID File

```bash
nvim main.pyid
```

Neovim akan mengenali ekstensi `.pyid` dan mengaktifkan konfigurasi PyID.

---

## 🚀 3. Quick Start

Buat file bernama `main.pyid`.

Tulis program berikut:

```python
tetapkan nama = "PyID"
tetapkan umur = 13

cetak("Halo, " + nama)
cetak("Umur:", umur)
```

Jalankan:

```bash
pyindo main.pyid
```

Untuk melakukan kompilasi:

```bash
pyindo --compile main.pyid
```

---

## 📖 4. About PyID

**PyID** adalah bahasa pemrograman yang dikembangkan menggunakan JavaScript dengan sintaks yang terinspirasi dari Bahasa Indonesia.

PyID memiliki tokenizer, parser, compiler, dan Python emitter sendiri. Kode PyID diterjemahkan menjadi kode Python untuk dijalankan.

Tujuan utama PyID adalah membuat pemrograman lebih mudah dipahami oleh pengguna Bahasa Indonesia.

Repository: https://github.com/Termalk-X/PyID

---

## ✨ 5. Features

### Language Features

- 🇮🇩 Indonesian programming syntax
- ⚙️ Custom tokenizer and parser
- 🐍 Python code generation
- 💻 Command Line Interface (CLI)
- 📦 Variables and constants
- 🔀 Conditional statements
- 🔁 Loops
- 🧩 Functions and multiple parameters
- ↩️ Return statements
- ⚙️ Default parameters
- 🏷️ Named arguments
- 📚 Variadic arguments (`*args`)
- λ Lambda expressions
- ⏭️ Generators and `yield`
- 🎨 Decorators
- 🧮 Built-in functions
- 📋 Multiple error diagnostics
- 🔍 Argument validation

### Neovim Support

- Syntax highlighting
- Keyword completion
- Custom indentation
- Diagnostic integration
- Autocomplete menggunakan `nvim-cmp`
- LuaSnip integration

---

## 🧠 6. Language Syntax

### Variables and Constants

Gunakan `tetapkan` untuk membuat variabel dan `tetap` untuk konstanta.

```python
tetapkan nama = "Nyxun"
tetapkan umur = 13
tetapkan aktif = benar

tetap PI = 3.14
```

### Basic Values

```python
benar
salah
kosong
```

### Input and Output

```python
tetapkan nama = masukan("Masukkan nama: ")

cetak("Halo,", nama)
```

### Conditional Statements

Gunakan:

- `jika`
- `atau_jika`
- `selain_itu`

Contoh:

```python
tetapkan nilai = 85

jika nilai >= 90:
    cetak("Sangat baik")
atau_jika nilai >= 75:
    cetak("Baik")
selain_itu:
    cetak("Tetap semangat!")
```

### For Loop

```python
untuk angka dalam jangkauan(1, 6):
    cetak(angka)
```

### While Loop

```python
tetapkan angka = 1

selama angka <= 5:
    cetak(angka)
    angka += 1
```

### Functions

```python
fungsi tambah(a, b):
    kembalikan a + b

tetapkan hasil = tambah(10, 20)

cetak(hasil)
```

### Default Parameters

```python
fungsi perkenalan(nama, umur=13):
    cetak("Nama:", nama)
    cetak("Umur:", umur)

perkenalan("Nyxun")
perkenalan("Alkha", 14)
```

### Named Arguments

```python
fungsi perkenalan(nama, umur, alamat):
    cetak("Nama:", nama)
    cetak("Umur:", umur)
    cetak("Alamat:", alamat)

perkenalan(
    alamat="Indonesia",
    nama="Nyxun",
    umur=13
)
```

### Variadic Arguments

```python
fungsi hitung_total(*angka):
    tetapkan total = 0

    untuk nilai dalam angka:
        total += nilai

    kembalikan total

cetak(hitung_total(10, 20, 30, 40))
```

### Lambda

```python
tetapkan kuadrat = lambda angka: angka * angka

cetak(kuadrat(5))
```

### Generators

```python
fungsi angka():
    hasilkan 10
    hasilkan 20
    hasilkan 30

untuk nilai dalam angka():
    cetak(nilai)
```

### Decorators

```python
fungsi dekorator(fungsi_asli):
    fungsi pembungkus():
        cetak("Sebelum fungsi")
        fungsi_asli()
        cetak("Sesudah fungsi")

    kembalikan pembungkus

@dekorator
fungsi halo():
    cetak("Halo dari PyID!")

halo()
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

### Error Handling

```python
coba:
    tetapkan hasil = 10 / 0

tangkap_error:
    cetak("Terjadi kesalahan!")

akhirnya:
    cetak("Program selesai.")
```

---

## 🛠️ 7. Built-in Functions

PyID menyediakan berbagai fungsi bawaan dengan nama berbahasa Indonesia.

| PyID | Python |
|---|---|
| `cetak()` | `print()` |
| `masukan()` | `input()` |
| `teks()` | `str()` |
| `bilangan()` | `int()` |
| `desimal()` | `float()` |
| `daftar()` | `list()` |
| `kamus()` | `dict()` |
| `jangkauan()` | `range()` |
| `panjang()` | `len()` |
| `jumlah()` | `sum()` |
| `maksimal()` | `max()` |
| `minimal()` | `min()` |
| `urutkan()` | `sorted()` |

Selain itu, PyID juga menyediakan alias untuk fungsi pemeriksaan objek, refleksi, representasi, dan utilitas bawaan Python lainnya.

---

## 🖥️ 8. Neovim Support

PyID menyediakan konfigurasi Neovim untuk meningkatkan pengalaman menulis kode `.pyid`.

### Features

- Syntax highlighting
- Keyword completion
- Custom indentation
- Diagnostic integration
- Autocomplete menggunakan `nvim-cmp`
- LuaSnip integration

### Configuration Structure

```text
nvim/
├── init.lua
├── lazy-lock.json
├── after/
│   ├── ftplugin/
│   └── syntax/
├── ftdetect/
├── lua/
│   ├── pyid/
│   ├── pyid_completion.lua
│   └── pyid_diagnostic.lua
└── syntax/
```

Konfigurasi menggunakan `lazy.nvim` sebagai plugin manager.

---

## 📂 9. Project Structure

```text
PyID/
│
├── src/
│   ├── keywords.js
│   ├── tokenizer.js
│   ├── parser.js
│   ├── emitter.js
│   ├── runner.js
│   ├── compiler.js
│   └── ...
│
├── syntax/
│
├── nvim/
│   ├── init.lua
│   ├── lazy-lock.json
│   ├── after/
│   ├── ftdetect/
│   ├── lua/
│   └── syntax/
│
├── pyid.js
├── package.json
├── package-lock.json
├── main.pyid
└── README.md
```

---

## ⚙️ 10. Development

Untuk menjalankan PyID langsung dari source code tanpa instalasi global:

```bash
node pyid.js main.pyid
```

Untuk mengompilasi file:

```bash
node pyid.js --compile main.pyid
```

Setelah mengubah source code, gunakan kembali:

```bash
npm link
```

---

## 🤝 11. Contributing

Contributions, ideas, and suggestions are welcome!

Kamu dapat membantu mengembangkan PyID dengan:

- Reporting bugs
- Suggesting new features
- Improving documentation
- Contributing code

Silakan fork repository dan buat pull request.

---

## 📜 12. License

No license has been specified yet.

---

## 👨‍💻 Developer

Created and developed by **[Termalk-X](https://github.com/Termalk-X)**.

---

<p align="center">
  <strong>PyID 🇮🇩</strong><br>
  <em>Programming in Indonesian.</em>
</p>
