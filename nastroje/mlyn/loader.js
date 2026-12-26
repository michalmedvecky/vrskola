// The same viewer runs from the single offline HTML and the school's static server.
;(async function openMill() {
  const block = document.getElementById('data')
  const {viewer, parts, entries, data} = JSON.parse(block.textContent)
  const status = document.querySelector('#loading p')
  const buffers = new Array(parts.length)
  const total = parts.reduce((sum, p) => sum + p.size, 0)
  let next = 0, loaded = 0
  async function fetchPart({name, size}) {
    for (let attempt=0;;attempt++) {
      try {
        const response = await fetch(name, {cache: attempt ? 'reload' : 'default'})
        if (!response.ok) throw Error(name+' / HTTP '+response.status)
        const bytes = await response.arrayBuffer()
        if (bytes.byteLength !== size) throw Error('Neúplný soubor '+name)
        return bytes
      } catch (e) {
        if (attempt === 2) throw e
        await new Promise(resolve => setTimeout(resolve, (attempt+1)*600))
      }
    }
  }
  async function download() {
    while (next < parts.length) {
      const i = next++
      buffers[i] = await fetchPart(parts[i])
      loaded += buffers[i].byteLength
      status.textContent = 'Načítám mlýn · '+Math.floor(loaded/total*100)+' %'
    }
  }
  try {
    await Promise.all(Array.from({length: 5}, download))
    status.textContent = 'Připravuji světlo a stroje…'
    const payload = new Blob(buffers)
    buffers.length = 0
    // Keep the large compressed GLB binary. Only small inline media need data URIs.
    for (const {key, index, prefix, offset, size} of entries) {
      const blob = payload.slice(offset,offset+size)
      if (key === 'model') {
        data.model = new Uint8Array(await blob.arrayBuffer())
        continue
      }
      const value = await new Promise((resolve,reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(prefix + reader.result.split(',')[1])
        reader.onerror = () => reject(reader.error)
        reader.readAsDataURL(blob)
      })
      if (index == null) data[key] = value
      else data[key][index] = value
    }
    block.mill = data
    const script = document.createElement('script')
    script.src = viewer
    script.onerror = () => {status.textContent = 'Prohlížeč nenačetl 3D scénu. Obnovte stránku.'}
    document.body.appendChild(script)
  } catch (error) {
    await new Promise(resolve => setTimeout(resolve, 0))
    next = parts.length
    status.replaceWith(Object.assign(document.createElement('p'), {
      textContent: 'Mlýn se nepodařilo načíst. Zkontrolujte připojení a obnovte stránku.'
    }))
    console.error(error)
  }
})()
