"use strict";

(() => {
  const write = (title, minutes, coach, prompt, model) => ({ title, minutes, coach, prompt, model });
  const pick = (title, minutes, coach, prompt, choices, correct, feedback, hint) => ({
    title, minutes, coach, prompt, choices, correct, feedback, hint
  });
  const visual = (title, items) => ({ title, items: items.map(([label, text]) => ({ label, text })) });
  const extra = (coach, prompt, model) => ({ coach, prompt, model });

  const garage = {
    title: "Names, descriptions and actions",
    theme: "Model car garage",
    goal: "Name people and objects, describe them, and say who does what.",
    sessions: [
      {
        title: "Who’s in the garage?",
        goal: "Try a quick baseline, then use common names, proper names and personal pronouns.",
        visual: visual("Kad garaj", [
          ["Bacaan ringkas", "Aina menolak kereta merah. Rodanya kotor. Aina mengambil kain untuk mengelap roda."],
          ["Kad nama am", "kereta · roda · kain · garaj"],
          ["Kad nama khas", "Aina · Ravi · Garaj Satria"],
          ["Kad suara", "Aina berkata, “Saya mengelap roda.” Ravi berkata kepada Aina, “Awak mengelap roda.” Ibu melihat Aina dan berkata, “Dia mengelap roda.”"]
        ]),
        stages: [
          write("Check where you’re starting", 5,
            "Use only the first card. Read it aloud once if your child prefers. Allow a first try at each item. Then give one short cue if needed, such as pointing to the relevant line. If you solve it together, record that. Note Independent, After a hint, or Together for each of the three items. Keep those notes for the garden check in Week 4.",
            "Siapakah yang menolak kereta? Apakah keadaan roda? Mengapakah Aina mengambil kain? Jawab ketiga-tiganya.",
            "Aina menolak kereta. Rodanya kotor. Aina mengambil kain untuk mengelap roda."),
          pick("Sort the name cards", 10,
            "Write the seven names from the two lists on scraps. Explain that a common noun names a kind of thing, while a proper noun names a particular person or place and starts with a capital. Sort each scrap, make a second pile with objects and names from your room, then choose one card from the first pile for this question.",
            "Yang manakah kata nama khas bagi sebuah tempat?",
            ["garaj", "Garaj Satria", "roda"], 1,
            "Garaj Satria is the name of a particular place. Compare it with garaj, which can refer to any garage."),
          write("Change who’s speaking", 10,
            "Move a toy or a pencil as the named person. Read each voice card in character, then swap the actors. Point to the speaker for saya, the listener for awak, and the person being discussed for dia. Say another set with a different action before writing.",
            "Ravi berkata, “Saya membawa kain.” Aina bercakap kepada Ravi. Kemudian Ibu bercakap tentang Ravi. Tulis ayat untuk Aina dan ayat untuk Ibu.",
            "Aina berkata, “Awak membawa kain.” Ibu berkata, “Dia membawa kain.”"),
          write("Explain one change", 5,
            "Have your child use a card to show what changed when Aina became the listener or the person being discussed. Say each version aloud and check that the action stays the same.",
            "Tulis satu ayat yang bermula dengan “Aina”. Tulis semula dengan “Dia”.",
            "Aina membersihkan roda. Dia membersihkan roda.")
        ],
        extension: extra(
          "Spend 15 minutes making four household label cards. Together identify two kinds of objects and two specific names. Then stage a pretend lost-and-found with turns as owner, helper and narrator.",
          "Tulis satu nama am dan satu nama khas daripada lakonan kamu. Tulis dua ayat tentang barang yang dijumpai.",
          "Nama am ialah buku. Nama khas ialah Nadia. Nadia menjumpai sebuah buku di atas meja. Dia membawa buku itu kepada ayah.")
      },
      {
        title: "Describe what you see",
        goal: "Choose an adjective that fits what you observe and explain the clue.",
        visual: visual("Kad pemerhatian", [
          ["Kereta A", "Badan kereta berkilat. Tiada lumpur pada rodanya. Kereta bergerak sejauh satu jubin dalam lima saat."],
          ["Kereta B", "Lumpur melekat pada badan kereta. Kereta bergerak sejauh tiga jubin dalam lima saat."],
          ["Kad sifat", "bersih · kotor · laju · perlahan"],
          ["Contoh", "Roda itu kotor. Kereta itu bergerak dengan laju."]
        ]),
        stages: [
          write("Look at two cars", 5,
            "Use two toys, erasers or sketches. Show a muddy surface on one sketch and a spotless surface on the other. Read the examples and point to the clue for each adjective you say.",
            "Pilih satu sifat untuk badan Kereta A dan satu sifat untuk badan Kereta B.",
            "Badan Kereta A bersih. Badan Kereta B kotor."),
          pick("Compare how they move", 10,
            "Mark three floor tiles or desk spaces. Move two objects for equal counts, one for one space and the other for three. Swap toys and repeat so your child describes what the object did in that trial, then point to the equivalent evidence on the card.",
            "Apakah sifat Kereta B berdasarkan jarak yang dilaluinya dalam lima saat?",
            ["bersih", "perlahan", "laju"], 2,
            "Both cars were observed for five seconds. Kereta B covered more tiles in that time, so its movement supports laju."),
          write("Describe what you observed", 10,
            "Put the four adjective cards face down. Take turns drawing one and choosing or acting out evidence for it. Say four complete sentences, one per card. Choose two to record and circle the evidence that supports each.",
            "Tulis satu ayat tentang keadaan Kereta B dan satu ayat tentang cara Kereta A bergerak.",
            "Badan Kereta B kotor. Kereta A bergerak dengan perlahan."),
          write("Fix a mixed-up description", 5,
            "Have your child test the claim against the two cards. Swap roles and invent another mistaken claim for your child to correct aloud.",
            "Betulkan ayat ini menggunakan kad Kereta A. “Lumpur melekat pada roda Kereta A.”",
            "Roda Kereta A bersih kerana tiada lumpur padanya.")
        ],
        extension: extra(
          "Over 15 minutes, compare two safe objects after a pretend workshop inspection. Draw what makes each look different and time how quickly two toy objects reach a mark. Describe both observations and let your child revise after rechecking the evidence.",
          "Tulis dua ayat tentang keadaan atau gerakan dua benda yang kamu perhatikan.",
          "Bakul biru itu bersih. Troli mainan bergerak dengan perlahan.")
      },
      {
        title: "Say who does what",
        goal: "Connect a base verb to its prefixed forms and shift the focus of a sentence.",
        visual: visual("Kad perbuatan", [
          ["Tolak", "tolak → menolak → ditolak"],
          ["Lap", "lap → mengelap → dilap"],
          ["Susun", "susun → menyusun → disusun"],
          ["Ayat aktif", "Ravi menolak kereta."],
          ["Ayat pasif", "Kereta ditolak oleh Ravi."]
        ]),
        stages: [
          write("Act out three base verbs", 5,
            "Say and act out tolak, lap and susun with safe objects. Explain that a base verb carries the action idea. Put each family of three on a separate line and have your child tap the unprefixed word in each.",
            "Tulis kata dasar bagi menolak, mengelap dan menyusun.",
            "tolak, lap, susun"),
          pick("Find the active sentence", 10,
            "Move a toy and ask who did the action. Build an actor–action–object row with paper cards. Repeat with all three actions, placing the actor first and selecting the active verb already shown on the cards. Read the options and test which one follows that pattern.",
            "Ayat yang manakah bermula dengan orang yang melakukan perbuatan?",
            ["Kereta ditolak oleh Ravi.", "Ravi menolak kereta.", "Roda dilap oleh Aina."], 1,
            "Ravi comes first and does the action. Menolak is the active verb in this sentence."),
          write("Shift the focus", 10,
            "Keep the miniature action the same. Move the object card to the beginning, take the di- form from the matching word family, and add oleh plus the actor. Try with all three examples orally, then write two passive versions.",
            "Tulis semula sebagai ayat pasif. Aina mengelap roda. Ravi menyusun kereta.",
            "Roda dilap oleh Aina. Kereta disusun oleh Ravi."),
          write("Check that the meaning stays", 5,
            "Say the active and passive versions one after the other. Ask your child to point to the same actor and object in both, and to identify which one starts each sentence.",
            "Tulis ayat aktif bagi “Kotak disusun oleh Aina.” Tulis kata dasar bagi kata kerja itu.",
            "Aina menyusun kotak. Kata dasarnya ialah susun.")
        ],
        extension: extra(
          "Spend 15 minutes staging a three-action toy garage video in your heads. One person performs the acts and the other narrates. Reorder the sentence cards to make each scene start with its object, then swap roles and try without cards.",
          "Pilih satu adegan. Tulis satu ayat aktif dan satu ayat pasif tentang adegan yang sama.",
          "Aina mengelap cermin. Cermin dilap oleh Aina.")
      },
      {
        title: "Try it in the kitchen",
        goal: "Use the same naming, describing and sentence patterns in a new setting.",
        visual: visual("Meja dapur", [
          ["Adegan", "Nadia dan Kumar berada di dapur. Pinggan di dalam besen masih kotor. Cawan di atas dulang sudah bersih."],
          ["Aksi", "Nadia mengelap meja. Kumar menyusun cawan di atas dulang."],
          ["Kad bantuan", "lap → mengelap → dilap · susun → menyusun → disusun"],
          ["Kad suara", "Nadia berkata kepada Kumar, “Awak menyusun cawan.”"]
        ]),
        stages: [
          write("Find names in a new place", 5,
            "Ask your child to read the scene and make two columns on paper. Prompt with the common and proper noun distinction if needed. Sort the actor names and any three objects.",
            "Salin dua nama khas dan dua nama am daripada kad Meja dapur.",
            "Nama khas ialah Nadia dan Kumar. Nama am ialah pinggan dan cawan."),
          pick("Match the description", 10,
            "Use a besen and tray or sketch them. Place a paper cup and plate in the right spots and describe them. Swap the objects, offer two new oral descriptions, and have your child correct you from the original text before choosing an answer.",
            "Ayat yang manakah sepadan dengan adegan pada kad?",
            ["Cawan di atas dulang sudah bersih.", "Cawan di dalam besen masih kotor.", "Pinggan di atas dulang sudah bersih."], 0,
            "The scene puts the clean cups on the tray. Check both the object and its position before settling on a description."),
          write("Tell it two ways", 10,
            "Act out the two jobs using objects or gestures. Narrate as Nadia using saya, then narrate about her using dia. Make an active and passive pair for one action. Repeat aloud with Kumar before writing.",
            "Tulis semula “Kumar menyusun cawan” dengan “Dia”. Kemudian tulis satu ayat pasif yang bermula dengan “Cawan”.",
            "Dia menyusun cawan. Cawan disusun oleh Kumar."),
          write("Make a sentence of your own", 5,
            "Choose an object in the real room and make up an actor. Have your child look at the object and choose a specific adjective, then say a plausible action. Read back the two sentences and check they belong to the same scene.",
            "Tulis satu ayat tentang keadaan sesuatu benda di dapur dan satu ayat tentang orang yang melakukan sesuatu pada benda itu.",
            "Meja itu kotor. Ibu mengelap meja itu.")
        ],
        extension: extra(
          "Spend 15 minutes inventing a pretend picnic clean-up. Sketch the scene, label two things, then act out two actions. Ask your child to write a three-line caption and point out one description and one action.",
          "Tulis tiga ayat tentang cara kamu mengemas tempat berkelah.",
          "Aina dan Kumar mengemas tikar. Tikar itu kotor. Bekas makanan disusun oleh Kumar.")
      }
    ]
  };
  const delivery = {
    title: "Directions, quantities and links",
    theme: "Delivery mission",
    goal: "Describe a route, count parcels and link ideas so a listener can follow the delivery.",
    sessions: [
      {
        title: "Kami or kita?",
        goal: "Choose a plural pronoun by checking who is included, then give directions.",
        visual: visual("Kad penghantar", [
          ["Lakonan A", "Iman dan Mei hendak menghantar kotak. Iman berkata kepada Cikgu Rani, “Kami akan menghantar kotak itu.” Cikgu Rani menunggu di pejabat."],
          ["Lakonan B", "Iman berkata kepada Mei, “Kita akan menghantar kotak itu.” Iman dan Mei pergi bersama-sama."],
          ["Peta laluan", "Stor → pejabat sekolah → perpustakaan"],
          ["Kad tempat", "Kotak di stor. Iman bergerak dari stor ke pejabat sekolah."]
        ]),
        stages: [
          write("Who’s coming along?", 5,
            "Draw three stick figures. Point to the speaker and listener for each dialogue. Circle speaker plus group for kami, and make sure the listener is inside the circle for kita. Rehearse both cards with a toy parcel.",
            "Dalam Lakonan B, siapakah yang termasuk dalam kumpulan “kita”?",
            "Iman dan Mei termasuk dalam kumpulan “kita”."),
          pick("Choose the group pronoun", 10,
            "Act out three deliveries. An imaginary third person or a toy can be the customer. Start by saying who is coming. Your child then speaks to the customer, the helper and a different listener, choosing the right pronoun and explaining who is included.",
            "Mei bercakap kepada Cikgu Rani. Mei dan Iman akan ke stor. Cikgu Rani akan menunggu di pejabat. Apakah yang patut Mei katakan?",
            ["“Kami akan ke stor.”", "“Kita akan ke stor.”", "“Saya akan ke stor seorang diri.”"], 0,
            "The speaker includes Iman and leaves the listener, Cikgu Rani, out of the group.",
            "Who is going? Is the person Mei talks to going too?"),
          write("Map di, dari and ke", 10,
            "Lay out the three map stops. Teach di for where the parcel is, dari for a place it leaves, and ke for the destination. Move one parcel along both legs. Say the location, departure and destination for each leg before writing.",
            "Kotak bermula di pejabat sekolah dan dibawa ke perpustakaan. Tulis tiga frasa yang bermula dengan di, dari dan ke.",
            "Di pejabat sekolah. Dari pejabat sekolah. Ke perpustakaan."),
          write("Leave a short message", 5,
            "Say a message to a person who will stay behind. Ask your child to check who is included and show both ends of the route on the map.",
            "Iman bercakap kepada Cikgu Rani. Iman dan Mei akan bergerak dari pejabat sekolah ke perpustakaan. Tulis pesanan Iman dengan “kami”.",
            "Kami akan bergerak dari pejabat sekolah ke perpustakaan.")
        ],
        extension: extra(
          "Make a four-stop map of your home in 15 minutes. Send a note or toy to at least two stops. Change the listener each time and have your child try both kami and kita, plus the route expressions.",
          "Tulis satu pesanan kepada orang yang turut serta dan satu pesanan kepada orang yang tidak turut serta.",
          "Kita akan membawa kotak dari bilik ke dapur. Kami akan membawa kotak dari dapur ke ruang tamu.")
      },
      {
        title: "Who sent it? Who gets it?",
        goal: "Use place and person clues to trace a delivery.",
        visual: visual("Nota penghantaran", [
          ["Nota 1", "Bungkusan A daripada Cikgu Rani. Bungkusan itu di pejabat sekolah. Hantar bungkusan dari pejabat sekolah ke bilik seni. Serahkan kepada Mei."],
          ["Nota 2", "Bungkusan B daripada Mei. Bungkusan itu di bilik seni. Hantar bungkusan dari bilik seni ke stor. Serahkan kepada Iman."],
          ["Kad soalan", "Di mana sekarang? Dari tempat mana? Ke tempat mana? Daripada siapa? Kepada siapa?"]
        ]),
        stages: [
          write("Tell people from places", 5,
            "Highlight people in one colour and locations in another, or make two columns on paper. Explain that in this delivery context daripada marks the person who sent it and kepada marks the recipient. Read Note 1 together once.",
            "Daripada siapakah Bungkusan A? Kepada siapakah bungkusan itu perlu diserahkan?",
            "Bungkusan A daripada Cikgu Rani. Bungkusan itu perlu diserahkan kepada Mei."),
          pick("Follow the route", 10,
            "Make small station signs and walk or slide a parcel between the stations. Check all five questions aloud for Note 1 and Note 2. Swap the start and destination in a pretend wrong route and let your child fix it.",
            "Pilih laluan Bungkusan B yang betul.",
            ["Dari stor ke bilik seni.", "Dari bilik seni ke pejabat sekolah.", "Dari bilik seni ke stor."], 2,
            "Note 2 starts at the art room and ends at the storeroom. Point to the origin for dari and the destination for ke.",
            "Read Nota 2 about Bungkusan B. Dari means from, ke means to."),
          write("Make your own delivery note", 10,
            "Choose two people and two distinct places in an imagined school. First explain the route orally while a partner moves a toy. Now reverse the sender and recipient and choose a new route. Write one complete set of instructions.",
            "Tulis arahan untuk membawa satu bungkusan. Gunakan daripada, di, dari, ke dan kepada.",
            "Bungkusan ini daripada Iman. Bungkusan ini di stor. Bawa bungkusan dari stor ke perpustakaan. Serahkan kepada Cikgu Rani."),
          write("Fix the parcel labels", 5,
            "Point to pen-pal names on slips. Have your child explain why the name on a sender label calls for a different word from the starting station sign.",
            "Betulkan kedua-dua frasa. “dari Cikgu Rani” dan “ke Mei”",
            "Daripada Cikgu Rani. Kepada Mei.")
        ],
        extension: extra(
          "Over 15 minutes, build a pretend two-parcel delivery. One person writes the labels and the other person follows them literally. Discuss any ambiguity, then revise before swapping roles.",
          "Tulis dua arahan ringkas untuk penghantaran yang berlainan. Nyatakan pengirim, laluan dan penerima bagi setiap penghantaran.",
          "Kad daripada Mei dibawa dari bilik seni ke stor dan diserahkan kepada Iman. Buku daripada Iman dibawa dari stor ke perpustakaan dan diserahkan kepada Cikgu Rani.")
      },
      {
        title: "Count the parcels",
        goal: "Match classifiers to objects and distinguish exact numbers from general plurals.",
        visual: visual("Inventori stor", [
          ["Majalah", "senaskhah majalah · dua naskhah majalah"],
          ["Resit", "sehelai resit · tiga helai resit"],
          ["Kotak", "sebuah kotak · empat buah kotak"],
          ["Banyak tanpa bilangan tepat", "kotak-kotak · murid-murid"],
          ["Contoh", "Murid-murid menyusun kotak-kotak. Iman membawa dua buah kotak."]
        ]),
        stages: [
          write("Match three classifiers", 5,
            "Use a magazine, scrap of paper and a box or sketches. Share the three matching examples. Tap each object as you read its classifier, then hide the classifier cards and have your child recall them one at a time.",
            "Tulis penjodoh bilangan yang sesuai bagi majalah, resit dan kotak.",
            "naskhah untuk majalah, helai untuk resit, buah untuk kotak"),
          pick("Fill an exact order", 10,
            "Set up three pretend orders using pencil tallies or paper items. Say each order, fill it, and read the order back. Swap an item for another and let your child revise both quantity and classifier. Then check the magazine order.",
            "Mei memesan dua majalah. Apakah yang patut ditulis pada senarai?",
            ["dua helai majalah", "dua naskhah majalah", "dua buah majalah"], 1,
            "Naskhah matches the magazine examples. Use dua with naskhah when the number is exactly two.",
            "Look at the store list. Which counting word goes with majalah (magazines)?"),
          write("Say a general or exact amount", 10,
            "Make two signs, one for a general group and one for an exact count. Use reduplication in these examples for a general group. Replace it with a number and classifier when stating an exact total. Say a pair for boxes and a pair for pupils, then write the box pair.",
            "Tulis satu ayat dengan “kotak-kotak”. Tulis satu lagi ayat yang menyatakan bahawa ada tepat tiga kotak.",
            "Mei menyusun kotak-kotak di stor. Mei menyusun tiga buah kotak di stor."),
          write("Check the packing list", 5,
            "Read the order aloud. Have your child circle the numeral, then decide whether the noun stays singular after a numeral and classifier. Check it with another example from the card.",
            "Betulkan frasa pada senarai. “dua buah kotak-kotak dan sehelai majalah”",
            "dua buah kotak dan senaskhah majalah")
        ],
        extension: extra(
          "Spend 15 minutes running a tiny packing station. Your child writes an exact order, you fill it, and your child checks the items. Swap roles. Then imagine a report that leaves the total unspecified and use a suitable repeated word.",
          "Tulis satu ayat bagi pesanan tepat dan satu ayat laporan yang tidak menyebut jumlah.",
          "Iman menerima tiga helai resit dan dua naskhah majalah. Murid-murid menyusun kotak-kotak di pejabat.")
      },
      {
        title: "Connect your ideas",
        goal: "Link ideas with kerana, supaya or tetapi in a clear delivery update.",
        visual: visual("Tiga pesanan", [
          ["Sebab", "Mei berhenti kerana kotak itu hampir jatuh."],
          ["Tujuan", "Iman menampal label supaya penerima mudah dikenal pasti."],
          ["Pertentangan", "Kotak itu besar tetapi ringan."],
          ["Keadaan baharu", "Hujan turun. Iman menggunakan troli bertutup. Bungkusan kekal kering. Laluan sudah basah."]
        ]),
        stages: [
          write("Sort three kinds of links", 5,
            "Write reason, purpose and contrast on three paper cards. Read the examples and place each beside its matching card. Point to what caused the action, what the actor wanted to achieve, or which ideas differ.",
            "Salin kata hubung yang menandakan sebab, tujuan dan pertentangan dalam tiga pesanan.",
            "Sebab ialah kerana, tujuan ialah supaya dan pertentangan ialah tetapi."),
          pick("Choose a link for purpose", 10,
            "Act out stopping a falling parcel, labelling one, and lifting a large but light box. Say a sentence for each and try moving the same action into a different relationship: Iman labelled the box, then invent a cause and separately an aim. Choose the word for the question's relationship.",
            "Pilih kata hubung bagi tujuan Iman. “Iman menggunakan troli bertutup ___ bungkusan kekal kering.”",
            ["tetapi", "kerana", "supaya"], 2,
            "Keeping the parcel dry is what Iman wants to achieve by using a covered trolley.",
            "A dry parcel is what Iman wants. Which word shows a goal?"),
          write("Link three ideas", 10,
            "Separate the four situation sentences onto slips. Try a cause, an aim and a contrast aloud, rearranging or adding a detail as needed. Ask which part answers why, which part says what outcome the actor wants, and which contrasts two facts.",
            "Tulis tiga ayat tentang penghantaran ketika hujan. Gunakan kerana, supaya dan tetapi, setiap satu dalam ayat yang berlainan.",
            "Iman menggunakan troli bertutup kerana hujan turun. Dia menutup troli supaya bungkusan kekal kering. Laluan sudah basah tetapi bungkusan masih kering."),
          write("Fix the final message", 5,
            "Have your child explain the relationship in the supplied sentence and change only what is needed. Then invent a second version that really does use contrast.",
            "Betulkan kata hubung dalam ayat ini. “Mei berhenti tetapi kotak itu hampir jatuh.”",
            "Mei berhenti kerana kotak itu hampir jatuh.")
        ],
        extension: extra(
          "Take 15 minutes to design a delivery plan for a windy day with light packages. Choose a sender, route and recipient. Act out one problem and its solution, then have your child dictate or write a practical update.",
          "Tulis tiga ayat tentang penghantaran ketika angin kuat. Gunakan satu kata hubung sebab dan satu kata hubung tujuan.",
          "Bungkusan itu daripada Mei. Iman memegang kotak dengan kedua-dua belah tangan kerana angin bertiup kencang. Dia menggunakan penutup supaya kertas tidak terbang.")
      }
    ]
  };
  const clinicNotice = [
    ["Notis Kelab Basikal", "Klinik Basikal dibuka kepada murid Tahun Lima dan Tahun Enam pada Sabtu, 22 Ogos, dari pukul 8.00 hingga 10.00 pagi di gelanggang sekolah."],
    ["Pendaftaran", "Daftar dengan Cikgu Faiz sebelum atau pada 19 Ogos. Tempat terhad kepada 20 orang."],
    ["Persediaan", "Bawa basikal dan topi keledar. Ada dua stesen, iaitu stesen pam tayar dan stesen semakan brek."],
    ["Di gelanggang", "Murid yang belum dipanggil perlu menuntun basikal ke kawasan menunggu. Laluan di hadapan stesen mesti dikosongkan."]
  ];

  const clinic = {
    title: "Facts, clues and suggestions",
    theme: "School bicycle clinic",
    goal: "Find facts in a notice, use evidence to make an inference and write a short response.",
    sessions: [
      {
        title: "Which date goes where?",
        goal: "Distinguish the event date from the registration deadline.",
        visual: visual("Notis klinik basikal", clinicNotice),
        stages: [
          write("Scan the notice", 5,
            "Read the heading and each label. Have your child point first to when the event happens, then to the line explaining how to sign up. Mark the two dates on separate pieces of paper.",
            "Apakah dua tarikh yang dinyatakan dalam notis?",
            "19 Ogos dan 22 Ogos."),
          pick("Match each date to its event", 10,
            "Draw a simple calendar strip from 18 to 22 August. Make separate slips marked for sign-up and event day. Have your child place both slips and give the clue for each. Try an on-time sign-up on the 18th and a late attempt on the 20th.",
            "Apakah tarikh akhir pendaftaran Klinik Basikal?",
            ["19 Ogos", "20 Ogos", "22 Ogos"], 0,
            "The registration card allows sign-up through 19 Ogos. The clinic takes place on 22 Ogos.",
            "Tarikh akhir means last date. Check the sign-up (Pendaftaran) card."),
          write("Explain both dates to a friend", 10,
            "Role-play with you as a friend who mixed up the dates. Ask your child to explain both using the calendar, then repeat without it. Swap in new dates orally and let your child correct a second mix-up. Return to the original notice to write.",
            "Tulis dua ayat kepada rakan tentang tarikh klinik dan tarikh akhir pendaftaran.",
            "Klinik Basikal akan diadakan pada 22 Ogos. Kamu perlu mendaftar dengan Cikgu Faiz selewat-lewatnya pada 19 Ogos."),
          write("Check a late sign-up", 5,
            "On the calendar have your child place a mark on 20 August and check which deadline has already passed. Then say the clue without looking.",
            "Nisa cuba mendaftar pada 20 Ogos. Adakah dia masih boleh mendaftar mengikut notis? Berikan alasan.",
            "Tidak. Tarikh akhir pendaftaran ialah 19 Ogos.")
        ],
        extension: extra(
          "Use 15 minutes to invent another school notice. Put the deadline and event on different days. One person makes the calendar and the other places both dates based on the notice. Swap roles and check any mix-ups.",
          "Tulis dua ayat bagi notis aktiviti baharu. Nyatakan tarikh acara dan tarikh akhir pendaftaran.",
          "Hari Sukan Mini akan diadakan pada 12 September. Murid perlu mendaftar selewat-lewatnya pada 9 September.")
      },
      {
        title: "Find four details",
        goal: "Find specific people and places and support each answer with a line from the notice.",
        visual: visual("Notis klinik basikal", clinicNotice),
        stages: [
          write("Spot the question words", 5,
            "Match Siapakah to a person or group, and Di manakah to a place. Underline two possible people or groups and draw a box around the venue. Read the question to decide which group belongs in the answer.",
            "Siapakah yang boleh menyertai Klinik Basikal?",
            "Murid Tahun Lima dan Tahun Enam boleh menyertai Klinik Basikal."),
          pick("Tell a place from a time", 10,
            "Make four cards for who, place, time and registration. Read fragments from the notice and sort each. Take turns asking and giving one answer for all four cards. Return each answer to the line that proves it.",
            "Di manakah Klinik Basikal akan diadakan?",
            ["Pada pukul 8.00 pagi.", "Di gelanggang sekolah.", "Dengan Cikgu Faiz."], 1,
            "The opening line names gelanggang sekolah as the venue. The other details answer a time question or name the registration contact.",
            "Di manakah means where. Which choice is a place?"),
          write("Pick out two separate facts", 10,
            "Cover the notice after rereading the preparation line. Put two empty circles on a page and have your child sketch one required item in each. Reopen the notice and verify both. Repeat with the two stations, and then write the two required items.",
            "Apakah dua perkara yang perlu dibawa oleh peserta?",
            "Peserta perlu membawa basikal dan topi keledar."),
          write("Leave a reminder", 5,
            "Try a one-breath spoken reminder first. Ask your child to listen back for the place and for both things to bring. Encourage a second sentence if that is clearer.",
            "Tulis pesanan ringkas yang menyatakan tempat klinik dan dua perkara yang perlu dibawa.",
            "Klinik Basikal diadakan di gelanggang sekolah. Bawa basikal dan topi keledar.")
        ],
        extension: extra(
          "Take 15 minutes to make an information desk for a pretend new school club. One person supplies a short written notice and one asks who can come, where it is, and two things to bring. Correct the answer by pointing to the notice.",
          "Tulis jawapan untuk empat butiran tentang kelab baharu kamu. Nyatakan siapa, tempat dan dua barang yang perlu dibawa.",
          "Murid Tahun Enam boleh menyertai Kelab Seni di bilik seni. Mereka perlu membawa pensel dan buku lakaran.")
      },
      {
        title: "Use a fact to make an inference",
        goal: "Separate a written fact from an inference and point to the evidence that supports it.",
        visual: visual("Di kawasan menunggu", [
          ...clinicNotice,
          ["Bacaan baharu", "Sebelum Nisa dipanggil, tiga murid melintas di hadapan stesen pam tayar. Nisa memperlahankan langkah sambil menuntun basikalnya."]
        ]),
        stages: [
          write("Find a stated fact", 5,
            "Read the last two cards. Point to a fact that is written outright and say where your child can find it. Do the same with a different fact from the first card.",
            "Apakah yang perlu dilakukan oleh murid yang belum dipanggil?",
            "Murid yang belum dipanggil perlu menuntun basikal ke kawasan menunggu."),
          pick("Choose a reason with evidence", 10,
            "Use toy figures or scraps to act out people crossing in front of the station. Say three possible reasons Nisa slowed down. Ask which has support in the new reading and point to the exact clue. Repeat with another invented action in the same scene.",
            "Mengapakah Nisa mungkin memperlahankan langkah?",
            ["Dia mahu menguji loceng.", "Dia mencari Cikgu Faiz.", "Dia memberi ruang kepada murid yang sedang melintas."], 2,
            "The passage puts crossing pupils directly ahead of Nisa. That supports giving them space. It does not mention a bell or a search for a teacher.",
            "Read the new passage. Who is walking in front of Nisa?"),
          write("Support a reason with a clue", 10,
            "Make two paper columns for what the text says and what you think it suggests. Add two examples together. Then let your child propose a second reasonable inference and explain which words support it. Use the notice one last time to prepare a written reason.",
            "Mengapakah laluan di hadapan stesen perlu dikosongkan? Berikan satu alasan yang munasabah berdasarkan situasi.",
            "Laluan perlu dikosongkan supaya murid dapat melintas tanpa terhalang oleh basikal."),
          write("Check your inference", 5,
            "Ask your child to separate a quoted clue from the inferred reason in their own answer. Talk through another reasonable answer if they offer one.",
            "Dalam bacaan baharu, apakah petunjuk yang menyokong alasan kamu bahawa Nisa mahu memberi ruang?",
            "Tiga murid melintas di hadapan stesen pam tayar.")
        ],
        extension: extra(
          "For 15 minutes, sketch the station scene with a new small incident. One person writes two observations and the other suggests a likely explanation. Swap and reject any explanation that the observations do not support.",
          "Tulis dua pemerhatian dan satu inferens tentang kejadian baharu. Nyatakan petunjuknya.",
          "Lantai di tepi stesen basah. Mei meletakkan papan tanda di situ. Saya rasa Mei mahu mengingatkan murid supaya berhati-hati kerana lantai itu basah.")
      },
      {
        title: "Suggest a practical change",
        goal: "Offer a workable suggestion and support it in a paragraph of up to 50 words.",
        visual: visual("Masalah dan cadangan", [
          ["Masalah", "Pada pukul 8.15 pagi, ramai murid menunggu di hadapan stesen pam tayar. Murid di belakang tidak tahu giliran mereka."],
          ["Maklumat daripada notis", "Laluan di hadapan stesen mesti dikosongkan. Klinik berlangsung dari pukul 8.00 hingga 10.00 pagi."],
          ["Kad bina perenggan", "Masalah → Cadangan → Sebab atau kesan"]
        ]),
        stages: [
          write("Name the problem", 5,
            "Read the two situation cards. Tell your child that a sensible suggestion should solve a named problem. Ask them to underline a clue about the queue and one about the route.",
            "Apakah masalah yang dihadapi oleh murid di belakang?",
            "Murid di belakang tidak tahu giliran mereka."),
          pick("Choose a workable idea", 10,
            "Draw three possible solutions, including one of your own, and act them out with paper markers. Compare each against the two clues. Ask which solution keeps the route clear and helps people tell whose turn it is.",
            "Cadangan yang manakah membantu murid mengetahui giliran masing-masing?",
            ["Letakkan semua basikal di laluan.", "Edarkan nombor giliran di kawasan menunggu.", "Pindahkan semua murid ke hadapan stesen."], 1,
            "Numbers give each person a turn while everyone waits away from the route. The other options put more people or bicycles in front of the station.",
            "Giliran means turn. Which idea tells each pupil when it is theirs?"),
          write("Write a paragraph up to 50 words", 10,
            "Make a three-box plan on paper. Name the problem, choose one practical idea and give a reason or effect. Say the draft aloud, then write and count the words. Compare the draft with the model after the first attempt. A different supported idea can work.",
            "Apakah cadangan kamu untuk mengatur giliran murid? Tulis satu perenggan tidak melebihi 50 patah perkataan.",
            "Ramai murid menunggu di hadapan stesen dan tidak tahu giliran masing-masing. Saya mencadangkan supaya pengawas mengedarkan nombor di kawasan menunggu. Murid boleh menunggu di situ sehingga nombor mereka dipanggil. Dengan cara ini, giliran lebih jelas dan laluan di hadapan stesen tidak terhalang."),
          write("Check the reason and word count", 5,
            "Read the draft back to your child. Have them underline the suggestion and circle its effect. Count the words together and remove a repetition if needed. Record one revised sentence.",
            "Pilih satu ayat daripada perenggan kamu. Tulis semula supaya sebab atau kesannya lebih jelas.",
            "Pengawas boleh memanggil nombor mengikut urutan supaya setiap murid tahu bila tiba gilirannya.")
        ],
        extension: extra(
          "Make a 15-minute decision game. Imagine that a station runs out of number slips. Think of two alternatives and test them with four pretend visitors. Choose one option and give a reason rooted in what happened during the test.",
          "Tulis satu cadangan baharu dan satu alasan jika nombor giliran tidak dapat digunakan.",
          "Pengawas boleh mencatat nama murid mengikut urutan ketibaan. Apabila nama dipanggil, hanya murid itu bergerak ke stesen supaya laluan kekal lapang.")
      }
    ]
  };
  const bookDrive = [
    ["Gambar 1 · Terima", "Murid menerima buku sumbangan di meja. Mereka mengucapkan terima kasih kepada penyumbang."],
    ["Gambar 2 · Asingkan", "Murid mengasingkan buku kepada dua longgokan. Buku cerita diletakkan dalam satu longgokan dan buku pengetahuan dalam satu lagi."],
    ["Gambar 3 · Masukkan", "Murid bekerjasama memasukkan buku ke dalam kotak terbuka."]
  ];
  const bookAccount = "Pada pagi Jumaat, murid-murid berkumpul di perpustakaan sekolah untuk membantu kempen sumbangan buku. Beberapa orang rakan datang membawa buku yang masih elok. Kami menerima buku itu di meja dan mengucapkan terima kasih kepada para penyumbang. Selepas itu, kami mengasingkan buku cerita dan buku pengetahuan supaya kedua-dua jenis buku mudah dicari. Kami meletakkan kedua-dua longgokan di atas meja. Akhir sekali, kami memasukkan buku ke dalam kotak bersama-sama. Cikgu berkata bahawa buku itu akan dihantar ke sudut bacaan sekolah. Saya gembira kerana murid lain dapat menikmati buku sumbangan itu.";

  const books = {
    title: "Sequence, write and revise",
    theme: "School book drive",
    goal: "Turn a picture sequence into an organised account, then compare a fresh check with Week 1.",
    sessions: [
      {
        title: "Three pictures, five sentences",
        goal: "Tell the story of three pictures in five distinct, ordered sentences.",
        visual: visual("Urutan sumbangan buku", bookDrive),
        stages: [
          write("Look and point", 5,
            "Look at each panel and description. Have your child point to the hands, the two piles and the open box. Take turns saying one action actually visible or supported by the captions. Miming can help someone start.",
            "Tulis tiga kata kerja untuk tindakan dalam gambar pertama, kedua dan ketiga.",
            "menerima, mengasingkan, memasukkan"),
          pick("Put the actions in order", 10,
            "Write each action on a slip and mix them. Ask your child to put them back in order while pointing to the pictures. Ask what would be harder if books were packed before being sorted. Retell in order once with the slips and once without.",
            "Apakah tindakan yang berlaku selepas buku diterima tetapi sebelum buku dimasukkan ke dalam kotak?",
            ["Murid mengasingkan buku kepada dua longgokan.", "Murid menutup kotak sebelum buku disusun.", "Murid memulangkan buku kepada penyumbang."], 0,
            "The middle panel shows sorting. The two piles help you recognise that it comes before packing.",
            "Look at Gambar 2. It comes after receiving and before packing."),
          write("Build five different sentences", 10,
            "Draw five empty boxes. Place at least one sentence in each part of the picture sequence and use the other two boxes for different useful details. Say all five sentences aloud, listen for repeated ideas, then write.",
            "Tulis lima ayat berlainan tentang urutan gambar. Sertakan ketiga-tiga tindakan utama.",
            "Murid menerima buku sumbangan di meja. Mereka mengucapkan terima kasih kepada penyumbang. Kemudian, mereka mengasingkan buku kepada dua longgokan. Buku cerita diletakkan dalam satu longgokan. Akhir sekali, murid memasukkan buku ke dalam kotak bersama-sama."),
          write("Replace a repeated detail", 5,
            "Read the five lines aloud. Have your child point to the picture or caption that supports each line. If two lines say the same thing, swap one for a new detail from the captions. Otherwise, strengthen one line with a specific action or detail.",
            "Tulis semula satu ayat kamu dengan butiran yang lebih tepat.",
            "Murid mengasingkan buku cerita dan buku pengetahuan kepada dua longgokan.")
        ],
        extension: extra(
          "Spend 15 minutes drawing a new three-panel story about making a small classroom display. Plan three actions. Have a partner follow the pictures as you tell the story, then add details where the partner gets confused.",
          "Tulis lima ayat berlainan tentang cara murid menyediakan pameran kelas.",
          "Murid membawa hasil lukisan ke kelas. Mereka memilih lima lukisan untuk dipamerkan. Seterusnya, mereka menyusun lukisan di atas meja. Seorang murid menulis tajuk pameran pada kad. Akhir sekali, mereka meletakkan kad itu di hadapan lukisan.")
      },
      {
        title: "Plan a beginning, middle and ending",
        goal: "Group related sentences into a clear beginning, middle and ending.",
        visual: visual("Pelan cerita", [
          ...bookDrive,
          ["Permulaan", "Siapa yang terlibat? Di manakah peristiwa berlaku? Apakah tujuannya?"],
          ["Isi", "Apakah yang dilakukan dahulu, kemudian dan seterusnya?"],
          ["Penutup", "Apakah hasil usaha mereka? Apakah perasaan pencerita?"]
        ]),
        stages: [
          write("Find a way to start", 5,
            "Read the beginning card and ask your child to imagine who took part, where they met and why. The captioned actions stay the same even if your child's choice of day or room differs.",
            "Tulis satu ayat pembukaan tentang siapa, tempat dan tujuan kempen.",
            "Murid-murid berkumpul di perpustakaan sekolah untuk membantu kempen sumbangan buku."),
          pick("Choose a middle detail", 10,
            "Make three columns on paper and sort sentences from the last session. Add a beginning and ending slip. Move one slip to the wrong column and ask your child to identify the out-of-place sentence and say why.",
            "Ayat manakah paling sesuai diletakkan dalam bahagian isi?",
            ["Saya berharap buku-buku itu akan dibaca oleh ramai murid.", "Pada pagi Jumaat, murid-murid berkumpul untuk membantu kempen.", "Selepas menerima sumbangan, kami mengasingkan buku kepada dua longgokan."], 2,
            "The sorting action belongs in the middle because it tells what the pupils did during the activity.",
            "The middle (isi) tells what happens during the activity, not before or after."),
          write("Make a three-part plan", 10,
            "Say the story in three parts using a hand gesture for each. Ask your child to write brief notes, one opening detail, two or three actions, and one result or feeling. Retell from the notes to make sure the order holds.",
            "Buat pelan pendek dengan satu baris permulaan, satu baris isi dan satu baris penutup.",
            "Permulaan — murid berkumpul di perpustakaan untuk kempen. Isi — terima sumbangan, asingkan buku, masukkan buku ke dalam kotak. Penutup — buku akan dihantar ke sudut bacaan."),
          write("Try out an ending", 5,
            "Try ending with one action and then with one consequence or feeling. Ask which gives the reader a better sense of how the day ended. Write the preferred ending.",
            "Tulis ayat penutup yang menyatakan hasil kempen atau perasaan pencerita.",
            "Saya gembira kerana buku sumbangan itu akan digunakan di sudut bacaan sekolah.")
        ],
        extension: extra(
          "Use 15 minutes to plan an unrelated school story such as caring for library plants. Make six slips with brief ideas. Sort and physically move them between the three story parts. Tell the story twice, changing the ending the second time.",
          "Tulis pelan tiga bahagian tentang murid yang menjaga pokok di perpustakaan.",
          "Permulaan — kami melihat pasu di tepi pintu. Isi — kami mengutip daun kering dan menyiram tanah. Penutup — meja menjadi lebih kemas dan pokok mendapat air.")
      },
      {
        title: "Write and revise the account",
        goal: "Write and revise a 70–100 word account with a clear sequence.",
        visual: visual("Daripada gambar kepada catatan", [
          ...bookDrive,
          ["Kad penyambung", "Pada pagi itu · Selepas itu · Seterusnya · Akhir sekali"],
          ["Kad semakan", "Urutan jelas · Lima ayat berlainan atau lebih · Kata hubung sesuai · Huruf besar dan noktah · 70 hingga 100 patah perkataan"]
        ]),
        stages: [
          write("Revisit your plan", 5,
            "Retrieve the three-part plan or recreate it on scrap paper. Have your child tell the whole account aloud. If a step is missing, ask them to check the pictures and add one keyword.",
            "Tulis tiga kata kunci mengikut urutan tindakan dalam gambar.",
            "terima, asingkan, masukkan"),
          write("Draft 70–100 words", 10,
            "Give your child quiet time to draft on paper or in the response box. Invite them to add a plausible beginning and ending around the three picture actions. Compare with the sample only after the attempt. The sample treats the narrator as one of the pupils.",
            "Bayangkan kamu membantu kempen sumbangan buku itu. Tulis catatan 70 hingga 100 patah perkataan berdasarkan ketiga-tiga gambar. Sertakan permulaan, isi dan penutup.",
            bookAccount),
          write("Read back and revise", 10,
            "Read the draft aloud together. Mark the beginning, middle and ending. Check the three actions, circle one connector, then mark words that repeat without adding detail. Adjust one or two sentences. Count the revised words and read the changed part aloud again.",
            "Salin dua ayat yang telah kamu baiki. Nyatakan jumlah patah perkataan bagi keseluruhan catatan kamu selepas pembetulan.",
            "Selepas menerima buku, kami mengasingkannya kepada dua longgokan. Kami memasukkan buku ke dalam kotak supaya buku itu mudah dibawa. Catatan saya mengandungi 82 patah perkataan."),
          write("Share one sentence", 5,
            "Choose a line that made the story clearer. Have a partner tell what they pictured while listening, then ask the writer to explain which detail helped.",
            "Tulis satu ayat pilihan kamu dan nyatakan mengapa ayat itu membantu pembaca.",
            "Kami mengasingkan buku cerita dan buku pengetahuan kepada dua longgokan. Ayat itu membantu pembaca membayangkan cara kami menyusun buku.")
        ],
        extension: extra(
          "Use 15 minutes to prepare a spoken retelling of the account for a family listener. Have the listener rearrange three action cards based only on what they hear. Note a confusing spot, revise it, then retell. Try a fresh ending if time allows.",
          "Tulis dua ayat baharu yang menjadikan urutan tindakan lebih jelas kepada pendengar.",
          "Selepas menerima sumbangan, kami mengasingkan buku kepada dua longgokan. Apabila semua buku sudah diasingkan, kami memasukkannya ke dalam kotak.")
      },
      {
        title: "Check your skills in the school garden",
        goal: "Repeat the baseline conditions with a fresh passage and apply the skills in a new setting.",
        visual: visual("Kad kebun sekolah", [
          ["Bacaan ringkas", "Ravi mengangkat pasu kecil. Bangku itu basah. Ravi mengambil kain untuk mengelap bangku."],
          ["Bacaan sambungan", "Mei membawa dua buah pasu dari stor ke kebun sekolah. Dia meletakkan pasu di bawah bumbung supaya tanah di dalam pasu tidak terlalu basah."],
          ["Urutan kerja", "Murid mengutip daun kering. Mereka mengelap bangku. Mereka menyusun pasu di bawah bumbung."]
        ]),
        stages: [
          write("Try the final check", 5,
            "Use only the first card and match Week 1 conditions. Read it aloud once if you did so then. Let your child try alone before a single pointing cue or a shared answer. Mark Independent, After a hint, or Together for each item. Compare like with like: person, description and reason.",
            "Siapakah yang mengangkat pasu? Apakah keadaan bangku? Mengapakah Ravi mengambil kain? Jawab ketiga-tiganya.",
            "Ravi mengangkat pasu. Bangku itu basah. Ravi mengambil kain untuk mengelap bangku."),
          pick("Find the purpose and its clue", 10,
            "Act out the route in the next card with a paper pot. Say who, origin and destination, then find the phrase that tells the aim. Try replacing the aim with a reason and have your child tell how the two answers differ.",
            "Apakah tujuan Mei meletakkan pasu di bawah bumbung?",
            ["Supaya Mei dapat mengelap bangku.", "Supaya tanah di dalam pasu tidak terlalu basah.", "Supaya Ravi dapat mengangkat kain."], 1,
            "The clause after supaya states the intended result. Mei wants to keep the soil from getting too wet.",
            "Find Mei in the second passage. Read the words after supaya (so that)."),
          write("Tell the garden story", 10,
            "Lay out the three work actions on slips. Retell them in sequence. Add one accurate detail from either reading card and one final outcome or feeling. Say five distinct sentences, then check and write them in order.",
            "Tulis lima ayat berlainan tentang kerja di kebun. Gunakan satu contoh kata hubung dan satu kata ganti nama diri.",
            "Murid mengutip daun kering di kebun sekolah. Ravi mengambil kain kerana bangku itu basah. Dia mengelap bangku. Selepas itu, murid menyusun pasu di bawah bumbung. Mereka gembira melihat kebun yang lebih kemas."),
          write("Compare your two checks", 5,
            "Compare the Week 1 and Week 4 support notes item by item. Name one strategy your child used, such as finding a clue or stating a full reason. Choose the next area to practise together only if one stands out.",
            "Tulis satu perkara yang membantu kamu menjawab soalan dalam semakan ini.",
            "Saya mencari petunjuk dalam bacaan sebelum menulis alasan saya.")
        ],
        extension: extra(
          "Over 15 minutes, make a new three-action sequence about looking after a shared space. Take turns writing and answering one person question, one description question and one reason question. Check each answer against the new scene, then add a short retelling.",
          "Tulis tiga ayat tentang cara kamu menjaga ruang yang dikongsi. Sertakan satu kata hubung tujuan.",
          "Kami menjumpai kertas di atas lantai bilik bacaan. Saya mengutip kertas itu supaya laluan kembali kemas. Mei membawa kertas itu ke tong kitar semula.")
      }
    ]
  };

  window.FAMILY_WEEKS = [garage, delivery, clinic, books];
})();
