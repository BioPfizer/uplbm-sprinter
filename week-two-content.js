"use strict";

// Week 2 in the game player. A session listed here replaces the older card lesson with the same number.
// Topic: Year 6 textbook, Unit 12, a family car trip. All sentences are our own.
(() => {
  const pick = (prompt, choices, correct, hint, why, skill = "vocabulary") =>
    ({ prompt, choices, correct, hint, why, skill, points: 1 });
  const note = (prompt, en) => ({ prompt, en, note: true, skill: "writing", points: 0 });

  const label = (x, y, width, text) => `<rect x="${x}" y="${y}" width="${width}" height="30" rx="15" fill="#0f1c45"/>
    <text x="${x + width / 2}" y="${y + 21}" text-anchor="middle" fill="#fff" font-size="17" font-weight="700">${text}</text>`;
  const wheel = (x, y) => `<circle cx="${x}" cy="${y}" r="25" fill="#27304a"/><circle cx="${x}" cy="${y}" r="12" fill="#d5deec"/><circle cx="${x}" cy="${y}" r="4" fill="#7f8cab"/>`;
  const person = (x, y, skin, shirt, trousers, hair) => `<g transform="translate(${x} ${y})">
    <path d="M-10 44v40M10 44v40" stroke="${trousers}" stroke-width="15" stroke-linecap="round"/>
    <path d="M-15 90h12M5 90h12" stroke="#27304a" stroke-width="8" stroke-linecap="round"/>
    <path d="M-21 8q0-14 21-14t21 14l-2 42h-38z" fill="${shirt}"/>
    <circle cy="-26" r="19" fill="${skin}"/><path d="M-19-27q0-20 19-20t19 20q-8-9-19-9t-19 9z" fill="${hair}"/>
    <circle cx="-6" cy="-24" r="2.2" fill="#27304a"/><circle cx="7" cy="-24" r="2.2" fill="#27304a"/>
    <path d="M-5-16q6 5 11 0" stroke="#27304a" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>`;
  const picture = `<svg class="trip-picture" viewBox="0 74 640 242" role="img" lang="ms" aria-label="Kereta merah di tepi jalan dekat pantai. Tayar belakang pancit. Seorang pak cik membawa tayar baharu kepada ayah.">
    <defs><linearGradient id="trip-sky" x2="0" y2="1"><stop stop-color="#7cc8f5"/><stop offset="1" stop-color="#dff4ff"/></linearGradient></defs>
    <rect width="640" height="330" fill="url(#trip-sky)"/>
    <circle cx="556" cy="104" r="22" fill="#ffd66e"/>
    <path d="M170 116q6-16 24-13 10-15 27-3 20-2 18 16z" fill="#fff" opacity=".9"/>
    <path d="M0 128h640v52H0z" fill="#3fa9d6"/><path d="M20 148q14-8 28 0t28 0M300 144q14-8 28 0t28 0M440 158q14-8 28 0t28 0" stroke="#bfe9fb" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M0 172q160-18 320-4t320-6v44H0z" fill="#f5dfa8"/>
    <path d="M600 190q-10-56 4-94" stroke="#9a6b3f" stroke-width="11" fill="none" stroke-linecap="round"/>
    <path d="M604 98q-40-24-66 6 36-10 66-6zm0 0q-24-38-56-26 34 4 56 26zm0 0q8-38 36-34-22 10-36 34zm0 0q32-8 36 22-12-18-36-22z" fill="#3f9d6b"/>
    <path d="M0 200h640v24H0z" fill="#8ccf7e"/>
    <path d="M0 222h640v90q0 18-18 18H18q-18 0-18-18z" fill="#5d6885"/>
    <path d="M0 226h640" stroke="#fff" stroke-width="5"/><path d="M20 312h60m50 0h60m50 0h60m50 0h60m50 0h60m50 0h60" stroke="#ffe08a" stroke-width="6"/>
    <path d="M112 232q-6-34 26-38l36-6 34-40q8-9 22-9h72q14 0 24 10l34 38 40 8q20 5 18 37 0 10-12 10H124q-11 0-12-10z" fill="#e0566d"/>
    <path d="M190 186l28-32q4-5 12-5h26v37zM268 149h32q8 0 13 6l28 31h-73z" fill="#d8f1ff"/>
    <path d="M262 190v44" stroke="#b83a52" stroke-width="3"/><path d="M274 200h16M206 200h16" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
    <circle cx="410" cy="208" r="8" fill="#ffe08a"/><path d="M114 208h12" stroke="#ffb3a7" stroke-width="9" stroke-linecap="round"/>
    ${wheel(356, 244)}
    <path d="M154 248a24 21 0 0 1 48 0q14 6 14 14 0 7-9 7h-58q-9 0-9-7 0-8 14-14z" fill="#27304a"/><circle cx="178" cy="250" r="12" fill="#d5deec"/><circle cx="178" cy="250" r="4" fill="#7f8cab"/>
    ${person(66, 188, "#e9b58d", "#f7b944", "#33518f", "#2b2430")}
    ${person(500, 192, "#c98f66", "#3fae86", "#5a4634", "#d8dbe4")}
    <path d="M482 208l-24 26M518 208q14 16 4 34" stroke="#c98f66" stroke-width="9" stroke-linecap="round" fill="none"/>
    ${wheel(446, 254)}
    ${label(14, 98, 54, "ayah")}${label(464, 110, 74, "pak cik")}${label(362, 128, 74, "pantai")}
    ${label(118, 280, 122, "tayar pancit")}${label(300, 280, 98, "tepi jalan")}
  </svg>`;

  window.WEEK_TWO = [
    {
      title: "Road trip to the beach",
      kind: "Karangan",
      goal: "Join your ideas, polish your sentences, then write your own trip.",
      icon: "M5 17H3v-5l2-5h10l4 5h2v5h-2M9 17h6M5 12h14M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm10 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
      stages: [
        { title: "Warm up", minutes: 3, items: [
          pick("Ayah berhenti ____ kami dapat berehat.", ["tetapi", "agar", "daripada"], 1,
            "Dad stops the car. A rest is what he wants for everyone. Which word shows a goal?",
            "agar = so that. Dad stops so that we can rest.", "grammar"),
          pick("Kereta ayah kecil ____ selesa.", ["tetapi", "untuk", "kerana"], 0,
            "Small, and comfortable (selesa) too. The second part is a nice surprise.",
            "tetapi = but. The car is small but comfortable.", "grammar"),
          pick("Saya menerima hadiah ____ nenek.", ["untuk", "lalu", "daripada"], 2,
            "Grandma (nenek) gives the present. I receive it. Where does it come from?",
            "daripada = from a person. The present is from Grandma.", "grammar")
        ] },
        { title: "Learn", minutes: 6, passage: "dari rumah = from home\nke pantai = to the beach\n\nkita = you are coming too\nkami = you are not coming", items: [
          pick("Kami bertolak ____ rumah ____ pantai.", ["ke … dari", "dari … ke", "di … dari"], 1,
            "Bertolak means set off. The trip starts at home and ends at the beach.",
            "dari = from a place. ke = to a place. We set off from home to the beach.", "grammar"),
          pick("Ayah berkata kepada saya, “Esok, ____ akan pergi ke pantai bersama-sama.”", ["mereka", "kami", "kita"], 2,
            "Dad is talking to you. Are you going with him?",
            "kita = we, and you are coming too. Bersama-sama means together.", "grammar"),
          pick("Kawan saya tidak ikut. Saya berkata kepadanya, “____ akan pergi ke pantai.”", ["Kami", "Kita", "Dia"], 0,
            "Your friend is not coming (tidak ikut). You are telling him about your family.",
            "kami = we, but not the person you are talking to. Use kami in your trip story.", "grammar"),
          pick("Ayat manakah yang betul?", ["Pantai itu jauh. Tetapi cantik.", "pantai itu jauh tetapi cantik", "Pantai itu jauh tetapi cantik."], 2,
            "It is one sentence. Check the first letter, the middle and the end.",
            "Capital letter first, no full stop before tetapi, full stop at the end.", "grammar")
        ] },
        { title: "Read", minutes: 7, picture,
          passage: "Pada cuti sekolah, Amir dan keluarganya pergi ke pantai. Mereka bertolak dari rumah pada waktu pagi. Tiba-tiba, tayar kereta pancit. Ayah berhenti di tepi jalan agar semua orang selamat. Seorang pak cik membantu ayah menukar tayar. Akhirnya, mereka sampai di pantai. Amir gembira kerana dapat bermain bola.",
          words: ["bertolak", "tiba-tiba", "pancit", "selamat", "menukar", "akhirnya", "sampai"],
          meanings: { bertolak: "set off", "tiba-tiba": "suddenly", pancit: "flat (tyre)", selamat: "safe", menukar: "change", akhirnya: "at last", sampai: "arrive" },
          items: [
            pick("Bilakah mereka bertolak dari rumah?", ["Di tepi jalan.", "Pada waktu pagi.", "Dengan kereta."], 1,
              "Bilakah asks for a time. Find bertolak in the story.",
              "pada waktu pagi = in the morning. It tells when.", "comprehension"),
            pick("Mengapakah ayah berhenti di tepi jalan?", ["Kerana tayar kereta pancit.", "Kerana ayah mahu makan.", "Kerana mereka sudah sampai."], 0,
              "Mengapakah asks for a reason. What happened just before Dad stopped?",
              "The tyre went flat (pancit), so Dad had to stop.", "comprehension"),
            { prompt: "Susun frasa menjadi ayat yang betul.", tiles: ["Ayah", "menghentikan kereta", "lalu", "menukar tayar."], points: 1, skill: "order",
              hint: "Who comes first. Then the first action, lalu, and the next action." },
            { prompt: "Betulkan ayat ini. Tulis sebagai satu ayat.\n“kereta itu lama. Tetapi bersih”", en: "Fix this. Write it as one sentence.",
              model: "Kereta itu lama tetapi bersih.", rubric: "One mark for joining the two parts with tetapi and no full stop before it. One mark for the capital letter and the final full stop.",
              sentences: 1, points: 2, skill: "writing", links: ["tetapi"], neat: true }
          ] },
        { title: "Plan", minutes: 5, passage: "Percutian Keluarga Saya\nMy family trip\n\nPlan it in short notes. English or Chinese is fine here.\n\nA real trip or a made-up one. You choose!",
          coach: "Let him talk about the trip first. Short notes only. They stay beside him while he writes.", items: [
            note("Bilakah kamu pergi? Dengan siapa?", "When did you go? Who with?"),
            note("Ke manakah kamu pergi? Apakah yang kamu bawa?", "Where did you go? What did you take?"),
            note("Apakah yang berlaku dalam perjalanan?", "What happened on the way? Rain? A flat tyre? A food stop?"),
            note("Apakah yang kamu buat di sana?", "What did you do there?"),
            note("Bagaimanakah perasaan kamu? Mengapakah?", "How did you feel? Why?")
          ] },
        { title: "Write", minutes: 10, plan: 3, items: [
          { prompt: "Tulis karangan bertajuk “Percutian Keluarga Saya”. Tulis enam ayat atau lebih.",
            en: "Write about your family trip. At least six sentences. Use your plan.",
            model: "Pada cuti sekolah, saya dan keluarga pergi ke pantai. Kami bertolak dari rumah pada waktu pagi. Perjalanan itu jauh tetapi kereta ayah selesa. Tiba-tiba, tayar kereta kami pancit. Ayah berhenti di tepi jalan agar kami selamat. Seorang pak cik membantu ayah menukar tayar. Akhirnya, kami sampai di pantai. Saya bermain bola dengan adik. Saya gembira kerana percutian itu sangat seronok.",
            rubric: "One mark each for: an opening with when, who and where; two or more clear events in order; ideas joined with words such as agar, kerana, lalu or tetapi; and an ending with a feeling and a reason. Praise the ideas first. Then let him find missing capital letters and full stops himself.",
            sentences: 6, points: 4, skill: "writing", neat: true,
            essay: { words: 45, joins: ["agar", "kerana", "lalu", "tetapi", "supaya"], need: 2 } }
        ] },
        { title: "Polish", minutes: 2, items: [
          pick("Kerusi kereta itu ____.", ["Selasa", "selesa", "semasa"], 1,
            "How does a good car seat feel? One of these words is a day of the week.",
            "selesa = comfortable. Selasa is Tuesday.", "vocabulary"),
          pick("Ayat manakah yang betul?", ["Saya suka restoran itu kerana makanannya sedap.", "Saya suka restoran itu. Kerana makanannya sedap.", "saya suka restoran itu kerana makannya sedap"], 0,
            "Makanan + nya means its food. Then check the first letter and the full stops.",
            "One full sentence, and makanannya = its food. Now tap Back and give your karangan the same check!", "grammar")
        ] }
      ]
    }
  ];
})();
