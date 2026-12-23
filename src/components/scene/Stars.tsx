export function Stars() {
  return (
    <svg
      className="night-light stars absolute inset-x-0 top-0 hidden h-[calc(100%-var(--ground))] w-full"
      shapeRendering="crispEdges"
    >
      <defs>
        <pattern
          id="star-field"
          patternUnits="userSpaceOnUse"
          x="50%"
          patternTransform="translate(-203 0)"
          width="406"
          height="254"
          viewBox="0 0 203 127"
        >
          <path fill="#e5f7ff" opacity=".4" d="M2 77h1v1H2zM12 36h1v1h-1zM60 8h1v1h-1zM51 68h1v1h-1zM18 19h1v1h-1zM29 32h1v1h-1zM63 102h1v1h-1zM19 100h1v1h-1zM65 28h1v1h-1zM74 78h1v1h-1zM99 11h1v1h-1zM117 105h1v1h-1zM110 93h1v1h-1zM128 25h1v1h-1zM116 43h1v1h-1zM111 40h1v1h-1zM144 110h1v1h-1zM154 65h1v1h-1zM173 25h1v1h-1zM193 70h1v1h-1zM163 119h1v1h-1zM184 92h1v1h-1zM173 46h1v1h-1zM154 32h1v1h-1zM202 3h1v1h-1z" />
          <path fill="#ffefbb" d="M64 54h1v1h-1zM79 30h1v1h-1zM35 108h1v1h-1zM106 68h1v1h-1zM171 96h1v1h-1zM188 37h1v1h-1zM143 4h1v1h-1z" />
          <path fill="#accfea" d="M82 97h1v3h-1zM81 98h3v1h-3zM151 44h1v3h-1zM150 45h3v1h-3z" />
          <path fill="#fcfbe0" d="M29 65h1v5h-1zM28 67h3v1h-3z" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#star-field)" />
    </svg>
  );
}
