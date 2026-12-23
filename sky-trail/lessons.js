"use strict";

window.skyLessons = [
  { title: "Pick the action", words: ["menutup", "menggunakan", "menjaga"] },
  { title: "Link ideas", words: ["dengan", "selepas", "supaya"] },
  { title: "Names & actions", words: ["mereka", "kata kerja", "kata nama am"] },
  { title: "Find the clues", words: ["dari", "bertugas", "bagaimanakah"] }
];

// Use different situations for the example, the question and the sentence build.
window.skyCards = {
  menutup: {
    example: "Mei menutup pintu kereta.",
    clue: "Close the door. Membuka means open.",
    question: "Hujan mula turun. Ibu ___ tingkap agar air hujan tidak masuk.",
    options: ["membuka", "mengelap"],
    tiles: ["Ravi", "menutup", "botol air", "selepas minum."]
  },
  menggunakan: {
    example: "Saya menggunakan pembaris untuk melukis garisan.",
    clue: "Which tool do you use?",
    question: "Amin ___ pam untuk mengisi angin ke dalam tayar.",
    options: ["membuka", "menjaga"],
    tiles: ["Kami", "menggunakan", "gunting", "untuk memotong kertas."]
  },
  menjaga: {
    example: "Saya menjaga adik ketika ibu memasak.",
    clue: "Look after a person or take care of something.",
    question: "Kita mesti ___ kesihatan dengan makan makanan yang berkhasiat.",
    options: ["membuang", "membuka"],
    tiles: ["Siti", "menjaga", "anak kucing", "yang sakit."]
  },
  dengan: {
    example: "Ibu memotong buah dengan pisau.",
    clue: "With what? Look for the tool.",
    question: "Ravi mengelap cermin ___ kain kering.",
    options: ["supaya", "selepas"],
    tiles: ["Saya", "mengikat", "kotak itu", "dengan tali."]
  },
  selepas: {
    example: "Saya mandi selepas bermain bola.",
    clue: "What happens after the game?",
    question: "Loceng berbunyi dahulu. Kami keluar dari kelas ___ loceng berbunyi.",
    options: ["supaya", "sebelum"],
    tiles: ["Kami", "mengemas", "meja", "selepas makan."]
  },
  supaya: {
    example: "Saya membawa payung supaya saya tidak basah.",
    clue: "What do you want to happen? Kemudian means next.",
    question: "Amir menyimpan kunci di dalam laci ___ kunci itu tidak hilang.",
    options: ["kemudian", "dengan"],
    tiles: ["Lina", "belajar", "dengan tekun", "supaya dia berjaya."]
  },
  mereka: {
    example: "Mei dan Ali tiba. Mereka menaiki bas.",
    clue: "Two people here. Dia means just one.",
    question: "Amin dan Siti menyertai perlumbaan. ___ berlatih setiap pagi.",
    options: ["dia", "kamu"],
    tiles: ["Mereka", "membawa", "bekalan makanan", "ke taman."]
  },
  "kata kerja": {
    example: "Amir berlari. “Berlari” ialah kata kerja.",
    clue: "Find the action. What does Amir do?",
    question: "“Mengayuh” menunjukkan perbuatan dalam ayat “Ali mengayuh basikal”. Perkataan itu ialah ___.",
    options: ["kata nama am", "kata ganti nama"],
    tiles: ["Perkataan", "“menulis”", "ialah", "kata kerja."]
  },
  "kata nama am": {
    example: "“Kucing” ialah kata nama am.",
    clue: "A general name, like cat. A specific name is kata nama khas.",
    question: "“Kereta” ialah nama umum bagi sejenis kenderaan. Perkataan itu ialah ___.",
    options: ["kata ganti nama", "kata nama khas"],
    tiles: ["Perkataan", "“buku”", "ialah", "kata nama am."]
  },
  dari: {
    example: "Ayah memandu dari rumah ke sekolah.",
    clue: "Use dari for places, time or direction. Use daripada for a person giving something.",
    question: "Kereta api itu bergerak ___ Butterworth ke Kuala Lumpur.",
    options: ["daripada", "dengan"],
    tiles: ["Kami", "berjalan", "dari kantin", "ke kelas."]
  },
  bertugas: {
    example: "Hari ini giliran saya bertugas di kelas.",
    clue: "It is your turn to do a job.",
    question: "Pengawal itu sedang ___ di pintu pagar sekolah.",
    options: ["tertumpah", "berlumpur"],
    tiles: ["Abang", "bertugas", "sebagai pengadil", "pada hari sukan."]
  },
  bagaimanakah: {
    example: "Bagaimanakah kamu datang? Saya menaiki bas.",
    clue: "Ask how something is done. Manakah asks which one.",
    question: "___ cara kamu membersihkan kasut? Saya menyental kasut dengan berus.",
    options: ["manakah", "mengapakah"],
    tiles: ["Bagaimanakah", "kamu", "membuat", "kapal terbang kertas ini?"]
  }
};
