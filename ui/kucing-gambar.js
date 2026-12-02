// Menggambar kucing (SVG) dari data warna & pola. Dipakai jendela kucing dan pratinjau di meja.
// Tiga pose: jalan (samping, menghadap kanan), duduk (depan), tidur (melingkar). Lantai di y=118.
const POLA = {
  loreng: 'Loreng (tabby)',
  polos: 'Polos',
  belang: 'Belang dua warna',
  telon: 'Telon (tiga warna)',
  siam: 'Siam (ujung gelap)',
  tuksedo: 'Tuksedo (dada putih)',
};

function gambarKucing(k, uid) {
  const { bulu, corak, putih, mata, pola } = k;
  const garis = '#4A3228';
  const siam = pola === 'siam', loreng = pola === 'loreng', telon = pola === 'telon';
  const adaPutih = ['belang', 'telon', 'tuksedo', 'loreng'].includes(pola);
  const kakiBulu = siam ? corak : bulu;
  const kaus = ['belang', 'telon', 'tuksedo'].includes(pola) ? putih : kakiBulu;
  const telinga = siam ? corak : telon ? corak : bulu;
  const ekor = siam || pola === 'belang' || telon ? corak : bulu;
  const s = `stroke="${garis}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"`;
  const lor = `fill="none" stroke="${corak}" stroke-width="5" stroke-linecap="round"`;

  const kakiSamping = (x, kelas, belakang) => `
    <g class="kaki ${kelas}" style="transform-origin:${x + 6}px 86px">
      <path d="M${x} 80 h13 v31 q0 7 -6 7 h-5 q-5 0 -5 -5 q0 -2 3 -3z" fill="${kakiBulu}" ${s}/>
      <path d="M${x + 1.2} 106 h10.6 v5 q0 5.8 -5 5.8 h-5 q-3.7 0 -3.7 -3.8 q0 -1.6 3.1 -2.2z" fill="${kaus}"/>
      ${belakang ? `<path d="M${x} 80 h13 v31 q0 7 -6 7 h-5 q-5 0 -5 -5 q0 -2 3 -3z" fill="#000" opacity=".13"/>` : ''}
    </g>`;

  const badanJalan = 'M34 66 Q36 50 58 50 L100 50 Q120 52 120 72 Q119 94 98 95 L52 95 Q32 94 34 66z';
  const jalan = `
  <g class="pose jalan">
    <g class="ekor" style="transform-origin:38px 64px"><path d="M40 66 Q18 62 18 40 Q18 24 27 20" fill="none" stroke="${garis}" stroke-width="14.6" stroke-linecap="round"/><path d="M40 66 Q18 62 18 40 Q18 24 27 20" fill="none" stroke="${ekor}" stroke-width="10" stroke-linecap="round"/>
      ${loreng ? `<path d="M14 45 l9 -2 M15 33 l9 1" fill="none" stroke="${corak}" stroke-width="4" stroke-linecap="round"/>` : ''}</g>
    ${kakiSamping(51, 'k2', true)}${kakiSamping(105, 'k1', true)}
    <clipPath id="${uid}bj"><path d="${badanJalan}"/></clipPath>
    <path d="${badanJalan}" fill="${bulu}"/>
    <g clip-path="url(#${uid}bj)">
      ${adaPutih ? `<ellipse cx="88" cy="99" rx="42" ry="13" fill="${putih}"/>` : ''}
      ${loreng ? `<path d="M56 48 q-3 11 1 20 M70 48 q-3 12 1 22 M84 48 q-3 11 1 20" ${lor}/>` : ''}
      ${telon || pola === 'belang' ? `<path d="M46 44 q24 2 24 18 q-4 18 -22 14 q-16 -4 -18 -20z" fill="${corak}"/>` : ''}
      ${telon ? `<circle cx="93" cy="55" r="12" fill="#3E322C"/>` : ''}
    </g>
    <path d="${badanJalan}" fill="none" ${s}/>
    ${kakiSamping(40, 'k1', false)}${kakiSamping(94, 'k2', false)}
    <g class="kepala" style="transform-origin:114px 60px">
      <path d="M103 34 L101 13 Q102 10 105 12 L119 24z" fill="${telinga}" ${s}/><path d="M125 24 L138 12 Q141 10 142 14 L141 34z" fill="${telinga}" ${s}/>
      <path d="M106 28 L105.5 18 L113 24.5z M131 24.5 L137.5 18.5 L137 29z" fill="#F4A9A8"/>
      <clipPath id="${uid}kj"><ellipse cx="122" cy="46" rx="26" ry="23"/></clipPath>
      <ellipse cx="122" cy="46" rx="26" ry="23" fill="${bulu}"/>
      <g clip-path="url(#${uid}kj)">
        ${siam ? `<ellipse cx="130" cy="52" rx="17" ry="15" fill="${corak}"/>` : ''}
        ${telon || pola === 'belang' ? `<path d="M92 20 h30 q-2 24 -18 27 q-12 0 -14 -8z" fill="${corak}"/>` : ''}
        ${adaPutih ? `<ellipse cx="133" cy="60" rx="17" ry="12" fill="${putih}"/>` : ''}
        ${loreng ? `<path d="M114 22 v9 M122 21 v11 M130 22 v9 M96 45 h8 M97 53 h7" ${lor.replace('"5"', '"4"')}/>` : ''}
      </g>
      <ellipse cx="122" cy="46" rx="26" ry="23" fill="none" ${s}/>
      <g class="mata"><ellipse cx="118" cy="46" rx="4.6" ry="5.6" fill="${mata}"/><ellipse cx="118.8" cy="46" rx="2.6" ry="4.8" fill="#1F1714"/><circle cx="120" cy="43.8" r="1.4" fill="#fff"/>
        <ellipse cx="138" cy="46" rx="4" ry="5.4" fill="${mata}"/><ellipse cx="138.6" cy="46" rx="2.3" ry="4.6" fill="#1F1714"/><circle cx="139.6" cy="43.8" r="1.3" fill="#fff"/></g>
      <path d="M128 53.5 h6 l-3 3.4z" fill="#E7827F"/><path d="M131 57 q-3.5 4.5 -7 1 M131 57 q3.5 4.5 7 1" fill="none" stroke="${garis}" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M113 55 l-13 -1 M113 59 l-12 3" stroke="${garis}" stroke-width="1.2" opacity=".55"/>
    </g>
  </g>`;

  const badanDuduk = 'M80 60 C58 62 50 84 49 100 Q48 118 64 118 L96 118 Q112 118 111 100 C110 84 102 62 80 60z';
  const duduk = `
  <g class="pose duduk">
    <g class="ekor" style="transform-origin:106px 110px"><path d="M104 111 Q134 114 134 94 Q133 80 122 82" fill="none" stroke="${garis}" stroke-width="14.6" stroke-linecap="round"/><path d="M104 111 Q134 114 134 94 Q133 80 122 82" fill="none" stroke="${ekor}" stroke-width="10" stroke-linecap="round"/></g>
    <clipPath id="${uid}bd"><path d="${badanDuduk}"/></clipPath>
    <path d="${badanDuduk}" fill="${bulu}"/>
    <g clip-path="url(#${uid}bd)">
      ${loreng ? `<path d="M50 92 h11 M48 102 h11 M110 92 h-11 M112 102 h-11" ${lor}/>` : ''}
      ${telon || pola === 'belang' ? `<path d="M46 74 q24 -6 22 16 q-4 18 -24 18z" fill="${corak}"/>` : ''}
      ${telon ? `<circle cx="108" cy="88" r="13" fill="#3E322C"/>` : ''}
      ${adaPutih ? `<ellipse cx="80" cy="90" rx="17" ry="27" fill="${putih}"/>` : ''}
    </g>
    <path d="${badanDuduk}" fill="none" ${s}/>
    <path d="M67 118 q-4 -11 4 -12 q8 -1 8 12z M81 118 q0 -13 8 -12 q8 1 4 12z" fill="${siam ? corak : adaPutih ? putih : bulu}" ${s}/>
    <g class="kepala" style="transform-origin:80px 70px">
      <path d="M53 32 L50 8 Q51 4 55 7 L73 20z" fill="${telinga}" ${s}/><path d="M107 32 L110 8 Q109 4 105 7 L87 20z" fill="${telinga}" ${s}/>
      <path d="M57 26 L55 13.5 L65 21z M103 26 L105 13.5 L95 21z" fill="#F4A9A8"/>
      <clipPath id="${uid}kd"><ellipse cx="80" cy="43" rx="33" ry="28"/></clipPath>
      <ellipse cx="80" cy="43" rx="33" ry="28" fill="${bulu}"/>
      <g clip-path="url(#${uid}kd)">
        ${siam ? `<ellipse cx="80" cy="52" rx="20" ry="18" fill="${corak}"/>` : ''}
        ${telon || pola === 'belang' ? `<path d="M44 12 h34 q0 28 -20 32 q-12 0 -14 -8z" fill="${corak}"/>` : ''}
        ${telon ? `<path d="M96 12 h22 v26 q-18 2 -22 -14z" fill="#3E322C"/>` : ''}
        ${adaPutih ? `<ellipse cx="80" cy="60" rx="20" ry="14" fill="${putih}"/>` : ''}
        ${loreng ? `<path d="M70 14 v10 M80 13 v13 M90 14 v10 M46 42 h9 M47 51 h8 M114 42 h-9 M113 51 h-8" ${lor.replace('"5"', '"4.4"')}/>` : ''}
      </g>
      <ellipse cx="80" cy="43" rx="33" ry="28" fill="none" ${s}/>
      <g class="mata"><ellipse cx="66" cy="43" rx="6" ry="7" fill="${mata}"/><ellipse cx="66.6" cy="43" rx="3.8" ry="6" fill="#1F1714"/><circle cx="68.2" cy="40" r="1.9" fill="#fff"/>
        <ellipse cx="94" cy="43" rx="6" ry="7" fill="${mata}"/><ellipse cx="93.4" cy="43" rx="3.8" ry="6" fill="#1F1714"/><circle cx="95" cy="40" r="1.9" fill="#fff"/></g>
      <g class="mata-senang"><path d="M59 45 q7 -9 14 0 M87 45 q7 -9 14 0" fill="none" stroke="${garis}" stroke-width="3" stroke-linecap="round"/></g>
      <path d="M76 52 h8 l-4 4.4z" fill="#E7827F"/><path d="M80 56.5 q-4.5 5.5 -9 1 M80 56.5 q4.5 5.5 9 1" fill="none" stroke="${garis}" stroke-width="2" stroke-linecap="round"/>
      <path d="M55 53 l-15 -3 M55 58 l-14 3 M105 53 l15 -3 M105 58 l14 3" stroke="${garis}" stroke-width="1.3" opacity=".55"/>
    </g>
    <g class="mangkuk"><path d="M54 106 h52 l-6 13 h-40z" fill="#5B8FB9" ${s}/><ellipse cx="80" cy="106" rx="26" ry="5" fill="#9C6B42" ${s}/></g>
  </g>`;

  const badanTidur = 'M22 104 Q22 74 66 72 Q124 70 130 98 Q132 118 108 118 L42 118 Q24 118 22 104z';
  const tidur = `
  <g class="pose tidur">
    <g class="napas" style="transform-origin:76px 118px">
      <clipPath id="${uid}bt"><path d="${badanTidur}"/></clipPath>
      <path d="${badanTidur}" fill="${bulu}"/>
      <g clip-path="url(#${uid}bt)">
        ${loreng ? `<path d="M74 68 q-4 12 0 22 M90 69 q-3 12 2 22 M106 73 q-2 11 3 19" ${lor}/>` : ''}
        ${telon || pola === 'belang' ? `<path d="M70 66 h44 q4 26 -20 28 q-24 0 -24 -28z" fill="${corak}"/>` : ''}
        ${adaPutih ? `<ellipse cx="84" cy="120" rx="46" ry="11" fill="${putih}"/>` : ''}
      </g>
      <path d="${badanTidur}" fill="none" ${s}/>
    </g>
    <path d="M128 104 Q124 118 96 115 Q78 113 68 115" fill="none" stroke="${garis}" stroke-width="14.6" stroke-linecap="round"/><path d="M128 104 Q124 118 96 115 Q78 113 68 115" fill="none" stroke="${ekor}" stroke-width="10" stroke-linecap="round"/>
    <path d="M22 80 L18 62 Q19 58 23 61 L36 71z M62 80 L67 62 Q66 58 62 61 L48 71z" fill="${telinga}" ${s}/>
    <clipPath id="${uid}kt"><ellipse cx="42" cy="93" rx="27" ry="23"/></clipPath>
    <ellipse cx="42" cy="93" rx="27" ry="23" fill="${bulu}"/>
    <g clip-path="url(#${uid}kt)">
      ${siam ? `<ellipse cx="42" cy="100" rx="16" ry="14" fill="${corak}"/>` : ''}
      ${telon || pola === 'belang' ? `<path d="M12 66 h28 q0 22 -16 26 q-12 0 -12 -8z" fill="${corak}"/>` : ''}
      ${adaPutih ? `<ellipse cx="42" cy="107" rx="17" ry="11" fill="${putih}"/>` : ''}
      ${loreng ? `<path d="M34 69 v8 M42 68 v10 M50 69 v8" ${lor.replace('"5"', '"4"')}/>` : ''}
    </g>
    <ellipse cx="42" cy="93" rx="27" ry="23" fill="none" ${s}/>
    <path d="M26 93 q6 6 12 0 M47 93 q6 6 12 0" fill="none" stroke="${garis}" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M39 101 h6 l-3 3.4z" fill="#E7827F"/><path d="M42 104.5 q-3.5 4 -7 .6 M42 104.5 q3.5 4 7 .6" fill="none" stroke="${garis}" stroke-width="1.8" stroke-linecap="round"/>
    <g class="zzz" fill="${garis}" font-family="Varela Round, sans-serif"><text x="66" y="62" font-size="15">z</text><text x="78" y="48" font-size="19">z</text><text x="92" y="31" font-size="24">z</text></g>
  </g>`;

  return `<svg class="gambar-kucing" viewBox="0 0 160 122" role="img" aria-label="Kucing">${jalan}${duduk}${tidur}</svg>`;
}
