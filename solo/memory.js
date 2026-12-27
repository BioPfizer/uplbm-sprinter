"use strict";

// Words to remember. One card per block (the sets below give the teaching order):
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
What do you do at the weekend?|Pada akhir minggu, saya|Pada akhir minggu, saya melawat nenek.

apakah|apa|what|what is,what thing
什么 什麽
“Apakah ini?” You point at a thing and ask. The answer is “a pen”.
____ alat yang kamu gunakan? Saya menggunakan penyapu.|mengapakah,bila,bagaimanakah
Apakah/nama/kucing/kamu?=What is your cat’s name?
Ask your friend about a thing.|Apakah|Apakah makanan kegemaran kamu?

kerana||because|because of,since
因为 由于
“Mengapakah kamu menangis?” This word starts the reason in your answer.
Saya tidak pergi ke sekolah ____ saya demam.|supaya,untuk,dengan
Adik menangis/kerana/basikalnya/rosak.=The little one cries because the bicycle is broken.
What do you like, and why?|Saya suka|Saya suka bola sepak kerana sukan itu menyeronokkan.

supaya||so that|so,in order that,in order to
以便 为了 好让 使得
Study hard “supaya” you pass. It joins what you do with what you want to happen.
Pakai topi keledar ____ kamu selamat.|dengan,daripada,sesuai
Saya belajar/dengan rajin/supaya/lulus ujian.=I study hard so that I pass the test.
Why do you brush your teeth?|Saya menggosok gigi supaya|Saya menggosok gigi supaya gigi saya bersih.

dengan||with|using,by,together with
和 跟 用 与 同
You go “dengan” Mum: you two together. You cut “dengan” scissors: they are your tool.
Saya memotong kertas ____ gunting.|daripada,kemudian,kerana
Saya/bermain bola/dengan/kawan saya.=I play ball with my friend.
Who do you go to school with?|Saya pergi ke sekolah dengan|Saya pergi ke sekolah dengan kakak saya.

membantu|bantu|help|helps,helping,assist,aid
帮 帮助 帮忙 协助
Mum is busy, so you wash the dishes for her. What are you doing for Mum?
Saya ____ ibu membasuh pinggan.|menyapu,menyimpan,mengambil
Murid-murid/membantu/guru/mengemas kelas.=The pupils help the teacher tidy the classroom.
Who do you help, and how?|Saya membantu|Saya membantu ibu membasuh pinggan.

perlu||need to|need,needs,must,have to,should
需要 必须 要 得
It is raining and you want to stay dry. An umbrella is something you “perlu”.
Kita ____ minum air setiap hari supaya sihat.|sesuai,paling,daripada
Kamu/perlu/membawa buku/setiap hari.=You need to bring your book every day.
What do you need to bring to school?|Saya perlu membawa|Saya perlu membawa buku ke sekolah.

bilakah|bila|when|what time
什么时候 几时 何时
The answer is a date or a time. What is the question asking?
____ kempen itu diadakan? Pada hari Sabtu.|mengapakah,manakah,bagaimanakah
Bilakah/kamu/pergi/ke pantai?=When did you go to the beach?
Ask your friend when.|Bilakah|Bilakah kamu pergi ke sekolah?

agar||so that|so,in order that,in order to
以便 为了 好让 使得
Wear a helmet “agar” you are safe. It joins what you do with what you want to happen.
Ibu berpesan ____ saya pulang awal.|tetapi,daripada,kerana
Kami/beratur/agar/tidak bising.=We line up so that it is not noisy.
Why do you wash your hands?|Saya mencuci tangan agar|Saya mencuci tangan agar tangan saya bersih.

lalu||and then|then,so then,after that,next,past,ago
接着 然后 于是 就 过后
You open the door, “lalu” you walk in. It joins two actions, one right after the other.
Ali membuka pintu ____ masuk ke dalam rumah.|kerana,daripada,agar
Saya/mengambil bola/lalu/berlari ke padang.=I take the ball and then run to the field.
What two things do you do when you get home?|Saya membuka kasut lalu|Saya membuka kasut lalu mencuci tangan.

tetapi||but|however
但是 可是 不过 但
The car is small “tetapi” fast. The second part is a surprise.
Saya lapar ____ makanan sudah habis.|kerana,agar,untuk
Kereta itu/kecil/tetapi/laju.=The car is small but fast.
What is small but good?|Rumah saya kecil tetapi|Rumah saya kecil tetapi bersih.`;

  // ---------- The 20 dictation words ----------
  // Same order and same Chinese as Granny's sheet: words 1 to 10 on page 1, words 11 to 20 on page 2.
  // Words 1 to 10 are all in the UPLBM practice paper. Change a page here only together with the sheet, and raise "list".
  // word | what Granny says | pieces to spell it with
  const list = 2;
  const rows = text => text.trim().split("\n").map(row => row.split("|"));
  const sheet = rows(`
