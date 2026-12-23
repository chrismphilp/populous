export function HowlingWolf() {
  return (
    <svg
      className="howling-wolf absolute translate-x-1/2"
      viewBox="0 0 28 20"
      shapeRendering="crispEdges"
      fill="#326573"
    >
      {/* Paws and snow shadows on the surveyor's pixel grid. */}
      <path fill="#cbdbcf" d="M5 17h6v1H5zm9 0h7v1h-7z" />
      <path d="M7 14h1v3H6v-1h1zm3 1h1v2H9v-1h1zm6 0h1v2h-2v-1h1zm3 0h1v2h-2v-1h1z" />
      <path fill="#447d84" d="M8 11h3v4h-1v-2H9v2H8zm8 0h4v4h-1v-1h-1v2h-1v-4h-1z" />

      {/* Low tail and the shadow beneath the flank. */}
      <path fill="#699b9b" d="M19 9h2v1h1v1h1v1h1v2h-2v-1h-1v-1h-2z" />
      <path fill="#89b6af" d="M21 10h1v1h1v1h1v1h1v2h-1v-1h-1v-1h-1v-1h-1z" />
      <path fill="#aac9bf" d="M23 12h1v1h-1zm1 1h1v1h-1z" />
      <path fill="#447d84" d="M10 10h7v1h-3v1h-4zm10 2h1v1h-1z" />
      <path d="M11 11h1v1h-1zm7 2h1v1h-1z" />

      {/* Moonlight catches the chest and the ridge of the back. */}
      <path fill="#89b6af" d="M8 6h6v1h1v1h5v5h-3v-2h-4v-1h-2v2h-1v1H8z" />
      <path fill="#699b9b" d="M14 10h2v1h-2z" />
      <path fill="#aac9bf" d="M8 6h3v3h6v1h-6V9H9v4H8zm5 1h1v1h-1zm1 1h6v1h-6zm2 2h3v2h-1v-1h-2z" />
      <path fill="#cbdbcf" d="M15 8h3v1h-3zM8 11h1v1H8z" />
      <path fill="#f9f9ed" d="M8 6h3v1H9v1h1v1H8v1H7V8h1z" />

      {/* Raised muzzle, swept ear and the lower jaw opening one pixel. */}
      <path fill="#447d84" d="M11 3h3v3h-3z" />
      <path fill="#89b6af" d="M11 5h2v1h-2z" />
      <path fill="#aac9bf" d="M8 5h3v1H8zm1-2h3V2h2v1h-1v1h-1v1H9z" />
      <path fill="#214b5b" d="M6 1h2v1H6zm4 3h1v1h-1z" />
      <path fill="#f9f9ed" d="M7 2h2v2h1v2H9V4H8V3H7z" />
      <path className="wolf-jaw" fill="#aac9bf" d="M5 4h2v1h2v1H6V5H5z" />
      <path className="wolf-breath" fill="#f9f9ed" opacity="0" d="M2 3h2v1H2z" />
    </svg>
  );
}
