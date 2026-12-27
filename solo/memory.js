"use strict";

// Words to remember, in teaching order. One card per block:
// word | small word inside | meaning shown | other right answers
// Chinese answers that also count
// clue
// gap sentence | three words that do not fit it (their meanings are the wrong choices too)
// sentence tiles (tab-free, split by /) = English
// writing idea | starter | one way to say it
// Ids are stored in saved runs: never rename a word here, only add.
(() => {
  const source = `
menjaga|jaga|look after|take care,take care of,care for,care,guard,protect,maintain,keep safe,watch over
照顾 看管 保护 维护 看守 保持 保管
Think of the “jaga” at the school gate. What does the jaga do?
Kakak ____ adik semasa ibu pergi ke pasar.|menggunakan,menyental,menyapu
Kami/menjaga/kebersihan/kelas kami.=We look after our classroom and keep it clean.
Who do you look after at home?|Saya menjaga|Saya menjaga adik di rumah.

memilih|pilih|choose|select,pick
选择 选 挑选 挑
“Pilih” one Pokémon to play with. What are you doing?
Ada tiga jenis aiskrim. Adik ____ aiskrim coklat kerana itu kegemarannya.|menjaga,menyental,menyapu
Lina/memilih/kasut/berwarna merah.=Lina chooses red shoes.
What do you choose, and why?|Saya memilih|Saya memilih baju biru kerana saya suka warna biru.

sesuai||suitable|fit,fits,right,proper,appropriate,match,matches,good for,suits,suit
适合 合适 适当 恰当
Slippers for running? Not “sesuai”. Sports shoes for running? “Sesuai”!
Baju tebal tidak ____ dipakai pada hari yang panas.|kering,terlibat,tiba
Buku ini/sesuai/untuk/murid Tahun 6.=This book is suitable for Year 6 pupils.
What is suitable for a rainy day?|Baju sejuk sesuai|Baju sejuk sesuai untuk hari hujan.

selepas|lepas|after|after that,afterwards
之后 以后 过后 后
First you eat. What comes next? “Selepas” makan, you brush your teeth.
____ makan malam, saya mencuci pinggan.|daripada,paling,mengapakah
Kami/pulang/selepas/kelas tamat.=We go home after class ends.
What do you do after school?|Selepas sekolah, saya|Selepas sekolah, saya bermain bola.

mengapakah|mengapa|why|
为什么 为何
The answer starts with “Kerana”. So what is the question asking?
____ kamu tidak hadir semalam? Kerana saya demam.|bila,manakah,bagaimanakah
Mengapakah/adik/menangis/pada malam itu?=Why did the little one cry that night?
Ask your friend why.|Mengapakah kamu|Mengapakah kamu suka kereta?

mengambil|ambil|take|pick up,get,fetch,took,grab
拿 取 拿取 拿起
“Ambil” your bag from the chair. What do your hands do?
Saya ____ pensel dari dalam laci.|menjaga,menyapu,menyental
Ayah/mengambil/surat/dari peti surat.=Dad takes the letter from the letterbox.
What do you take from your bag?|Saya mengambil|Saya mengambil buku dari beg saya.

menyimpan|simpan|keep|store,save,put away,put back
收 收藏 保存 存 收起来 储存 存放
Before you switch off a game, you “simpan” it. What do you do?
Selepas bermain, adik ____ mainannya di dalam kotak.|menyapu,menyental,terlibat
Ibu/menyimpan/wang/di dalam dompet.=Mum keeps money in a purse.
Where do you keep your things?|Saya menyimpan|Saya menyimpan pensel di dalam kotak pensel.

menggunakan|guna|use|using,used,make use of
用 使用 利用
“Guna” a spoon to eat soup. What are you doing with the spoon?
Abang ____ gunting untuk memotong kertas.|menyapu,menjaga,menyental
Saya/menggunakan/payung/semasa hujan.=I use an umbrella when it rains.
What do you use to clean a table?|Saya menggunakan|Saya menggunakan kain untuk mengelap meja.

bagaimanakah|bagaimana|how|in what way
怎么 怎样 如何 怎么样
The answer is “by bus” or “slowly”. It tells the way. What is it asking?
____ kamu pergi ke sekolah? Saya menaiki bas.|mengapakah,bila,manakah
Bagaimanakah/kamu/membuat/kek ini?=How did you make this cake?
Ask your friend how.|Bagaimanakah kamu|Bagaimanakah kamu pergi ke sekolah?

laluan|lalu|path|route,way,lane,passage,pathway,track,road,walkway
路 路线 通道 小路 道路 走道
People and cars go through it. Keep it clear!
Jangan letak beg di tengah ____ kerana orang hendak berjalan di situ.|daun,kain,masa
Pokok tumbang/menutup/laluan/ke sekolah.=A fallen tree blocks the path to school.
What is the path to your class like?|Laluan ke kelas saya|Laluan ke kelas saya bersih.

kemudian||then|next,after that,afterwards,later,and then
然后 接着 之后 后来
First, wash your hands. “Kemudian”, eat. It joins two steps.
Mula-mula, saya menggosok gigi. ____, saya tidur.|misalnya,paling,daripada
Saya mandi/dan/kemudian/makan malam.=I bathe and then eat dinner.
What do you do first, and what next?|Saya makan, kemudian saya|Saya makan, kemudian saya mencuci pinggan.

untuk||for|in order to,to
为了 给 为
This present is not mine. It is “untuk” you!
Ibu membeli hadiah ____ hari jadi kakak.|daripada,paling,kemudian
Kain ini/digunakan/untuk/mengelap meja.=This cloth is used for wiping tables.
Who do you make a card for?|Saya membuat kad untuk|Saya membuat kad untuk ibu.

bila||when|what time
什么时候 几时 何时
The answer is “at 5 o’clock”. What is the question asking?
____ kamu bangun tidur? Pada pukul enam pagi.|mengapakah,manakah,bagaimanakah
Bila/kita/akan/pergi ke taman?=When will we go to the park?
Ask your friend when.|Bila kamu|Bila kamu akan pulang?

kain||cloth|fabric,rag,material,towel
布 布料 抹布
You wipe the table with it. Clothes are made from it too.
Ibu mengelap meja dengan ____ yang bersih.|tingkap,laluan,masa
Kakak/menjemur/kain/di luar rumah.=Big sister hangs the cloth outside.
What do you wipe with a cloth?|Saya mengelap|Saya mengelap meja dengan kain.

manakah|mana|which|which one
哪个 哪一个 哪
Red shirt or blue shirt? Pick one. What is the question asking?
Antara merah dengan biru, warna ____ yang kamu suka?|mengapakah,bila,bagaimanakah
Jawapan/manakah/yang/paling sesuai?=Which answer is the most suitable?
Ask which one your friend likes.|Permainan manakah|Permainan manakah yang kamu suka?

lakukan|laku|do|carry out,doing,done,did
做 进行 执行
“Apakah yang kamu lakukan?” You answer: “I am reading.” What did I ask about?
Apakah yang kamu ____ pada hari Ahad? Saya bermain bola.|tiba,sesuai,sudah
Apakah/yang kamu/lakukan/di taman?=What do you do at the park?
What is the first thing you do in the morning?|Perkara pertama yang saya lakukan ialah|Perkara pertama yang saya lakukan ialah menggosok gigi.

daripada|dari|from|than,made of,made from
从 比 来自
A letter “daripada” Grandma. She sent it to you.
Hadiah ini ____ nenek.|kemudian,paling,selepas
Abang/lebih tinggi/daripada/ayah.=Big brother is taller than Dad.
Who gave you a present?|Saya menerima hadiah daripada|Saya menerima hadiah daripada kawan saya.

paling||most|the most,number one,very most
最
Not just tall. Number one, taller than everybody!
Antara semua murid, Ali ____ tinggi.|daripada,kemudian,selepas
Gajah/ialah haiwan darat/yang/paling besar.=The elephant is the biggest land animal.
Which food do you like most?|Saya paling suka|Saya paling suka nasi ayam.

keadaan|ada|condition|situation,state,how it is
情况 状况 状态 情形
Is the road wet, dry or broken? You are telling its “keadaan”.
____ jalan itu licin selepas hujan.|perasaan,ayat,hasilnya
Keadaan/bilik itu/sangat/bersih.=The room is in a very clean condition.
How is your room now?|Keadaan bilik saya|Keadaan bilik saya bersih dan kemas.

menyental|sental|scrub|scrubbing,brush hard,rub hard,rub
刷 擦洗 用力刷
The floor is very dirty. Wiping is not enough. Brush it hard!
Bapa ____ lantai bilik air dengan berus keras.|menjaga,memilih,melihat
Saya/menyental/kasut sekolah/dengan berus.=I scrub my school shoes with a brush.
What needs a hard scrub?|Saya menyental|Saya menyental kasut yang kotor dengan berus.

melihat|lihat|see|look,look at,saw,watch
看 看见 看到
You do this with your eyes.
Kami ____ burung di langit.|menyapu,menyental,menggunakan
Saya/melihat/seekor kucing/di atas bumbung.=I see a cat on the roof.
What do you see outside?|Saya melihat|Saya melihat sebuah kereta merah.

menyapu|sapu|sweep|sweeping,sweep the floor
扫 扫地 打扫
What do you do to the floor with a broom?
Murid itu ____ lantai kelas dengan penyapu.|memilih,menjaga,menyimpan
Nenek/menyapu/daun kering/di halaman.=Grandma sweeps dry leaves in the yard.
Where do you sweep?|Saya menyapu|Saya menyapu lantai dapur.

penyapu|sapu|broom|sweeper
扫把 扫帚
You hold it to sweep the floor. A witch flies on it!
Adik mengambil ____ lalu menyapu lantai.|tingkap,daun,laluan
Penyapu/itu/ada/di belakang pintu.=The broom is behind the door.
What do you do with a broom?|Saya menggunakan penyapu|Saya menggunakan penyapu untuk menyapu lantai.

daun||leaf|leaves
叶子 树叶 叶
It is green and it grows on a tree.
____ pokok itu jatuh ke tanah.|kain,penyapu,tingkap
Angin/meniup/daun/di atas jalan.=The wind blows the leaves on the road.
What colour is the leaf?|Daun itu|Daun itu berwarna hijau.

kering||dry|dried
干 干的 干燥
The opposite of “basah”. The sun does this to wet clothes.
Baju itu sudah ____ selepas dijemur.|tiba,ringkas,terlibat
Tuala/yang kering/ada/di dalam almari.=The dry towel is in the cupboard.
What is dry now?|Baju saya|Baju saya sudah kering.

tingkap||window|windows
窗 窗户 窗口
Open it and the wind comes in. It is not a door.
Buka ____ itu supaya angin masuk.|daun,kain,ayat
Ayah/mengelap/tingkap/dengan kain.=Dad wipes the window with a cloth.
When do you open the window?|Saya membuka tingkap|Saya membuka tingkap pada waktu pagi.

masa||time|
时间 时候
A clock shows you this.
Saya tidak ada ____ untuk bermain kerana banyak kerja rumah.|daun,ayat,laluan
Masa/rehat/ialah/pukul sepuluh pagi.=Break time is ten in the morning.
What do you do in your free time?|Pada masa lapang, saya|Pada masa lapang, saya bermain bola.

sudah||already|done,finished
已经
“Have you eaten?” “Yes! I am full.” It happened before now.
Saya tidak lapar kerana saya ____ makan.|paling,bila,daripada
Adik/sudah/menyiapkan/kerja rumahnya.=The little one has already finished the homework.
What have you already done today?|Saya sudah|Saya sudah makan pagi.

baru||just now|just,new,newly,recently
刚刚 刚 新 新的 刚才
You reached home only a moment ago. You “baru” reached home.
Kami ____ tiba, jadi kami belum makan.|paling,daripada,misalnya
Saya/baru/tiba/di sekolah.=I have just arrived at school.
What did you do just now?|Saya baru|Saya baru bangun tidur.

tiba||arrive|arrived,reach,reached,arriving,come,get there
到 到达 抵达
The bus stops at your school. You get off. You have…
Bas itu ____ di sekolah pada pukul tujuh pagi.|melihat,menyapu,memilih
Nenek/tiba/di rumah kami/pada waktu petang.=Grandma arrives at our house in the evening.
What time do you reach school?|Saya tiba di sekolah pada|Saya tiba di sekolah pada pukul tujuh pagi.

pertama||first|1st,number one,no 1
第一 首先 第一个
It comes before the second one. The winner gets this place!
Ali menang. Dia mendapat tempat ____.|ringkas,terlibat,misalnya
Januari/ialah/bulan pertama/dalam setahun.=January is the first month of the year.
What do you do first at the park?|Aktiviti pertama saya ialah|Aktiviti pertama saya ialah mengutip sampah.

perasaan|rasa|feeling|feelings,emotion,emotions,mood
感觉 感受 心情 情绪
Happy, sad, angry. What are all of these?
Gembira dan sedih ialah dua jenis ____.|daun,ayat,laluan
Bagaimanakah/perasaan/kamu/hari ini?=How are you feeling today?
How do you feel today?|Perasaan saya|Perasaan saya sangat gembira hari ini.

hasilnya|hasil|the result|result,results,outcome,as a result,in the end
结果 成果 成绩
You mix flour and eggs, then bake. At the end, a cake! The cake is the…
Kami menyapu seluruh taman. ____, taman itu menjadi bersih.|mengapakah,paling,misalnya
Kami berlatih setiap hari/dan/hasilnya,/kami menang.=We train every day and, as a result, we win.
You study hard. What happens?|Saya rajin belajar. Hasilnya, saya|Saya rajin belajar. Hasilnya, saya lulus ujian.

selamat||safe|safely,safety
安全 平安
You wear a helmet on a bicycle so that you stay…
Pakai topi keledar supaya kamu ____.|ringkas,terlibat,misalnya
Kami/tiba/dengan selamat/di rumah nenek.=We arrive safely at Grandma’s house.
Where do you feel safe?|Saya rasa selamat|Saya rasa selamat di rumah.

terlibat|libat|involved|involve,take part,taking part,join,joined,part of,be part of
参与 涉及 参加 牵涉
You joined the clean-up too. You were part of it.
Sepuluh orang murid ____ dalam pertandingan itu.|menyapu,menyimpan,menjaga
Semua murid/terlibat/dalam/gotong-royong itu.=All the pupils are involved in the clean-up.
What school activity are you part of?|Saya terlibat dalam|Saya terlibat dalam kelab bola sepak.

mengikut|ikut|follow|following,according to,based on
跟 跟随 按照 根据 跟着
“Ikut” me! Walk behind me. What are you doing?
Susun nombor ini ____ urutan: 1, 2, 3.|menyapu,menjaga,tiba
Murid-murid/mengikut/arahan/guru.=The pupils follow the teacher’s instructions.
Who do you follow to the shop?|Saya mengikut|Saya mengikut ibu ke kedai.

misalnya|misal|for example|example,such as,for instance,eg,like
例如 比如 譬如
I like fruit. Apples! Bananas! I am giving you some…
Saya suka sukan, ____ bola sepak dan badminton.|mengapakah,hasilnya,selepas
Saya suka buah,/misalnya/epal/dan pisang.=I like fruit, for example apples and bananas.
Which animals do you like?|Saya suka haiwan, misalnya|Saya suka haiwan, misalnya kucing dan arnab.

tujuan|tuju|purpose|aim,goal,target
目的 目标
You save money because you want a bicycle. The bicycle is your “tujuan”.
____ kami menyapu ialah supaya kelas bersih.|perasaan,daun,tingkap
Tujuan/kempen itu/ialah/menjaga kebersihan.=The purpose of the campaign is to keep things clean.
Why do you save money?|Tujuan saya menabung ialah|Tujuan saya menabung ialah untuk membeli basikal.

ringkas||short|brief,simple,concise,briefly
简短 简单 简洁 简要
Not a long answer. Only a few words.
Tulis jawapan yang ____, bukan yang panjang.|kering,selamat,terlibat
Cikgu/menulis/nota ringkas/di papan putih.=The teacher writes short notes on the whiteboard.
When do you write short notes?|Saya menulis nota ringkas|Saya menulis nota ringkas sebelum ujian.

ayat||sentence|sentences
句子 句
It starts with a capital letter and ends with a full stop.
“Saya suka kucing.” ialah satu ____ yang lengkap.|daun,tingkap,masa
Saya/menulis/satu ayat/tentang keluarga saya.=I write a sentence about my family.
What do you write about?|Saya menulis tiga ayat|Saya menulis tiga ayat tentang kucing.

pada||on|at,in
在
This small word comes before a day or a time: “pada” hari Isnin.
Kami berkumpul ____ hari Ahad.|paling,daripada,kemudian
Saya bangun/pada/pukul enam/setiap pagi.=I wake up at six every morning.
What do you do on Saturday?|Pada hari Sabtu, saya|Pada hari Sabtu, saya bermain dengan kawan.

akhir||the end|end,last,final,ending,finally
最后 末 结束 结尾
The very last page of a book. December in a year.
Disember ialah bulan ____ dalam setahun.|ringkas,kering,terlibat
Kami/membaca/bahagian akhir/cerita itu.=We read the end of the story.
What do you do at the weekend?|Pada akhir minggu, saya|Pada akhir minggu, saya melawat nenek.`;

  const picture = {mengambil:"ambil", menyimpan:"simpan"};
  const emoji = {menyapu:"🧹", penyapu:"🧹", daun:"🍃", kering:"☀️👕", tingkap:"🪟", masa:"⏰", tiba:"🚌", perasaan:"😀😢", pertama:"🥇", selamat:"⛑️", bila:"📅", ayat:"✏️", mengikut:"👣"};
  const cards = new Map(source.trim().split(/\n\s*\n/).map(block => {
    const [head, zh, clue, gap, build, idea] = block.split("\n").map(s => s.trim());
    const [word, root, meaning, more = ""] = head.split("|");
    const [text, others] = gap.split("|"), [list, english] = build.split("="), [ask, starter, model] = idea.split("|");
    return [word, {word, root, meaning, clue, text, near:others.split(","), tiles:list.split("/"), english, ask, starter, model,
      right:[meaning, ...more.split(",").filter(Boolean)], zh:zh.split(" "), picture:picture[word] || word, emoji:emoji[word] || ""}];
  }));

  // Mini karangan. "fit" lists the words that sit naturally in this story.
  const stories = [
    ["k1","Kamu membersihkan taman bersama keluarga.","You clean the park with your family.",[
      ["Bilakah kamu pergi dan dengan siapa?","When did you go, and with who?"],
      ["Apakah yang kamu lakukan di sana?","What did you do there?"],
      ["Bagaimanakah keadaan taman selepas itu?","How was the park after that?"]],
      "menyapu penyapu daun kering menjaga mengambil selepas kemudian keadaan pada masa hasilnya menggunakan terlibat laluan tujuan akhir misalnya","menyapu selepas bersih"],
    ["k2","Kamu membantu ibu di dapur.","You help Mum in the kitchen.",[
      ["Apakah yang ibu minta kamu lakukan?","What did Mum ask you to do?"],
      ["Apakah alat yang kamu gunakan?","What tool did you use?"],
      ["Bagaimanakah perasaan ibu?","How did Mum feel?"]],
      "kain menggunakan menyimpan mengambil lakukan untuk kemudian menyental perasaan tingkap sudah hasilnya","kain untuk gembira"],
    ["k3","Kamu pergi ke kedai untuk membeli kasut.","You go to a shop to buy shoes.",[
      ["Bilakah kamu pergi dan dengan siapa?","When did you go, and with who?"],
      ["Kasut manakah yang kamu pilih?","Which shoes did you choose?"],
      ["Mengapakah kasut itu sesuai?","Why are the shoes suitable?","Kasut itu sesuai kerana …"]],
      "memilih sesuai untuk paling tiba melihat daripada bila manakah mengapakah baru","memilih sesuai kerana"],
    ["k4","Hari pertama kamu di sekolah.","Your first day at school.",[
      ["Pukul berapakah kamu tiba di sekolah?","What time did you arrive at school?"],
      ["Apakah yang kamu lihat?","What did you see?"],
      ["Bagaimanakah perasaan kamu?","How did you feel?"]],
      "tiba melihat perasaan pertama pada masa baru mengikut ayat sudah bagaimanakah kemudian ringkas","tiba melihat gembira"],
    ["k5","Kamu berjalan kaki ke sekolah.","You walk to school.",[
      ["Laluan manakah yang kamu pilih?","Which path did you choose?"],
      ["Apakah yang kamu lihat di situ?","What did you see there?"],
      ["Apakah yang kamu lakukan supaya selamat?","What did you do to stay safe?"]],
      "laluan selamat memilih melihat mengikut manakah bagaimanakah misalnya keadaan sesuai daun","laluan melihat selamat"]
  ].map(([id,title,en,guides,fit,extra]) => ({id,title,en,guides,fit:fit.split(" "),extra:extra.split(" ")}));

  const flat = s => s.toLowerCase().replace(/[’‘]/g,"'").replace(/[^\p{L}\p{N}' ]+/gu," ").replace(/\s+/g," ").trim();
  const bare = s => flat(s).replace(/^(it )?(means?|is) /,"").replace(/^(to|a|an|the) /,"");
  // One wrong, missing, extra or swapped letter in a longer word is only a slip.
  function slip(a,b) {
    if (a === b) return true;
    if (b.length < 5 || a[0] !== b[0] || Math.abs(a.length-b.length) > 1) return false;
    let i = 0;
    while (i < a.length && a[i] === b[i]) i++;
    const x = a.slice(i), y = b.slice(i);
    return x.slice(1) === y.slice(1) || x === y.slice(1) || x.slice(1) === y || x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2);
  }
  // Does what he wrote show the meaning? Any listed English or Chinese answer counts.
  function knows(word, said) {
    const c = cards.get(word);
    if (!c || !said.trim()) return false;
    if (/\p{Script=Han}/u.test(said)) {
      const s = said.replace(/[^\p{Script=Han}]/gu,"");
      return !/[不没]/u.test(s) && c.zh.some(z => s === z || z.length > 1 && s.includes(z) && s.length <= z.length+3);
    }
    if (/\b(not|no|never|don't|isn't)\b/i.test(said) && !/^no\b/i.test(said)) return false;
    return said.split(/[\/,;()]|\bor\b/i).some(part => {
      const s = bare(part);
      if (!s) return false;
      return c.right.some(answer => {
        const want = bare(answer);
        if (slip(s,want)) return true;
        // "look after my brother" counts; tiny words such as "to" and "in" must stand alone.
        return want.length > 3 && s.split(" ").length <= 5 && (" " + s + " ").includes(" " + want + " ");
      });
    });
  }
  // He wrote the Malay word again, or only the small word inside it.
  const echo = (word, said) => {
    const s = flat(said), c = cards.get(word);
    return !!s && (s === word || !!c.root && s === c.root);
  };

  // ---------- Bringing words back ----------
  // memory: {word:{days:[dates remembered without a clue], due:"date", miss:n}}. Three days makes a word his.
  const goal = 3, wait = [1,3,7,14];
  const day = (time = Date.now()) => { const d = new Date(time); return [d.getFullYear(),d.getMonth()+1,d.getDate()].map(n => String(n).padStart(2,"0")).join("-"); };
  const later = (from, n) => { const [y,m,d] = from.split("-").map(Number); return day(new Date(y,m-1,d+n,12).getTime()); };
  function mark(memory, word, own, today = day()) {
    const old = memory[word] || {days:[]};
    const days = own && !old.days.includes(today) ? [...old.days,today].slice(-6) : old.days;
    // A missed word keeps the days already earned and simply comes back sooner.
    memory[word] = {days, due:later(today, own ? wait[Math.min(days.length,wait.length)-1] : 1), miss:(old.miss || 0) + (own ? 0 : 1)};
  }
  const grown = (memory, word) => Math.min(goal,memory?.[word]?.days.length || 0);

  // Four words: up to three that are due back, then new ones in teaching order, then whatever is due next.
  function pick(memory = {}, today = day()) {
    const met = [...cards.keys()].filter(w => memory[w]).sort((a,b) => memory[a].due.localeCompare(memory[b].due) || grown(memory,a)-grown(memory,b));
    const due = met.filter(w => memory[w].due <= today), fresh = [...cards.keys()].filter(w => !memory[w]);
    const four = due.slice(0,3);
    for (const w of [...fresh.slice(0,4-four.length), ...due, ...met]) if (four.length < 4 && !four.includes(w)) four.push(w);
    return four;
  }
  function story(words, avoid = [], random = Math.random) {
    const score = s => s.fit.filter(w => words.includes(w)).length - (avoid.includes(s.id) ? 1.5 : 0) + random()*.5;
    return stories.map(s => [score(s),s]).sort((a,b) => b[0]-a[0])[0][1].id;
  }
  const helpers = (id, words) => {
    const s = stories.find(x => x.id === id), own = words.filter(w => s.fit.includes(w));
    return [...new Set([...own,...s.extra])].slice(0,Math.max(3,own.length));
  };

  window.soloMemory = {cards, stories, knows, echo, mark, grown, pick, story, helpers, goal, day, later};
})();
