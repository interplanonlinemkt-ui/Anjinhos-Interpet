// Sinal sonoro dos avisos ("plim" de duas notas), gerado pelo navegador.
// Não precisa de arquivo de áudio.
//
// Os navegadores só liberam som depois que a pessoa interage com a página
// (um clique ou uma tecla). Por isso o áudio é "destravado" no primeiro clique.

const CHAVE = 'anjinho-som'
let ctx = null

export function somLigado() {
  try { return localStorage.getItem(CHAVE) !== 'off' } catch { return true }
}

export function definirSom(ligado) {
  try { localStorage.setItem(CHAVE, ligado ? 'on' : 'off') } catch { /* sem armazenamento */ }
}

function contexto() {
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return null
  if (!ctx) ctx = new AC()
  if (ctx.state === 'suspended') ctx.resume().catch(() => {})
  return ctx
}

// Destrava o áudio na primeira interação com a página.
export function prepararSom() {
  const destravar = () => {
    contexto()
    window.removeEventListener('pointerdown', destravar)
    window.removeEventListener('keydown', destravar)
  }
  window.addEventListener('pointerdown', destravar)
  window.addEventListener('keydown', destravar)
}

function nota(ac, freq, inicio, duracao, volume) {
  const osc = ac.createOscillator()
  const ganho = ac.createGain()
  osc.type = 'sine'
  osc.frequency.value = freq
  ganho.gain.setValueAtTime(0, inicio)
  ganho.gain.linearRampToValueAtTime(volume, inicio + 0.015)
  ganho.gain.exponentialRampToValueAtTime(0.0001, inicio + duracao)
  osc.connect(ganho).connect(ac.destination)
  osc.start(inicio)
  osc.stop(inicio + duracao + 0.05)
}

// força = true toca mesmo com o som desligado (usado no botão de teste)
export function tocarAviso(forca = false) {
  if (!forca && !somLigado()) return
  const ac = contexto()
  if (!ac || ac.state !== 'running') return
  const t = ac.currentTime + 0.02
  nota(ac, 880, t, 0.35, 0.18)          // lá
  nota(ac, 1318.5, t + 0.13, 0.55, 0.16) // mi, uma quinta acima
}