mengapakah|为什么|me nga pa kah
bagaimanakah|怎样|ba gai ma na kah
apakah|什么|a pa kah
bilakah|什么时候|bi la kah
kerana|因为|ke ra na
agar|好让|a g a r
lalu|接着|l a l u
tetapi|但是|te ta pi
untuk|给 / 为了|u n t u k
daripada|从 / 比|da ri pa da
menjaga|照顾|men ja ga
memilih|选择|me mi lih
mengambil|拿|me ngam bil
menggunakan|使用|meng gu na kan
menyimpan|收起来|me nyim pan
sesuai|适合|se su ai
dengan|和 / 用|d e ng a n
selepas|之后|se le pas
membantu|帮忙|mem ban tu
perlu|需要|p e r l u`);
  // On the first sheet only. Saved sprints still use them.
  const earlier = rows(`
manakah|哪一个|ma na kah
bila|什么时候|b i l a
supaya|好让|su pa ya
kemudian|然后|ke mu di an`);
  const core = sheet.map(row => row[0]);
  const groups = [core.slice(0,10),core.slice(10)];

  // Other sentences for the same word, so he knows the word and not only one sentence.
  const moreGaps = `
kerana: Kakak memakai baju tebal ____ cuaca sejuk.|supaya,untuk,dengan
kerana: Saya gembira ____ mendapat hadiah.|supaya,daripada,paling
supaya: Basuh tangan dengan sabun ____ tangan kamu bersih.|daripada,sesuai,paling
supaya: Kami berlatih setiap hari ____ menang.|dengan,daripada,paling
untuk: Kain ini digunakan ____ mengelap meja.|kerana,daripada,paling
untuk: Kad ini ____ guru saya.|kemudian,kerana,paling
selepas: Kami pulang ____ kelas tamat.|untuk,dengan,daripada
selepas: ____ bermain bola, Ali mandi.|supaya,paling,daripada
kemudian: Adik makan nasi. ____, dia minum air.|misalnya,paling,daripada
kemudian: Basuh pinggan, ____ simpan di rak.|kerana,paling,daripada
menjaga: Kita mesti ____ kebersihan taman.|menyimpan,memilih,mengambil
menjaga: Doktor menasihati kita supaya ____ kesihatan.|mengambil,menyimpan,menggunakan
memilih: Kakak ____ satu baju daripada sepuluh helai baju.|menjaga,membantu,menyapu
memilih: Murid-murid ____ Ali sebagai ketua kelas.|menggunakan,menyimpan,menyapu
mengambil: Abang pergi ke kaunter untuk ____ buku itu.|menyapu,membantu,menyental
mengambil: Ali membuka peti sejuk dan ____ sebotol air.|menyapu,membantu,menyental
menggunakan: Kami ____ penyapu untuk menyapu lantai.|membantu,menjaga,menyental
menggunakan: Ayah ____ telefon untuk menghubungi nenek.|menyapu,membantu,menyental
menyimpan: Ibu ____ sayur di dalam peti sejuk.|menyapu,membantu,menyental
menyimpan: Ali ____ wang di dalam tabung.|menyapu,membantu,menyental
sesuai: Kasut sukan ____ untuk berlari.|paling,tiba,kemudian
sesuai: Filem ini tidak ____ untuk kanak-kanak.|tiba,kering,daripada
dengan: Saya pergi ke taman ____ keluarga saya.|supaya,kemudian,paling
dengan: Adik mewarna gambar itu ____ pensel warna.|daripada,kerana,supaya
daripada: Kereta lebih laju ____ basikal.|untuk,supaya,kemudian
daripada: Kerusi ini dibuat ____ kayu.|supaya,kemudian,untuk
membantu: Jiran datang untuk ____ kami mengangkat kotak.|menyapu,menyimpan,memilih
membantu: Ali ____ nenek membawa beg yang berat.|menyapu,menggunakan,menyimpan
perlu: Kamu ____ tidur awal kerana esok ada ujian.|sesuai,daripada,selepas
perlu: Sebelum makan, kita ____ mencuci tangan.|paling,daripada,sesuai
agar: Pakai topi keledar ____ kamu selamat.|tetapi,daripada,kerana
agar: Kami berlatih setiap hari ____ menang.|tetapi,daripada,kerana
lalu: Adik mengambil buku ____ membacanya.|kerana,daripada,agar
lalu: Ayah menutup pintu ____ mengunci pintu itu.|kerana,daripada,agar
tetapi: Adik jatuh ____ dia tidak menangis.|kerana,agar,untuk
tetapi: Baju itu cantik ____ mahal.|kerana,agar,untuk`;

  // Question words come with the way to answer them.
  // word | what the question wants | word to answer with | words that count in his own answer
  // question to answer himself | starter | one way to say it
  // then three questions: question | the answer that fits | three answers to a different question
  const replySource = `
