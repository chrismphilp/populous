import type { ReactElement } from "react";

export enum IconName {
  Calendar = "calendar",
  Clock = "clock",
  Sound = "sound",
  Mute = "mute",
  Sun = "sun",
  Moon = "moon",
  Help = "help",
  Play = "play",
  Copy = "copy",
  Check = "check",
  Arrow = "arrow",
  Pencil = "pencil",
  Star = "star",
  Close = "close",
  Trophy = "trophy",
  Statistics = "statistics",
}

type PixelIconProps = {
  name: IconName;
  size?: number;
};

const icons: Readonly<Record<IconName, ReactElement>> = {
  [IconName.Sun]: (
    <path d="M7 0h2v3H7zm0 13h2v3H7zM0 7h3v2H0zm13 0h3v2h-3zM2 2h2v2H2zm10 0h2v2h-2zM2 12h2v2H2zm10 0h2v2h-2zM6 4h4v1h1v1h1v4h-1v1h-1v1H6v-1H5v-1H4V6h1V5h1z" />
  ),
  [IconName.Moon]: (
    <path d="M5 1h3v1H7v2H6v3h1v2h2v1h2v1h2v-1h2v2h-2v1h-1v1h-2v1H5v-1H3v-2H2v-2H1V6h1V4h1V3h2zM12 1h1v2h2v1h-2v2h-1V4h-2V3h2zM9 6h1v1H9z" />
  ),
  [IconName.Statistics]: (
    <>
      <path d="M1 7h4v8H1zm5-6h4v14H6zm5 4h4v10h-4z" />
      <path fill="#edc35b" d="M7 2h2v12H7z" />
      <path fill="#8ebbb0" d="M2 8h2v6H2zm10-2h2v8h-2z" />
    </>
  ),
  [IconName.Clock]: (
    <>
      <path d="M5 0h6v1h2v2h2v2h1v6h-1v2h-2v2h-2v1H5v-1H3v-2H1v-2H0V5h1V3h2V1h2z" />
      <path fill="#f5f6e9" d="M5 2h6v1h2v2h1v6h-1v2h-2v1H5v-1H3v-2H2V5h1V3h2z" />
      <path d="M7 4h2v3h3v2H7z" />
    </>
  ),
  [IconName.Calendar]: (
    <>
      <path fill="#235261" d="M1 3h14v12H1z" />
      <path fill="#f2f4e7" d="M1 4h13v10H1z" />
      <path fill="#dca748" d="M1 2h14v4H1z" />
      <path d="M4 1h2v3H4zm6 0h2v3h-2z" />
      <path fill="#2c5763" d="M3 7h2v2H3zm4 0h2v2H7zm4 0h2v2h-2zm-8 4h2v2H3zm4 0h2v2H7z" />
    </>
  ),
  [IconName.Sound]: (
    <path d="M0 6h3V5h1V4h1V3h1V2h1v12H6v-1H5v-1H4v-1H3v-1H0zm9-1h1v1h1v4h-1v1H9zm2-3h2v1h1v2h1v6h-1v2h-1v1h-2v-2h1v-2h1V6h-1V4h-1z" />
  ),
  [IconName.Mute]: (
    <path d="M0 6h3V5h1V4h1V3h1V2h1v12H6v-1H5v-1H4v-1H3v-1H0zm9-1h2v2H9zm4 0h2v2h-2zm-2 2h2v2h-2zM9 9h2v2H9zm4 0h2v2h-2z" />
  ),
  [IconName.Help]: (
    <path d="M5 1h6v1h2v5h-2v1H9v2H6V7h2V6h2V3H6v2H3V2h2zm1 11h3v3H6z" />
  ),
  [IconName.Play]: <path d="M3 1h2v1h2v2h2v1h2v1h2v1h2v2h-2v1h-2v1H9v1H7v2H5v1H3z" />,
  [IconName.Copy]: (
    <path fillRule="evenodd" d="M1 0h10v2H3v9H1zM5 4h10v12H5zm2 2v8h6V6z" />
  ),
  [IconName.Check]: <path d="M0 7h3v2h2v2h1V9h2V7h2V5h2V3h4v3h-2v2h-2v2h-2v2H8v2H4v-2H2v-2H0z" />,
  [IconName.Arrow]: <path d="M8 2h2v2h2v2h2v1h2v2h-2v1h-2v2h-2v2H8v-3h2V9H0V7h10V5H8z" />,
  [IconName.Pencil]: (
    <path d="M11 1h2v1h1v1h1v2h-1v1h-1V5h-1V4h-1V3h-1V2h1zM9 4h1v1h1v1h1v1h1v1h-1v1h-1v1h-1v1H9v1H8v1H7v1H6v1H1v-5h1V9h1V8h1V7h1V6h1V5h1V4h1zm-6 7v2h2v-1H4v-1z" fillRule="evenodd" />
  ),
  [IconName.Star]: <path d="M7 0h2v4h1v2h2v1h4v2h-4v1h-2v2H9v4H7v-4H6v-2H4V9H0V7h4V6h2V4h1z" />,
  [IconName.Close]: <path d="M2 2h2v2H2zm10 0h2v2h-2zM4 4h2v2H4zm6 0h2v2h-2zM6 6h4v4H6zm-2 4h2v2H4zm6 0h2v2h-2zM2 12h2v2H2zm10 0h2v2h-2z" />,
  [IconName.Trophy]: (
    <>
      <path fill="#a47135" d="M1 2h14v5h-1v1H2V7H1zm2 2v2h10V4zM7 8h2v5H7zm-3 5h8v2H4z" fillRule="evenodd" />
      <path fill="#dba940" d="M4 1h8v7h-1v1h-1v1H6V9H5V8H4zm1 11h6v2H5z" />
      <path fill="#fff0b9" d="M4 1h8v1H4zm1 2h2v4H5z" />
    </>
  ),
};

export function PixelIcon({ name, size = 24 }: PixelIconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      width={size}
      height={size}
      fill="currentColor"
      shapeRendering="crispEdges"
    >
      {icons[name]}
    </svg>
  );
}
