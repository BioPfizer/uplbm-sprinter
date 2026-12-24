"use strict";

// Reusable drawings use a 100 × 100 grid. A scene can combine them with
// direction, sequence and labels when a single object cannot explain a word.
(() => {
  const ink="#0f2442", white="#fff8dd", blue="#56caff", aqua="#65ebcc", yellow="#ffce4e",
    red="#ff6956", pink="#ff9abe", purple="#a696ff", tan="#ffb06c", brown="#985634";
  const path=(d,fill="none",stroke=ink,width=4)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const box=(x,y,w,h,c,r=6)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${ink}" stroke-width="4"/>`;
  const dot=(x,y,r,c,stroke=ink)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${stroke}" stroke-width="3"/>`;
  const label=(x,y,s,size=17,c=white)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-family="system-ui,sans-serif" font-weight="800" fill="${c}">${s}</text>`;
  const place=(drawing,x,y,size=100,rotate=0)=>`<g transform="translate(${x} ${y}) scale(${size/100}) rotate(${rotate} 50 50)">${drawing}</g>`;
  const arrow=(x,y,l=29,angle=0,c=yellow)=>`<g transform="translate(${x} ${y}) rotate(${angle})">${path("M0 0H"+l+"m-8 -8l8 8l-8 8","none",c,5)}</g>`;
  const shine=path("M50 1Q54 45 95 50Q54 53 50 98Q45 53 4 50Q43 46 50 1",white,"none");
  const check=dot(50,50,40,aqua)+path("M29 50L44 65L72 33","none",ink,9);
  const cross=dot(50,50,40,red)+path("M32 31L68 69M32 69L68 31","none",white,9);
  const drop=path("M50 7Q36 32 25 53C8 104 93 105 75 53Q65 32 50 7Z",blue)+path("M35 60Q33 72 45 76","none",white,6);
  const drops=place(drop,4,18,35)+place(drop,33,46,40)+place(drop,60,8,40);
  const rain=path("M17 52C0 49 6 25 22 27C25 -1 65 -4 72 21C99 13 105 51 84 52Z",white)+path("M25 62L16 80M49 64L37 90M72 63L62 82M90 63L82 79","none",blue,7);
  const umbrella=path("M50 10V79Q50 100 68 90L71 82","none",white,6)+path("M6 55C9 1 92 1 94 55Q84 48 72 55Q61 48 50 55Q37 48 28 55Q17 48 6 55Z",red)+path("M28 54Q30 20 50 13Q70 18 72 54",yellow);
  const eye=path("M3 50Q48 -9 97 50Q50 110 3 50Z",white)+dot(50,50,22,blue)+dot(51,51,13,ink)+dot(57,45,5,white,white);
  const heart=path("M50 92C-33 46 17 -12 50 24C83 -12 134 46 50 92Z",red);
  const shield=path("M50 6L88 18Q88 77 50 94Q12 77 12 18Z",aqua)+place(heart,20,17,60);
  const flag=path("M26 94V9","none",white,6)+path("M27 10H91L71 32L91 54H27Z",red)+place(shine,37,13,35);
  const shirt=(color)=>path("M35 8L9 23L2 48L23 56L23 92H77V56L98 48L91 23L65 8Q50 30 35 8Z",color)+path("M35 8Q50 44 65 8M23 55V43M77 55V43","none",ink,3);
  const mud=path("M26 53Q36 50 36 67Q55 46 62 72Q74 62 74 89H26Z",brown,"none")+dot(37,38,8,brown,brown)+dot(70,46,5,brown,brown);
  const cloth=path("M22 16L80 10L94 74L35 91L9 72Z",aqua)+path("M20 20L36 88M33 77L89 61","none","#148d98",5)+path("M31 66L87 50","none",white,4);
  const sponge=box(8,23,84,61,"#11af93",13)+box(8,13,84,53,yellow,13)+[[24,41,7],[48,28,4],[70,47,8],[44,52,4]].map(([x,y,r])=>dot(x,y,r,"#ef943e","none")).join("");
  const brush=path("M34 40H9V15H36Z",white)+path("M11 24H29M11 31H28","none",blue,3)+box(31,9,15,83,red,7)+path("M38 50V70","none",white,5);
  const scrub=path("M16 50V82H84V50Z",white)+path("M25 81V62M36 81V62M48 81V62M59 81V62M71 81V62","none",blue)+box(8,34,84,24,yellow)+box(29,16,42,18,tan);
  const bucket=path("M13 30L23 88Q50 98 77 88L87 30Z",blue)+path("M20 32C17 -3 82 -3 81 32","none",white,5)+box(9,26,82,14,"#1176d4")+path("M28 51L32 80","none",white,6);
  const wheel=dot(50,50,44,"#263e5f")+dot(50,50,30,"#bde7ff")+path("M50 22V78M23 42L77 58M34 72L66 28","none","#3d6b9c",7)+dot(50,50,11,yellow);
  const car=(c=yellow)=>path("M4 68L7 44L20 41L30 21H65L81 42L94 46L98 68Z",c)+path("M29 40L36 26H60L70 40Z",blue)+place(wheel,9,55,31)+place(wheel,61,55,31)+path("M85 51H92","none",white,6);
  const shoe=path("M7 32L27 26L42 42L58 33L70 51L90 57Q99 60 95 80H8Z",red)+path("M8 68H95V82H8Z",white)+path("M54 49L62 43M60 57L69 51M16 48L26 57L36 47","none",white,5);
  const boxOpen=path("M6 35L50 17L93 35L83 85L50 96L12 83Z",tan)+path("M6 35L50 53L93 35L50 18Z",brown)+path("M50 53V96M7 35L50 54L94 35");
  const jar=box(18,22,64,69,"#86dcf9",12)+[ [40,73],[60,69],[46,51] ].map(([x,y])=>dot(x,y,11,tan)).join("")+box(14,11,72,19,red);
  const screw=path("M38 25H62V75L50 94L38 75Z","#c5e2fe")+box(21,6,58,22,"#7db9e0")+path("M48 7V18M34 45L65 36M34 60L65 51M34 75L65 66");
  const mirror=box(13,6,74,88,purple,20)+box(20,13,60,74,blue,15)+path("M30 44L47 25M36 63L64 33","none","#d5fcff",6);
  const ball=dot(50,50,42,white)+path("M50 32L67 45L60 65H40L33 45ZM13 30L27 24L21 46L9 50M43 9L64 11L52 20ZM89 34L75 27L79 49L92 50M22 80L30 70L39 90M75 82L71 70L61 89",ink)+path("M50 32L52 16M33 45L19 37M67 45L79 37M40 65L30 75M60 65L71 76","none",ink,2);
  const cat=path("M15 42L13 8L37 26Q50 22 63 26L87 8L85 45Q109 92 50 91Q-9 92 15 42Z",yellow)+dot(33,53,4,ink)+dot(67,53,4,ink)+path("M43 64H57L50 71Z",pink)+path("M7 61L24 64M6 76L24 71M76 64L93 61M76 71L94 76");
  const person=(c=blue,hair=ink)=>path("M9 95Q9 59 50 59Q91 59 91 95Z",c)+dot(50,36,29,"#ffd398")+path("M19 33Q19 0 53 5Q82 5 82 29Q50 28 39 20Q31 33 19 33Z",hair)+path("M38 37V39M62 37V39M43 50Q50 55 57 50","none",ink,4);
  const run=dot(64,14,11,tan)+path("M19 87L37 70L45 47L58 32L72 50L89 42M58 32L34 28L20 41M45 50L69 63L60 89","none",yellow,10)+path("M5 53H20M11 63H25","none",aqua,5);
  const hand=path("M22 89L9 52C4 39 19 36 26 51L34 59V14Q41 2 48 14V39Q60 29 63 44Q78 36 79 50Q95 44 91 66L79 92Z",tan);
  const pencil=path("M38 9H62V71L50 94L38 71Z",yellow)+box(38,5,24,18,pink)+path("M38 70H62L50 94Z",white)+path("M48 86L52 86L50 92Z",ink);
  const paper=box(12,6,76,88,white)+path("M25 24H64M25 39H75M25 54H70M25 68H48","none","#487aa1",5);
  const book=path("M7 27L86 19L94 81L15 90Z",red)+box(12,27,79,48,white)+path("M8 10H87L94 41H15Z",purple)+path("M18 53H73M18 63H81","none","#98acce",3);
  const house=box(17,39,66,54,white)+path("M5 46L50 6L95 46Z",red)+box(29,57,18,36,brown,2)+box(57,57,17,17,blue,2);
  const door=box(19,5,62,91,"#44547d",3)+box(26,13,48,80,tan,2)+dot(63,56,4,yellow);
  const open=box(19,5,62,91,ink,3)+path("M21 6L54 20V85L21 96Z",tan)+dot(44,55,4,yellow);
  const present=box(14,37,72,55,red)+box(8,24,84,20,pink)+path("M44 25C13 25 26 -9 50 23C72 -9 89 25 56 25V92H44Z",yellow);
  const drawer=box(8,8,84,81,tan)+box(16,15,68,25,yellow)+path("M15 46H85L96 69V93H4V69Z",brown)+box(5,64,90,30,yellow)+path("M42 26H58M40 77H60");
  const chair=box(18,7,58,43,yellow,9)+path("M27 48V87M68 48V88M81 62V94M40 62V94","none",tan,8)+box(14,50,76,16,red);
  const bag=box(26,4,48,35,tan)+box(11,20,78,75,red,15)+box(20,53,60,32,yellow)+box(40,30,20,11,white);

  const scissors=path("M20 74L77 8M78 74L22 8","none",white,10)+dot(48,41,6,blue)+dot(21,74,17,red)+dot(78,74,17,red)+dot(21,74,7,ink)+dot(78,74,7,ink);
  const comb=box(5,25,90,14,yellow)+Array.from({length:9},(_,i)=>path("M"+(10+10*i)+" 39v31","none",yellow,6)).join("");
  const bus=box(4,15,92,57,yellow,12)+box(10,23,52,22,blue)+box(68,23,22,41,blue)+place(wheel,9,57,29)+place(wheel,62,57,29);
  const plane=path("M4 36L96 7L66 91L43 60L23 72L24 54Z",white)+path("M24 54L96 7L43 60L23 72Z",blue);
  const stove=box(5,22,90,65,purple)+box(7,7,86,23,white)+box(16,41,68,37,ink)+dot(24,19,5,red)+dot(42,19,5,ink)+dot(60,19,5,red);
  const pot=box(16,36,68,42,red,12)+box(7,31,86,10,tan)+path("M31 20Q24 13 32 4M49 20Q42 13 50 4M68 20Q61 13 69 4","none",white,6);
  const rice=dot(50,49,32,white)+path("M9 48H91Q88 90 50 90Q12 90 9 48Z",blue)+path("M23 60H78","none",white,5);
  const wash=place(hand,5,23,78,40)+place(drops,25,-7,75);
  const water=path("M7 60Q25 48 42 60T78 60T112 60T153 60V86Q80 102 7 86Z",blue,"none");
  const lock=box(28,6,44,62,white,21)+box(40,18,20,35,ink,9)+box(13,38,74,54,yellow,12)+dot(50,60,7,ink)+path("M50 60V75","none",ink,6);
  const cup=c=>path("M17 14H83L73 88H27Z",white)+path("M24 33H76L69 82H31Z",c,"none");
  const fire=path("M28 91Q-5 72 20 34L32 52Q55 36 44 6Q71 13 77 52L88 39Q106 109 28 91Z",red)+path("M32 77L50 42L69 83Q42 102 32 77",yellow,"none");
  const bike=dot(23,65,20,blue)+dot(77,65,20,blue)+path("M23 65L36 38H67L49 65H23M49 65L33 28M23 28H39M77 65L61 19H73","none",yellow,5);
  const helmet=path("M13 82Q-7 6 53 6Q94 9 94 43L76 68H91V87H31Z",red)+path("M38 39H94L84 61H49Z",blue)+place(shine,29,12,20);
  const schedule=box(6,14,88,77,white)+box(6,9,88,24,red)+path("M26 5V20M75 5V20M6 60H94M50 34V91")+box(10,37,36,20,aqua)+label(28,52,"BM",14,ink);
  const rainbow=[red,yellow,aqua,blue,purple].map((c,i)=>path("M"+(6+i*9)+" 72a"+(44-i*9)+" "+(44-i*9)+" 0 0 1 "+(88-i*18)+" 0","none",c,9)).join("");
  const road=path("M28 9H72L99 91H1Z","#485986")+path("M50 15V26M50 41V54M50 68V83","none",yellow,6);
  const target=dot(50,50,45,red)+dot(50,50,32,white)+dot(50,50,17,red)+arrow(88,12,51,135,ink);
  const burst=path("M50 5L60 33L87 16L74 44L95 54L72 61L83 87L53 71L30 97L33 68L4 67L26 45L11 21L41 31Z",yellow);
  const girl=person(pink,brown), boy=person(), friend=person(aqua,brown);
  const one=a=>place(a,30,4);
  const pair=(a,b)=>place(a,2,15,77)+place(b,81,15,77);
  const then=(a,b)=>place(a,0,20,65)+arrow(67,52,26)+place(b,95,20,65);
  const caption=(art,s)=>place(art,20,-1,75)+label(80,98,s,17,yellow);
  const tag=(s,x,y,w,c=aqua)=>box(x-w/2,y-17,w,26,c,9)+label(x,y+2,s,15,ink);
  const named=(art,s)=>caption(one(art),s);
  const order=(a,b,n)=>then(a,b)+tag("1",31,93,30,n===1?yellow:white)+tag("2",128,93,30,n===2?yellow:white);
  const swipe=(art)=>place(art,36,17,86)+arrow(40,14,80)+arrow(68,14,28,180);
  const faces=place(girl,13,32,60)+place(friend,87,32,60)+place(boy,42,23,73);
  const pointTo=(art)=>place(art,71,1,82)+place(hand,5,33,78,56);
  const hot=person(red)+path("M27 50H37M63 50H73","none",red,5)+place(drop,64,24,26);
  const scenes={
    kotor:one(shirt(white)+mud),
    hujan:one(rain),
    ambil:place(hand,4,20,72,70)+arrow(96,46,32,180)+place(book,97,23,62),
    tolak:place(door,75,1,86)+place(hand,7,19,76,65)+arrow(71,61,36),
    kain:one(cloth),
    mengelap:box(9,64,142,24,tan)+place(drops,8,30,53)+swipe(cloth)+place(shine,122,39,24),
    roda:one(wheel),
    manakah:pair(shirt(red),shirt(blue))+label(80,35,"?",36,yellow)+tag("RM8",38,94,53)+tag("RM5",120,94,53),
    apakah:named(flag,"Warna apa?"),
    mengapakah:caption(then(rain,umbrella),"Kenapa?"),
    bagaimanakah:caption(then(bus,house+label(50,42,"ABC",18,white)),"Naik apa?"),
    "kata kerja":named(run,"berlari"),
    "kata nama khas":named(cat,"Si Oyen"),
    "kata nama am":named(cat,"kucing"),
    warna:dot(43,54,32,red)+dot(80,54,32,yellow)+dot(117,54,32,blue),
    keadaan:caption(one(road+drops),"Jalan basah"),
    untuk:caption(then(scissors,paper),"untuk memotong"),
    dengan:caption(pair(comb,boy),"dengan sikat"),
    span:one(sponge)+place(drops,111,36,48),
    menggantikan:caption(then(shirt(red),shirt(aqua)),"lama → baharu"),
    dia:one(boy)+place(book,57,52,55),
    mereka:faces+arrow(34,8,18,90)+arrow(121,8,18,90),
    kita:pair(boy,girl)+tag("saya",37,93,55)+tag("kamu",123,93,60)+label(80,58,"+",22,yellow),
    kamu:place(girl,1,25,58)+arrow(60,51,30)+place(boy,86,9,72)+tag("Ali",122,94,50),
    cermin:one(mirror)+place(shine,102,9,28),
    bersih:one(shirt(white))+place(shine,7,11,31)+place(shine,105,53,40)+place(shine,111,12,20),
    maksud:tag("kecil",80,27,84)+label(80,60,"=",24,yellow)+tag("small",80,88,84,white),
    petikan:one(paper)+box(51,36,59,31,yellow,3)+path("M57 46H102M57 56H98"),
    menutup:then(open,door),
    permukaan:water+path("M60 51Q74 18 100 41Q92 61 60 51Z",aqua)+arrow(29,22,33,57),
    "lawan kata":place(ball,4,6,75)+place(ball,112,44,34)+label(92,56,"↔",23,yellow)+label(43,98,"besar")+label(126,98,"kecil"),
    bagi:then(present,friend),
    tebal:place(book,1,16,85)+`<g transform="translate(87 54) scale(.75 .28)">${book}</g>`+arrow(13,10,25,60),
    basah:one(cloth)+place(drops,58,14,87),
    pilih:pair(ball,shoe)+place(check,45,0,38),
    simpan:place(ball,18,3,44)+arrow(62,20,40,35)+place(boxOpen,67,21,88),
    skru:one(screw),
    kecil:place(ball,4,11,89)+place(ball,114,57,34)+arrow(131,15,32,90),
    dalam:one(boxOpen)+place(cat,48,2,64),
    bekas:one(jar),
    supaya:caption(then(lock,shield),"supaya selamat"),
    tidak:one(cup(blue))+place(cross,86,48,56),
    perkataan:tag("Saya",32,28,58,white)+tag("suka",123,28,58,white)+tag("membaca",80,62,99)+label(80,98,"3 perkataan",16),
    tunjuk:pointTo(flag),
    perbuatan:caption(then(girl,heart),"menolong"),
    menerangkan:place(girl,1,30,70)+tag("1 + 1 = 2",105,24,93,white)+place(hand,72,38,60,12),
    berus:place(brush,46,3,103,16),
    menyental:box(10,82,140,15,tan)+swipe(scrub)+place(drops,111,43,42),
    berlumpur:one(shoe+place(mud,0,1,88)),
    baldi:one(bucket),
    membantu:place(person(purple,"#ccc"),1,16,76)+place(boy,84,16,76)+place(bag,53,44,56)+place(heart,65,3,32),
    menggunakan:caption(pair(pencil,paper),"guna pensel"),
    menjaga:one(shield)+place(cat,96,47,60),
    dapur:place(stove,40,35,80)+place(pot,45,-2,70),
    ganti:then(wheel+place(cross,47,45,60),wheel+place(check,47,45,60)),
    "kata ganti nama":then(girl,girl)+tag("Aina",33,93,55,white)+tag("dia",127,93,50),
    selepas:order(ball,house,2),
    lakukan:caption(pair(run,ball),"Buat apa?"),
    atau:place(cup(white),0,20,62)+place(cup("#ff9b24"),98,20,62)+label(80,60,"atau",17,yellow),
    membuka:then(door,open),
    laci:one(drawer),
    lalu:order(open,house,2),
    sukan:pair(run,ball),
    dari:caption(then(house,bus),"dari rumah"),
    daripada:caption(then(girl,present),"daripada ibu"),
    kasut:place(shoe,7,-1,93,-14)+place(shoe,61,22,88),
    sebab:caption(one(bus+place(cross,56,42,49)),"Bas rosak"),
    kerusi:one(chair),
    melihat:then(eye,rainbow),
    memilih:dot(41,54,32,red)+dot(119,54,32,blue)+place(check,39,48,45),
    membuat:then(paper,plane),
    jadual:one(schedule),
    bertugas:caption(pair(schedule,boy),"Giliran Ali"),
    kerana:caption(then(hot,house),"kerana demam"),
    tujuan:named(target,"matlamat"),
    kemudian:order(wash,rice,2),
    payung:one(umbrella),
    laluan:one(road)+place(bike,64,28,74),
    lain:place(shirt(blue),4,29,49)+place(shirt(blue),54,29,49)+place(shirt(red),104,29,49)+arrow(132,8,18,90),
    tertumpah:place(cup(blue),4,5,88,99)+place(drops,78,32,56)+path("M59 91Q71 77 122 83Q164 88 134 97H80Z",blue),
    paling:place(run,3,47,42)+place(run,43,39,55)+place(run,94,27,70)+tag("1",136,21,32,yellow),
    sesuai:pair(shoe,run)+place(check,57,2,44),
    tindakan:then(fire,run),
    tulis:path("M16 85Q26 55 37 78T57 69L65 79","none",white,5)+place(pencil,44,-1,98,32),
    alat:one(scissors),
    hendak:place(boy,0,36,72)+place(bike,75,0,85)+place(heart,51,5,37),
    perlu:caption(pair(helmet,check),"Mesti pakai"),
    dahulu:order(wash,rice,1),
    mengelakkan:place(car(),2,38,72)+path("M79 80L92 43H102L116 80Z",red)+path("M89 60H106","none",white,7)+path("M44 40C55 3 138 5 138 54","none",aqua,6)+arrow(138,50,23,90,aqua),
    kemalangan:place(car(),0,31,82)+`<g transform="translate(160 31) scale(-.82 .82)">${car(red)}</g>`+place(burst,50,7,60),
    lengkap:tag("Ali",28,49,45,white)+tag("berlari.",100,49,93,white)+place(check,61,62,41)
  };

  // Explain the sense used in the drawing only after the learner asks.
  window.wordClues = {
    manakah: "Pick one of the two shirts.",
    apakah: "Name the colour of the flag.",
    mengapakah: "Give a reason. Why open the umbrella?",
    bagaimanakah: "Tell how you get there. By bus.",
    "kata kerja": "What is the runner doing?",
    "kata nama khas": "Si Oyen is the name of one particular cat.",
    "kata nama am": "Kucing can mean any cat.",
    "kata ganti nama": "Use dia in place of Aina’s name.",
    kita: "You and I are both on the team.",
    mereka: "They are in the group. I’m outside it.",
    untuk: "What are the scissors for? Cutting.",
    dengan: "What does he use? A comb.",
    supaya: "What’s the goal? To stay safe.",
    kerana: "Why did he stay home? He had a fever.",
    sebab: "The broken bus is the reason for being late.",
    tujuan: "What are you trying to achieve?",
    dari: "Where did the bus start? A place.",
    daripada: "Who gave the gift? Mum.",
    selepas: "Football ends first. Then we go home.",
    dahulu: "Do step 1 first. Wash your hands.",
    kemudian: "What comes second? Eating.",
    hendak: "He wants the bike.",
    perlu: "The rider must wear a helmet.",
    paling: "One runner is faster than all the others.",
    lengkap: "Ali tells us who. Berlari tells us what he does."
  };

  window.wordPicture = word => `<svg class="word-picture notranslate" lang="ms" translate="no" viewBox="0 0 160 108" aria-hidden="true"
    focusable="false" stroke-linejoin="round" stroke-linecap="round">${scenes[word]}</svg>`;
})();