mengapakah|a reason|kerana|kerana,sebab
Mengapakah kamu perlu belajar?|Saya perlu belajar kerana|Saya perlu belajar kerana saya hendak lulus ujian.
Mengapakah kamu memilih kasut ini?|Saya memilih kasut ini kerana kasut ini sesuai.|Saya memilih kasut ini selepas sekolah.|Saya memilih kasut ini dengan ibu.|Saya memilih kasut hitam.
Mengapakah Ali menggunakan payung?|Ali menggunakan payung kerana hari hujan.|Ali menggunakan payung selepas sekolah.|Ali menggunakan payung biru.|Ali berjalan dengan kakaknya.
Mengapakah ibu membuka tingkap?|Ibu membuka tingkap kerana bilik itu panas.|Ibu membuka tingkap pada waktu pagi.|Ibu membuka tingkap dengan perlahan.|Ibu membuka tingkap dapur.

bagaimanakah|the way|dengan|dengan,guna,menaiki
Bagaimanakah kamu mencuci tangan?|Saya mencuci tangan dengan|Saya mencuci tangan dengan sabun.
Bagaimanakah kamu membersihkan meja?|Saya membersihkan meja dengan kain.|Saya membersihkan meja selepas makan.|Saya membersihkan meja kerana meja itu kotor.|Meja itu berwarna putih.
Bagaimanakah kamu memotong kertas?|Saya memotong kertas dengan gunting.|Saya memotong kertas selepas makan.|Saya memotong kertas biru.|Saya memotong kertas kerana saya hendak membuat kad.
Bagaimanakah Ali membersihkan basikalnya?|Ali membersihkan basikalnya dengan kain.|Ali membeli basikal itu semalam.|Ali suka basikal itu kerana warnanya merah.|Basikal itu hadiah daripada bapa.

manakah|the one you pick||
Warna manakah yang kamu suka?|Saya suka warna|Saya suka warna biru.
Baju manakah yang kamu pilih?|Saya memilih baju biru.|Saya memilih baju dengan ibu.|Saya memilih baju selepas makan.|Saya memilih baju kerana baju saya basah.
Buku manakah yang kamu ambil?|Saya mengambil buku cerita itu.|Saya mengambil buku selepas rehat.|Saya mengambil buku dengan cermat.|Saya mengambil buku kerana saya hendak membaca.
Antara epal dengan pisang, manakah yang kamu suka?|Saya suka pisang.|Saya makan pisang pada waktu pagi.|Saya makan epal dengan adik.|Saya makan kerana saya lapar.

apakah|the thing||
Apakah yang kamu makan pagi tadi?|Saya makan|Saya makan roti.
Apakah yang kamu gunakan untuk menyapu lantai?|Saya menggunakan penyapu.|Saya menyapu lantai selepas makan.|Saya menyapu lantai dengan kakak.|Saya menyapu lantai kerana lantai kotor.
Apakah yang ibu simpan di dalam almari?|Ibu menyimpan baju di dalam almari.|Ibu membuka almari pada waktu pagi.|Ibu mengelap almari dengan kain.|Ibu membeli almari kerana almari lama rosak.
Apakah yang perlu kamu bawa ke sekolah?|Saya perlu membawa buku dan pensel.|Saya pergi ke sekolah dengan kakak.|Saya pergi ke sekolah pada pukul tujuh.|Saya suka sekolah kerana ada ramai kawan.

bila|the time|selepas|selepas,sebelum,pada,setiap,semasa,malam,pagi,petang,esok,semalam
Bila kamu membuat kerja rumah?|Saya membuat kerja rumah selepas|Saya membuat kerja rumah selepas makan.
Bila kamu bermain bola?|Saya bermain bola selepas sekolah.|Saya bermain bola dengan kawan.|Saya bermain bola di padang.|Saya bermain bola kerana saya suka sukan.
Bila kamu membantu ibu?|Saya membantu ibu selepas makan malam.|Saya membantu ibu di dapur.|Saya membantu ibu dengan kakak.|Saya membantu ibu kerana ibu penat.
Bila bas itu tiba?|Bas itu tiba pada pukul tujuh pagi.|Bas itu berwarna kuning.|Bas itu tiba di sekolah.|Bas itu lambat kerana hujan.

