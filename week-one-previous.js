"use strict";

window.PREVIOUS_WEEK_ONE = [
  {
    title: "BM basics · Pick the answer",
    goal: "Spot names, actions and describing words. Tap an answer for each question.",
    stages: [
      {
        title: "Test",
        minutes: 10,
        coach: "Let him choose first. Note any help with the person, description and reason questions.",
        passage: "Aina menolak kereta merah. Rodanya kotor. Aina mengambil kain untuk mengelap roda.",
        items: [
          {
            skill: "grammar",
            prompt: "Yang manakah kata nama am?",
            choices: ["merah", "kereta", "menolak"],
            correct: 1,
            points: 1
          },
          {
            skill: "grammar",
            prompt: "Yang manakah kata kerja?",
            choices: ["menolak", "roda", "kotor"],
            correct: 0,
            points: 1
          },
          {
            skill: "grammar",
            prompt: "Yang manakah kata adjektif warna?",
            choices: ["kain", "mengelap", "merah"],
            correct: 2,
            points: 1
          },
          {
            skill: "reading",
            prompt: "Siapakah yang menolak kereta?",
            choices: ["Ravi", "Aina", "Hana"],
            correct: 1,
            points: 1,
            checkpoint: 0
          },
          {
            skill: "comprehension",
            prompt: "Apakah keadaan roda?",
            choices: ["Kotor", "Bersih", "Pancit"],
            correct: 0,
            points: 1,
            checkpoint: 1
          },
          {
            skill: "comprehension",
            prompt: "Mengapakah Aina mengambil kain?",
            choices: ["Untuk menutup kereta.", "Untuk mengangkat roda.", "Untuk mengelap roda."],
            correct: 2,
            points: 1,
            checkpoint: 2
          }
        ]
      },
      {
        title: "Teach",
        minutes: 5,
        coach: "Point to a name, an action and a description. Tap any tricky words to save them for Week 2.",
        passage: "Ravi mencuci kereta biru. Dia menggunakan span. ‘Ravi’ ialah kata nama khas. ‘Kereta’ ialah kata nama am. ‘Dia’ menggantikan nama Ravi. ‘Mencuci’ ialah kata kerja. ‘Biru’ ialah kata adjektif warna.",
        words: ["Ravi", "kereta", "span", "dia", "mencuci", "menolak", "mengelap", "biru", "kotor", "bersih"],
        items: []
      },
      {
        title: "Practice",
        minutes: 10,
        coach: "Find a clue together. If a choice is wrong, try again.",
        passage: "Mei mengelap cermin yang kotor dengan kain. Kini cermin itu bersih.",
        items: [
          {
            skill: "grammar",
            prompt: "Yang manakah kata nama khas?",
            choices: ["cermin", "kain", "Mei"],
            correct: 2,
            points: 1
          },
          {
            skill: "grammar",
            prompt: "Mei mengambil kain. ___ mengelap cermin.",
            choices: ["Dia", "Mereka", "Kami"],
            correct: 0,
            points: 1
          },
          {
            skill: "vocabulary",
            prompt: "Apakah maksud ‘mengelap’ dalam petikan?",
            choices: ["Menutup cermin dengan kain.", "Membersihkan permukaan dengan kain.", "Mencuci kain dengan air."],
            correct: 1,
            points: 1
          },
          {
            skill: "vocabulary",
            prompt: "Apakah lawan kata bagi ‘kotor’?",
            choices: ["basah", "tebal", "bersih"],
            correct: 2,
            points: 1
          },
          {
            skill: "grammar",
            prompt: "Pilih ayat yang betul.",
            choices: ["Mei mengelap cermin.", "Mengelap Mei cermin.", "Mei cermin mengelap."],
            correct: 0,
            points: 1
          }
        ]
      },
      {
        title: "Verify",
        minutes: 10,
        coach: "Let him try the new passage alone. Review the clues together after the last answer.",
        passage: "Hana menyimpan skru kecil di dalam bekas supaya skru itu tidak hilang.",
        items: [
          {
            skill: "grammar",
            prompt: "Perkataan manakah yang menunjukkan perbuatan Hana?",
            choices: ["kecil", "menyimpan", "bekas"],
            correct: 1,
            points: 1
          },
          {
            skill: "grammar",
            prompt: "Yang manakah kata nama am dalam petikan?",
            choices: ["skru", "Hana", "kecil"],
            correct: 0,
            points: 1
          },
          {
            skill: "grammar",
            prompt: "Perkataan manakah yang menerangkan saiz skru?",
            choices: ["bekas", "hilang", "kecil"],
            correct: 2,
            points: 1
          },
          {
            skill: "comprehension",
            prompt: "Mengapakah Hana menyimpan skru di dalam bekas?",
            choices: ["Supaya skru itu bersih.", "Supaya skru itu tidak hilang.", "Supaya skru itu berkilat."],
            correct: 1,
            points: 1
          }
        ]
      },
      {
        title: "Retest",
        minutes: 5,
        coach: "Try these without hints. Review the first attempts before moving on to writing in Session 2.",
        passage: "Kumar membawa berus. Dia menyental tayar kerana tayar itu berlumpur.",
        items: [
          {
            skill: "reading",
            prompt: "Siapakah yang dimaksudkan dengan ‘Dia’?",
            choices: ["Kumar", "Hana", "Mei"],
            correct: 0,
            points: 1
          },
          {
            skill: "grammar",
            prompt: "Pilih kata kerja yang sesuai. Kumar ___ tayar dengan berus.",
            choices: ["berus", "bersih", "menyental"],
            correct: 2,
            points: 1
          },
          {
            skill: "vocabulary",
            prompt: "Tayar itu berlumpur. Bagaimanakah keadaan tayar itu?",
            choices: ["Licin dan kering", "Kotor", "Bersih"],
            correct: 1,
            points: 1
          },
          {
            skill: "comprehension",
            prompt: "Mengapakah Kumar menyental tayar?",
            choices: ["Tayar itu berlumpur.", "Tayar itu pancit.", "Tayar itu baharu."],
            correct: 0,
            points: 1
          }
        ]
      }
    ]
  },
  {
    title: "Name and describe the cars",
    goal: "Use common nouns, proper nouns, personal pronouns and adjectives.",
    stages: [
      {
        title: "Test",
        minutes: 10,
        coach: "Start with the reason question to recall the last session. Give your child a first try at each answer before you discuss the words.",
        passage: "Sofia membawa kain ke Garaj Mutiara kerana tempat duduk keretanya basah.",
        items: [
          {
            skill: "comprehension",
            prompt: "Mengapakah Sofia membawa kain?",
            model: "Sofia membawa kain kerana tempat duduk keretanya basah.",
            points: 1
          },
          {
            skill: "grammar",
            prompt: "Yang manakah kata nama khas bagi sebuah tempat?",
            choices: ["kereta", "Garaj Mutiara", "Sofia"],
            correct: 1,
            points: 1
          },
          {
            skill: "grammar",
            prompt: "Perkataan manakah menerangkan keadaan tempat duduk dalam petikan?",
            model: "basah",
            points: 1
          }
        ]
      },
      {
        title: "Teach",
        minutes: 5,
        coach: "Point out the common noun and proper noun in the example. Ask your child to point to the speaker and listener in the text. Run the race and have them write a description of one car using a visible clue.",
        passage: "‘Pemandu’ ialah kata nama am. ‘Farah’ ialah kata nama khas dan bermula dengan huruf besar. Farah berkata kepada Ali, ‘Saya membawa peta. Awak boleh memegangnya.’ Kita boleh menggunakan ‘dia’ apabila bercakap tentang Farah. Dalam ayat ‘Cermin itu bersih’, perkataan ‘bersih’ ialah kata adjektif yang menerangkan keadaan cermin.",
        graphic: "race",
        words: ["pemandu", "peta", "litar", "bengkel", "debu", "bersih", "kotor", "laju", "perlahan", "licin"],
        items: []
      },
      {
        title: "Practice",
        minutes: 10,
        coach: "Replay the five-second race and read the clues together. Compare the distances. Ask your child to point to a clue before choosing a description, then try the two language questions.",
        graphic: "race",
        items: [
          {
            skill: "grammar",
            prompt: "Pilih kata adjektif yang paling sesuai untuk gerakan Kereta B berbanding Kereta A.",
            choices: ["kotor", "perlahan", "laju"],
            correct: 2,
            points: 1
          },
          {
            skill: "grammar",
            prompt: "Dalam ayat ‘Hafiz membawa kereta ke Litar Delima’, salin satu kata nama am dan kata nama khas bagi tempat.",
            model: "Kata nama am: kereta. Kata nama khas: Litar Delima.",
            rubric: "Award one point for ‘kereta’ and one for ‘Litar Delima’ with capitals.",
            points: 2
          },
          {
            skill: "grammar",
            prompt: "Hafiz berkata kepada Ravi, ‘___ membawa kereta merah.’ Hafiz sedang bercakap tentang dirinya. Isi tempat kosong.",
            model: "Saya membawa kereta merah.",
            points: 1
          }
        ]
      },
      {
        title: "Verify",
        minutes: 10,
        coach: "Let your child answer independently. Afterward, have them circle each pronoun and write who it refers to.",
        passage: "Lina dan Adam berada di Bengkel Kenari. Lina menunjukkan tayar baharu kepada Adam. Tiada debu pada tayar itu.",
        items: [
          {
            skill: "grammar",
            prompt: "Nyatakan kata nama khas bagi tempat dan satu kata nama am bagi benda dalam petikan.",
            model: "Kata nama khas: Bengkel Kenari. Kata nama am: tayar.",
            rubric: "Award one point for the place name and one for ‘tayar’ or ‘debu’.",
            points: 2
          },
          {
            skill: "writing",
            prompt: "Gantikan ‘Lina’ dalam ayat kedua dengan kata ganti nama diri yang sesuai. Kemudian tulis satu ayat yang menerangkan keadaan tayar berdasarkan petikan.",
            model: "Dia menunjukkan tayar baharu kepada Adam. Tayar itu bersih.",
            rubric: "Award one point for a correct substitution and one point for a sentence with an adjective supported by the passage.",
            points: 2
          }
        ]
      },
      {
        title: "Retest",
        minutes: 5,
        coach: "Keep the earlier examples closed. Let your child read back the answer and check their capitals and full stops.",
        items: [
          {
            skill: "writing",
            prompt: "Cipta nama untuk sebuah kedai basikal. Tulis dua ayat tentang seorang pemandu di kedai itu. Gunakan nama kedai, satu kata adjektif dan satu kata ganti nama diri.",
            model: "Pemandu itu melihat basikal merah di Kedai Basikal Ria. Dia mahu membeli basikal itu.",
            rubric: "Award one point each for a capitalised shop name, a fitting adjective and a pronoun with a clear referent.",
            points: 3
          }
        ]
      }
    ]
  },
  {
    title: "Build sentences with verbs",
    goal: "Recognise root verbs and prefixes, and put words in order to make clear sentences.",
    stages: [
      {
        title: "Test",
        minutes: 10,
        coach: "Give your child a first try. The first question recalls pronouns, and the next two show how they currently read verbs and order words.",
        items: [
          {
            skill: "grammar",
            prompt: "Gantikan ‘Rani’ dengan kata ganti nama diri yang sesuai. ‘Rani membasuh cawan.’",
            model: "Dia membasuh cawan.",
            points: 1
          },
          {
            skill: "grammar",
            prompt: "Apakah kata dasar bagi ‘membasuh’?",
            model: "basuh",
            points: 1
          },
          {
            skill: "order",
            prompt: "Susun semua bahagian ini menjadi satu ayat. ‘basikal itu / Farid / membaiki’",
            model: "Farid membaiki basikal itu.",
            points: 1
          }
        ]
      },
      {
        title: "Teach",
        minutes: 5,
        coach: "Point to the actor, action and object in the first sentence. Compare where the object appears in the second. Circle the root and underline the prefix in each form.",
        passage: "Kata dasar ‘susun’ menjadi ‘menyusun’ atau ‘disusun’. Dalam ayat aktif ‘Farah menyusun kotak’, Farah ialah pelaku. Ayat pasif ‘Kotak disusun oleh Farah’ bermula dengan benda yang menerima tindakan. Imbuhan ‘di-’ ditulis rapat pada kata kerja, seperti ‘disusun’.",
        words: ["susun", "menyusun", "disusun", "lap", "mengelap", "dilap", "tolak", "menolak", "ditolak"],
        items: []
      },
      {
        title: "Practice",
        minutes: 10,
        coach: "Ask your child to point to who is doing the action in each sentence. Have them check the sentence they built, then change which part comes first.",
        items: [
          {
            skill: "grammar",
            prompt: "Pilih kata kerja yang sesuai. ‘Iman ___ meja dengan kain.’",
            choices: ["dilap", "mengelap", "lapkan"],
            correct: 1,
            points: 1
          },
          {
            skill: "order",
            prompt: "Susun semua bahagian ini menjadi satu ayat. ‘oleh Jalil / ditolak / Troli itu’",
            model: "Troli itu ditolak oleh Jalil.",
            points: 1
          },
          {
            skill: "writing",
            prompt: "Tulis semula ‘Buku itu disusun oleh Hana’ supaya bermula dengan nama pelaku.",
            model: "Hana menyusun buku itu.",
            points: 1
          }
        ]
      },
      {
        title: "Verify",
        minutes: 10,
        coach: "Let your child work alone, then check together that the passive answer keeps the original actor and object.",
        items: [
          {
            skill: "order",
            prompt: "Susun semua bahagian ini menjadi satu ayat. ‘papan tanda / di pintu garaj / Kamil / memasang’",
            model: "Kamil memasang papan tanda di pintu garaj.",
            points: 1
          },
          {
            skill: "grammar",
            prompt: "Baca ayat ‘Yasmin mengangkat bakul’. Tulis kata dasar bagi kata kerjanya. Kemudian tulis semula ayat itu dalam bentuk pasif.",
            model: "Kata dasar: angkat. Bakul diangkat oleh Yasmin.",
            rubric: "Award one point for the root and one for a grammatical passive sentence that preserves the meaning.",
            points: 2
          }
        ]
      },
      {
        title: "Retest",
        minutes: 5,
        coach: "Give your child a new situation to write about. After they finish, ask them to find the verb in each sentence.",
        items: [
          {
            skill: "writing",
            prompt: "Bayangkan Suri sedang membersihkan garaj. Pilih satu benda yang dibersihkannya. Tulis satu ayat aktif dan satu ayat pasif tentang perbuatan yang sama.",
            model: "Suri mengelap rak. Rak dilap oleh Suri.",
            rubric: "Award one point per grammatical sentence if both describe the same action with the same actor and object.",
            points: 2
          }
        ]
      }
    ]
  },
  {
    title: "Try the 20-mark mini-assessment",
    goal: "Check vocabulary, grammar, comprehension, sentence order and short writing.",
    stages: [
      {
        title: "Test",
        minutes: 20,
        coach: "Give about 14 minutes for the first seven questions and six for writing. Save feedback until the paper is done. Use the item rubrics to mark written answers, accepting equivalent wording.",
        passage: "Pada petang Sabtu, Nisa dan Arif membantu di Bengkel Sentosa. Nisa mengelap bangku yang berdebu. Arif menyusun kotak di rak supaya laluan ke pintu tidak terhalang. Sebelum pulang, mereka membaiki sebuah kereta mainan untuk adik Arif.",
        items: [
          {
            skill: "vocabulary",
            prompt: "Apakah maksud ‘rak’ dalam petikan?",
            choices: ["Bekas untuk membawa barang.", "Tempat bertingkat untuk menyusun barang.", "Alat untuk membaiki barang."],
            correct: 1,
            points: 2
          },
          {
            skill: "vocabulary",
            prompt: "Apakah maksud ‘membaiki’ dalam petikan?",
            choices: ["Menghias sesuatu supaya kelihatan cantik.", "Mengalihkan sesuatu ke tempat lain.", "Memulihkan sesuatu yang rosak."],
            correct: 2,
            points: 2
          },
          {
            skill: "grammar",
            prompt: "Salin kata nama khas bagi tempat dan satu kata nama am bagi benda daripada petikan.",
            model: "Kata nama khas: Bengkel Sentosa. Kata nama am: bangku.",
            rubric: "Award one point for ‘Bengkel Sentosa’ with capitals and one point for a common noun for an object in the passage, such as ‘bangku’, ‘kotak’, ‘rak’, ‘pintu’ or ‘kereta mainan’.",
            points: 2
          },
          {
            skill: "grammar",
            prompt: "Tulis kata dasar bagi ‘menyusun’. Kemudian tulis bentuk pasif kata kerja itu.",
            model: "Kata dasar: susun. Bentuk pasif: disusun.",
            rubric: "Award one point for each correct form.",
            points: 2
          },
          {
            skill: "comprehension",
            prompt: "Siapakah yang mengelap bangku dan apakah keadaan bangku sebelum dilap?",
            model: "Nisa mengelap bangku itu. Bangku itu berdebu sebelum dilap.",
            rubric: "Award one point for Nisa and one point for the dusty condition.",
            points: 2
          },
          {
            skill: "comprehension",
            prompt: "Mengapakah Arif menyusun kotak di rak?",
            model: "Arif menyusun kotak di rak supaya laluan ke pintu tidak terhalang.",
            rubric: "Award one point for the idea of keeping access clear and one for identifying the route to the door.",
            points: 2
          },
          {
            skill: "order",
            prompt: "Susun semua bahagian ini menjadi satu ayat. ‘di dalam laci / pemutar skru / Hani / menyimpan’",
            model: "Hani menyimpan pemutar skru di dalam laci.",
            rubric: "Award one point for using all four parts, one for ordering them to form a grammatical sentence and one for sentence-initial capitalisation and a full stop.",
            points: 3
          },
          {
            skill: "writing",
            prompt: "Bayangkan kamu menguji kereta mainan yang sudah dibaiki. Tulis tiga ayat tentang tempat ujian, satu tindakan semasa ujian dan hasil ujian.",
            model: "Saya menguji kereta mainan di atas meja. Saya menekan butang pada alat kawalan. Kereta mainan itu bergerak hingga ke tepi meja.",
            rubric: "Award one point each for the test location, a plausible action during the test and a result. Award one point for three complete grammatical sentences and one for correct capitals and end punctuation throughout.",
            points: 5
          }
        ]
      },
      {
        title: "Teach",
        minutes: 5,
        coach: "Read the example together. Ask your child to underline the reason, then circle the person and object in the sentence. Point to the original and passive verbs and have them underline the shared root.",
        passage: "Nadia menutup tingkap kerana hujan turun. ‘Nadia’ ialah pelaku. ‘Tingkap’ ialah benda yang ditutup. Bahagian selepas ‘kerana’ menerangkan sebabnya. Ayat pasif ‘Tingkap ditutup oleh Nadia’ bermula dengan benda yang ditutup. Kata dasar bagi ‘menutup’ dan ‘ditutup’ ialah ‘tutup’.",
        items: []
      },
      {
        title: "Practice",
        minutes: 5,
        coach: "Work through this new sentence together. Ask your child to write the active sentence, then put the object first in the passive version.",
        items: [
          {
            skill: "order",
            prompt: "Susun semua bahagian ini menjadi satu ayat aktif. Kemudian tulis ayat pasif yang membawa maksud yang sama. ‘lampu / menyalakan / Mariam’",
            model: "Mariam menyalakan lampu. Lampu dinyalakan oleh Mariam.",
            rubric: "Award one point for each grammatical sentence with the original actor, action and object.",
            points: 2
          }
        ]
      },
      {
        title: "Verify",
        minutes: 5,
        coach: "Let your child answer independently. Check whether the reason is tied to the text and the new sentence still refers to the right person.",
        passage: "Zaki mengalihkan bakul kerana laluan ke stor terlalu sempit.",
        items: [
          {
            skill: "comprehension",
            prompt: "Mengapakah Zaki mengalihkan bakul?",
            model: "Zaki mengalihkan bakul kerana laluan ke stor terlalu sempit.",
            points: 1
          },
          {
            skill: "grammar",
            prompt: "Tulis semula ayat dalam petikan dengan menggantikan nama Zaki dengan kata ganti nama diri yang sesuai.",
            model: "Dia mengalihkan bakul kerana laluan ke stor terlalu sempit.",
            points: 1
          }
        ]
      },
      {
        title: "Retest",
        minutes: 5,
        coach: "Let your child write without the earlier examples. Look for a clear action, two places and a reason or purpose. Keep the sentence as a starting point for Week 2’s route work.",
        items: [
          {
            skill: "writing",
            prompt: "Bayangkan kamu menghantar bungkusan. Tulis satu ayat yang menyatakan tindakan kamu, tempat kamu bermula, destinasi dan sebab atau tujuan penghantaran. Gunakan ‘kerana’ atau ‘supaya’.",
            model: "Saya membawa bungkusan dari stor ke pejabat sekolah supaya kerani dapat menyerahkannya kepada guru kelas.",
            rubric: "Award one point each for a clear action, a starting place, a destination and a plausible reason or purpose linked with ‘kerana’ or ‘supaya’.",
            points: 4
          }
        ]
      }
    ]
  }
];
