"use strict";

(() => {
  const verbs = [
    ["ambil", "mengambil", "Aina mengambil kain dari atas meja."],
    ["bawa", "membawa", "Amir membawa baldi ke garaj."],
    ["cuci", "mencuci", "Ayah mencuci kereta dengan span."],
    ["lap", "mengelap", "Siti mengelap cermin yang basah dengan kain kering."],
    ["bantu", "membantu", "Saya membantu ibu memasak di dapur."],
    ["guna", "menggunakan", "Kami menggunakan berus untuk menyental lantai."],
    ["jaga", "menjaga", "Mereka menjaga kebersihan kelas."],
    ["buang", "membuang", "Dia membuang sampah ke dalam tong sampah."],
    ["lihat", "melihat", "Saya melihat burung di langit melalui tingkap."],
    ["pilih", "memilih", "Antara merah dengan biru, Lina memilih warna biru."],
    ["buat", "membuat", "Kami membuat sekeping kad dengan kertas, gunting dan gam."],
    ["simpan", "menyimpan", "Ali menyimpan skru di dalam bekas supaya tidak hilang."],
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
  const help = (item, hint, why) => ({ ...item, hint, why });
  // Saved answers store option numbers, so an answer checked before a wording change keeps the old wording.
  // New answers carry `rev`; keep item order, item count and the correct position when editing.
  window.itemFor = (item, answer) => item.was && answer && !answer.rev &&
    ["firstChoice", "checkedChoice", "score"].some(key => Number.isInteger(answer[key]))
    ? { ...item, ...item.was } : item;
  const write = (prompt, model, rubric, sentences = 1, points = 2) =>
    ({ prompt, model, rubric, sentences, points, skill: "writing" });
  const stage = (title, minutes, items, extra) => ({ title, minutes, items, ...extra });
  // [choices, correct, hint, why, earlier choices and sentence if they changed]
  const lessons = {
    ambil: [["membaca", "mengambil", "bermain"], 1, "The cloth is on the table. Which word means to pick it up?",
      "mengambil = to take. Aina takes the cloth from the table.", { choices: ["membawa", "mengambil", "mencuci"] }],
    bawa: [["membawa", "mencuci", "mengelap"], 0, "The pail (baldi) goes to the garage. What is Amir doing with it?",
      "membawa = to carry. Amir carries the pail to the garage."],
    cuci: [["membaca", "mengambil", "mencuci"], 2, "A sponge (span) helps make a car clean. What is Dad doing?",
      "mencuci = to wash. Dad washes the car with a sponge.", { choices: ["mengelap", "mengambil", "mencuci"] }],
    lap: [["meminum", "mengelap", "membaca"], 1, "What do you do with a dry cloth (kain kering)?",
      "mengelap = to wipe. You wipe a mirror with a dry cloth.",
      { choices: ["mengambil", "mengelap", "membawa"], example: "Siti mengelap cermin dengan kain kering." }],
    bantu: [["menggunakan", "menyimpan", "membantu"], 2, "Ibu means Mum. What do you do for Mum in the kitchen (dapur)?",
      "membantu = to help. I help Mum in the kitchen.",
      { choices: ["menggunakan", "menjaga", "membantu"], example: "Saya membantu ibu di dapur." }],
    guna: [["menjaga", "menggunakan", "membuang"], 1, "A brush (berus) is a tool. What do we do with a tool?",
      "menggunakan = to use. We use a brush to scrub the floor."],
    jaga: [["menjaga", "membuang", "mengambil"], 0, "Kebersihan means cleanliness. What do good pupils do for it?",
      "menjaga = to look after. They keep the class clean.", { choices: ["menjaga", "membuang", "membantu"] }],
    buang: [["membantu", "menggunakan", "membuang"], 2, "Rubbish (sampah) goes into the bin. What is happening to it?",
      "membuang = to throw away. The rubbish goes into the bin."],
    lihat: [["melihat", "membuat", "menyimpan"], 0, "Think about your eyes. Which word uses them?",
      "melihat = to see. You see things with your eyes.",
      { choices: ["melihat", "memilih", "membuat"], example: "Saya melihat sehelai kain di atas meja." }],
    pilih: [["mencuci", "menyimpan", "memilih"], 2, "Lina wants one thing, not the others. Which word fits?",
      "memilih = to choose. Lina picks the one she wants.",
      { choices: ["membuat", "menyimpan", "memilih"], example: "Lina memilih berus yang kecil." }],
    buat: [["menjaga", "membuat", "melihat"], 1, "Something new is being put together. Which word fits?",
      "membuat = to make. We make something new.",
      { choices: ["menyimpan", "membuat", "melihat"], example: "Kami membuat jadual bertugas." }],
    simpan: [["menyimpan", "melihat", "memilih"], 0, "The screws (skru) go into a box (bekas). What is Ali doing?",
      "menyimpan = to keep or put away. Ali keeps the screws in a box.",
      { example: "Ali menyimpan skru di dalam bekas." }]
  };
  function teach(start, words) {
    const group = verbs.slice(start, start + 4);
    return stage("Teach", 8, group.map(([root, verb, example]) => {
      const [choices, correct, hint, why, old] = lessons[root];
      const item = { ...help(pick(example.replace(verb, "____"), choices, correct), hint, why), root, verb, example };
      if (old) {
        const before = { choices, example, ...old };
        item.was = { choices: before.choices, example: before.example, prompt: before.example.replace(verb, "____") };
        item.rev = 2;
      }
      return item;
    }), { deck: true, words: [...group.map(v => v[1]), ...words],
      coach: "Match the root to its action. Open the verb cards for examples. Tap tricky words to save them." });
  }
  window.WEEK_ONE = [
    {
      title: "Rainy day car wash", goal: "Pick the right action to clean the car.",
      stages: [
        stage("Test", 5, [
          help(pick("Aina ____ kain dari atas meja.", ["menutup", "mengambil", "menolak"], 1), "The cloth is on the table. Which word means to pick it up?",
            "mengambil = to take. Aina takes the cloth from the table."),
          help(pick("Apakah lawan kata bagi kotor?", ["bersih", "basah", "tebal"], 0), "Lawan kata means opposite. Kotor means dirty.",
            "bersih = clean. It is the opposite of kotor (dirty).")
        ]),
        teach(0, ["hujan", "kain", "span", "cermin", "berlumpur"]),
        stage("Practice", 10, [
          help(pick("Siapakah yang membawa baldi?", ["Ayah", "Aina", "Amir"], 2, "reading", 0), "Siapakah means who. Find the word baldi (pail) in the story.",
            "The story says Amir membawa baldi: Amir carries the pail."),
          help(pick("Amir mencuci kereta dengan apa?", ["kain", "span", "berus"], 1, "comprehension"), "Apa means what. Find the sentence about washing the car.",
            "span = sponge. Amir washes the car with a sponge."),
          help(pick("Manakah kata kerja dalam ayat terakhir?", ["mengelap", "cermin", "kain"], 0, "grammar"), "Kata kerja means action word. Check the last sentence.",
            "mengelap (to wipe) is the action. The other two are things.")
        ], { passage: "Kereta ayah kotor selepas hujan. Amir membawa baldi ke garaj. Dia mencuci kereta dengan span. Kemudian, dia mengelap cermin dengan kain." }),
        stage("Verify", 10, [
          help(pick("Bagaimanakah keadaan tayar sebelum dicuci?", ["kering", "bersih", "berlumpur"], 2, "reading", 1), "Look near the word kerana (because). How was the tyre?",
            "berlumpur = muddy. The tyre was muddy before washing."),
          help(pick("Mengapakah Siti mencuci tayar itu?", ["Kerana tayar itu kotor.", "Kerana berus itu kecil.", "Kerana tayar itu baharu."], 0, "comprehension", 2), "Mengapakah means why. What was wrong with the tyre?",
            "The tyre was muddy, so it was dirty (kotor)."),
          help(pick("Apakah perbuatan Siti dalam ayat pertama?", ["mencuci", "membawa", "mengelap"], 1, "grammar"), "Perbuatan means action. Read only the first sentence.",
            "membawa = to carry. In the first sentence, Siti carries a brush.")
        ], { passage: "Siti membawa berus ke luar rumah. Dia mencuci tayar kerana tayar itu berlumpur." }),
        stage("Retest", 7, [
          help(pick("Meja itu basah. Mei ____ permukaan meja dengan kain kering.", ["membawa", "membuka", "mengelap"], 2), "The table is wet (basah). What can a dry cloth do?",
            "mengelap = to wipe. A dry cloth wipes the water away."),
          help(pick("Sebelum makan, Ravi ____ tangan dengan sabun dan air.", ["mencuci", "mengambil", "membawa"], 0), "Think of soap (sabun) and water before eating.",
            "mencuci = to wash. You wash your hands with soap and water.")
        ])
      ]
    },
    {
      title: "Bina ayat · Teamwork", goal: "Build a sentence. Then write your own.",
      stages: [
        stage("Test", 5, [
          help(pick("Lina ____ buku ke sekolah di dalam begnya.", ["mencuci", "mengelap", "membawa"], 2), "The books go to school inside a bag. What is Lina doing?",
            "membawa = to carry or bring. Lina brings books to school."),
          help(pick("Ali ____ sebatang pensel dari dalam kotak.", ["mengambil", "mencuci", "menutup"], 0), "The pencil comes out of the box. Which action is that?",
            "mengambil = to take. Ali takes a pencil out of the box.")
        ]),
        teach(4, ["untuk", "dengan", "dia", "mereka"]),
        stage("Practice", 10, [
          help(build("Saya", "membantu", "rakan saya."), "Who does it comes first, then the action, then who gets help."),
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
          { hint: "The pencil starts in the drawer (laci). Then Aina has it.", why: "mengambil = to take. Aina takes a pencil out of the drawer.", ...pick("Aina membuka laci lalu ____ sebatang pensel dari dalamnya.", ["membawa", "mengambil", "mencuci"], 1), verb: "mengambil", clue: "Pensel itu di dalam laci. Kini pensel itu di tangan Aina." },
          { hint: "The bag travels from home to school with Ravi.", why: "membawa = to carry. Ravi carries the sports bag to school.", ...pick("Ravi ____ beg sukan dari rumah ke sekolah.", ["membawa", "mengelap", "mencuci"], 0), verb: "membawa", clue: "Ravi pergi ke sekolah dengan beg itu di bahunya." },
          { hint: "The shoes are muddy. What do soap and water help you do?", why: "mencuci = to wash. Soap and water wash the mud off.", ...pick("Selepas bermain bola, Amir ____ kasut yang berlumpur dengan sabun dan air.", ["mengambil", "mengelap", "mencuci"], 2), verb: "mencuci", clue: "Amir menggunakan sabun dan air untuk menghilangkan lumpur." },
          { hint: "The shoe is clean but still wet. What does a dry cloth do?", why: "mengelap = to wipe. Amir wipes the wet shoe dry.", ...pick("Selepas mencuci kasut, Amir ____ kasut itu dengan kain kering.", ["mengelap", "membawa", "mengambil"], 0), verb: "mengelap", clue: "Kasut sudah bersih tetapi masih basah. Amir menggunakan kain kering." }
        ]),
        {
          ...teach(8, ["kerana", "supaya", "kemudian", "laluan", "berlumpur"]),
          passage: "Sebab → Saya mengelap kerusi kerana kerusi itu basah.\nTujuan → Saya mengelap kerusi supaya kerusi itu kering.",
          coach: "Ask what was true before the action and what the child wanted to happen afterwards."
        },
        stage("Practice", 10, [
          { hint: "The tyre was muddy first. Choose the word that gives a reason.", why: "kerana = because. It gives the reason: the tyre was muddy.", ...pick("Siti mencuci tayar ____ tayar itu berlumpur.", ["supaya", "kerana", "kemudian"], 1, "grammar"), clue: "Sebelum dicuci, tayar itu sudah berlumpur. Apakah sebab Siti mencucinya?" },
          { hint: "Siti wants a clean tyre. Choose the word that shows a goal.", why: "supaya = so that. It tells what Siti wants to happen.", ...pick("Siti mencuci tayar ____ tayar itu bersih semula.", ["dengan", "kemudian", "supaya"], 2, "grammar"), clue: "Siti mahu tayar itu bersih. Apakah tujuan Siti mencucinya?" },
          help(build("Saya membawa", "payung", "kerana", "hari hujan."), "Start with who and the action. Kerana (because) comes before the reason."),
          help(build("Saya menyimpan", "skru di dalam bekas", "supaya", "skru itu tidak hilang."), "Start with who and the action. Supaya (so that) comes before the goal."),
          { ...write("Laluan ke kelas basah. Lina memilih laluan lain. Mengapakah Lina memilih laluan lain? Tulis satu ayat lengkap.",
            "Lina memilih laluan lain kerana laluan ke kelas basah.", "One mark for Lina’s action and one for linking the reason with kerana. Accept an equivalent full sentence."),
            links: ["kerana"] }
        ], { passage: "kerana → sebab\nsupaya → tujuan\nKemudian, … → tindakan seterusnya" }),
        stage("Verify", 10, [
          help(pick("Air tertumpah di atas meja. Apakah tindakan yang paling sesuai?", ["Membawa meja ke luar.", "Mengelap meja dengan kain.", "Mengambil buku dari rak."], 1, "comprehension"), "Tertumpah means spilled. How do you clear up water?",
            "Wiping (mengelap) the table with a cloth clears the water."),
          { ...write("Kamu melihat sebuah basikal yang kotor. Tulis tiga ayat. Apakah yang kamu lihat? Apakah alat yang kamu pilih dan mengapa? Apakah yang kamu lakukan kemudian?",
            "Saya melihat sebuah basikal yang kotor. Saya memilih berus kerana tayar basikal itu berlumpur. Kemudian, saya menyental tayar itu.",
            "One mark each for the observation, a tool with a sensible reason, and the next action. Accept any suitable tool and action.", 3, 3),
            links: ["kerana", "kemudian"], checkpoint: 0 }
        ]),
        stage("Retest", 7, [
          help(pick("Nadia ____ bekas makanan dari dapur ke meja makan.", ["mengelap", "mencuci", "membawa"], 2), "The food box moves from the kitchen to the table.",
            "membawa = to carry. Nadia carries the food box to the table."),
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
          help(pick("Kami ____ sampah ke dalam tong sampah.", ["menjaga", "membuat", "membuang"], 2), "Rubbish (sampah) goes into the bin. What are we doing?",
            "membuang = to throw away. We throw rubbish into the bin."),
          help(pick("Kami membersihkan taman ____ kanak-kanak dapat bermain dengan selamat.", ["kerana", "supaya", "kemudian"], 1, "grammar"), "Safe play is the goal of cleaning. Which word shows a goal?",
            "supaya = so that. We clean so children can play safely.")
        ]),
        stage("Teach", 7, [
          help(pick("Ayat manakah yang menyatakan masa, tempat dan orang yang terlibat?", ["Pada hari Ahad, kami berkumpul di taman.", "Taman itu bersih.", "Saya mengambil penyapu."], 0, "comprehension"), "Look for one sentence that tells when, where and who.",
            "It has a time (Ahad, Sunday), a place (taman) and people (kami)."),
          { hint: "Think about time. Kemudian means next. Akhirnya means at last.", ...build("Saya mengambil penyapu.", "Kemudian, saya menyapu daun kering.", "Akhirnya, laluan itu bersih."),
            prompt: "Susun tiga ayat ini mengikut urutan peristiwa." },
          help(pick("Pilih penutup yang sesuai selepas aktiviti gotong-royong.", ["Saya baru tiba di taman.", "Saya akan memilih berus.", "Kami gembira kerana taman sudah bersih."], 2, "comprehension"), "Penutup means ending. The work is already finished.",
            "It ends the story: the park is clean and everyone is happy.")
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