bilakah|the time|pada|selepas,sebelum,pada,setiap,semasa,malam,pagi,petang,esok,semalam
Bilakah kamu bangun tidur?|Saya bangun tidur pada|Saya bangun tidur pada pukul enam pagi.
Bilakah kempen itu diadakan?|Kempen itu diadakan pada hari Sabtu.|Kempen itu diadakan di dewan.|Kempen itu untuk murid sekolah.|Kempen itu bagus kerana sekolah jadi bersih.
Bilakah kamu pergi ke pantai?|Saya pergi ke pantai pada cuti sekolah.|Saya pergi ke pantai dengan keluarga.|Saya pergi ke pantai menaiki kereta.|Saya suka pantai kerana saya suka berenang.
Bilakah kedai itu dibuka?|Kedai itu dibuka pada pukul sembilan pagi.|Kedai itu menjual buku.|Kedai itu dekat dengan sekolah.|Kedai itu besar dan bersih.`;

  const picture = {mengambil:"ambil", menyimpan:"simpan"};
  const emoji = {menyapu:"🧹", penyapu:"🧹", daun:"🍃", kering:"☀️👕", tingkap:"🪟", masa:"⏰", tiba:"🚌", perasaan:"😀😢", pertama:"🥇", selamat:"⛑️", bila:"📅", bilakah:"📅", ayat:"✏️", mengikut:"👣"};
  const cards = new Map(source.trim().split(/\n\s*\n/).map(block => {
    const [head, zh, clue, gap, build, idea] = block.split("\n").map(s => s.trim());
    const [word, root, meaning, more = ""] = head.split("|");
    const [text, others] = gap.split("|"), [list, english] = build.split("="), [ask, starter, model] = idea.split("|");
    return [word, {word, root, meaning, clue, text, near:others.split(","), tiles:list.split("/"), english, ask, starter, model,
      right:[meaning, ...more.split(",").filter(Boolean)], zh:zh.split(" "), picture:picture[word] || word, emoji:emoji[word] || ""}];
  }));

  for (const c of cards.values()) c.gaps = [{text:c.text, near:c.near}];
  for (const [word, say, pieces] of [...sheet,...earlier]) Object.assign(cards.get(word),{say, pieces:pieces.split(" ")});
  // Wrong choices for "What does this word mean?": the same kind of word as the answer, so he cannot pick by guessing.
  const wrongChoices = {
    kerana:"so that,for,but", agar:"because,but,and then", lalu:"because,but,so that", tetapi:"because,so that,and then",
    untuk:"from,with,but", daripada:"for,with,after",
    menjaga:"choose,take,use", memilih:"keep,help,use", mengambil:"keep,choose,help", menggunakan:"take,keep,help", menyimpan:"take,use,choose",
    sesuai:"expensive,ready,different", dengan:"from,for,after", selepas:"before,while,with", membantu:"choose,keep,take", perlu:"can,will,already"
  };
  for (const [word, list] of Object.entries(wrongChoices)) cards.get(word).choices = list.split(",");
  for (const line of moreGaps.trim().split("\n")) {
    const [word, rest] = line.split(": "), [text, others] = rest.split("|");
    cards.get(word).gaps.push({text, near:others.split(",")});
  }
  for (const block of replySource.trim().split(/\n\s*\n/)) {
    const [head, own, ...rows] = block.split("\n").map(s => s.trim().split("|"));
    const [word, wants, use, count] = head;
    cards.get(word).reply = {wants, use, count:count.split(",").filter(Boolean), ask:own[0], starter:own[1], model:own[2],
      rows:rows.map(([question, answer, ...others]) => ({question, answer, others}))};
  }

  // Mini karangan. "fit" lists the words that sit naturally in this story.
  const stories = [
    ["k1","Kamu membersihkan taman bersama keluarga.","You clean the park with your family.",[
      ["Bilakah kamu pergi dan dengan siapa?","When did you go, and with who?"],
      ["Apakah yang kamu lakukan di sana?","What did you do there?"],
      ["Bagaimanakah keadaan taman selepas itu?","How was the park after that?"]],
      "menjaga mengambil menggunakan membantu selepas kemudian dengan supaya bila apakah bagaimanakah","menyapu selepas bersih"],
    ["k2","Kamu membantu ibu di dapur.","You help Mum in the kitchen.",[
      ["Apakah yang ibu minta kamu lakukan?","What did Mum ask you to do?"],
      ["Apakah alat yang kamu gunakan?","What tool did you use?"],
      ["Bagaimanakah perasaan ibu?","How did Mum feel?"]],
      "membantu menggunakan menyimpan mengambil untuk kemudian dengan apakah bagaimanakah","kain untuk gembira"],
    ["k3","Kamu pergi ke kedai untuk membeli kasut.","You go to a shop to buy shoes.",[
      ["Bilakah kamu pergi dan dengan siapa?","When did you go, and with who?"],
      ["Kasut manakah yang kamu pilih?","Which shoes did you choose?"],
      ["Mengapakah kasut itu sesuai?","Why are the shoes suitable?","Kasut itu sesuai kerana …"]],
      "memilih sesuai kerana dengan daripada bila manakah mengapakah","memilih sesuai kerana"],
    ["k4","Hari pertama kamu di sekolah.","Your first day at school.",[
      ["Pukul berapakah kamu tiba di sekolah?","What time did you arrive at school?"],
      ["Apakah yang kamu lihat?","What did you see?"],
      ["Bagaimanakah perasaan kamu?","How did you feel?"]],
      "selepas kemudian dengan kerana apakah bagaimanakah","tiba melihat gembira"],
    ["k5","Kamu berjalan kaki ke sekolah.","You walk to school.",[
      ["Laluan manakah yang kamu pilih?","Which path did you choose?"],
      ["Apakah yang kamu lihat di situ?","What did you see there?"],
      ["Apakah yang kamu lakukan supaya selamat?","What did you do to stay safe?"]],
      "memilih supaya perlu dengan kerana manakah apakah","laluan melihat selamat"],
    ["k6","Kamu membeli hadiah untuk kawan kamu.","You buy a present for your friend.",[
      ["Apakah hadiah yang kamu pilih?","What present did you choose?"],
      ["Mengapakah hadiah itu sesuai?","Why is the present suitable?","Hadiah itu sesuai kerana …"],
      ["Bilakah kamu memberikan hadiah itu?","When did you give the present?"]],
      "memilih sesuai untuk kerana selepas daripada mengapakah apakah bila","memilih kerana gembira"],
    ["k7","Adik kamu demam di rumah.","Your little brother or sister has a fever at home.",[
      ["Mengapakah adik tidak pergi ke sekolah?","Why did the little one not go to school?","Adik tidak pergi ke sekolah kerana …"],
      ["Bagaimanakah kamu menjaga adik?","How did you look after the little one?"],
      ["Apakah yang perlu adik lakukan supaya sihat?","What does the little one need to do to get well?"]],
      "menjaga membantu mengambil kerana supaya perlu untuk mengapakah bagaimanakah apakah","menjaga kerana ubat"]
  ].map(([id,title,en,guides,fit,extra]) => ({id,title,en,guides,fit:fit.split(" "),extra:extra.split(" ")}));

  // Short karangan: five sentences, one at a time, each with one word from the dictation.
  // Topics follow the Year 6 textbook (Bahasa Melayu SJK Tahun 6, KSSR Semakan); the sentences are our own.
  // Group 9 = an earlier version, kept only for saved sprints. Page 0 = the title is from the UPLBM practice paper.
  // id | group | title | English title | textbook page, then five steps: question | English | word | starter | one way to say it
  const taleSource = `
