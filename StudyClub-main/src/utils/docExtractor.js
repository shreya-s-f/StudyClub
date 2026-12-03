// Client-side extractor for TXT/MD, PDF, DOCX/DOC, and Image files

function extractPdfOperators(text) {
  const parts = []
  // Match (text) Tj and [(text)...] TJ
  const tjMatches = text.matchAll(/\(([^()\\]*(?:\\.[^()\\]*)*)\)\s*Tj/g)
  for (const m of tjMatches) {
    parts.push(m[1].replace(/\\([()\\])/g, '$1').replace(/\\n/g, ' '))
  }
  const tjArrayMatches = text.matchAll(/\[([^\]]+)\]\s*TJ/g)
  for (const m of tjArrayMatches) {
    const inner = m[1].matchAll(/\(([^()\\]*(?:\\.[^()\\]*)*)\)/g)
    let line = ''
    for (const s of inner) {
      line += s[1].replace(/\\([()\\])/g, '$1')
    }
    if (line.trim()) parts.push(line)
  }
  return parts.join(' ').replace(/\s+/g, ' ').trim()
}

async function decompressBytes(bytes, format = 'deflate') {
  if (typeof DecompressionStream === 'undefined') return null
  try {
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream(format))
    const buf = await new Response(stream).arrayBuffer()
    return new Uint8Array(buf)
  } catch {
    return null
  }
}

async function extractPdfText(arrayBuffer) {
  const bytes = new Uint8Array(arrayBuffer)
  const latin1 = new TextDecoder('latin1').decode(bytes)
  const chunks = []

  const direct = extractPdfOperators(latin1)
  if (direct) chunks.push(direct)

  // Decompress FlateDecode streams if available
  const streamRegex = /stream\r?\n([\s\S]*?)\r?\nendstream/g
  let match
  let count = 0
  while ((match = streamRegex.exec(latin1)) !== null && count < 40) {
    count++
    const startOffset = match.index + match[0].indexOf(match[1])
    const endOffset = startOffset + match[1].length
    const slice = bytes.slice(startOffset, endOffset)
    const inflated = (await decompressBytes(slice, 'deflate')) || (await decompressBytes(slice, 'deflate-raw'))
    if (inflated) {
      const decoded = new TextDecoder('latin1').decode(inflated)
      const extracted = extractPdfOperators(decoded)
      if (extracted) chunks.push(extracted)
    }
  }

  return chunks.join('\n\n').replace(/\s+/g, ' ').trim()
}

async function extractDocxText(arrayBuffer) {
  const bytes = new Uint8Array(arrayBuffer)
  const view = new DataView(arrayBuffer)
  let offset = 0

  // Walk ZIP local file headers to find word/document.xml
  while (offset + 30 < bytes.length) {
    const sig = view.getUint32(offset, true)
    if (sig !== 0x04034b50) break
    const method = view.getUint16(offset + 8, true)
    const compSize = view.getUint32(offset + 18, true)
    const nameLen = view.getUint16(offset + 26, true)
    const extraLen = view.getUint16(offset + 28, true)
    const nameStart = offset + 30
    const fileName = new TextDecoder('utf-8').decode(bytes.slice(nameStart, nameStart + nameLen))
    const dataStart = nameStart + nameLen + extraLen
    const dataEnd = compSize > 0 ? dataStart + compSize : bytes.length

    if (fileName === 'word/document.xml') {
      const entryBytes = bytes.slice(dataStart, dataEnd)
      let xmlBytes = entryBytes
      if (method === 8) {
        xmlBytes = (await decompressBytes(entryBytes, 'deflate-raw')) || entryBytes
      }
      const xml = new TextDecoder('utf-8', { fatal: false }).decode(xmlBytes)
      try {
        const doc = new DOMParser().parseFromString(xml, 'application/xml')
        const pNodes = Array.from(doc.getElementsByTagNameNS('*', 'p'))
        const lines = pNodes
          .map((p) => {
            const tNodes = Array.from(p.getElementsByTagNameNS('*', 't'))
            return tNodes.map(t => t.textContent || '').join('').trim()
          })
          .filter(Boolean)
        if (lines.length > 0) return lines.join('\n').trim()
      } catch {
        // Fallback to strict <w:t> regex below
      }

      const paragraphs = xml.split('</w:p>').map((p) => {
        const texts = [...p.matchAll(/<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>/g)].map(m => m[1])
        return texts.join('').replace(/<[^>]+>/g, ' ').trim()
      }).filter(Boolean)
      return paragraphs.join('\n').trim()
    }

    if (compSize === 0) break
    offset = dataEnd
  }

  return ''
}

export async function readUploadedStudyFile(file) {
  const name = file.name || 'Uploaded File'
  const lower = name.toLowerCase()

  if (file.type.startsWith('image/') || /\.(png|jpe?g|webp|gif|bmp)$/.test(lower)) {
    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result || ''))
      reader.onerror = reject
      reader.readAsDataURL(file)
    })
    const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] : ''
    return {
      title: name,
      fileType: 'image',
      mimeType: file.type || 'image/png',
      previewUrl: dataUrl,
      imageBase64: base64,
      content: ''
    }
  }

  if (lower.endsWith('.pdf') || file.type === 'application/pdf') {
    const buf = await file.arrayBuffer()
    const extracted = await extractPdfText(buf)
    return {
      title: name,
      fileType: 'pdf',
      content: extracted || '',
      emptyNotice: extracted ? '' : 'This PDF looks scanned or image-only. Paste key text below or upload a screenshot/photo of the page.'
    }
  }

  if (lower.endsWith('.docx')) {
    const buf = await file.arrayBuffer()
    const extracted = await extractDocxText(buf)
    return {
      title: name,
      fileType: 'doc',
      content: extracted || '',
      emptyNotice: extracted ? '' : 'Could not extract text from this DOCX file. Try pasting the text directly.'
    }
  }

  if (lower.endsWith('.doc')) {
    const buf = await file.arrayBuffer()
    const raw = new TextDecoder('latin1').decode(new Uint8Array(buf))
    const runs = raw.match(/[A-Za-z0-9 ,.;:!?'"()\-/\n]{12,}/g) || []
    const extracted = runs.join(' ').replace(/\s+/g, ' ').trim()
    return {
      title: name,
      fileType: 'doc',
      content: extracted,
      emptyNotice: extracted ? '' : 'Legacy .doc binary format could not be read cleanly. Please save as .docx/.pdf or paste text.'
    }
  }

  // TXT, MD, CSV, JSON, code files
  const text = await file.text()
  return {
    title: name,
    fileType: 'text',
    content: text.trim()
  }
}
