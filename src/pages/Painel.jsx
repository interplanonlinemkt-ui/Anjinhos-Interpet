import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth'
import { usePedidos } from '../pedidos'
import { mudarStatus } from '../data'
import { STATUS, STATUS_POR_ID, podeProduzir } from '../constants'
import { normalizar, diasDesde, dataHora } from '../util'
import CartaoPedido, { SeloMural, atrasado } from '../components/CartaoPedido'
import Icon from '../components/Icon'
import { ModalArte } from '../components/Arte'

const DIAS_ENTREGUES = 30

function lerPreferencia(chave, padrao) {
  try { return localStorage.getItem(chave) || padrao } catch { return padrao }
}
function salvarPreferencia(chave, valor) {
  try { localStorage.setItem(chave, valor) } catch { /* sem armazenamento */ }
}

export default function Painel() {
  const { perfil } = useAuth()
  const { pedidos, erro } = usePedidos()
  const producao = podeProduzir(perfil)
  const [busca, setBusca] = useState('')
  const [filtro, setFiltro] = useState('todos')
  const [visao, setVisao] = useState(() => lerPreferencia('anjinho-visao', 'quadro'))
  const [todosEntregues, setTodosEntregues] = useState(false)
  const [falha, setFalha] = useState(null)
  const [pedindoArte, setPedindoArte] = useState(null)

  const trocarVisao = (v) => { setVisao(v); salvarPreferencia('anjinho-visao', v) }

  const filtrados = useMemo(() => {
    if (!pedidos) return []
    const b = normalizar(busca.trim())
    return pedidos.filter((p) => {
      if (b) {
        const alvo = normalizar([p.codigo, p.pet?.nome, p.tutor?.nome, p.tutor?.telefone, p.criadoPor?.nome].join(' '))
        if (!alvo.includes(b)) return false
      }
      if (filtro === 'mural' && !(p.produtos?.mural && !p.muralNoMemorial)) return false
      if (filtro === 'atrasados' && !atrasado(p)) return false
      return true
    })
  }, [pedidos, busca, filtro])

  const contagem = useMemo(() => {
    const c = { recebido: 0, em_producao: 0, pronto: 0, entregue: 0, mural: 0, atrasados: 0 }
    ;(pedidos || []).forEach((p) => {
      c[p.status]++
      if (p.produtos?.mural && !p.muralNoMemorial) c.mural++
      if (atrasado(p)) c.atrasados++
    })
    return c
  }, [pedidos])

  async function avancar(p, novo) {
    if (novo === 'pronto') return setPedindoArte(p) // pede o link da arte final antes
    setFalha(null)
    try { await mudarStatus(p, novo, perfil) } catch (e) { console.error(e); setFalha('Não foi possível mudar o status. Tente de novo.') }
  }

  if (erro) return <p className="alerta erro">{erro}</p>
  if (!pedidos) return <div className="centro"><span className="spinner" /></div>

  const visiveisColuna = (status) => filtrados.filter((p) =>
    p.status === status && (status !== 'entregue' || todosEntregues || busca || diasDesde(p.datas?.entregue || p.atualizadoEm) <= DIAS_ENTREGUES))

  return (
    <div className="painel">
      <div className="painel-topo">
        <div>
          <span className="eyebrow">{producao ? 'Produção' : 'Meus pedidos'}</span>
          <h1>{producao ? 'Pedidos de Anjinho' : `Olá, ${perfil.nome.split(' ')[0]}`}</h1>
        </div>
        <Link to="/novo" className="btn btn-primary"><Icon n="plus" /> Novo pedido</Link>
      </div>

      <div className="resumo">
        {STATUS.slice(0, 3).map((s) => (
          <div key={s.id} className={`resumo-item st-${s.id}`}>
            <strong>{contagem[s.id]}</strong><span>{s.id === 'recebido' ? 'Aguardando produção' : s.nome}</span>
          </div>
        ))}
        <button className={`resumo-item st-mural ${filtro === 'mural' ? 'ativo' : ''}`} onClick={() => setFiltro(filtro === 'mural' ? 'todos' : 'mural')}>
          <strong>{contagem.mural}</strong><span>Murais pendentes</span>
        </button>
      </div>

      <div className="barra">
        <label className="busca">
          <Icon n="search" />
          <input type="search" placeholder="Buscar pet, tutor ou código" value={busca} onChange={(e) => setBusca(e.target.value)} />
        </label>
        <div className="segmentado" role="group" aria-label="Filtro">
          <button className={filtro === 'todos' ? 'ativo' : ''} onClick={() => setFiltro('todos')}>Todos</button>
          <button className={filtro === 'mural' ? 'ativo' : ''} onClick={() => setFiltro('mural')}>Mural pendente</button>
          <button className={filtro === 'atrasados' ? 'ativo' : ''} onClick={() => setFiltro('atrasados')}>
            Atrasados{contagem.atrasados ? ` (${contagem.atrasados})` : ''}
          </button>
        </div>
        <div className="segmentado" role="group" aria-label="Visualização">
          <button className={visao === 'quadro' ? 'ativo' : ''} onClick={() => trocarVisao('quadro')} title="Quadro"><Icon n="board" size={16} /></button>
          <button className={visao === 'lista' ? 'ativo' : ''} onClick={() => trocarVisao('lista')} title="Lista"><Icon n="list" size={16} /></button>
        </div>
      </div>

      {falha && <p className="alerta erro">{falha}</p>}
      {pedindoArte && (
        <ModalArte pedido={pedindoArte} titulo="Arte final pronta?" textoBotao="Salvar e mover para Pronto"
          aoFechar={() => setPedindoArte(null)}
          aoConfirmar={async (link) => { await mudarStatus(pedindoArte, 'pronto', perfil, link); setPedindoArte(null) }} />
      )}

      {pedidos.length === 0 ? (
        <div className="vazio">
          <Icon n="heart" size={32} />
          <h2>Nenhum pedido ainda</h2>
          <p className="muted">Quando uma vendedora registrar um Anjinho, ele aparece aqui na hora.</p>
          <Link to="/novo" className="btn btn-primary">Registrar o primeiro</Link>
        </div>
      ) : visao === 'quadro' ? (
        <div className="quadro">
          {STATUS.map((s) => {
            const itens = visiveisColuna(s.id)
            return (
              <section key={s.id} className={`coluna st-${s.id}`}>
                <header>
                  <span className="ponto" />
                  <h2>{s.nome}</h2>
                  <span className="qtd">{itens.length}</span>
                </header>
                <div className="coluna-itens">
                  {itens.map((p) => <CartaoPedido key={p.id} pedido={p} aoAvancar={producao ? avancar : null} />)}
                  {!itens.length && <p className="coluna-vazia">Nada por aqui</p>}
                  {s.id === 'entregue' && !todosEntregues && !busca && contagem.entregue > itens.length && (
                    <button className="link" onClick={() => setTodosEntregues(true)}>
                      Ver todos os {contagem.entregue} entregues
                    </button>
                  )}
                </div>
              </section>
            )
          })}
        </div>
      ) : (
        <div className="tabela-wrap">
          <table className="tabela">
            <thead>
              <tr><th>Pedido</th><th>Pet</th><th>Tutor</th><th>Status</th><th>Mural</th><th>Arte</th><th>Vendedora</th><th>Registrado</th></tr>
            </thead>
            <tbody>
              {filtrados.map((p) => (
                <tr key={p.id}>
                  <td><Link to={`/pedido/${p.id}`} className="codigo">{p.codigo}</Link></td>
                  <td><Link to={`/pedido/${p.id}`}><strong>{p.pet?.nome}</strong></Link></td>
                  <td>{p.tutor?.nome || <span className="muted">—</span>}</td>
                  <td><span className={`status st-${p.status}`}>{STATUS_POR_ID[p.status]?.nome}</span>{atrasado(p) && <span className="selo selo-alerta">Atrasado</span>}</td>
                  <td>{p.produtos?.mural ? <SeloMural pedido={p} /> : <span className="muted">—</span>}</td>
                  <td>{p.arteFinal?.link ? <a className="link-arte" href={p.arteFinal.link} target="_blank" rel="noreferrer"><Icon n="file" size={14} /> Abrir</a> : <span className="muted">—</span>}</td>
                  <td>{p.criadoPor?.nome}</td>
                  <td className="muted small">{dataHora(p.criadoEm)}</td>
                </tr>
              ))}
              {!filtrados.length && <tr><td colSpan="8" className="muted centro-txt">Nenhum pedido com esse filtro.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
