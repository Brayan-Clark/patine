// Illustrations « gravure » maison — SVG en trait, aucune image tierce.
// Classes : (défaut) trait encre · .f aplat teinté (la « patine ») · .t trait fin · .a accent
// Toutes partagent le viewBox 0 0 240 180.

const ART = {
  skillet: `
    <path class="f" d="M27 100v10a78 34 0 0 0 156 0v-10a78 34 0 0 1-156 0z"/>
    <path d="M27 100v10a78 34 0 0 0 156 0v-10"/>
    <ellipse cx="105" cy="100" rx="78" ry="34"/>
    <ellipse class="f" cx="105" cy="98" rx="66" ry="26"/>
    <path class="t" d="M60 92c14-8 36-11 52-10M70 104c20 6 46 6 66 0"/>
    <path d="M181 93l50-14a7 7 0 0 1 4 13l-52 17"/>
    <circle cx="226" cy="86" r="3.5"/>
    <path d="M28 101c-10-3-17 1-17 6 6 4 12 4 17 2"/>`,
  pan: `
    <path class="f" d="M30 108v6a72 26 0 0 0 144 0v-6a72 26 0 0 1-144 0z"/>
    <path d="M30 108v6a72 26 0 0 0 144 0v-6"/>
    <ellipse cx="102" cy="108" rx="72" ry="26"/>
    <ellipse class="f" cx="102" cy="106" rx="58" ry="18"/>
    <path d="M170 100l60-38c4-2 8 4 4 7l-58 40"/>
    <path class="t" d="M182 96l42-27"/>
    <circle cx="176" cy="101" r="2.5"/><circle cx="183" cy="97" r="2.5"/>`,
  dutchoven: `
    <path class="f" d="M45 84v50a75 22 0 0 0 150 0V84a75 22 0 0 1-150 0z"/>
    <path d="M45 84v50a75 22 0 0 0 150 0V84"/>
    <ellipse cx="120" cy="84" rx="75" ry="22"/>
    <path d="M48 80c12-28 132-28 144 0"/>
    <path class="t" d="M70 70c30-14 70-14 100 0"/>
    <rect x="106" y="46" width="28" height="12" rx="5"/>
    <path d="M45 98H30a7 7 0 0 0 0 14h15M195 98h15a7 7 0 0 1 0 14h-15"/>
    <path class="t" d="M60 120c20 10 100 10 120 0"/>`,
  moka: `
    <path class="f" d="M80 152l8-42h64l8 42z"/>
    <path d="M80 152l8-42h64l8 42zM88 110l6-8h52l6 8M94 102l-8-52h68l-8 52"/>
    <path class="t" d="M108 110l-3 42M132 110l3 42M106 102l-4-52M134 102l4-52"/>
    <path d="M86 50l14-12h40l14 12M114 38v-6h12v6"/>
    <path d="M86 50l-16-6 9 13"/>
    <path d="M154 56c34 2 34 40-4 40"/>
    <path class="t" d="M154 64c18 2 18 22-3 24"/>`,
  mill: `
    <path class="f" d="M100 152h40v-10c-6-38 0-74 0-80H100c0 6 6 42 0 80z"/>
    <path d="M100 152h40v-10c-6-38 0-74 0-80H100c0 6 6 42 0 80z"/>
    <path d="M100 62c-12-6-8-22 4-26h32c12 4 16 20 4 26"/>
    <circle cx="120" cy="28" r="7"/>
    <path d="M97 142h46M97 148h46"/>
    <path class="t" d="M112 72c-2 24-2 48 0 66M128 72c2 24 2 48 0 66"/>`,
  glass: `
    <path class="f" d="M150 58l8 96h36l8-96z" opacity=".6"/>
    <path class="t" d="M150 58l8 96h36l8-96z"/>
    <path class="f" d="M70 40l10 112h52l10-112z"/>
    <path d="M70 40l10 112h52l10-112z"/>
    <path d="M73 72h66"/>
    <path class="t" d="M88 72l5 80M106 72v80M124 72l-5 80"/>
    <ellipse class="t" cx="106" cy="40" rx="36" ry="4"/>`,
  knife: `
    <path class="f" d="M30 124c0-14 20-20 40-20l58-10 4 20-50 12c-20 6-52 12-52-2z"/>
    <path d="M30 124c0-14 20-20 40-20l58-10 4 20-50 12c-20 6-52 12-52-2z"/>
    <path d="M128 94l8-2 4 20-8 2zM132 93l4 21"/>
    <path d="M140 94l86-30c-8 20-42 42-82 48z"/>
    <path class="t" d="M146 100l70-24"/>
    <circle cx="46" cy="122" r="3"/>`,
  multitool: `
    <g transform="rotate(-14 120 90)">
      <rect class="f" x="36" y="72" width="132" height="18" rx="6"/>
      <rect x="36" y="72" width="132" height="18" rx="6"/>
      <rect x="36" y="94" width="132" height="18" rx="6"/>
      <path d="M168 74l46 10v14l-46 12"/>
      <path class="t" d="M176 92h36"/>
      <circle cx="176" cy="92" r="5"/>
      <path d="M56 72L30 42l12-4 26 34"/>
      <path class="t" d="M48 80h100M48 104h100"/>
      <circle cx="44" cy="81" r="2.5"/><circle cx="44" cy="103" r="2.5"/>
    </g>`,
  swiss: `
    <path d="M150 82l64-40c4-2 8 3 5 6l-58 48"/>
    <path class="t" d="M160 82l50-32"/>
    <rect class="f" x="30" y="80" width="150" height="48" rx="24"/>
    <rect x="30" y="80" width="150" height="48" rx="24"/>
    <path class="t" d="M36 104h138"/>
    <path d="M96 96h6v-6h6v6h6v6h-6v6h-6v-6h-6z"/>
    <circle cx="160" cy="104" r="4"/>
    <path d="M54 80l-14-26 10-4 14 30"/>`,
  sock: `
    <path class="f" d="M92 30h52v80c0 16 12 24 28 30l18 8c14 6 10 26-6 24l-70-10c-24-4-30-24-22-44z"/>
    <path d="M92 30h52v80c0 16 12 24 28 30l18 8c14 6 10 26-6 24l-70-10c-24-4-30-24-22-44z"/>
    <path d="M90 30h56v18H90z"/>
    <path class="t" d="M98 30v18M106 30v18M114 30v18M122 30v18M130 30v18M138 30v18"/>
    <path class="t" d="M95 132c8 6 18 8 28 8M168 140c6 4 10 12 8 22"/>`,
  jacket: `
    <path class="f" d="M96 28L120 38L144 28L178 44L196 148L176 152L168 96V164H72V96L64 152L44 148L62 44Z"/>
    <path d="M96 28L120 38L144 28L178 44L196 148L176 152L168 96V164H72V96L64 152L44 148L62 44Z"/>
    <path d="M96 28c4 12 12 18 24 20 12-2 20-8 24-20"/>
    <path d="M120 48v116"/>
    <path class="t" d="M72 82h96M72 104h96M72 126h96M72 148h96M56 80l14 3M51 112l15 3M188 80l-14 3M193 112l-15 3"/>
    <path d="M84 116h18M138 116h18M46 140l18 4M194 140l-18 4"/>`,
  backpack: `
    <rect class="f" x="66" y="48" width="108" height="114" rx="20"/>
    <rect x="66" y="48" width="108" height="114" rx="20"/>
    <path d="M100 48c0-28 40-28 40 0"/>
    <rect x="82" y="104" width="76" height="46" rx="8"/>
    <path class="t" d="M82 116h76"/>
    <circle cx="120" cy="84" r="9"/>
    <path class="t" d="M78 60c-8 30-8 70 0 96M162 60c8 30 8 70 0 96"/>`,
  pen: `
    <g transform="rotate(-28 120 90)">
      <rect class="f" x="40" y="80" width="120" height="22" rx="10"/>
      <rect x="40" y="80" width="120" height="22" rx="10"/>
      <path d="M160 84l20 2 30 5-30 5-20 2"/>
      <path class="t" d="M180 91h30"/>
      <path d="M60 80V70h70c6 0 6 8 0 8H70"/>
      <path class="t" d="M120 80v22M138 80v22"/>
    </g>`,
  watch: `
    <path class="f" d="M92 8h56l-4 44H96zM96 128h48l4 44H92z"/>
    <path d="M92 8h56l-4 44H96zM96 128h48l4 44H92z"/>
    <path class="t" d="M100 20h40M100 30h40M100 150h40M100 160h40"/>
    <rect x="70" y="50" width="100" height="80" rx="14"/>
    <rect class="f" x="88" y="70" width="64" height="34" rx="3"/>
    <rect x="88" y="70" width="64" height="34" rx="3"/>
    <path d="M100 96v-16h10M116 96v-16h10v16M134 80h8v16"/>
    <path d="M70 70h-6M70 110h-6M170 70h6"/>
    <path class="t" d="M88 114h64"/>`,
  phone: `
    <rect class="f" x="78" y="16" width="84" height="150" rx="14"/>
    <rect x="78" y="16" width="84" height="150" rx="14"/>
    <rect x="86" y="28" width="68" height="120" rx="4"/>
    <rect x="94" y="38" width="30" height="20" rx="4"/>
    <circle cx="104" cy="48" r="5"/>
    <path class="t" d="M86 92h68M120 92v56"/>
    <circle cx="90" cy="24" r="2"/><circle cx="150" cy="24" r="2"/><circle cx="90" cy="158" r="2"/><circle cx="150" cy="158" r="2"/>
    <path d="M110 158h20"/>`,
};

export function illustration(kind, label = '') {
  const art = ART[kind] || ART.skillet;
  return `<svg class="ill" viewBox="0 0 240 180" role="img" aria-label="${label}" focusable="false">${art}</svg>`;
}

export const kinds = Object.keys(ART);
