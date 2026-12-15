import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../auth'
import {
  observarPedido, mudarStatus, definirArte, marcarMural, adicionarNota, editarPedido, excluirPedido, nomeStatus,
} from '../data'
import { STATUS, STATUS_POR_ID, proximoStatus, statusAnterior, podeProduzir } from '../constants'
import { dataHora, dataInput, linkWhatsApp, tamanhoMB } from '../util'
import CamposPedido, { validar, limpar } from '../components/CamposPedido'
import { atrasado } from '../components/CartaoPedido'
import Icon from '../components/Icon'
import { ModalArte, BotoesArte } from '../components/Arte'

function textoEvento(h) {
  switch (h.acao) {
    case 'criado': return 'registrou o pedido'
    case 'status': return <>moveu para <strong>{nomeStatus(h.status)}</strong></>
    case 'mural_feito': return <>marcou o <strong>Mural</strong> como colocado no memorial</>
    case 'mural_desfeito': return <>desmarcou o <strong>Mural</strong></>
    case 'editado': return 'editou os dados do pedido'
    case 'nota': return 'anotou'
    case 'arte': return <>anexou o link da <strong>arte final</strong></>
    default: return h.acao
  }
}

export default function Pedido() {
  const { id } = useParams()
  const nav = useNavigate()
  const { perfil } = useAuth()
  const producao = podeProduzir(perfil)
  const [p, setP] = useState(undefined)
  const [falha, setFalha] = useState(null)
  const [ocupado, setOcupado] = useState(false)
  const [nota, setNota] = useState('')
  const [edicao, setEdicao] = useState(null)
  const [errosEdicao, setErrosEdicao] = useState({})
  const [modalArte, setModalArte] = useState(null) // 'mover' | 'trocar'

  useEffect(() => observarPedido(id, setP, () => setP(null)), [id])

  if (p === undefined) return <div className="centro"><span className="spinner" /></div>
  if (p === null) {
    return (
      <div className="vazio">
        <h2>Pedido não encontrado</h2>
        <p className="muted">Ele pode ter sido excluído ou você não tem acesso a ele.</p>
        <Link to="/" className="btn btn-ghost">Voltar aos pedidos</Link>
      </div>
    )
  }

  const atual = STATUS_POR_ID[p.status]
  const prox = proximoStatus(p.status)
  const ant = statusAnterior(p.status)
  const podeEditar = producao || (p.criadoPor?.uid === perfil.uid && p.status === 'recebido')
  const zap = linkWhatsApp(p.tutor?.telefone)
  const historico = [...(p.historico || [])].reverse()

  async function acao(fn) {
    setFalha(null); setOcupado(true)
    try { await fn() } catch (e) { console.error(e); setFalha('Não foi possível salvar. Tente de novo.') }
    setOcupado(false)
  }

  async function salvarEdicao(e) {
    e.preventDefault()
    const errs = validar(edicao)
    setErrosEdicao(errs)
    if (Object.keys(errs).length) return
    await acao(() => editarPedido(p, limpar(edicao), perfil))
    setEdicao(null)
  }

  async function excluir() {
    if (!window.confirm(`Excluir o pedido ${p.codigo} e as fotos dele? Isso não pode ser desfeito.`)) return
    await acao(() => excluirPedido(p))
    nav('/')
  }

  const especie = p.pet?.especie === 'Outro' ? p.pet?.especieOutro || 'Outro' : p.pet?.especie

  return (
    <div className="pedido">
      <button className="voltar" onClick={() => nav('/')}><Icon n="back" /> Pedidos</button>

      <div className="pedido-topo">
        <div>
          <span className="codigo">{p.codigo}</span>
          <h1>{p.pet?.nome}</h1>
          <p className="muted">
            {especie} · registrado por {p.criadoPor?.nome} em {dataHora(p.criadoEm)}
          </p>
        </div>
        <span className={`status status-grande st-${p.status}`}>{atual?.nome}</span>
      </div>

      {falha && <p className="alerta erro">{falha}</p>}

      <section className="painel-card etapas-card">
        <ol className="etapas">
          {STATUS.map((s, i) => {
            const feito = i <= atual.ordem
            const quando = s.id === 'recebido' ? p.criadoEm : p.datas?.[s.id]
            return (
              <li key={s.id} className={`${feito ? 'feito' : ''} ${i === atual.ordem ? 'atual' : ''}`}>
                <span className="etapa-bola">{feito ? <Icon n="check" size={14} /> : i + 1}</span>
                <strong>{s.nome}</strong>
                <small>{feito && quando ? dataHora(quando) : s.descricao}</small>
              </li>
            )
          })}
        </ol>
        {producao && (
          <div className="etapas-acoes">
            {ant && (
              <button className="btn btn-ghost btn-sm" disabled={ocupado} onClick={() => acao(() => mudarStatus(p, ant.id, perfil))}>
                <Icon n="undo" size={16} /> Voltar para {ant.nome}
              </button>
            )}
            {prox && (
              <button className="btn btn-primary" disabled={ocupado}
                onClick={() => (prox.id === 'pronto' ? setModalArte('mover') : acao(() => mudarStatus(p, prox.id, perfil)))}>
                Mover para {prox.nome} <Icon n="arrow" size={16} />
              </button>
            )}
          </div>
        )}
        {atrasado(p) && <p className="alerta aviso-txt">A entrega estava combinada para {dataInput(p.entregaPrevista)}.</p>}
      </section>

      {modalArte && (
        <ModalArte pedido={p}
          titulo={modalArte === 'mover' ? 'Arte final pronta?' : p.arteFinal ? 'Trocar link da arte final' : 'Anexar arte final'}
          textoBotao={modalArte === 'mover' ? 'Salvar e mover para Pronto' : 'Salvar link'}
          aoFechar={() => setModalArte(null)}
          aoConfirmar={async (link) => {
            if (modalArte === 'mover') await mudarStatus(p, 'pronto', perfil, link)
            else await definirArte(p, link, perfil)
            setModalArte(null)
          }} />
      )}

      {(p.arteFinal?.link || (producao && ['em_producao', 'pronto', 'entregue'].includes(p.status))) && (
        <section className={`painel-card arte-card ${p.arteFinal?.link ? 'tem' : ''}`}>
          <div className="arte-icone"><Icon n="file" size={24} /></div>
          <div className="arte-txt">
            <h2 className="card-titulo">Arte final</h2>
            {p.arteFinal?.link
              ? <p className="muted small">Anexada por {p.arteFinal.por?.nome} em {dataHora(p.arteFinal.em)}</p>
              : <p className="muted small">Cole o link do Drive quando a arte estiver pronta.</p>}
          </div>
          <div className="arte-acoes">
            <BotoesArte pedido={p} />
            {producao && (
              <button className="btn btn-ghost btn-sm" onClick={() => setModalArte('trocar')}>
                <Icon n={p.arteFinal?.link ? 'edit' : 'plus'} size={15} /> {p.arteFinal?.link ? 'Trocar link' : 'Anexar link'}
              </button>
            )}
          </div>
        </section>
      )}

      <div className="pedido-grade">
        <div className="pedido-col">
          <section className="painel-card">
            <h2 className="card-titulo">Fotos <span className="muted">({p.fotos?.length || 0})</span></h2>
            <ul className="galeria">
              {(p.fotos || []).map((f, i) => (
                <li key={f.caminho}>
                  <a href={f.url} target="_blank" rel="noreferrer" title="Abrir no tamanho original">
                    <img src={f.url} alt={`Foto ${i + 1} de ${p.pet?.nome}`} loading="lazy" />
                    {i === 0 && <span className="mini-tag">Principal</span>}
                  </a>
                  <a className="galeria-baixar" href={f.url} target="_blank" rel="noreferrer">
                    <Icon n="download" size={14} /> Original · {tamanhoMB(f.tamanho || 0)}
                  </a>
                </li>
              ))}
            </ul>
          </section>

          {p.produtos?.mural && (
            <section className={`painel-card mural-card ${p.muralNoMemorial ? 'ok' : ''}`}>
              <Icon n="polaroid" size={26} />
              <div>
                <h2 className="card-titulo">Mural</h2>
                <p className="muted small">A família escolheu a polaroid para o memorial da Interpet.</p>
              </div>
              {producao ? (
                <label className="marcar">
                  <input type="checkbox" checked={!!p.muralNoMemorial} disabled={ocupado}
                    onChange={(e) => acao(() => marcarMural(p, e.target.checked, perfil))} />
                  <span>Polaroid colocada no memorial</span>
                </label>
              ) : (
                <span className={`selo ${p.muralNoMemorial ? 'selo-ok' : 'selo-mural'}`}>{p.muralNoMemorial ? 'No memorial' : 'Pendente'}</span>
              )}
            </section>
          )}
        </div>

        <div className="pedido-col">
          {edicao ? (
            <form className="painel-card" onSubmit={salvarEdicao} noValidate>
              <h2 className="card-titulo">Editar dados</h2>
              <CamposPedido dados={edicao} setDados={setEdicao} erros={errosEdicao} />
              <div className="linha-acoes">
                <button type="button" className="btn btn-ghost" onClick={() => setEdicao(null)}>Cancelar</button>
                <button className="btn btn-primary" disabled={ocupado}>Salvar</button>
              </div>
            </form>
          ) : (
            <section className="painel-card">
              <div className="card-cab">
                <h2 className="card-titulo">Dados do pedido</h2>
                {podeEditar && (
                  <button className="btn btn-ghost btn-sm" onClick={() => setEdicao({
                    tutor: { nome: '', telefone: '', ...p.tutor }, pet: { especieOutro: '', ...p.pet },
                    produtos: { ...p.produtos }, entregaPrevista: p.entregaPrevista || '', observacoes: p.observacoes || '',
                  })}><Icon n="edit" size={15} /> Editar</button>
                )}
              </div>
              <dl className="dados">
                <dt>Tutor</dt><dd>{p.tutor?.nome || <span className="muted">Não informado</span>}</dd>
                <dt>WhatsApp</dt>
                <dd>{zap ? <a href={zap} target="_blank" rel="noreferrer" className="link-zap"><Icon n="phone" size={14} /> {p.tutor.telefone}</a> : (p.tutor?.telefone || <span className="muted">Não informado</span>)}</dd>
                <dt>Pet</dt><dd>{p.pet?.nome} · {especie}</dd>
                {p.pet?.nascimento && <><dt>Nascimento</dt><dd>{dataInput(p.pet.nascimento)}</dd></>}
                {p.pet?.partida && <><dt>Partida</dt><dd>{dataInput(p.pet.partida)}</dd></>}
                <dt>Produtos</dt><dd>Anjinho{p.produtos?.mural ? ' + Mural' : ''}</dd>
                <dt>Entrega</dt><dd>{p.entregaPrevista ? dataInput(p.entregaPrevista) : <span className="muted">Não combinada</span>}</dd>
              </dl>
              {p.observacoes && (
                <div className="obs">
                  <strong>Observações</strong>
                  <p>{p.observacoes}</p>
                </div>
              )}
            </section>
          )}

          <section className="painel-card">
            <h2 className="card-titulo">Histórico</h2>
            {producao && (
              <form className="nota" onSubmit={async (e) => {
                e.preventDefault()
                if (!nota.trim()) return
                await acao(() => adicionarNota(p, nota, perfil))
                setNota('')
              }}>
                <input placeholder="Anotar algo (ex.: família pediu fundo azul)" value={nota} onChange={(e) => setNota(e.target.value)} />
                <button className="btn btn-ghost btn-sm" disabled={ocupado || !nota.trim()}><Icon n="note" size={15} /> Anotar</button>
              </form>
            )}
            <ul className="linha-tempo">
              {historico.map((h, i) => (
                <li key={i} className={h.acao === 'nota' ? 'eh-nota' : ''}>
                  <div><strong>{h.por?.nome}</strong> {textoEvento(h)}</div>
                  {h.texto && <p className="nota-txt">{h.texto}</p>}
                  <small className="muted">{dataHora(h.em)}</small>
                </li>
              ))}
            </ul>
          </section>

          {perfil.papel === 'admin' && (
            <button className="btn btn-perigo btn-sm" onClick={excluir} disabled={ocupado}><Icon n="trash" size={15} /> Excluir pedido</button>
          )}
        </div>
      </div>
    </div>
  )
}
