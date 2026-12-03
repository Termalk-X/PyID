# PyID
Bahasa Pemrograman Python, tapi versi Indonesia nya

# 🇮🇩 PyID

<p align="center">
  <strong>Programming in Indonesian.</strong><br>
  A programming language with Indonesian syntax.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Language-JavaScript-yellow?style=for-the-badge&logo=javascript">
  <img src="https://img.shields.io/badge/Runtime-Node.js-green?style=for-the-badge&logo=node.js">
  <img src="https://img.shields.io/badge/Status-Development-orange?style=for-the-badge">
</p>

---

## 📖 About

**PyID** is an Indonesian-inspired programming language built with JavaScript.

It uses Indonesian keywords to make programming more accessible and familiar to Indonesian speakers.

PyID includes its own tokenizer, parser, compiler, and command-line interface (CLI).

## ✨ Features

- 🇮🇩 Indonesian programming syntax
- ⚙️ PyID to Python compiler
- 💻 Command-line interface
- 📦 Variables and data types
- ➗ Arithmetic and logical operators
- 🔀 Conditional statements
- 🔁 Loops
- 🧩 Functions and parameters
- 📚 Arrays
- ⏭️ Break and continue
- 📱 Acode syntax highlighting plugin

## 🚀 Installation

### Requirements

- Node.js
- npm
- Python 3

### Install from GitHub

```bash
npm install -g github:Termalk-X/PyID
```

### Verify Installation

```bash
pyindo --help
```

## ⚡ Quick Start

Create a file named `main.pyid`.

```python
tetapkan nama = "Nyxun"
tetapkan umur = 13

cetak("Halo, " + nama)
cetak("Umur:", umur)
```

Run the program:

```bash
pyindo main.pyid
```

## 📚 Syntax Examples

### Variables

```python
tetapkan nama = "PyID"
tetapkan angka = 100
tetapkan aktif = benar
tetapkan data = kosong
```

### Conditional Statements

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

### Arrays

```python
tetapkan angka = [10, 20, 30, 40]

untuk item dalam angka:
    cetak(item)
```

## 🧩 Acode Plugin

PyID also provides an Acode plugin with syntax highlighting for `.pyid` files.

Features:
- Keyword highlighting
- String highlighting
- Number highlighting
- Comment highlighting
- Operator highlighting

Plugin directory:

```text
acode-plugin/
```

## 📂 Project Structure

```text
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
```

## 🛠️ Development

Clone the repository:

```bash
git clone https://github.com/Termalk-X/PyID.git
cd PyID
```

Install dependencies:

```bash
npm install
```

Run directly from source:

```bash
node pyid.js main.pyid
```

## 🗺️ Roadmap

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

## 🤝 Contributing

Contributions, ideas, and suggestions are welcome!

Feel free to fork this repository and submit a pull request.

## 📜 License

No license has been specified yet.

## 👨‍💻 Developer

Created by [@Termalk-X](https://github.com/Termalk-X).

---

## Note
The PyID language will continue to be updated.

<p align="center">
  <strong>PyID — Programming in Indonesian. 🇮🇩</strong>
</p>