kantin|0|Kantin sekolah saya|My school canteen|0
Bagaimanakah kantin sekolah kamu?|What is your school canteen like?|tetapi|Kantin sekolah saya kecil|Kantin sekolah saya kecil tetapi bersih.
Bilakah kamu pergi ke kantin?|When do you go to the canteen?|untuk|Pada waktu rehat, saya|Pada waktu rehat, saya pergi ke kantin untuk makan.
Apakah yang kamu buat di kantin?|What do you do at the canteen?|lalu|Saya membeli nasi lemak|Saya membeli nasi lemak lalu duduk dengan kawan.
Mengapakah murid-murid beratur?|Why do the pupils line up?|agar|Murid-murid beratur|Murid-murid beratur agar mudah membeli makanan.
Mengapakah kamu suka kantin itu?|Why do you like the canteen?|kerana|Saya suka kantin itu|Saya suka kantin itu kerana makanannya sedap.

lipur|0|Lawatan ke hutan lipur|My family trip to the forest park|6
Bilakah kamu pergi dan dengan siapa?|When did you go, and with who?|untuk|Pada cuti sekolah, saya dan keluarga|Pada cuti sekolah, saya dan keluarga pergi ke hutan lipur untuk berehat.
Mengapakah kamu memimpin tangan nenek?|Why did you hold Grandma’s hand?|agar|Saya memimpin tangan nenek|Saya memimpin tangan nenek agar nenek tidak jatuh.
Apakah yang kamu buat di sana?|What did you do there?|lalu|Kami berjalan di hutan|Kami berjalan di hutan lalu mandi di sungai.
Bagaimanakah air sungai itu?|How was the river water?|tetapi|Air sungai itu sejuk|Air sungai itu sejuk tetapi bersih.
Bagaimanakah perasaan kamu? Berikan sebab.|How did you feel? Give a reason.|kerana|Saya gembira|Saya gembira kerana dapat bermain air.

