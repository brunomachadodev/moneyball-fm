export async function digest(bytes:ArrayBuffer) {
  const result = await crypto.subtle.digest('SHA-256',bytes)
  return Array.from(new Uint8Array(result),n=>n.toString(16).padStart(2,'0')).join('')
}
