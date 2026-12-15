import sharp from 'sharp'

/** Placeholder product photo: solid colour with a label. No network or stock licences. */
export async function placeholderImage(label: string, color: string): Promise<Buffer> {
  const safe = label.replace(/[<>&"]/g, '')
  const svg = `<svg width="1200" height="1200" xmlns="http://www.w3.org/2000/svg">
    <rect width="100%" height="100%" fill="${color}"/>
    <circle cx="600" cy="520" r="260" fill="#ffffff" fill-opacity="0.18"/>
    <text x="50%" y="88%" font-family="sans-serif" font-size="64" fill="#ffffff"
      text-anchor="middle">${safe}</text>
  </svg>`
  return sharp(Buffer.from(svg)).jpeg({ quality: 85 }).toBuffer()
}
