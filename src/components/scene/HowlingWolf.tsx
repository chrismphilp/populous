export function HowlingWolf() {
  return (
    <svg
      className="howling-wolf absolute translate-x-1/2"
      viewBox="0 0 56 36"
      shapeRendering="crispEdges"
      fill="#10243f"
    >
      {/* A low drift just above the edge of the snow. */}
      <path fill="#425a80" d="M0 33h5v-1h5v-1h5v-1h24v1h6v1h6v1h5v1H0z" />
      <path fill="#53749a" d="M5 32h5v-1h5v-1h22v1H16v1h-6v1H5zm37 0h5v1h-5z" />
      <path fill="#30496e" d="M14 30h28v1h-5v1H21v-1h-7zm24 4h5v1h-5z" />

      {/* Tail and the far foreleg. */}
      <path d="M30 23h5v1h2v1h2v1h4v-1h2v3h-2v1h-2v1H30zM17 19h4v4h-2v7h-5v-2h2v-1h1z" />
      <path fill="#38587b" d="M32 24h3v1h2v1h2v1h4v1h-2v1h-7v-2h-2zM17 26h1v3h-3v-1h2z" />
      <path fill="#527599" d="M36 25h1v1h2v1h3v1h-4v-1h-2z" />

      {/* Shoulders, seated haunch and near paw. */}
      <path d="M17 11h7v1h2v2h2v3h1v2h2v1h2v2h1v2h1v6H19v-2h2v-5h-2v-2h-2v-2h-1v-3h-1v-2h1v-2h1z" />
      <path fill="#284568" d="M18 12h5v1h2v2h2v3h1v2h2v1h2v2h1v2h1v4h-8v-2h2v-2h-3v-2h-2v6h-1v-7h-2v-2h-2z" />
      <path fill="#527599" d="M21 11h2v2h2v2h2v2h-2v-1h-2v-2h-2zm6 10h4v1h1v2h-2v-1h-4v-1h1z" />
      <path fill="#395c81" d="M26 23h4v1h1v2h-1v2h-3v1h-2v-2h2v-1h1v-1h-2z" />
      <path fill="#7397b4" d="M17 12h4v3h2v2h-2v3h-2v-1h-2v-3h-1v-2h1zm3 8h2v8h-1v1h-2v-1h2v-6h-1z" />

      {/* The lower jaw moves one pixel as the breath rises. */}
      <g className="wolf-jaw">
        <path d="M12 6h2v1h1v1h1v1h3v4h-3v-1h-1v-1h-1v-1h-1V9h-1z" />
        <path fill="#a3bfd0" d="M14 9h2v1h3v2h-3v-1h-1v-1h-1z" />
      </g>
      <path d="M14 2h2v1h1v1h1v1h3V4h2v2h1V5h2V4h1v3h-1v2h-1v1h-1v2h1v1h-4v1h-4V9h1V8h-1V7h-1V6h-1V5h-1V4h-1V3h1z" />
      <path fill="#527599" d="M15 4h2v1h1v1h4v1h2V6h1v2h-1v1h-1v2h-2v2h-2V9h-1V8h-1V7h-1V6h-1z" />
      <path fill="#a3bfd0" d="M15 4h1v1h1v1h1v1h-1V6h-1V5h-1zM17 10h2V9h2v2h-1v1h-1v2h-1v3h-1v-2h-1v-1h1z" />
      <path fill="#7397b4" d="M22 11h1v1h1v1h-2zm2-5h1V5h1v2h-2zM19 13h2v2h-2z" />
      <path d="M18 7h2v1h-2zm4 1h1v1h-1z" />
      <path className="wolf-breath" fill="#a3bfd0" opacity="0" d="M7 3h2v1h1v2H7V5H5V4h2z" />
    </svg>
  );
}
