"use strict";

(() => {
  const verbs = [
    ["ambil", "mengambil", "Aina mengambil kain dari atas meja."],
    ["bawa", "membawa", "Amir membawa baldi ke garaj."],
    ["cuci", "mencuci", "Ayah mencuci kereta dengan span."],
    ["lap", "mengelap", "Siti mengelap cermin dengan kain kering."],
    ["bantu", "membantu", "Saya membantu ibu di dapur."],
    ["guna", "menggunakan", "Kami menggunakan berus untuk menyental lantai."],
    ["jaga", "menjaga", "Mereka menjaga kebersihan kelas."],
    ["buang", "membuang", "Dia membuang sampah ke dalam tong sampah."],
    ["lihat", "melihat", "Saya melihat sehelai kain di atas meja."],
    ["pilih", "memilih", "Lina memilih berus yang kecil."],
    ["buat", "membuat", "Kami membuat jadual bertugas."],
    ["simpan", "menyimpan", "Ali menyimpan skru di dalam bekas."],
    ["punya", "mempunyai", "Saya mempunyai dua buah basikal."],
    ["jadi", "menjadi", "Kelas kami menjadi bersih."],
    ["dapat", "mendapat", "Kami mendapat hadiah."],
    ["beri", "memberikan", "Ibu memberikan tuala kepada saya."],
    ["hasil", "menghasilkan", "Mereka menghasilkan poster keselamatan."],
    ["pulang", "pulang", "Kami pulang ke rumah."],
    ["main", "bermain", "Adik bermain di taman."],
    ["baca", "membaca", "Saya membaca arahan itu."],
    ["ikut", "mengikut", "Amin mengikut ayah ke bengkel."],
    ["laku", "melakukan", "Kami melakukan senaman ringan."],
    ["cari", "mencari", "Dia mencari kunci kereta."],
    ["terima", "menerima", "Kamu menerima surat daripada siapa?"],
    ["ajar", "belajar", "Kita belajar bersama-sama."],
    ["minta", "meminta", "Dia meminta bantuan guru."],
    ["beli", "membeli", "Ayah membeli tayar baharu."],
    ["sedia", "menyediakan", "Ibu menyediakan sarapan."]
  ];
  window.VERBS = verbs;
  const pick = (prompt, choices, correct, skill = "vocabulary", checkpoint) =>
    ({ prompt, choices, correct, points: 1, skill, checkpoint });
  const build = (...tiles) => ({ prompt: "Susun frasa menjadi ayat yang betul.", tiles, points: 1, skill: "order" });
  const write = (prompt, model, rubric, sentences = 1, points = 2) =>
    ({ prompt, model, rubric, sentences, points, skill: "writing" });
  const stage = (title, minutes, items, extra) => ({ title, minutes, items, ...extra });
  function teach(start, words) {
    const group = verbs.slice(start, start + 4);
    return stage("Teach", 8, group.map(([root, verb, example], i) => {
      const choices = [group[(i + 1) % 4][1], group[(i + 2) % 4][1]];
      const correct = (start + 2 * i + 1) % 3;
      choices.splice(correct, 0, verb);
      return { ...pick(example.replace(verb, "____"), choices, correct), root, verb, example };
    }), { deck: true, words: [...group.map(v => v[1]), ...words],
      coach: "Match the root to its action. Open the garage for examples. Tap tricky words to save them." });
  }
  window.WEEK_ONE = [
    {
      title: "Rainy day car wash", goal: "Pick the right action to clean the car.",
      stages: [
        stage("Test", 5, [
          pick("Aina ____ kain dari atas meja.", ["menutup", "mengambil", "menolak"], 1),
          pick("Apakah lawan kata bagi kotor?", ["bersih", "basah", "tebal"], 0)
        ]),
        teach(0, ["hujan", "kain", "span", "cermin", "berlumpur"]),
        stage("Practice", 10, [
          pick("Siapakah yang membawa baldi?", ["Ayah", "Aina", "Amir"], 2, "reading", 0),
          pick("Amir mencuci kereta dengan apa?", ["kain", "span", "berus"], 1, "comprehension"),
          pick("Manakah kata kerja dalam ayat terakhir?", ["mengelap", "cermin", "kain"], 0, "grammar")
        ], { passage: "Kereta ayah kotor selepas hujan. Amir membawa baldi ke garaj. Dia mencuci kereta dengan span. Kemudian, dia mengelap cermin dengan kain." }),
        stage("Verify", 10, [
          pick("Bagaimanakah keadaan tayar sebelum dicuci?", ["kering", "bersih", "berlumpur"], 2, "reading", 1),
          pick("Mengapakah Siti mencuci tayar itu?", ["Kerana tayar itu kotor.", "Kerana berus itu kecil.", "Kerana tayar itu baharu."], 0, "comprehension", 2),
          pick("Apakah perbuatan Siti dalam ayat pertama?", ["mencuci", "membawa", "mengelap"], 1, "grammar")
        ], { passage: "Siti membawa berus ke luar rumah. Dia mencuci tayar kerana tayar itu berlumpur." }),
        stage("Retest", 7, [
          pick("Meja itu basah. Mei ____ permukaan meja dengan kain kering.", ["membawa", "membuka", "mengelap"], 2),
          pick("Sebelum makan, Ravi ____ tangan dengan sabun dan air.", ["mencuci", "mengambil", "membawa"], 0)
        ])
      ]
    },
    {
      title: "Bina ayat · Teamwork", goal: "Build a sentence. Then write your own.",
      stages: [
        stage("Test", 5, [
          pick("Lina ____ buku ke sekolah di dalam begnya.", ["mencuci", "mengelap", "membawa"], 2),
          pick("Ali ____ sebatang pensel dari dalam kotak.", ["mengambil", "mencuci", "menutup"], 0)
        ]),
        teach(4, ["untuk", "dengan", "dia", "mereka"]),
        stage("Practice", 10, [
          build("Saya", "membantu", "rakan saya."),
          write("Bina satu ayat dengan perkataan “menggunakan” dan “berus”.",
            "Saya menggunakan berus untuk mencuci kasut.", "One mark for using both words correctly and one for a complete sentence.")
        ], { passage: "Siapa + kata kerja + apa\nAli mencuci kasut.\n\nDengan apa? Dengan berus.\nUntuk apa? Untuk mencuci kasut." }),
        stage("Verify", 10, [
          write("Lina menjaga kebersihan kelas. Gantikan nama Lina dengan kata ganti nama yang sesuai. Tulis semula ayat itu.",
            "Dia menjaga kebersihan kelas.", "One mark for Dia and one for keeping the meaning."),
          write("Lina dan Adam membuang sampah ke dalam tong sampah. Gantikan nama mereka dengan satu kata ganti nama. Tulis semula ayat itu.",
            "Mereka membuang sampah ke dalam tong sampah.", "One mark for Mereka and one for the full action.")
        ]),
        stage("Retest", 7, [
          write("Selepas makan, apakah yang kamu lakukan di rumah? Bina satu ayat dengan “membantu” atau “mencuci”.",
            "Selepas makan, saya membantu ayah mencuci pinggan.", "One mark for an appropriate action and one for a clear sentence.")
        ])
      ]
    },
    {
      title: "Bina ayat · Link ideas", goal: "Choose the action. Explain why. Write three sentences.",
      stages: [
        stage("Test", 5, [
          { ...pick("Aina membuka laci lalu ____ sebatang pensel dari dalamnya.", ["membawa", "mengambil", "mencuci"], 1), verb: "mengambil", clue: "Pensel itu di dalam laci. Kini pensel itu di tangan Aina." },
          { ...pick("Ravi ____ beg sukan dari rumah ke sekolah.", ["membawa", "mengelap", "mencuci"], 0), verb: "membawa", clue: "Ravi pergi ke sekolah dengan beg itu di bahunya." },
          { ...pick("Selepas bermain bola, Amir ____ kasut yang berlumpur dengan sabun dan air.", ["mengambil", "mengelap", "mencuci"], 2), verb: "mencuci", clue: "Amir menggunakan sabun dan air untuk menghilangkan lumpur." },
          { ...pick("Selepas mencuci kasut, Amir ____ kasut itu dengan kain kering.", ["mengelap", "membawa", "mengambil"], 0), verb: "mengelap", clue: "Kasut sudah bersih tetapi masih basah. Amir menggunakan kain kering." }
        ]),
        {
          ...teach(8, ["kerana", "supaya", "kemudian", "laluan", "berlumpur"]),
          passage: "Sebab → Saya mengelap kerusi kerana kerusi itu basah.\nTujuan → Saya mengelap kerusi supaya kerusi itu kering.",
          coach: "Ask what was true before the action and what the child wanted to happen afterwards."
        },
        stage("Practice", 10, [
          { ...pick("Siti mencuci tayar ____ tayar itu berlumpur.", ["supaya", "kerana", "kemudian"], 1, "grammar"), clue: "Sebelum dicuci, tayar itu sudah berlumpur. Apakah sebab Siti mencucinya?" },
          { ...pick("Siti mencuci tayar ____ tayar itu bersih semula.", ["dengan", "kemudian", "supaya"], 2, "grammar"), clue: "Siti mahu tayar itu bersih. Apakah tujuan Siti mencucinya?" },
          build("Saya membawa", "payung", "kerana", "hari hujan."),
          build("Saya menyimpan", "skru di dalam bekas", "supaya", "skru itu tidak hilang."),
          { ...write("Laluan ke kelas basah. Lina memilih laluan lain. Mengapakah Lina memilih laluan lain? Tulis satu ayat lengkap.",
            "Lina memilih laluan lain kerana laluan ke kelas basah.", "One mark for Lina’s action and one for linking the reason with kerana. Accept an equivalent full sentence."),
            links: ["kerana"] }
        ], { passage: "kerana → sebab\nsupaya → tujuan\nKemudian, … → tindakan seterusnya" }),
        stage("Verify", 10, [
          pick("Air tertumpah di atas meja. Apakah tindakan yang paling sesuai?", ["Membawa meja ke luar.", "Mengelap meja dengan kain.", "Mengambil buku dari rak."], 1, "comprehension"),
          { ...write("Kamu melihat sebuah basikal yang kotor. Tulis tiga ayat. Apakah yang kamu lihat? Apakah alat yang kamu pilih dan mengapa? Apakah yang kamu lakukan kemudian?",
            "Saya melihat sebuah basikal yang kotor. Saya memilih berus kerana tayar basikal itu berlumpur. Kemudian, saya menyental tayar itu.",
            "One mark each for the observation, a tool with a sensible reason, and the next action. Accept any suitable tool and action.", 3, 3),
            links: ["kerana", "kemudian"], checkpoint: 0 }
        ]),
        stage("Retest", 7, [
          pick("Nadia ____ bekas makanan dari dapur ke meja makan.", ["mengelap", "mencuci", "membawa"], 2),
          { ...write("Kamu hendak menyeberang jalan. Mengapakah kamu perlu melihat ke kiri dan ke kanan dahulu? Tulis satu ayat lengkap yang menyatakan tujuan kamu.",
            "Saya melihat ke kiri dan ke kanan supaya saya dapat menyeberang jalan dengan selamat.",
            "One mark for the action and one for a sensible purpose linked with supaya or an equivalent construction. Check capitals and the final full stop."),
            checkpoint: 1 }
        ])
      ]
    },
    {
      title: "Karangan · Park clean-up", goal: "Plan four ideas. Write one short story.",
      stages: [
        stage("Test", 5, [
          pick("Kami ____ sampah ke dalam tong sampah.", ["menjaga", "membuat", "membuang"], 2),
          pick("Kami membersihkan taman ____ kanak-kanak dapat bermain dengan selamat.", ["kerana", "supaya", "kemudian"], 1, "grammar")
        ]),
        stage("Teach", 7, [
          pick("Ayat manakah yang menyatakan masa, tempat dan orang yang terlibat?", ["Pada hari Ahad, kami berkumpul di taman.", "Taman itu bersih.", "Saya mengambil penyapu."], 0, "comprehension"),
          { ...build("Saya mengambil penyapu.", "Kemudian, saya menyapu daun kering.", "Akhirnya, laluan itu bersih."),
            prompt: "Susun tiga ayat ini mengikut urutan peristiwa." },
          pick("Pilih penutup yang sesuai selepas aktiviti gotong-royong.", ["Saya baru tiba di taman.", "Saya akan memilih berus.", "Kami gembira kerana taman sudah bersih."], 2, "comprehension")
        ], { deck: true, words: verbs.slice(0, 12).map(v => v[1]), passage: "1  Siapa, bila dan di mana?\n2  Aktiviti pertama\n3  Aktiviti kedua dan tujuannya\n4  Hasil dan perasaan" }),
        stage("Practice", 8, [
          ["Siapa, bila dan di mana?", "Saya dan keluarga · pagi Ahad · di taman"],
          ["Apakah aktiviti pertama kamu?", "mengambil beg sampah"],
          ["Apakah aktiviti kedua dan tujuannya?", "mengutip sampah supaya taman bersih"],
          ["Apakah hasilnya? Bagaimanakah perasaan kamu?", "taman bersih · gembira"]
        ].map(([prompt, model]) => ({ prompt, model, note: true, skill: "writing", points: 0 })),
        { passage: "Gotong-royong di taman\n\nCatat idea ringkas untuk karangan kamu.", coach: "Short notes are enough. His plan will appear alongside the writing task." }),
        stage("Verify", 15, [
          { ...write("Tulis karangan bertajuk “Gotong-royong di Taman” dalam lima hingga enam ayat. Gunakan sekurang-kurangnya tiga kata kerja yang dipelajari dan “kerana” atau “supaya”.",
            "Pada pagi Ahad, saya dan keluarga menyertai aktiviti gotong-royong di taman. Saya membawa beg sampah. Saya membantu ayah mengutip botol kosong. Kemudian, kami membuang sampah ke dalam tong sampah supaya taman itu bersih. Kami berasa gembira kerana taman itu cantik semula.",
            "One mark each for an opening with who, when and where, two clear actions, a reason or purpose, and an ending with a result or feeling.", 5, 4), essay: true }
        ], { plan: true }),
        stage("Retest", 5, [
          write("Di kantin sekolah, apakah yang kamu lakukan untuk menjaga kebersihan? Tulis satu ayat dengan “kerana” atau “supaya”.",
            "Saya mengelap meja supaya rakan saya dapat makan dengan selesa.", "One mark for a canteen action and one for linking a reason or purpose.")
        ])
      ]
    }
  ];
})();
