import { useEffect, useRef, useState } from 'react'
import { infoDrive } from '../util'
import Icon from './Icon'

// Janela que pede o link do Drive da arte final.
export function ModalArte({ pedido, titulo, textoBotao, aoConfirmar, aoFechar }) {
  const [link, setLink] = useState(pedido.arteFinal?.link || '')
  const [erro, setErro] = useState(null)
  const [salvando, setSalvando] = useState(false)
  const campo = useRef()
  const info = infoDrive(link)

  useEffect(() => {
    campo.current?.focus()
    const esc = (e) => e.key === 'Escape' && aoFechar()
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [aoFechar])

  async function confirmar(e) {
    e.preventDefault()
    if (!info.valido) return setErro('Cole o link completo, começando com https://')
    setSalvando(true)
    try { await aoConfirmar(link.trim()) } catch { setErro('Não foi possível salvar. Tente de novo.'); setSalvando(false) }
  }

  return (
    <div className="modal-fundo" onMouseDown={(e) => e.target === e.currentTarget && aoFechar()}>
      <form className="modal" onSubmit={confirmar} role="dialog" aria-modal="true" aria-labelledby="modal-arte-titulo">
        <div className="modal-icone"><Icon n="file" size={24} /></div>
        <h2 id="modal-arte-titulo">{titulo}</h2>
        <p className="muted small">
          {pedido.codigo} · <strong>{pedido.pet?.nome}</strong>. A vendedora vai poder abrir e baixar a arte por aqui.
        </p>
        <label className="campo">
          <span>Link do Google Drive da arte final (PDF)</span>
          <input ref={campo} type="url" inputMode="url" placeholder="https://drive.google.com/file/d/…"
            value={link} onChange={(e) => { setLink(e.target.value); setErro(null) }} />
        </label>
        {erro && <small className="erro-txt">{erro}</small>}
        {info.valido && info.ehPasta && <p className="dica alerta-leve">É um link de pasta. Funciona, mas a vendedora não terá o botão de download direto. Se puder, prefira o link do arquivo.</p>}
        {info.valido && !info.ehDrive && <p className="dica alerta-leve">Esse link não é do Google Drive. Vai abrir normalmente, só sem o botão de download direto.</p>}
        <p className="dica">
          <Icon n="info" size={14} /> No Drive: <strong>Compartilhar → Acesso geral → Qualquer pessoa com o link</strong> (ou "Interpet", se todos usam a conta da empresa).
        </p>
        <div className="linha-acoes">
          <button type="button" className="btn btn-ghost" onClick={aoFechar}>Cancelar</button>
          <button className="btn btn-primary" disabled={salvando || !link.trim()}>{salvando ? 'Salvando…' : textoBotao}</button>
        </div>
      </form>
    </div>
  )
}

// Botões "Abrir" e "Baixar" da arte final.
export function BotoesArte({ pedido, pequeno }) {
  if (!pedido.arteFinal?.link) return null
  const info = infoDrive(pedido.arteFinal.link)
  const cls = `btn ${pequeno ? 'btn-sm' : ''}`
  return (
    <div className="botoes-arte">
      <a className={`${cls} btn-primary`} href={info.abrir} target="_blank" rel="noreferrer"><Icon n="file" size={15} /> Abrir arte</a>
      {info.baixar && <a className={`${cls} btn-ghost`} href={info.baixar} target="_blank" rel="noreferrer"><Icon n="download" size={15} /> Baixar PDF</a>}
    </div>
  )
}
