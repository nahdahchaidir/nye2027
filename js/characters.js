// 9 friends wearing matching Maliqa-style SMA Negeri 17 Makassar purple plaid uniforms,
// with each friend's real portrait photo clipped neatly via top-level #faceOvalClip.
// Everyone wears a hijab except Mal.

export function renderCharacterSVG(member) {
  const floatDelay = ((member.id - 1) * 0.27).toFixed(2);
  const danceDelay = ((member.id % 3) * 0.08).toFixed(2);
  const skin = "#efd0b8";
  const armsAndProps = drawPose(member.id, skin, member.hijab);

  return `
    <g
      class="char-node zone-${member.zone}"
      data-member-id="${member.id}"
      data-zone="${member.zone}"
      transform="translate(${member.x}, ${member.y})"
      role="button"
      tabindex="0"
      aria-label="${member.name} - ${member.songTitle}"
      style="--accent: ${member.accent}; --float-delay: ${floatDelay}s; --dance-delay: ${danceDelay}s;"
    >
      <rect x="-56" y="-186" width="112" height="210" fill="transparent" class="char-hitbox" />
      <ellipse cx="0" cy="4" rx="34" ry="9" fill="rgba(8, 10, 26, 0.56)" class="char-shadow" />
      <ellipse cx="0" cy="3" rx="40" ry="12" fill="none" stroke="${member.accent}" stroke-width="2.5" class="char-ring" />
      <ellipse cx="0" cy="-76" rx="54" ry="86" fill="${member.accent}" class="char-aura" />

      <g class="char-anim-wrap">
        <g class="char-dance-wrap">
          <g class="char-jump-wrap">
            ${drawBottom(member.hijab, skin)}
            ${drawUniformShirt()}
            ${armsAndProps}
            ${drawHeadWithPhoto(member)}
          </g>
        </g>
      </g>

      <g class="char-tag" transform="translate(0, -196)">
        <rect x="-38" y="-13" width="76" height="23" rx="11.5" fill="rgba(16, 14, 34, 0.86)" stroke="${member.accent}" stroke-width="1.4" />
        <text x="0" y="2.5" text-anchor="middle" fill="#fff" font-size="11.5" font-weight="700" font-family="Plus Jakarta Sans, system-ui, sans-serif">${member.name}</text>
      </g>
    </g>
  `;
}

// Matching dark slate-grey SMA skirt (long for hijabi friends, knee-length for Mal)
function drawBottom(isHijab, skin) {
  if (isHijab) {
    return `
      <ellipse cx="-10" cy="-7" rx="8.5" ry="5" fill="#1e222b" />
      <ellipse cx="10" cy="-7" rx="8.5" ry="5" fill="#1e222b" />
      <path d="M-19 -54 L19 -54 L23 -12 Q0 -7 -23 -12 Z" fill="#525a6b" stroke="#363d4a" stroke-width="1" />
      <line x1="-8" y1="-54" x2="-10" y2="-11" stroke="#3d4454" stroke-width="1.2" opacity="0.65" />
      <line x1="8" y1="-54" x2="10" y2="-11" stroke="#3d4454" stroke-width="1.2" opacity="0.65" />
    `;
  }
  return `
    <rect x="-14" y="-44" width="9" height="34" rx="4.5" fill="${skin}" />
    <rect x="5" y="-44" width="9" height="34" rx="4.5" fill="${skin}" />
    <rect x="-14.5" y="-22" width="10" height="12" rx="3" fill="#f8f9fc" />
    <rect x="4.5" y="-22" width="10" height="12" rx="3" fill="#f8f9fc" />
    <ellipse cx="-10" cy="-7" rx="8.5" ry="5" fill="#1e222b" />
    <ellipse cx="10" cy="-7" rx="8.5" ry="5" fill="#1e222b" />
    <path d="M-19 -54 L19 -54 L22 -34 Q0 -30 -22 -34 Z" fill="#525a6b" stroke="#363d4a" stroke-width="1" />
  `;
}

// Signature Maliqa uniform: uses top-level #maliqaPlaid pattern + black collar + black placket + SMA 17 emblem!
function drawUniformShirt() {
  return `
    <path d="M-21 -92 Q0 -96 21 -92 L24 -49 Q0 -45 -24 -49 Z" fill="url(#maliqaPlaid)" stroke="#524a63" stroke-width="1.2" />
    <rect x="-3.4" y="-92" width="6.8" height="44.5" fill="#1c1d24" />
    <circle cx="0" cy="-84" r="1.2" fill="#525563" />
    <circle cx="0" cy="-75" r="1.2" fill="#525563" />
    <circle cx="0" cy="-66" r="1.2" fill="#525563" />
    <circle cx="0" cy="-57" r="1.2" fill="#525563" />
    <polygon points="-14,-93 -2,-86 -8,-80 -19,-87" fill="#1c1d24" />
    <polygon points="14,-93 2,-86 8,-80 19,-87" fill="#1c1d24" />
    <rect x="6" y="-81" width="12.5" height="14" rx="1.5" fill="url(#maliqaPlaid)" stroke="#2a2b34" stroke-width="0.9" />
    <rect x="5.8" y="-81.2" width="13" height="2.6" fill="#1c1d24" />
    <polygon points="12.2,-76.8 16,-74 14.6,-69.2 9.8,-69.2 8.4,-74" fill="#38a3d1" stroke="#fff" stroke-width="0.7" />
    <polygon points="12.2,-75.2 14,-70.4 10.4,-70.4" fill="#ffd166" />
  `;
}