pancing|0|Saya pergi memancing ikan|I go fishing|51
Bilakah kamu pergi ke tasik dan dengan siapa?|When did you go to the lake, and with who?|untuk|Pada hari Ahad, saya dan ayah|Pada hari Ahad, saya dan ayah pergi ke tasik untuk memancing ikan.
Mengapakah kamu memakai jaket keselamatan?|Why did you wear a life jacket?|agar|Saya memakai jaket keselamatan|Saya memakai jaket keselamatan agar selamat.
Apakah yang kamu buat di tasik?|What did you do at the lake?|lalu|Kami menaiki bot|Kami menaiki bot lalu memancing ikan.
Bagaimanakah cuaca pada hari itu?|How was the weather that day?|tetapi|Cuaca panas|Cuaca panas tetapi berangin.
Bagaimanakah perasaan kamu? Berikan sebab.|How did you feel? Give a reason.|kerana|Saya gembira|Saya gembira kerana mendapat seekor ikan besar.

cuti|0|Percutian saya di Perlis|My holiday in Perlis|67
Bilakah kamu pergi ke Perlis dan dengan siapa?|When did you go to Perlis, and with who?|untuk|Pada cuti sekolah, saya dan keluarga|Pada cuti sekolah, saya dan keluarga pergi ke Perlis untuk bercuti.
Mengapakah ayah menggunakan peta?|Why did Dad use a map?|agar|Ayah menggunakan peta|Ayah menggunakan peta agar kami tidak sesat.
Apakah yang kamu buat di sana?|What did you do there?|lalu|Kami melawat Gua Kelam|Kami melawat Gua Kelam lalu pergi ke rumah mak cik.
Apakah hadiah yang kamu dapat?|What present did you get?|daripada|Saya mendapat sebuah buku|Saya mendapat sebuah buku daripada mak cik.
Bagaimanakah perasaan kamu? Berikan sebab.|How did you feel? Give a reason.|kerana|Saya gembira|Saya gembira kerana Perlis sangat cantik.

pameran|1|Lawatan saya ke muzium|My visit to the museum|126
Bilakah kamu pergi ke muzium dan dengan siapa?|When did you go to the museum, and with who?|dengan|Pada cuti sekolah, saya|Pada cuti sekolah, saya pergi ke muzium dengan kawan-kawan.
Apakah yang perlu kamu buat di sana?|What did you need to do there?|perlu|Kami perlu|Kami perlu berbaris sebelum masuk.
Apakah yang kamu gunakan?|What did you use?|menggunakan|Saya menggunakan buku nota|Saya menggunakan buku nota untuk mencatat maklumat.
Pameran manakah yang kamu pilih?|Which display did you choose?|memilih|Saya memilih pameran|Saya memilih pameran senjata lama.
Bilakah kamu pulang?|When did you go home?|selepas|Kami pulang|Kami pulang selepas makan tengah hari.

wau|1|Kami membuat layang-layang|We make a kite|114
Bilakah kamu membuat layang-layang dan dengan siapa?|When did you make the kite, and with who?|dengan|Pada hari Sabtu, saya|Pada hari Sabtu, saya membuat layang-layang dengan kawan-kawan.
Bentuk manakah yang kamu pilih?|Which shape did you choose?|memilih|Saya memilih bentuk|Saya memilih bentuk burung.
Apakah yang kamu ambil?|What did you take?|mengambil|Saya mengambil tali|Saya mengambil tali untuk mengikat buluh.
Tempat manakah yang sesuai untuk bermain?|Which place is suitable for playing?|sesuai|Padang sekolah|Padang sekolah sesuai untuk bermain layang-layang.
Bilakah kamu pulang?|When did you go home?|selepas|Kami pulang|Kami pulang selepas bermain.

hutan|9|Cuti saya di hutan lipur|My day at the forest park|6
Bilakah kamu bertolak dan dengan siapa?|When did you set off, and with who?|selepas|Selepas sarapan, saya|Selepas sarapan, saya bertolak dengan keluarga.
Apakah yang ibu bawa?|What did Mum bring?|untuk|Ibu membawa makanan|Ibu membawa makanan untuk kami.
Mengapakah kamu memimpin tangan nenek?|Why did you hold Grandma’s hand?|supaya|Saya memimpin tangan nenek|Saya memimpin tangan nenek supaya nenek tidak jatuh.
Aktiviti manakah yang kamu pilih?|Which activities did you choose?|kemudian|Kami berjalan di hutan. Kemudian,|Kami berjalan di hutan. Kemudian, kami mandi di sungai.
Bagaimanakah perasaan kamu? Berikan sebab.|How did you feel? Give a reason.|kerana|Saya gembira|Saya gembira kerana dapat bermain air.

