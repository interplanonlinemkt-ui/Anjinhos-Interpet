import { useEffect, useState } from 'react'
import { NavLink, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth'
import { PedidosProvider, usePedidos } from '../pedidos'
import { sair, marcarTutorial } from '../data'
import { PAPEIS } from '../constants'
import { asset } from '../util'
import Icon from './Icon'
import Tutorial from './Tutorial'
import { somLigado, definirSom, prepararSom, tocarAviso } from '../som'

function Avisos() {
  const { avisos, fecharAviso } = usePedidos()
  const nav = useNavigate()
  if (!avisos.length) return null
  return (
    <div className="avisos" role="status" aria-live="polite">
      {avisos.map((a) => (
        <div key={a.id} className="aviso">
          <Icon n="bell" />
          <button className="aviso-txt" onClick={() => { fecharAviso(a.id); nav(`/pedido/${a.id}`) }}>
            <strong>{a.titulo}</strong>
            <span>{a.texto}</span>
          </button>
          <button className="icon-btn" aria-label="Fechar aviso" onClick={() => fecharAviso(a.id)}><Icon n="x" size={16} /></button>
        </div>
      ))}
    </div>
  )
}

function BotaoSom() {
  const [ligado, setLigado] = useState(somLigado)
  useEffect(() => prepararSom(), [])
  function alternar() {
    const novo = !ligado
    setLigado(novo)
    definirSom(novo)
    if (novo) setTimeout(() => tocarAviso(true), 50) // toca uma vez para confirmar
  }
  return (
    <button className={`icon-btn ${ligado ? 'som-on' : ''}`} onClick={alternar}
      title={ligado ? 'Som dos avisos ligado (clique para desligar)' : 'Som dos avisos desligado (clique para ligar)'}
      aria-label={ligado ? 'Desligar som dos avisos' : 'Ligar som dos avisos'} aria-pressed={ligado}>
      <Icon n={ligado ? 'som' : 'mudo'} />
    </button>
  )
}

function SinoNotificacao() {
  const [perm, setPerm] = useState(typeof Notification !== 'undefined' ? Notification.permission : 'unsupported')
  if (perm === 'unsupported' || perm === 'granted') return null
  return (
    <button className="btn btn-ghost btn-sm" onClick={async () => setPerm(await Notification.requestPermission())}
      title="Receber um aviso do navegador sobre os pedidos">
      <Icon n="bell" size={16} /> <span className="hide-sm">Ativar avisos</span>
    </button>
  )
}

function Marca() {
  return (
    <>
      <img src={asset('logo-interpet.svg')} alt="Interpet" className="logo-interpet" width="134" height="42" />
      <img src={asset('icon-512.png')} alt="Interpet" className="logo-icone" width="36" height="36" />
    </>
  )
}

export default function Layout({ children }) {
  const { perfil, atualizarPerfil } = useAuth()
  // Abre sozinho a cada acesso, até a pessoa marcar "Não mostrar novamente"
  const [tutorial, setTutorial] = useState(() => !perfil.tutorialVisto)

  async function fecharTutorial(naoMostrar) {
    setTutorial(false)
    if (naoMostrar === !!perfil.tutorialVisto) return
    atualizarPerfil({ tutorialVisto: naoMostrar })
    try { await marcarTutorial(perfil.uid, naoMostrar) } catch (e) { console.error(e) }
  }

  return (
    <PedidosProvider>
      <header className="topo">
        <div className="topo-in">
          <Link to="/" className="marca" aria-label="Anjinho Interpet, início">
            <Marca />
            <span className="marca-sep" aria-hidden="true" />
            <span><strong>Anjinho</strong><small>Pedidos</small></span>
          </Link>
          <nav className="menu">
            <NavLink to="/" end><Icon n="board" size={16} /> <span>Pedidos</span></NavLink>
            <NavLink to="/novo"><Icon n="plus" size={16} /> <span>Novo pedido</span></NavLink>
            {perfil.papel === 'admin' && <NavLink to="/equipe"><Icon n="users" size={16} /> <span>Equipe</span></NavLink>}
          </nav>
          <div className="usuario">
            <SinoNotificacao />
            <BotaoSom />
            <button className="icon-btn" onClick={() => setTutorial(true)} title="Como usar o sistema" aria-label="Abrir tutorial"><Icon n="ajuda" /></button>
            <div className="usuario-nome hide-sm">
              <strong>{perfil.nome}</strong>
              <small>{PAPEIS[perfil.papel]?.nome}</small>
            </div>
            <button className="icon-btn" onClick={sair} title="Sair" aria-label="Sair"><Icon n="logout" /></button>
          </div>
        </div>
      </header>
      <main className="conteudo">{children}</main>
      <Avisos />
      {tutorial && <Tutorial perfil={perfil} aoFechar={fecharTutorial} />}
    </PedidosProvider>
  )
}
