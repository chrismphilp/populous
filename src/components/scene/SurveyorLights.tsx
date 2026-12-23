export function SurveyorLights() {
  return (
    <svg
      className="night-light headlights absolute inset-0 z-1 hidden size-full"
      viewBox="0 0 114 65"
      shapeRendering="crispEdges"
    >
      <defs>
        <linearGradient id="beam" x2="0%" y2="100%">
          <stop stopColor="#fffac3" stopOpacity=".62" />
          <stop offset=".4" stopColor="#ffdb82" stopOpacity=".32" />
          <stop offset="1" stopColor="#ffe9aa" stopOpacity=".08" />
        </linearGradient>
      </defs>
      {/* Beams from the nose and the lower lamp hit different patches of snow. */}
      <path fill="url(#beam)" d="M30 26h2L17 57H0v-3zM35 30h2l-6 30H9z" />
      <path fill="#ffdf81" opacity=".26" d="M2 54h14v1h4v2h10v1h4v2H10v-2H1v-1H0v-2h2z" />
      <path fill="#fff8bf" opacity=".6" d="M2 55h14v1H2zm3 1h6v1H5zm7 2h15v1H12zm4 1h5v1h-5z" />
      <path fill="#ffca5b" opacity=".25" d="M28 25h6v4h-6zM33 29h6v4h-6zM34 23h12v6H34z" />
      <path fill="#182d52" d="M34 24h10v4H34z" />
      <path fill="#ffb543" d="M35 25h4v2h-4zm5 0h3v2h-3zM30 26h3v2h-3zM35 30h2v2h-2z" />
      <path fill="#fff7bb" d="M35 25h4v1h-4zm5 0h3v1h-3zM30 26h2v2h-2zM35 30h2v1h-2z" />
      <path fill="#ff665b" d="M50 29h2v1h-2z" />
      <g className="surveyor-beacon">
        <path fill="#ff8054" opacity=".24" d="M51 4h4v4h-4z" />
        <path fill="#ff665b" d="M52 5h2v2h-2z" />
        <path fill="#ffe39a" d="M52 5h2v1h-2z" />
      </g>
    </svg>
  );
}