ikan|9|Saya pergi memancing ikan|I go fishing|51
Bilakah kamu tiba di tasik dan dengan siapa?|When did you get to the lake, and with who?|selepas|Selepas sarapan, saya|Selepas sarapan, saya tiba di tasik dengan keluarga.
Apakah yang ayah bawa?|What did Dad bring?|untuk|Ayah membawa joran|Ayah membawa joran untuk memancing ikan.
Mengapakah kamu memakai jaket keselamatan?|Why did you wear a life jacket?|supaya|Saya memakai jaket keselamatan|Saya memakai jaket keselamatan supaya selamat.
Apakah yang kamu buat di tasik?|What did you do at the lake?|kemudian|Kami menaiki bot. Kemudian,|Kami menaiki bot. Kemudian, kami memancing ikan.
Bagaimanakah perasaan kamu? Berikan sebab.|How did you feel? Give a reason.|kerana|Saya gembira|Saya gembira kerana mendapat seekor ikan besar.

perlis|9|Percutian saya di Perlis|My holiday in Perlis|67
Bilakah kamu tiba di Perlis dan dengan siapa?|When did you get to Perlis, and with who?|selepas|Selepas makan tengah hari, saya|Selepas makan tengah hari, saya tiba di Perlis dengan keluarga.
Mengapakah ayah menggunakan peta?|Why did Dad use a map?|supaya|Ayah menggunakan peta|Ayah menggunakan peta supaya kami tidak sesat.
Tempat manakah yang kamu lawati?|Which places did you visit?|kemudian|Kami melawat Gua Kelam. Kemudian,|Kami melawat Gua Kelam. Kemudian, kami melawat muzium.
Apakah yang kamu beli?|What did you buy?|untuk|Kami membeli cenderamata|Kami membeli cenderamata untuk nenek.
Bagaimanakah perasaan kamu? Berikan sebab.|How did you feel? Give a reason.|kerana|Saya gembira|Saya gembira kerana Perlis sangat cantik.

bilik|9|Saya mengemas bilik|I tidy my room|31
Bilakah kamu mengemas bilik?|When did you tidy your room?|selepas|Selepas sekolah, saya|Selepas sekolah, saya mengemas bilik.
Mengapakah kamu membuang sisa makanan?|Why did you throw away the leftover food?|supaya|Saya membuang sisa makanan|Saya membuang sisa makanan supaya lipas tidak datang.
Apakah yang kamu gunakan?|What did you use?|untuk|Saya menggunakan penyapu|Saya menggunakan penyapu untuk menyapu lantai.
Bagaimanakah kamu membersihkan bilik itu?|How did you clean the room?|kemudian|Saya mengelap meja. Kemudian,|Saya mengelap meja. Kemudian, saya menyusun buku.
Bagaimanakah perasaan kamu? Berikan sebab.|How did you feel? Give a reason.|kerana|Saya gembira|Saya gembira kerana bilik saya bersih.

muzium|9|Lawatan saya ke muzium|My visit to the museum|126
Bilakah kamu pergi ke muzium dan dengan siapa?|When did you go to the museum, and with who?|dengan|Pada cuti sekolah, saya|Pada cuti sekolah, saya pergi ke muzium dengan kawan-kawan.
Apakah yang perlu kamu buat di sana?|What did you need to do there?|perlu|Kami perlu|Kami perlu berbaris sebelum masuk.
Apakah yang kamu gunakan?|What did you use?|menggunakan|Saya menggunakan buku nota|Saya menggunakan buku nota untuk mencatat maklumat.
Pameran manakah yang kamu pilih?|Which display did you choose?|memilih|Saya memilih pameran|Saya memilih pameran senjata lama.
Apakah yang kamu dapat?|What did you get?|daripada|Saya mendapat banyak maklumat|Saya mendapat banyak maklumat daripada guru.

adik|1|Saya menjaga adik baharu|I look after the new baby|2
Apakah yang kamu buat di rumah?|What did you do at home?|membantu|Saya membantu|Saya membantu ibu di rumah.
Siapakah yang kamu jaga?|Who did you look after?|menjaga|Saya menjaga|Saya menjaga adik baharu saya setiap hari.
Apakah yang kamu ambil untuk ibu?|What did you get for Mum?|mengambil|Saya mengambil|Saya mengambil lampin untuk ibu.
Permainan manakah yang sesuai untuk adik?|Which toy is suitable for the baby?|sesuai|Permainan yang berbunyi|Permainan yang berbunyi sesuai untuk adik.
Bagaimanakah perasaan kamu?|How did you feel?|dengan|Saya gembira bermain|Saya gembira bermain dengan adik.

