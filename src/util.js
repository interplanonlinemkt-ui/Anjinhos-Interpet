// Caminho de um arquivo da pasta public/, respeitando a subpasta do site
// (no GitHub Pages o site fica em /nome-do-repo/).
export const asset = (nome) => `${import.meta.env.BASE_URL}${nome}`

const toDate = (t) => (t?.toDate ? t.toDate() : t instanceof Date ? t : t ? new Date(t) : null)

export function dataHora(t) {
  const d = toDate(t)
  if (!d) return '—'
  return d.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' })
}

export function data(t) {
  const d = toDate(t)
  return d ? d.toLocaleDateString('pt-BR') : '—'
}

// "2026-12-07" (input date) → "07/12/2026"
export const dataInput = (s) => (s ? s.split('-').reverse().join('/') : '')

export function haQuanto(t) {
  const d = toDate(t)
  if (!d) return 'agora'
  const min = Math.round((Date.now() - d.getTime()) / 60000)
  if (min < 1) return 'agora'
  if (min < 60) return `há ${min} min`
  const h = Math.round(min / 60)
  if (h < 24) return `há ${h} h`
  const dias = Math.round(h / 24)
  return dias === 1 ? 'há 1 dia' : `há ${dias} dias`
}

export const diasDesde = (t) => {
  const d = toDate(t)
  return d ? Math.floor((Date.now() - d.getTime()) / 86400000) : 0
}

// (18) 99999-9999 enquanto digita
export function mascaraTelefone(v) {
  const n = v.replace(/\D/g, '').slice(0, 11)
  if (n.length <= 2) return n.length ? `(${n}` : ''
  if (n.length <= 6) return `(${n.slice(0, 2)}) ${n.slice(2)}`
  if (n.length <= 10) return `(${n.slice(0, 2)}) ${n.slice(2, 6)}-${n.slice(6)}`
  return `(${n.slice(0, 2)}) ${n.slice(2, 7)}-${n.slice(7)}`
}

export const linkWhatsApp = (tel) => {
  const n = (tel || '').replace(/\D/g, '')
  return n.length >= 10 ? `https://wa.me/55${n}` : null
}

export const tamanhoMB = (b) => `${(b / 1048576).toFixed(1).replace('.', ',')} MB`

export const normalizar = (s) => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

// Lê um link do Google Drive e monta o link de download direto (quando é um arquivo).
export function infoDrive(link) {
  const url = (link || '').trim()
  if (!/^https?:\/\//i.test(url)) return { valido: false }
  const ehDrive = /(drive|docs)\.google\.com/i.test(url)
  const ehPasta = /\/folders\//.test(url)
  const id = url.match(/\/d\/([\w-]{10,})/)?.[1] || url.match(/[?&]id=([\w-]{10,})/)?.[1] || null
  return {
    valido: true,
    ehDrive,
    ehPasta,
    abrir: url,
    baixar: ehDrive && id && !ehPasta ? `https://drive.google.com/uc?export=download&id=${id}` : null,
  }
}
