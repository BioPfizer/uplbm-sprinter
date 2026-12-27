"use strict";

// Solo Sprint content and question picking. Ids are stored in saved runs: never reuse or rename one.
(() => {
  // Picture words. The first word is the answer; the others are wrong choices.
  // "menggunakan" is left out because its picture shows the words "guna pensel".
  const words = Object.fromEntries(`melihat:memilih,membuat,menjaga|memilih:melihat,membuat,menutup|membuat:melihat,memilih,menutup
    |menjaga:menggunakan,menutup,membuat|menyental:mengelap,menutup,memilih|mengelap:menyental,menutup,membuat
    |menutup:membuka,menjaga,mengelap|membuka:menutup,melihat,menyental|membantu:melihat,menutup,memilih|laluan:jadual,kerusi,laci
    |jadual:laluan,laci,payung|kerusi:laci,kasut,baldi|laci:kerusi,payung,kasut|payung:kasut,baldi,kain|berlumpur:basah,bersih,tebal
    |tertumpah:berlumpur,bersih,tebal|dapur:laci,laluan,jadual|alat:kerusi,kasut,hujan|selepas:dahulu,dalam,untuk
    |dalam:selepas,dengan,untuk|tunjuk:tulis,pilih,ambil`.split("|").map(row => {
      const [word, others] = row.trim().split(":");
      return [word, others.split(",")];
    }));

  // Missing word: id (group letter first), sentence, four choices (answer first), hint, why.
  const cloze = [
    ["a1","____ kamu datang lewat? Kerana bas rosak.","Mengapakah/Siapakah/Bilakah/Di manakah",
      "The reply starts with “Kerana”. It gives a reason.","“Mengapakah” means why. The reply tells the reason."],
    ["a2","____ yang membawa hadiah itu? Nenek.","Siapakah/Bilakah/Mengapakah/Bagaimanakah",
      "The reply is “Nenek”. That is a person.","“Siapakah” means who. Nenek is a person."],
    ["a3","____ Aina pergi ke sekolah? Aina menaiki bas.","Bagaimanakah/Siapakah/Mengapakah/Bilakah",
      "“Menaiki bas” tells the way Aina travels.","“Bagaimanakah” means how. Aina goes by bus."],
    ["a4","____ kamu akan pulang? Pada pukul lima petang.","Bilakah/Siapakah/Mengapakah/Bagaimanakah",
      "“Pukul lima petang” is a time.","“Bilakah” means when. Five o’clock is a time."],
    ["a5","____ Mei membaca buku? Di perpustakaan.","Di manakah/Bilakah/Siapakah/Mengapakah",
      "“Perpustakaan” is the library. That is a place.","“Di manakah” means where. It asks for a place."],
    ["a6","____ warna kereta itu? Merah.","Apakah/Siapakah/Bilakah/Mengapakah",
      "The reply is a colour, not a person or time.","“Apakah” means what. It asks what colour."],
    ["b7","Saya menerima hadiah ____ nenek.","daripada/dari/ke/di",
      "“Nenek” is a person. The gift comes from her.","“Daripada” means from a person. Nenek gave it."],
    ["b8","Kami pulang ____ taman pada waktu petang.","dari/daripada/kepada/oleh",
      "“Taman” is a place. We are leaving it.","“Dari” means from a place. We left the park."],
    ["b9","Ravi memberikan buku itu ____ Mei.","kepada/ke/dari/di",
      "The book goes to Mei. Mei is a person.","“Kepada” means to a person. Mei gets the book."],
    ["b10","Kami berjalan ____ sekolah ke perpustakaan.","dari/daripada/kepada/pada",
      "The walk starts at school. School is a place.","“Dari” means from a place. We start at school."],
    ["b11","Kek itu dibuat ____ tepung dan telur.","daripada/dari/kepada/ke",
      "Flour and eggs are what the cake is made of.","“Daripada” means from a material, like flour and eggs."],
    ["b12","Ayah pergi ____ kedai untuk membeli roti.","ke/kepada/di/daripada",
      "“Kedai” is a shop, a place. Dad goes there.","“Ke” means to a place. A shop is a place."],
    ["c13","Adik menangis ____ mainannya rosak.","kerana/supaya/tetapi/atau",
      "The broken toy is the reason for crying.","“Kerana” means because. It gives the reason."],
    ["c14","Bawa payung ____ kamu tidak basah.","supaya/tetapi/atau/kerana",
      "You bring an umbrella with a goal: stay dry.","“Supaya” means so that. It shows the goal."],
    ["c15","Kereta itu kecil ____ sangat laju.","tetapi/kerana/supaya/atau",
      "Small, yet very fast. A surprising difference!","“Tetapi” means but. It joins two different ideas."],
    ["c16","Nenek berdoa ____ kami selamat.","agar/tetapi/atau/lalu",
      "Grandma prays with a goal: our safety.","“Agar” means so that. It shows the goal."],
    ["c17","Ibu memasak ____ mendengar lagu.","sambil/supaya/tetapi/kerana",
      "Mum does two things at the same time.","“Sambil” means while. Both happen together."],
    ["c18","Dani membuka pintu ____ masuk ke dalam rumah.","lalu/tetapi/atau/kerana",
      "First Dani opens the door. Next Dani goes in.","“Lalu” means and then. It shows the next action."],
    ["d19","Nenek membeli tiga ____ jagung.","tongkol/helai/orang/ekor",
      "“Jagung” is corn. Think of corn cobs.","“Tongkol” is the counting word for corn cobs."],
    ["d20","Ada dua ____ kucing di bawah kereta.","ekor/orang/helai/batang",
      "A cat is an animal.","“Ekor” is the counting word for animals."],
    ["d21","Ayah menanam dua ____ pokok di halaman.","pohon/ekor/helai/orang",
      "“Pokok” is a tree.","“Pohon” is the counting word for trees."],
    ["d22","Kakak ada dua ____ cincin.","bentuk/ekor/orang/helai",
      "“Cincin” is a ring. Rings have a special word.","“Bentuk” is the counting word for rings."],
    ["d23","Ada empat ____ murid di dalam kelas.","orang/ekor/buah/batang",
      "“Murid” means pupil. Pupils are people.","“Orang” is the counting word for people."],
    ["d24","Saya ada tiga ____ baju baharu.","helai/ekor/orang/batang",
      "“Baju” is a shirt. It is thin and flat.","“Helai” counts thin, flat things like clothes."],
    ["d25","Dua ____ kereta berhenti di garaj.","buah/ekor/orang/helai",
      "A car is a big thing.","“Buah” counts large things like cars."]
  ];

  // Word order: id, tiles, meaning, hint, why, and a missing-word question that would give it away.
  const tiles = [
    ["t1","Nenek|memberikan|hadiah|kepada saya.","Grandma gives me a present.",
      "Start with the giver. Who gets it comes last.","Who, action, thing, then to whom."],
    ["t2","Kami|melawat|nenek|pada hari Sabtu.","We visit Grandma on Saturday.",
      "Start with “Kami”, which means we.","Who, action, person, then the day."],
    ["t3","Ayah|mencuci|kereta|dengan span.","Dad washes the car with a sponge.",
      "Who washes? Start there. The tool comes last.","The tool comes last, after “dengan”."],
    ["t4","Adik|menangis|kerana|mainannya rosak.","My little brother or sister cries because the toy is broken.",
      "Say who cries first. The reason comes after.","“Kerana” comes just before the reason.","c13"],
    ["t5","Saya|membawa payung|supaya|saya tidak basah.","I bring an umbrella so that I stay dry.",
      "Say what I do first. The goal comes after.","“Supaya” comes just before the goal.","c14"],
    ["t6","Mei|menerima|sepucuk surat|daripada Ravi.","Mei gets a letter from Ravi.",
      "Start with Mei. The sender comes last.","“Daripada” tells who the letter is from."],
    ["t7","Ibu|memasak|sambil|mendengar lagu.","Mum cooks while listening to songs.",
      "Who, then the cooking, then the joining word.","“Sambil” joins two actions done together.","c17"],
    ["t8","Murid-murid|membuang|sampah|ke dalam tong.","The pupils throw rubbish into the bin.",
      "Start with the pupils. The place comes last.","Who, action, thing, then where it goes."]
  ];

  // Why sentences: id, facts, question, model, starter, English meaning.
  const why = [
    ["y1","Hujan turun dengan lebat. Aina membuka payung.","Mengapakah Aina membuka payung?",
      "Aina membuka payung kerana hujan turun dengan lebat.","Aina membuka payung",
      "It rains heavily. Aina opens an umbrella. Why does Aina open it?"],
    ["y2","Kasut Ravi berlumpur. Dia mencuci kasut itu.","Mengapakah Ravi mencuci kasutnya?",
      "Ravi mencuci kasutnya kerana kasut itu berlumpur.","Ravi mencuci kasutnya",
      "Ravi’s shoes are muddy. Ravi washes them. Why?"],
    ["y3","Lantai dapur basah. Ibu berjalan dengan perlahan.","Mengapakah Ibu berjalan dengan perlahan?",
      "Ibu berjalan dengan perlahan kerana lantai dapur basah.","Ibu berjalan dengan perlahan",
      "The kitchen floor is wet. Mum walks slowly. Why?"],
    ["y4","Adik lapar. Adik makan roti.","Mengapakah adik makan roti?",
      "Adik makan roti kerana adik lapar.","Adik makan roti",
      "Adik (little brother or sister) is hungry and eats bread. Why?"]
  ];

  // Mini stories: id, title, English title, three guide questions with English (and a sentence starter for "why"), helper words.
  const story = [
    ["s1","Ceritakan cuti sekolah kamu bersama keluarga.","Tell about your school holiday with your family.",[
      ["Kamu pergi ke mana dan dengan siapa?","Where did you go, and with who?"],
      ["Apakah yang kamu buat di sana?","What did you do there?"],
      ["Bagaimanakah perasaan kamu?","How did you feel?"]],["pergi","bersama","gembira"]],
    ["s2","Kamu mendapat sebuah hadiah.","You get a present.",[
      ["Daripada siapakah hadiah itu?","Who is the present from?"],
      ["Apakah hadiah itu?","What is the present?"],
      ["Mengapakah kamu suka hadiah itu?","Why do you like the present?","Saya suka hadiah itu kerana …"]],["daripada","hadiah","kerana"]],
    ["s3","Ceritakan permainan kegemaran kamu.","Tell about your favourite game.",[
      ["Apakah permainan kegemaran kamu?","What is your favourite game?"],
      ["Dengan siapakah kamu bermain?","Who do you play with?"],
      ["Mengapakah kamu suka permainan itu?","Why do you like the game?","Saya suka permainan itu kerana …"]],["bermain","bersama","kerana"]]
  ];

  // The original 12 tasks, kept so that older saved sprints still open and report the same way.
  const legacy = [
    ...[
      ["to close","menutup","tutup"],
      ["after","selepas","setelah","sesudah"],
      ["to scrub","menyental","sental","menggosok","gosok"],
      ["to use","menggunakan","guna","memakai"],
      ["to look after","menjaga","jaga","memelihara","mengasuh","merawat"]
    ].map(([cue,...accept]) => ({type:"type",skill:"Recall",prompt:"Tulis dalam bahasa Melayu.",cue,accept})),
    ...[
      ["Farid","menolak","basikalnya","ke garaj."],
      ["Mei","mengelap","cermin","dengan kain."],
      ["Ravi","membawa payung","kerana","hujan turun."]
    ].map(list => ({type:"tiles",skill:"Word order",prompt:"Susun perkataan menjadi ayat yang betul.",tiles:list,accept:[list.join(" ")]})),
    ...[
      "Bina satu ayat dengan perkataan “memilih” dan “kasut”.",
      "Bina satu ayat dengan perkataan “membantu” dan “dapur”.",
      "Lantai kelas basah. Apakah tindakan kamu? Tulis satu ayat dengan perkataan “supaya”."
    ].map(prompt => ({type:"write",skill:"Bina ayat",prompt})),
    {type:"write",skill:"Karangan",points:3,prompt:"Hari sukan sudah tamat. Padang sekolah kamu kotor. Tulis tiga ayat tentang apa yang kamu lihat, apa yang kamu lakukan dan keadaan padang akhirnya."}
  ];

  const table = new Map([
    ...cloze.map(([id,text,choices,hint,reason]) => {
      const options = choices.split("/");
      return [id, {type:"choice",kind:"cloze",skill:"Missing word",group:id[0],text,options,accept:[options[0]],hint,why:reason}];
    }),
    ...tiles.map(([id,list,meaning,hint,reason,clash]) => {
      const parts = list.split("|");
      return [id, {type:"tiles",skill:"Word order",tiles:parts,accept:[parts.join(" ")],meaning,hint,why:reason,clash}];
    }),
    ...why.map(([id,facts,ask,model,starter,en]) => [id, {type:"write",kind:"why",skill:"Bina ayat",facts,ask,model,starter,
      hint:en,why:"Who and the action first, then “kerana” and the reason."}]),
    ...story.map(([id,title,en,guides,helpers]) => [id, {type:"write",kind:"story",skill:"Karangan",points:3,title,en,guides,helpers,
      hint:"Answer each box with a short sentence.",why:"Three short sentences make a story."}]),
    ...legacy.map((task,i) => ["old-" + (i+1), {...task,kind:"old"}])
  ]);

  // Memory words: r- recall the meaning, g- fill the gap, b- build the sentence, o- write your own.
  function memoryTask(id) {
    const memory = window.soloMemory, story = memory.stories.find(s => s.id === id);
    if (story) return {id,type:"write",kind:"story",skill:"Karangan",points:3,...story,hint:"Answer each box with a short sentence.",why:"Three short sentences make a story."};
    // Short karangan: c-ikan-2 is the second sentence of "ikan".
    const [,tale,step] = id.match(/^c-([a-z]+)-([1-5])$/) || [], t = tale && memory.tales.find(x => x.id === tale);
    if (tale) return t && {id,points:1,type:"write",kind:"step",skill:"Karangan",title:t.title,en:t.en,page:t.page,...t.steps[step-1],hint:t.steps[step-1].english};
    // s = spell the word from its pieces.
    if (id.startsWith("s-")) {
      const c = memory.cards.get(id.slice(2));
      return c?.pieces && {id,word:c.word,points:1,type:"tiles",kind:"spell",skill:"Spelling",tiles:c.pieces,accept:[c.word],meaning:c.meaning,say:c.say,
        hint:"It starts with “" + c.pieces.slice(0,c.pieces[0].length > 1 ? 1 : 2).join("") + "”."};
    }
    // r = remember, g = gap, a = answer a question, b = build, o = own sentence. g2- is the second gap for a word.
    const [,part,turn = "1",word] = id.match(/^([rgabo])([23])?-(.+)$/) || [], c = part && memory.cards.get(word);
    if (!c) return;
    const nth = turn-1, reply = c.reply;
    const means = "“" + c.word + "” means " + c.meaning + ".", base = {id,word:c.word,points:1};
    if (part === "r") return {...base,type:"recall",kind:"recall",skill:"Remember",meaning:c.meaning,
      options:[c.meaning,...(c.choices || c.near.map(w => memory.cards.get(w).meaning))],accept:[c.meaning],hint:c.clue};
    if (part === "a") {
      const row = reply?.rows[nth];
      return row && {...base,type:"choice",kind:"reply",skill:"Answer the question",ask:row.question,options:[row.answer,...row.others],accept:[row.answer],
        hint:means + " Look for " + reply.wants + ".",why:"“" + c.word + "” asks for " + reply.wants + "." + (reply.use && row.answer.includes(reply.use) ? " Answer with “" + reply.use + "”." : "")};
    }
    const gap = c.gaps[nth];
    if (part === "g") return gap && {...base,type:"choice",kind:"cloze",skill:"Missing word",text:gap.text,options:[c.word,...gap.near],accept:[c.word],
      hint:"Remember the clue. " + c.clue,why:means};
    if (part === "b") return {...base,type:"tiles",skill:"Word order",tiles:c.tiles,accept:[c.tiles.join(" ")],meaning:c.english,
      hint:"It means: " + c.english,why:means};
    if (reply) return {...base,type:"write",kind:"own",skill:"Jawab soalan",asked:reply.ask,use:reply.use,count:reply.count,starter:reply.starter,model:reply.model,hint:means};
    return {...base,type:"write",kind:"own",skill:"Bina ayat",ask:c.ask,starter:c.starter,model:c.model,hint:means};
  }

  function get(id) {
    const task = memoryTask(id);
    if (task) return task;
    if (id.startsWith("w-")) {
      const word = id.slice(2), item = window.wordBank.get(word);
      if (!words[word] || !item) return;
      return {id,type:"choice",kind:"word",skill:"Picture word",word,meaning:item.meaning,options:[word,...words[word]],
        accept:[word],hint:"Two words are gone. Pick from the two left.",why:"“" + word + "” means " + item.meaning + "."};
    }
    const found = table.get(id);
    return found && {points:1,...found,id};
  }

  function shuffle(list, random = Math.random) {
    const a = [...list];
    for (let i = a.length-1; i > 0; i--) {
      const j = Math.floor(random() * (i+1));
      [a[i],a[j]] = [a[j],a[i]];
    }
    return a;
  }

  // Section 1, dictation: ten meanings in two stops, each with two words to spell. Section 2, karangan: five sentences.
  const sizes = {1:[7,7,0],2:[0,0,5]};
  function build(part, group, told, memory = {}, random = Math.random) {
    const M = window.soloMemory;
    if (part === 2) { const t = M.tale(group,told); return t.steps.map((_,i) => "c-" + t.id + "-" + (i+1)); }
    const words = shuffle(M.groups[group],random);
    return [words.slice(0,5),words.slice(5)].flatMap(five => [...five.map(w => "r-" + w),...M.spelling(five,memory).slice(0,2).map(w => "s-" + w)]);
  }

  window.soloContent = {get, build, shuffle, words, ids: [...table.keys()], sizes};
})();
