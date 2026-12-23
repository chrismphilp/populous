// Remap the existing pixel palettes in sRGB, keeping transparent edges crisp.
export function Moonlight() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <defs>
        <filter id="moonlight" colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values="
            .54 0 .08 0 -.22
            .29 .57 0 0 -.28
            .39 0 .54 0 -.09
            0 0 0 1 0
          " />
        </filter>
        <filter id="twilight" colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values="
            .45 0 0 0 -.07
            .10 .48 0 0 -.03
            .22 0 .51 0 .03
            0 0 0 1 0
          " />
        </filter>
        <filter id="dusk" colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values="
            0 0 -.94 0 1.25
            0 .86 -.72 0 .25
            0 .64 -.65 0 .59
            0 0 0 1 0
          " />
        </filter>
      </defs>
    </svg>
  );
}
