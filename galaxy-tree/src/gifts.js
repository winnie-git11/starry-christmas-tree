/* ============================================================
 *  Starry Christmas · gifts.js
 *  Default illustrated gift artworks (inline SVG → data URLs)
 * ============================================================ */
(function () {
  'use strict';

  const WRAP = (id, bg1, bg2, inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><defs><radialGradient id="bg${id}" cx="50%" cy="42%" r="72%"><stop offset="0" stop-color="${bg1}"/><stop offset="1" stop-color="${bg2}"/></radialGradient></defs><rect width="400" height="400" fill="url(#bg${id})"/>${inner}</svg>`;

  const STARS = (seed) => {
    // deterministic little star specks
    let s = seed, out = '';
    const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
    for (let i = 0; i < 26; i++) {
      const x = 16 + rnd() * 368, y = 14 + rnd() * 372, r = 0.9 + rnd() * 2.1, o = 0.25 + rnd() * 0.55;
      out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="#FFF3D6" opacity="${o.toFixed(2)}"/>`;
    }
    for (let i = 0; i < 4; i++) {
      const x = 30 + rnd() * 340, y = 30 + rnd() * 340, r = 5 + rnd() * 6;
      out += `<path d="M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r}Z" fill="#FFE9B8" opacity="${0.5 + rnd() * 0.4}"/>`;
    }
    return out;
  };

  /* 1 ─ 红围巾 */
  const scarf = WRAP('s', '#16453A', '#06120F', `${STARS(11)}
  <ellipse cx="200" cy="352" rx="120" ry="16" fill="#000" opacity=".28"/>
  <path d="M118 300 C112 232 128 162 160 122 C186 90 232 90 256 122 C276 150 270 206 262 302" fill="none" stroke="#5E1512" stroke-width="50" stroke-linecap="round" opacity=".55" transform="translate(4 6)"/>
  <path d="M118 300 C112 232 128 162 160 122 C186 90 232 90 256 122 C276 150 270 206 262 302" fill="none" stroke="#C43A2F" stroke-width="46" stroke-linecap="round"/>
  <path d="M118 300 C112 232 128 162 160 122 C186 90 232 90 256 122 C276 150 270 206 262 302" fill="none" stroke="#E85A48" stroke-width="30" stroke-linecap="round" opacity=".55"/>
  <path d="M118 300 C112 232 128 162 160 122 C186 90 232 90 256 122 C276 150 270 206 262 302" fill="none" stroke="#F6E3C2" stroke-width="46" stroke-dasharray="10 54" stroke-dashoffset="-18" opacity=".92"/>
  <path d="M118 300 C112 232 128 162 160 122 C186 90 232 90 256 122 C276 150 270 206 262 302" fill="none" stroke="#FFD9C2" stroke-width="4" stroke-dasharray="3 61" stroke-dashoffset="-40" opacity=".5"/>
  <g stroke="#D8463A" stroke-width="5" stroke-linecap="round">
    <path d="M100 318 L96 352"/><path d="M108 321 L105 356"/><path d="M116 322 L114 357"/><path d="M124 322 L123 357"/><path d="M132 321 L132 354"/><path d="M140 318 L141 350"/>
    <path d="M244 318 L243 350"/><path d="M252 321 L253 354"/><path d="M260 322 L262 357"/><path d="M268 322 L271 357"/><path d="M276 321 L280 356"/><path d="M284 318 L289 351"/>
  </g>
  <g stroke="#FFE0CC" stroke-width="2" opacity=".6" fill="none"><path d="M150 140 C176 112 222 110 250 132"/><path d="M136 200 C132 232 130 262 132 286"/></g>
  <path d="M300 118 l4 12 12 4 -12 4 -4 12 -4 -12 -12 -4 12 -4z" fill="#FFE6AC"/>
  <path d="M98 96 l3 9 9 3 -9 3 -3 9 -3 -9 -9 -3 9 -3z" fill="#FFE6AC" opacity=".85"/>`);

  /* 2 ─ 热可可 */
  const cocoa = WRAP('c', '#4A1B2E', '#160812', `${STARS(23)}
  <ellipse cx="200" cy="330" rx="128" ry="20" fill="#000" opacity=".3"/>
  <g fill="none" stroke="#FFE9C8" stroke-width="6" stroke-linecap="round" opacity=".62">
    <path d="M166 140 C152 116 180 102 166 76"/><path d="M200 132 C186 108 214 94 200 66"/><path d="M234 140 C220 116 248 102 234 76"/>
  </g>
  <ellipse cx="200" cy="322" rx="112" ry="19" fill="#F3E4CC"/><ellipse cx="200" cy="318" rx="112" ry="17" fill="#FFF7E8"/>
  <path d="M292 206 C344 200 346 274 288 268" fill="none" stroke="#EBD9BC" stroke-width="20" stroke-linecap="round"/>
  <path d="M292 206 C344 200 346 274 288 268" fill="none" stroke="#FFF6E6" stroke-width="8" stroke-linecap="round" opacity=".7"/>
  <path d="M120 190 C120 174 134 166 152 166 L248 166 C266 166 280 176 280 192 L272 300 C270 316 258 322 244 322 L156 322 C142 322 130 316 128 300 Z" fill="#FAF1E1"/>
  <path d="M128 300 C130 316 142 322 156 322 L244 322 C258 322 270 316 272 300 L274 278 L126 278 Z" fill="#E3CFB0" opacity=".55"/>
  <rect x="124" y="232" width="152" height="28" fill="#C9483B"/>
  <rect x="124" y="236" width="152" height="3" fill="#F5D596" opacity=".9"/><rect x="124" y="253" width="152" height="3" fill="#F5D596" opacity=".9"/>
  <path d="M154 290 l4 11 11 4 -11 4 -4 11 -4 -11 -11 -4 11 -4z" fill="#F5D596" transform="scale(.8) translate(72 42)"/>
  <ellipse cx="200" cy="170" rx="76" ry="16" fill="#5E3220"/>
  <ellipse cx="200" cy="169" rx="68" ry="13" fill="#7B452C"/>
  <ellipse cx="200" cy="169" rx="46" ry="8" fill="none" stroke="#C68960" stroke-width="3" opacity=".7"/>
  <g transform="rotate(-8 180 160)"><rect x="158" y="150" width="40" height="30" rx="8" fill="#FFF9EE"/><rect x="158" y="170" width="40" height="10" rx="5" fill="#F0DFC8"/></g>
  <g transform="rotate(10 224 156)"><rect x="206" y="146" width="38" height="28" rx="8" fill="#FFF6E6"/><rect x="206" y="164" width="38" height="10" rx="5" fill="#EBD8BE"/></g>
  <g transform="rotate(28 250 132)"><rect x="242" y="104" width="14" height="48" rx="5" fill="#B77A45"/><path d="M246 110 L254 146" stroke="#8B5630" stroke-width="2.4" opacity=".8"/></g>
  <path d="M316 130 l4 11 11 4 -11 4 -4 11 -4 -11 -11 -4 11 -4z" fill="#FFE6AC"/>
  <path d="M76 168 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z" fill="#FFE6AC" opacity=".8"/>`);

  /* 3 ─ 拍立得 */
  const camera = WRAP('p', '#0F3648', '#05131E', `${STARS(37)}
  <g transform="rotate(-5 200 260)">
    <rect x="128" y="236" width="150" height="128" rx="6" fill="#D9C8A8"/>
    <rect x="122" y="228" width="150" height="128" rx="6" fill="#FBF4E6"/>
    <rect x="134" y="240" width="126" height="86" rx="2" fill="#102A26"/>
    <circle cx="232" cy="262" r="9" fill="#FBEBB8"/><circle cx="230" cy="260" r="7" fill="#102A26"/>
    <path d="M197 322 L174 322 L186 290 L197 302 L208 282 L224 322 Z" fill="#2E6B4E"/><path d="M186 292 L197 304 L208 284" fill="none" stroke="#F4E8D2" stroke-width="4" stroke-linecap="round"/>
    <circle cx="158" cy="258" r="2" fill="#FFF3D6"/><circle cx="178" cy="250" r="1.6" fill="#FFF3D6"/><circle cx="210" cy="264" r="1.6" fill="#FFF3D6"/>
    <rect x="150" y="336" width="52" height="5" rx="2.5" fill="#B8A88A"/>
  </g>
  <rect x="84" y="124" width="236" height="148" rx="28" fill="#B9AC95"/>
  <rect x="78" y="118" width="236" height="148" rx="28" fill="#F8F1E3"/>
  <path d="M78 170 L78 146 C78 130 90 118 106 118 L130 118 L130 170 Z" fill="#F8F1E3"/>
  <g>
    <rect x="92" y="132" width="11" height="40" fill="#D94B3D"/><rect x="103" y="132" width="11" height="40" fill="#F08A3C"/><rect x="114" y="132" width="11" height="40" fill="#F3C64E"/><rect x="125" y="132" width="11" height="40" fill="#5FBF7A"/><rect x="136" y="132" width="11" height="40" fill="#4A8FE0"/><rect x="147" y="132" width="11" height="40" fill="#8C63D8"/>
  </g>
  <rect x="92" y="132" width="12" height="40" rx="3" fill="#E0523F"/><rect x="106" y="132" width="12" height="40" fill="#F2C14E"/><rect x="120" y="132" width="12" height="40" fill="#5FBF7A"/><rect x="134" y="132" width="12" height="40" fill="#4A8FE0"/>
  <rect x="160" y="132" width="46" height="22" rx="6" fill="#F5D28A"/><rect x="165" y="136" width="16" height="14" rx="3" fill="#FFF6DC" opacity=".8"/>
  <circle cx="234" cy="204" r="62" fill="#B9AC95"/>
  <circle cx="230" cy="200" r="62" fill="#26333C"/>
  <circle cx="230" cy="200" r="50" fill="#5D6FE8"/>
  <circle cx="230" cy="200" r="50" fill="none" stroke="#F5D28A" stroke-width="4" opacity=".8"/>
  <circle cx="230" cy="200" r="34" fill="#1B2733"/>
  <circle cx="230" cy="200" r="20" fill="#31485E"/>
  <path d="M212 186 A26 26 0 0 1 236 174" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity=".7"/>
  <circle cx="286" cy="146" r="11" fill="#D8483A"/>
  <path d="M300 108 l4 11 11 4 -11 4 -4 11 -4 -11 -11 -4 11 -4z" fill="#FFE6AC"/>
  <path d="M330 250 l3 9 9 3 -9 3 -3 9 -3 -9 -9 -3 9 -3z" fill="#FFE6AC" opacity=".8"/>`);

  /* 4 ─ 手写信 */
  const letter = WRAP('l', '#4B1424', '#18060E', `${STARS(41)}
  <ellipse cx="200" cy="348" rx="130" ry="16" fill="#000" opacity=".32"/>
  <g transform="rotate(-3 200 170)">
    <rect x="130" y="66" width="142" height="190" rx="5" fill="#FFFBF1"/>
    <g stroke="#B99764" stroke-width="5" stroke-linecap="round" opacity=".75">
      <path d="M150 116 H236"/><path d="M150 138 H252"/><path d="M150 160 H240"/><path d="M150 182 H214"/>
    </g>
    <path d="M238 210 C232 200 216 202 220 214 C223 222 238 230 238 230 C238 230 253 222 256 214 C260 202 244 200 238 210Z" fill="#D0483A"/>
  </g>
  <path d="M84 182 L84 300 C84 312 94 322 106 322 L294 322 C306 322 316 312 316 300 L316 182 Z" fill="#F3E7D2"/>
  <path d="M84 182 L200 262 L316 182 Z" fill="#E5D3B5"/>
  <path d="M84 320 L176 252 L200 268 L224 252 L316 320 Z" fill="#FFF8EA"/>
  <path d="M84 320 L178 250" fill="none" stroke="#D9C6A5" stroke-width="3"/><path d="M316 320 L222 250" fill="none" stroke="#D9C6A5" stroke-width="3"/>
  <path d="M84 182 L200 96 L316 182" fill="#EADABD" stroke="#D8C4A0" stroke-width="3" stroke-linejoin="round"/>
  <path d="M200 96 L200 134" stroke="#D0483A" stroke-width="0"/>
  <circle cx="200" cy="258" r="25" fill="#8F231E"/><circle cx="200" cy="256" r="23" fill="#C0392F"/>
  <circle cx="200" cy="256" r="17" fill="none" stroke="#F4C9A6" stroke-width="2.4" opacity=".55"/>
  <path d="M200 242 l4.5 10 10.5 1.6 -7.6 7.6 1.8 10.6 -9.2 -5 -9.2 5 1.8 -10.6 -7.6 -7.6 10.5 -1.6z" fill="#FBE3BC" transform="scale(.82) translate(44 56)"/>
  <path d="M178 278 L170 322 L186 308 L192 330 L200 282 Z" fill="#A22B25"/><path d="M222 278 L230 322 L214 308 L208 330 L200 282 Z" fill="#8C231E"/>
  <path d="M304 92 l4 11 11 4 -11 4 -4 11 -4 -11 -11 -4 11 -4z" fill="#FFE6AC"/>
  <path d="M92 116 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z" fill="#FFE6AC" opacity=".8"/>`);

  /* 5 ─ 黑胶唱片 */
  const vinyl = WRAP('v', '#1C1646', '#070516', `${STARS(53)}
  <g transform="rotate(-7 170 230)">
    <rect x="64" y="118" width="208" height="208" rx="10" fill="#5E1612"/>
    <rect x="58" y="110" width="208" height="208" rx="10" fill="#B0352C"/>
    <rect x="72" y="124" width="180" height="180" rx="5" fill="none" stroke="#F3D08C" stroke-width="3" opacity=".85"/>
    <path d="M150 190 l9 24 25 1 -20 15 7 24 -21 -14 -21 14 7 -24 -20 -15 25 -1z" fill="#F3D08C" opacity=".9" transform="scale(.72) translate(72 96)"/>
    <path d="M92 128 L92 302" stroke="#000" stroke-width="14" opacity=".2"/>
  </g>
  <circle cx="242" cy="222" r="122" fill="#08080C"/>
  <circle cx="242" cy="222" r="118" fill="#15151B"/>
  <g fill="none" stroke="#3A3A46" stroke-width="2" opacity=".9">
    <circle cx="242" cy="222" r="108"/><circle cx="242" cy="222" r="99"/><circle cx="242" cy="222" r="90"/><circle cx="242" cy="222" r="81"/><circle cx="242" cy="222" r="72"/><circle cx="242" cy="222" r="63"/>
  </g>
  <path d="M136 196 A112 112 0 0 1 214 114" fill="none" stroke="#FFFFFF" stroke-width="13" stroke-linecap="round" opacity=".14"/>
  <path d="M330 274 A112 112 0 0 1 306 322" fill="none" stroke="#FFE7B0" stroke-width="8" stroke-linecap="round" opacity=".22"/>
  <circle cx="242" cy="222" r="46" fill="#C8923F"/><circle cx="240" cy="220" r="45" fill="#F3D189"/>
  <circle cx="242" cy="222" r="34" fill="none" stroke="#B07C3A" stroke-width="2.4" opacity=".7"/>
  <path d="M242 198 l6 15 15 2 -11 11 3 15 -13 -8 -13 8 3 -15 -11 -11 15 -2z" fill="#9B3527" transform="scale(.8) translate(60 55)"/>
  <circle cx="242" cy="222" r="7" fill="#0C0C10"/>
  <g fill="#FFE6AC"><path d="M330 120 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4z"/><path d="M92 340 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z" opacity=".8"/></g>`);

  /* 6 ─ 水晶雪花球 */
  const globe = WRAP('g', '#123066', '#050D24', `${STARS(67)}
  <ellipse cx="200" cy="356" rx="112" ry="15" fill="#000" opacity=".35"/>
  <g>
    <path d="M128 302 L272 302 L258 348 C256 356 248 360 238 360 L162 360 C152 360 144 356 142 348 Z" fill="#B07C3A"/>
    <path d="M128 302 L272 302 L262 344 L138 344 Z" fill="#EBC77E"/>
    <rect x="138" y="318" width="124" height="8" rx="4" fill="#A26E30" opacity=".55"/>
    <ellipse cx="200" cy="302" rx="72" ry="11" fill="#8F5F2A"/><ellipse cx="200" cy="300" rx="70" ry="9" fill="#F5D897"/>
  </g>
  <circle cx="200" cy="188" r="104" fill="#7FB2E8" opacity=".16"/>
  <defs>
    <radialGradient id="glass" cx="36%" cy="28%" r="80%"><stop offset="0" stop-color="#DCEBFF" stop-opacity=".55"/><stop offset=".45" stop-color="#6E9FE0" stop-opacity=".25"/><stop offset="1" stop-color="#0B2A5C" stop-opacity=".62"/></radialGradient>
    <clipPath id="ball"><circle cx="200" cy="188" r="102"/></clipPath>
  </defs>
  <circle cx="200" cy="188" r="104" fill="#0E2A5E"/>
  <g clip-path="url(#ball)">
    <ellipse cx="200" cy="292" rx="150" ry="42" fill="#E8F0FA"/>
    <ellipse cx="200" cy="298" rx="150" ry="40" fill="#C3D5EC"/>
    <path d="M160 268 C168 238 176 212 186 196 L200 172 L214 196 C224 212 232 238 240 268 Z" fill="#1F6446"/>
    <path d="M166 250 L200 196 L234 250 Z" fill="#2B7A55"/>
    <path d="M184 226 L200 196 L216 226 Z" fill="#38906A" opacity=".8"/>
    <path d="M200 158 l3.5 8 8 3.5 -8 3.5 -3.5 8 -3.5 -8 -8 -3.5 8 -3.5z" fill="#FBE19B"/>
    <rect x="194" y="264" width="12" height="16" fill="#6B4423"/>
    <g fill="#FFFFFF" opacity=".9"><circle cx="130" cy="150" r="2.6"/><circle cx="262" cy="140" r="2.2"/><circle cx="160" cy="112" r="1.8"/><circle cx="272" cy="212" r="2.4"/><circle cx="120" cy="226" r="2"/><circle cx="240" cy="106" r="1.8"/><circle cx="150" cy="248" r="2"/><circle cx="286" cy="176" r="1.6"/></g>
    <circle cx="200" cy="188" r="104" fill="url(#glass)"/>
    <path d="M132 150 A88 88 0 0 1 196 104" fill="none" stroke="#FFFFFF" stroke-width="10" stroke-linecap="round" opacity=".42"/>
    <circle cx="146" cy="238" r="6" fill="#FFFFFF" opacity=".25"/>
  </g>
  <circle cx="200" cy="188" r="102.5" fill="none" stroke="#DCEBFF" stroke-width="3" opacity=".42"/>
  <path d="M318 106 l4 11 11 4 -11 4 -4 11 -4 -11 -11 -4 11 -4z" fill="#FFE6AC"/>
  <path d="M84 134 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z" fill="#FFE6AC" opacity=".8"/>`);

  const svgToDataUrl = svg => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);

  const DEFAULT_GIFTS = [
    { id: 'g1', name: '一条红围巾', note: '冬天很冷，但想起你就会暖。', svg: scarf },
    { id: 'g2', name: '一杯热可可', note: '愿你的每一天，都有甜甜的热气。', svg: cocoa },
    { id: 'g3', name: '一台拍立得', note: '把今年的快乐都拍下来，洗出来寄给我。', svg: camera },
    { id: 'g4', name: '一封手写信', note: '有些话写在纸上，才显得认真。', svg: letter },
    { id: 'g5', name: '一张黑胶唱片', note: '把喜欢的歌，循环一整个冬天。', svg: vinyl },
    { id: 'g6', name: '一只雪花水晶球', note: '摇一摇，里面就下起只属于你的雪。', svg: globe }
  ];

  window.StarryGifts = {
    DEFAULT_GIFTS, svgToDataUrl,
    defaultData() {
      return DEFAULT_GIFTS.map(g => ({ id: g.id, name: g.name, note: g.note, data: svgToDataUrl(g.svg) }));
    }
  };
})();
