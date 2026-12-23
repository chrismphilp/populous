export function OutpostLights() {
  return (
    <svg
      className="night-light windows absolute inset-0 z-1 hidden size-full"
      viewBox="0 0 185 102"
      shapeRendering="crispEdges"
    >
      {/* The little generator shack and the two panes of the cabin. */}
      <path fill="#ffac48" opacity=".13" d="M55 56h14v11H55zM106 60h20v17h-20zM103 63h26v12h-26z" />
      <path fill="#ffc14f" d="M59 59h1v2h-1zm2 0h1v2h-1zm2 0h1v2h-1zm-4 3h1v2h-1zm2 0h1v2h-1zm2 0h1v2h-1zM109 63h6v10h-6zm7 0h7v10h-7z" />
      <path fill="#fff0a2" d="M110 64h4v5h-4zm7 0h5v5h-5z" />
      <path fill="#fffad5" d="M110 64h4v4h-4zm7 0h3v4h-3z" />
      <path fill="#ef9341" d="M109 71h6v2h-6zm7-1h2v-1h2v3h3v1h-7z" />
      <path fill="#ffe081" opacity=".25" d="M109 74h14v4h-14zM110 86h16v1h3v2h4v2h4v2h-22v-2h-2v-2h-3z" />
      <path fill="#ffedb1" opacity=".44" d="M112 87h12v1h-12zm4 3h6v1h-6zm8 0h6v1h-6zm-4 4h9v1h-9z" />
    </svg>
  );
}