function drawPose(id, skin, isHijab) {
  const inner = isHijab ? "#1c1d24" : skin;

  if (id === 1) {
    return `
      <g class="char-arm-wave">
        <path d="M-20 -86 L-34 -102" stroke="#a89db9" stroke-width="10" stroke-linecap="round" />
        <line x1="-29" y1="-97" x2="-36" y2="-104" stroke="#1c1d24" stroke-width="10" />
        <path d="M-35 -103 L-43 -120" stroke="${inner}" stroke-width="7.5" stroke-linecap="round" />
        <circle cx="-43" cy="-120" r="4.6" fill="${skin}" />
        <line x1="-43" y1="-121" x2="-46" y2="-149" stroke="#dcd6f7" stroke-width="2.4" stroke-linecap="round" />
        <g class="svg-sparkler-glow" transform="translate(-46, -150)">
          <circle r="11" fill="#ffd166" opacity="0.45" />
          <path d="M0 -13 L2.6 -3 L13 0 L2.6 3 L0 13 L-2.6 3 L-13 0 L-2.6 -3 Z" fill="#fff8d6" />
        </g>
      </g>
      <path d="M20 -86 L30 -68" stroke="#a89db9" stroke-width="10" stroke-linecap="round" />
      <path d="M30 -68 L22 -58" stroke="${inner}" stroke-width="7.5" stroke-linecap="round" />
      <circle cx="21" cy="-58" r="4.4" fill="${skin}" />
    `;
  }

  if (id === 2) {
    // Mal: iconic hands-under-chin pose matching her photo!
    return `
      <path d="M-20 -86 Q-32 -82 -26 -64" stroke="#a89db9" stroke-width="10" stroke-linecap="round" fill="none"/>
      <line x1="-26" y1="-69" x2="-26" y2="-63" stroke="#1c1d24" stroke-width="10" />
      <path d="M-26 -64 Q-20 -72 -12 -92" stroke="${skin}" stroke-width="7.2" stroke-linecap="round" fill="none"/>
      <circle cx="-11" cy="-93" r="4.4" fill="${skin}" />
      <path d="M20 -86 Q32 -82 26 -64" stroke="#a89db9" stroke-width="10" stroke-linecap="round" fill="none"/>
      <line x1="26" y1="-69" x2="26" y2="-63" stroke="#1c1d24" stroke-width="10" />
      <path d="M26 -64 Q20 -72 12 -92" stroke="${skin}" stroke-width="7.2" stroke-linecap="round" fill="none"/>
      <circle cx="11" cy="-93" r="4.4" fill="${skin}" />
    `;
  }

  if (id === 3) {
    return `
      <g class="char-arm-wave">
        <path d="M20 -86 L34 -100" stroke="#a89db9" stroke-width="10" stroke-linecap="round" />
        <line x1="30" y1="-96" x2="36" y2="-102" stroke="#1c1d24" stroke-width="10" />
        <path d="M35 -101 L38 -114" stroke="${inner}" stroke-width="7.5" stroke-linecap="round" />
        <circle cx="38" cy="-115" r="4.4" fill="${skin}" />
        <g transform="translate(44, -126) rotate(32)">
          <polygon points="0,0 -7,-20 7,-20" fill="#ff6b9d" />
          <line x1="-4.5" y1="-12" x2="4.5" y2="-12" stroke="#ffd166" stroke-width="2.5" />
          <circle cx="-4" cy="-26" r="2.2" fill="#ffd166" />
          <circle cx="5" cy="-28" r="2" fill="#2ec4b6" />
        </g>
      </g>
      <path d="M-20 -86 L-31 -70" stroke="#a89db9" stroke-width="10" stroke-linecap="round" />
      <path d="M-31 -70 L-26 -58" stroke="${inner}" stroke-width="7.5" stroke-linecap="round" />
      <circle cx="-26" cy="-58" r="4.4" fill="${skin}" />
    `;
  }

  if (id === 7) {
    return `
      <g class="char-arm-flip">
        <path d="M20 -86 L34 -76" stroke="#a89db9" stroke-width="10" stroke-linecap="round" />
        <line x1="30" y1="-79" x2="36" y2="-75" stroke="#1c1d24" stroke-width="10" />
        <path d="M36 -75 L44 -68" stroke="${inner}" stroke-width="7.5" stroke-linecap="round" />
        <circle cx="44" cy="-68" r="4.6" fill="${skin}" />
        <line x1="44" y1="-68" x2="62" y2="-56" stroke="#cbd5e1" stroke-width="2.6" stroke-linecap="round" />
        <line x1="56" y1="-58" x2="72" y2="-68" stroke="#d4a373" stroke-width="2" />
        <circle cx="60" cy="-60.5" r="3.2" fill="#8b4513" />
        <circle cx="65" cy="-63.5" r="3.2" fill="#a0522d" />
        <circle cx="70" cy="-66.5" r="3" fill="#8b4513" />
      </g>
      <path d="M-20 -86 L-30 -68" stroke="#a89db9" stroke-width="10" stroke-linecap="round" />
      <path d="M-30 -68 L-24 -58" stroke="${inner}" stroke-width="7.5" stroke-linecap="round" />
      <circle cx="-24" cy="-58" r="4.4" fill="${skin}" />
    `;
  }

  if (id === 8) {
    return `
      <path d="M-20 -86 L-32 -78" stroke="#a89db9" stroke-width="10" stroke-linecap="round" />
      <path d="M-32 -78 L-36 -96" stroke="${inner}" stroke-width="7.5" stroke-linecap="round" />
      <circle cx="-36" cy="-97" r="4.4" fill="${skin}" />
      <g transform="translate(-41, -106)">
        <path d="M-6 -14 L6 -14 L4.5 6 L-4.5 6 Z" fill="rgba(255,255,255,0.45)" stroke="#fff" stroke-width="1.3" />
        <path d="M-5 -6 L5 -6 L4 5 L-4 5 Z" fill="#ff4d6d" />
        <line x1="2" y1="-6" x2="5" y2="-22" stroke="#ffd166" stroke-width="2" />
      </g>
      <path d="M20 -86 L30 -68" stroke="#a89db9" stroke-width="10" stroke-linecap="round" />
      <path d="M30 -68 L24 -58" stroke="${inner}" stroke-width="7.5" stroke-linecap="round" />
      <circle cx="24" cy="-58" r="4.4" fill="${skin}" />
    `;
  }

  if (id === 9) {
    return `
      <path d="M-20 -86 L-32 -84" stroke="#a89db9" stroke-width="10" stroke-linecap="round" />
      <path d="M-32 -84 L-38 -102" stroke="${inner}" stroke-width="7.5" stroke-linecap="round" />
      <circle cx="-38" cy="-103" r="4.4" fill="${skin}" />
      <line x1="-38" y1="-103" x2="-49" y2="-128" stroke="#d4a373" stroke-width="2" />
      <rect x="-54" y="-135" width="11" height="10" rx="3.5" fill="#fff7ed" stroke="#e6b88a" stroke-width="1.6" />
      <path d="M20 -86 L30 -68" stroke="#a89db9" stroke-width="10" stroke-linecap="round" />
      <path d="M30 -68 L23 -58" stroke="${inner}" stroke-width="7.5" stroke-linecap="round" />
      <circle cx="23" cy="-58" r="4.4" fill="${skin}" />
    `;
  }

  if (id === 5) {
    return `
      <path d="M-20 -86 L-28 -72" stroke="#a89db9" stroke-width="10" stroke-linecap="round" />
      <path d="M-28 -72 L-10 -65" stroke="${inner}" stroke-width="7.5" stroke-linecap="round" />
      <path d="M20 -86 L28 -72" stroke="#a89db9" stroke-width="10" stroke-linecap="round" />
      <path d="M28 -72 L10 -65" stroke="${inner}" stroke-width="7.5" stroke-linecap="round" />
      <circle cx="-7" cy="-65" r="4.2" fill="${skin}" />
      <circle cx="7" cy="-65" r="4.2" fill="${skin}" />
      <path class="svg-heart-pulse" d="M0 -72 C0 -78 -9 -79 -9 -72 C-9 -66 0 -61 0 -61 C0 -61 9 -66 9 -72 C9 -79 0 -78 0 -72 Z" fill="#ff6b9d" />
    `;
  }

  return `
    <g class="char-arm-wave-alt">
      <path d="M${id === 4 ? "20" : "-20"} -86 L${id === 4 ? "33" : "-33"} -98" stroke="#a89db9" stroke-width="10" stroke-linecap="round" />
      <path d="M${id === 4 ? "33" : "-33"} -98 L${id === 4 ? "36" : "-36"} -116" stroke="${inner}" stroke-width="7.5" stroke-linecap="round" />
      <circle cx="${id === 4 ? "36" : "-36"}" cy="-117" r="4.4" fill="${skin}" />
    </g>
    <path d="M${id === 4 ? "-20" : "20"} -86 L${id === 4 ? "-30" : "30"} -68" stroke="#a89db9" stroke-width="10" stroke-linecap="round" />
    <path d="M${id === 4 ? "-30" : "30"} -68 L${id === 4 ? "-22" : "22"} -58" stroke="${inner}" stroke-width="7.5" stroke-linecap="round" />
    <circle cx="${id === 4 ? "-22" : "22"}" cy="-58" r="4.4" fill="${skin}" />
  `;
}

function drawHeadWithPhoto(member) {
  return `
    <!-- Natural transparent background-removed head cutout (matches each friend's real head/hijab/hair silhouette!) -->
    <image
      href="${member.photo}"
      xlink:href="${member.photo}"
      x="-36"
      y="-158"
      width="72"
      height="70"
      preserveAspectRatio="xMidYMax meet"
      class="char-head-cutout"
    />
  `;
}
