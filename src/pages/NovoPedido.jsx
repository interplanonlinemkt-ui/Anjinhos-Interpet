import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth'
import { criarPedido } from '../data'
import { LIMITE_FOTOS, LIMITE_MB } from '../constants'
import { tamanhoMB } from '../util'
import CamposPedido, { vazio, validar, limpar } from '../components/CamposPedido'
import Icon from '../components/Icon'

const MIN_LADO = 1000 // abaixo disso a foto pode ficar pixelada na impressão

function medir(url) {
  return new Promise((res) => {
    const img = new Image()
    img.onload = () => res({ w: img.naturalWidth, h: img.naturalHeight })
    img.onerror = () => res(null)
    img.src = url
  })
}

export default function NovoPedido() {
  const { perfil } = useAuth()
  const nav = useNavigate()
  const [dados, setDados] = useState(vazio)
  const [fotos, setFotos] = useState([]) // { arquivo, url, w, h }
  const [erros, setErros] = useState({})
  const [arrastando, setArrastando] = useState(false)
  const [progresso, setProgresso] = useState(null)
  const [falha, setFalha] = useState(null)
  const [criado, setCriado] = useState(null)
  const [tentou, setTentou] = useState(false)
  const input = useRef()

  useEffect(() => () => fotos.forEach((f) => URL.revokeObjectURL(f.url)), []) // eslint-disable-line

  // Depois da primeira tentativa de envio, os erros somem conforme a pessoa corrige.
  useEffect(() => {
    if (!tentou) return
    setErros((e) => ({ ...validar(dados), ...(e.fotos && !fotos.length ? { fotos: e.fotos } : {}) }))
  }, [dados, fotos, tentou])

  async function adicionar(lista) {
    const avisos = []
    const novas = []
    for (const arquivo of Array.from(lista)) {
      if (!arquivo.type.startsWith('image/')) { avisos.push(`${arquivo.name} não é uma imagem.`); continue }
      if (arquivo.size > LIMITE_MB * 1048576) { avisos.push(`${arquivo.name} passa de ${LIMITE_MB} MB.`); continue }
      const url = URL.createObjectURL(arquivo)
      novas.push({ arquivo, url, ...(await medir(url)) })
    }
    setFotos((atual) => {
      const juntas = [...atual, ...novas]
      if (juntas.length > LIMITE_FOTOS) avisos.push(`Máximo de ${LIMITE_FOTOS} fotos por pedido.`)
      juntas.slice(LIMITE_FOTOS).forEach((f) => URL.revokeObjectURL(f.url))
      return juntas.slice(0, LIMITE_FOTOS)
    })
    setErros((e) => ({ ...e, fotos: avisos.join(' ') || undefined }))
  }

  const remover = (i) => setFotos((f) => { URL.revokeObjectURL(f[i].url); return f.filter((_, j) => j !== i) })
  const principal = (i) => setFotos((f) => [f[i], ...f.filter((_, j) => j !== i)])

  async function enviar(e) {
    e.preventDefault()
    setTentou(true)
    const errs = validar(dados)
    if (!fotos.length) errs.fotos = 'Envie pelo menos uma foto do pet.'
    setErros(errs)
    if (Object.keys(errs).length) {
      document.querySelector('.com-erro, .erro-txt')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    setFalha(null)
    setProgresso(0)
    try {
      const r = await criarPedido(limpar(dados), fotos.map((f) => f.arquivo), perfil, setProgresso)
      setCriado({ ...r, pet: dados.pet.nome })
    } catch (err) {
      console.error(err)
      setFalha('Não foi possível registrar o pedido. Confira a internet e tente de novo; os dados continuam preenchidos.')
    } finally {
      setProgresso(null)
    }
  }

  function outro() {
    fotos.forEach((f) => URL.revokeObjectURL(f.url))
    setFotos([]); setDados(vazio()); setErros({}); setTentou(false); setCriado(null)
    window.scrollTo(0, 0)
  }

  if (criado) {
    return (
      <div className="sucesso">
        <div className="sucesso-icone"><Icon n="check" size={34} /></div>
        <span className="eyebrow">Pedido registrado</span>
        <h1>ANJ-{String(criado.numero).padStart(4, '0')}</h1>
        <p className="muted">O Anjinho de <strong>{criado.pet}</strong> já está na fila da produção.</p>
        <div className="sucesso-acoes">
          <button className="btn btn-primary" onClick={outro}><Icon n="plus" /> Registrar outro</button>
          <Link className="btn btn-ghost" to={`/pedido/${criado.id}`}>Ver pedido</Link>
        </div>
      </div>
    )
  }

  const enviando = progresso !== null

  return (
    <form className="formulario" onSubmit={enviar} noValidate>
      <button type="button" className="voltar" onClick={() => nav(-1)}><Icon n="back" /> Voltar</button>
      <span className="eyebrow">Novo pedido</span>
      <h1>Anjinho</h1>
      <p className="muted">Preencha com a família. A produção recebe o pedido assim que você enviar.</p>

      <fieldset className="bloco">
        <legend>Fotos do pet *</legend>
        <div
          className={`soltar ${arrastando ? 'arrastando' : ''} ${erros.fotos && !fotos.length ? 'com-erro' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setArrastando(true) }}
          onDragLeave={() => setArrastando(false)}
          onDrop={(e) => { e.preventDefault(); setArrastando(false); adicionar(e.dataTransfer.files) }}
          onClick={() => input.current.click()}
          role="button" tabIndex={0}
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && input.current.click()}
        >
          <Icon n="image" size={28} />
          <strong>Toque para escolher ou arraste as fotos</strong>
          <span className="muted small">Até {LIMITE_FOTOS} fotos, {LIMITE_MB} MB cada. Mande no tamanho original, sem print de WhatsApp.</span>
          <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => { adicionar(e.target.files); e.target.value = '' }} />
        </div>
        {erros.fotos && <small className="erro-txt">{erros.fotos}</small>}
        {!!fotos.length && (
          <ul className="miniaturas">
            {fotos.map((f, i) => {
              const baixa = f.w && Math.max(f.w, f.h) < MIN_LADO
              return (
                <li key={f.url} className={i === 0 ? 'principal' : ''}>
                  <img src={f.url} alt={`Foto ${i + 1}`} />
                  {i === 0 ? <span className="mini-tag">Principal</span>
                    : <button type="button" className="mini-tag mini-tag-btn" onClick={() => principal(i)}>Usar como principal</button>}
                  <button type="button" className="mini-x" onClick={() => remover(i)} aria-label={`Remover foto ${i + 1}`}><Icon n="x" size={14} /></button>
                  <span className={`mini-info ${baixa ? 'baixa' : ''}`}>
                    {f.w ? `${f.w}×${f.h}` : ''} · {tamanhoMB(f.arquivo.size)}{baixa ? ' · resolução baixa' : ''}
                  </span>
                </li>
              )
            })}
          </ul>
        )}
      </fieldset>

      <CamposPedido dados={dados} setDados={setDados} erros={erros} />

      {falha && <p className="alerta erro">{falha}</p>}

      <div className="rodape-form">
        {enviando && (
          <div className="progresso" aria-label="Enviando fotos">
            <div style={{ width: `${progresso}%` }} />
            <span>{progresso < 100 ? `Enviando fotos… ${progresso}%` : 'Registrando pedido…'}</span>
          </div>
        )}
        <button className="btn btn-primary btn-grande" disabled={enviando}>
          {enviando ? 'Enviando…' : 'Enviar para a produção'}
        </button>
      </div>
    </form>
  )
}