kelas|1|Kami menjaga kebersihan kelas|We keep our classroom clean|28
Apakah yang perlu kamu buat sebelum pulang?|What do you need to do before you go home?|perlu|Kami perlu|Kami perlu mengemas kelas sebelum pulang.
Apakah yang kamu gunakan?|What do you use?|menggunakan|Saya menggunakan penyapu|Saya menggunakan penyapu untuk menyapu lantai.
Di manakah kamu menyimpan buku?|Where do you keep the books?|menyimpan|Saya menyimpan buku|Saya menyimpan buku di dalam almari.
Siapakah yang membantu kamu?|Who helps you?|membantu|Kawan-kawan membantu|Kawan-kawan membantu saya mengelap meja.
Mengapakah kamu mengemas kelas?|Why do you tidy the classroom?|menjaga|Kami menjaga kebersihan kelas|Kami menjaga kebersihan kelas supaya kelas itu selesa.

layang|9|Kami membuat layang-layang|We make a kite|114
Bilakah kamu membuat layang-layang dan dengan siapa?|When did you make the kite, and with who?|dengan|Pada hari Sabtu, saya|Pada hari Sabtu, saya membuat layang-layang dengan kawan-kawan.
Bentuk manakah yang kamu pilih?|Which shape did you choose?|memilih|Saya memilih bentuk|Saya memilih bentuk burung.
Apakah yang kamu ambil?|What did you take?|mengambil|Saya mengambil tali|Saya mengambil tali untuk mengikat buluh.
Layang-layang itu dibuat daripada apa?|What was the kite made from?|daripada|Layang-layang itu dibuat|Layang-layang itu dibuat daripada buluh dan kertas.
Tempat manakah yang sesuai untuk bermain?|Which place is suitable for playing?|sesuai|Padang sekolah|Padang sekolah sesuai untuk bermain layang-layang.`;
  const tales = taleSource.trim().split(/\n\s*\n/).map(block => {
    const [head, ...rows] = block.split("\n").map(row => row.split("|"));
    return {id:head[0], group:Number(head[1]), title:head[2], en:head[3], page:Number(head[4]),
      steps:rows.map(([ask, english, word, starter, model]) => ({ask, english, word, starter, model}))};
  });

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
  // memory: {word:{days:[dates remembered without a clue], due:"date", miss:n}}. Two different days make a word his; it still comes back until the exam.
  const goal = 2, wait = [1,2,4];
  const day = (time = Date.now()) => { const d = new Date(time); return [d.getFullYear(),d.getMonth()+1,d.getDate()].map(n => String(n).padStart(2,"0")).join("-"); };
  const later = (from, n) => { const [y,m,d] = from.split("-").map(Number); return day(new Date(y,m-1,d+n,12).getTime()); };
  function mark(memory, word, own, today = day()) {
    const old = memory[word] || {days:[]};
    const days = own && !old.days.includes(today) ? [...old.days,today].slice(-6) : old.days;
    // A missed word keeps the days already earned and simply comes back sooner.
    memory[word] = {...old, days, due:later(today, own ? wait[Math.min(days.length,wait.length)-1] : 1), miss:(old.miss || 0) + (own ? 0 : 1)};
  }
  const grown = (memory, word) => Math.min(goal,memory?.[word]?.days.length || 0);

  // Granny reads words 1 to 10 one day and 11 to 20 the next, from 28 December.
  function group(today = day()) {
    const at = s => { const [y,m,d] = s.split("-").map(Number); return Date.UTC(y,m-1,d)/864e5; };
    return Math.max(0,at(today)-at("2026-12-28")) % 2;
  }
  // The words that need spelling practice most: missed with Granny, then practised least, then longest.
  const spelling = (words, memory = {}) => [...words].sort((a,b) => {
    const m = w => memory[w] || {};
    return (m(b).again ? 1 : 0)-(m(a).again ? 1 : 0) || (m(a).spelt || 0)-(m(b).spelt || 0) || b.length-a.length;
  });
  // The karangan of this group he has written least, in the order above.
  const tale = (which, told = []) => {
    const times = t => told.filter(id => id === t.id).length;
    return tales.filter(t => t.group === which).sort((a,b) => times(a)-times(b))[0];
  };
  // A question word cannot go in his answer, so its answering word is offered instead.
  const helpers = (id, words) => {
    const s = stories.find(x => x.id === id);
    const own = words.filter(w => s.fit.includes(w)).map(w => cards.get(w).reply ? cards.get(w).reply.use : w).filter(Boolean);
    return [...new Set([...own,...s.extra])].slice(0,Math.max(3,Math.min(4,own.length)));
  };

  window.soloMemory = {cards, list, core, groups, stories, tales, knows, echo, mark, grown, group, spelling, tale, helpers, goal, day, later};
})();
