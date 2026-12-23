"use strict";

(() => {
  const tree = (x,y,s=1) => `<g transform="translate(${x} ${y}) scale(${s})">
    <rect x="-2" y="-18" width="4" height="18" fill="#77404e"/>
    <path fill="#126075" d="M-15 -9L0 -37L15 -9L0 -6Z"/>
    <path fill="#1ba387" d="M-13 -19L0 -43L13 -19L0 -16Z"/>
    <path fill="#80e791" d="M-10 -30L0 -51L10 -30L0 -28Z"/>
    <path fill="#fffce1" opacity=".35" d="M-15 -9L-8 -19H-13L-6 -30H-10L0 -51V-6Z"/>
  </g>`;
  const peaks = `<path fill="#344f9f" d="M41 83L94 7L149 83Z"/>
    <path fill="#607ecd" d="M41 83L94 7L84 47L90 52L66 83Z"/>
    <path fill="#c2eaff" d="M65 48L94 7L124 48L104 42L96 56L83 39Z"/>
    <path fill="white" d="M65 48L94 7L84 40L82 38Z"/>
    <path fill="#5763af" d="M94 84L138 29L179 84Z"/>
    <path fill="#9cceff" d="M94 84L138 29L126 84Z"/>
    <path fill="white" d="M113 60L138 29L161 60L140 53L133 64L126 53Z"/>`;
  const flag = (x,y) => `<g transform="translate(${x} ${y})">
    <rect width="4" height="53" fill="#403966"/><circle cx="2" r="4" fill="#ffcf53"/>
    <path fill="#ff4d5f" d="M4 2L44 9L4 21Z"/><path d="M5 3L15 5V17L5 20Z" fill="#fff4be"/>
  </g>`;
  const scenes = [
    `${tree(43,93,.8)}${tree(61,82,1.2)}
     <path fill="#b73746" d="M72 82V48L115 34L152 47V83Z"/>
     <path fill="#ffd183" d="M70 85V48L94 31L119 48V85Z"/>
     <path fill="#f85e49" d="M94 26L137 23L159 48L116 52Z"/>
     <path d="M65 50L94 26L118 51" fill="none" stroke="#b72146" stroke-width="6" stroke-linejoin="round"/>
     <rect x="78" y="55" width="33" height="30" rx="3" fill="#323660"/>
     <path fill="#436385" d="M80 81H111L119 110H45Z"/>
     <path d="M95 84L78 107" stroke="#fff1bb" stroke-width="4" stroke-dasharray="6 4"/>
     <path stroke="#ffcc73" stroke-width="6" d="M128 59V71M140 58V70"/>
     ${flag(152,36)}${tree(165,94,.68)}`,
    `${peaks}
     <path d="M79 74Q98 85 85 92L70 110H132L127 95Q132 82 115 72Z" fill="#56e9ff"/>
     ${tree(38,89,.74)}${tree(60,84,1.1)}${tree(164,88,.75)}
     <path d="M63 83Q99 65 144 83L142 94Q102 79 62 95Z" fill="#813550"/>
     <path d="M61 82Q99 62 146 82" stroke-width="6" stroke="#ff8b36" fill="none"/>
     <path d="M65 80V60M140 80V60M63 64Q100 85 143 64" fill="none" stroke-width="4" stroke="#ffcf5b" stroke-linecap="round"/>`,
    `${tree(156,83,1.1)}
     <path d="M75 87L86 27H121L130 87Z" fill="#fff9c9"/>
     <path d="M83 41L123 34L125 48L80 57ZM78 71L127 61L130 76L75 86Z" fill="#f5485d"/>
     <rect x="82" y="11" width="41" height="18" fill="#ffe560" stroke="#343977" stroke-width="4"/>
     <path fill="#ff7038" d="M72 14L101 0L132 14Z"/>
     <path d="M126 16L195 6V39L126 25Z" fill="#fffc8e" opacity=".62"/>
     <path d="M64 64H95V93H40V65Z" fill="#ffb73b"/><path fill="#a64061" d="M33 66L50 48H84L99 66Z"/>
     <rect x="51" y="72" width="13" height="21" rx="4" fill="#414887"/>
     <path fill="#f5a6fe" d="M94 94L158 84L137 100L154 114H111L121 105Z"/>${tree(152,94,.6)}`,
    `${peaks}${tree(50,88,1)}${tree(74,93,.62)}
     <rect x="94" y="58" width="60" height="34" fill="#bceaff"/>
     <path d="M86 60a38 38 0 0 1 76 0Z" fill="#5363b8"/>
     <path d="M86 60q0 -31 36 -38q-20 9 -18 38" fill="#96d6ff"/>
     <path d="M129 48L160 16" stroke="#262457" stroke-width="15"/>
     <path d="M150 9L166 24M88 61H161" stroke="#ffd36e" stroke-width="8" stroke-linecap="round"/>
     <path d="M104 72V84M122 72V84M140 72V84" stroke="#34436b" stroke-width="8"/>
     <path d="M180 2L183 12L194 15L183 18L180 29L177 18L166 15L177 12Z" fill="#fff28d"/>`
  ];
  const colors = [["#8cea72","#309270"],["#70edd2","#159497"],["#ffbf6e","#ce694c"],["#ecfcff","#599df0"]];
  function island(i) {
    const [top,edge] = colors[i];
    return `<svg class="island" viewBox="0 0 200 160" aria-hidden="true" stroke-linejoin="round">
      <path fill="#212451" d="M16 92L35 126L51 130L60 144L90 139L106 156L121 137L144 132L151 122L171 121L184 88Z"/>
      <path fill="#423b7c" d="M18 95L33 123L56 127L70 137L80 111L118 117L109 151L127 116L168 118L181 96Z"/>
      <path fill="#71568f" d="M18 93L33 120L53 124L50 99M53 98L61 134L77 110M123 104L141 122L157 98"/>
      <ellipse cx="100" cy="96" rx="85" ry="24" fill="${edge}"/>
      <ellipse cx="100" cy="87" rx="86" ry="23" fill="${top}"/>
      <ellipse cx="98" cy="87" rx="64" ry="14" fill="#192e6e" opacity=".2"/>
      ${i===1 ? '<path d="M76 106L127 108L115 151L102 145L97 158L92 127L84 142Z" fill="#46bcf3"/><path d="M85 107L92 108L86 134ZM102 108H109L103 148Z" fill="#b6fffc"/>' : ""}
      ${scenes[i]}
      <path d="M26 91L33 95M152 97L160 94M59 101L68 103" stroke="#fffbe9" stroke-width="3" stroke-linecap="round"/>
    </svg>`;
  }
  const icons = {
    menutup: '<path d="M21 59V10H54V59" fill="#2e4079"/><path d="M21 10L45 16V56L21 60Z" fill="#ffc04a"/><circle cx="38" cy="37" r="2" fill="white"/><path d="M50 33H66M59 27L66 33L59 39" fill="none" stroke="#fff"/>',
    menggunakan: '<g transform="rotate(35 36 36)"><rect x="15" y="9" width="18" height="53" rx="3" fill="#ffdb67"/><path d="M16 18h7M16 28h4M16 38h7M16 48h4"/><path d="M42 11H55V48L49 61L42 48Z" fill="#ff9757"/><path d="M42 20H55M42 48H55"/></g>',
    menjaga: '<path fill="#7ff1df" d="M36 6Q47 14 60 15Q62 52 36 65Q10 52 12 15Q25 14 36 6Z"/><path fill="#fb577d" d="M36 47Q15 31 26 25Q32 22 36 28Q40 22 46 25Q57 31 36 47Z"/>',
    dengan: '<path d="M17 10V26Q17 35 25 35V61H31V35Q39 35 39 26V10M28 11V27" fill="none" stroke="#dbfaff" stroke-width="5"/><path d="M49 41Q41 24 56 9V61H49Z" fill="#ffcf56"/>',
    selepas: '<circle cx="32" cy="34" r="24" fill="#fff7d7"/><path d="M32 17V34L43 41" fill="none" stroke-width="5"/><path d="M33 57H65M55 48L65 57L55 66" stroke="#6affdf" fill="none" stroke-width="5"/>',
    supaya: '<path d="M36 11V54Q36 66 46 60" fill="none" stroke="#f6fbff"/><path d="M8 35A28 24 0 0 1 64 35Q56 30 50 36Q43 30 36 36Q29 30 22 36Q15 30 8 35Z" fill="#ff745f"/><path fill="none" d="M21 34Q24 9 36 12Q48 9 51 34"/><path d="M10 12L7 17M62 7L59 12M55 48L52 53" stroke="#abedff"/>',
    mereka: '<circle cx="21" cy="26" r="11" fill="#ffd482"/><circle cx="51" cy="26" r="11" fill="#ffa070"/><path d="M5 58Q5 37 21 38Q37 37 37 58Z" fill="#5cd9ff"/><path d="M34 58Q34 37 51 38Q67 37 67 58Z" fill="#abf1b4"/>',
    "kata kerja": '<circle cx="48" cy="14" r="8" fill="#ffcf5c"/><path d="M15 58L28 48L34 34L42 24L52 37L64 32M42 24L25 20L17 30M33 37L49 46L43 61" fill="none" stroke="#ffffed" stroke-width="6"/><path d="M5 37H17M9 44H14" stroke="#8df9ff"/>',
    "kata nama am": '<path d="M6 15Q26 9 36 19Q46 9 66 15V56Q46 50 36 60Q26 50 6 56Z" fill="#fff2c2"/><path d="M36 19V59M14 25L26 27M14 34L26 36M44 27L58 25M44 36L58 34"/>',
    dari: '<path d="M19 41Q-3 10 19 9Q41 10 19 41Z" fill="#ff9551"/><circle cx="19" cy="21" r="4" fill="white"/><path d="M19 48Q12 63 32 59L55 35M44 35H55V46" fill="none" stroke="#a2ffef" stroke-width="5"/>',
    bertugas: '<rect x="15" y="12" width="43" height="52" rx="5" fill="#fff6d6"/><rect x="25" y="7" width="23" height="12" rx="4" fill="#ffb348"/><path d="M24 30L29 35L36 26M24 47L29 52L36 43M43 32H49M43 49H49" fill="none"/>',
    bagaimanakah: '<path d="M12 31C12 1 60 1 60 31Q60 52 38 53L21 64L24 50Q12 45 12 31Z" fill="#a3ecff"/><path d="M28 25C28 12 48 15 44 26Q35 32 35 36M35 44V45" fill="none" stroke-width="5"/>'
  };
  function picture(word) {
    return icons[word] ? `<svg viewBox="0 0 72 72" fill="none" stroke="#142855" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${icons[word]}</svg>` : "";
  }
  window.trailArt = { island, picture };
})();
