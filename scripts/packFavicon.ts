type IconFrame = { size: number; png: Buffer };

// An ICO file can hold PNGs verbatim. Each 16-byte directory entry points
// to the matching image so the browser can choose a native pixel size.
export function packFavicon(frames: readonly IconFrame[]) {
  const headerBytes = 6;
  const entryBytes = 16;
  const directory = Buffer.alloc(headerBytes + frames.length * entryBytes);
  directory.writeUInt16LE(1, 2); // Icon
  directory.writeUInt16LE(frames.length, 4);

  let offset = directory.length;
  for (const [index, { size, png }] of frames.entries()) {
    const entry = directory.subarray(headerBytes + index * entryBytes);
    entry[0] = size;
    entry[1] = size;
    entry.writeUInt16LE(1, 4); // One colour plane
    entry.writeUInt16LE(32, 6); // RGBA
    entry.writeUInt32LE(png.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += png.length;
  }

  return Buffer.concat([directory, ...frames.map(({ png }) => png)]);
}
