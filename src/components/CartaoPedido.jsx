import { Link } from 'react-router-dom'
import Icon from './Icon'
import { BotoesArte } from './Arte'
import { haQuanto, dataInput } from '../util'
import { proximoStatus } from '../constants'

export function SeloMural({ pedido }) {
  if (!pedido.produtos?.mural) return null
  return pedido.muralNoMemorial
    ? <span className="selo selo-ok"><Icon n="check" size={13} /> Mural no memorial</span>
    : <span className="selo selo-mural"><Icon n="polaroid" size={13} /> Mural pendente</span>
}

export function atrasado(p) {
  if (!p.entregaPrevista || p.status === 'entregue' || p.status === 'pronto') return false
  return new Date(p.entregaPrevista + 'T23:59:59') < new Date()
}

export default function CartaoPedido({ pedido: p, aoAvancar, compacto }) {
  const prox = proximoStatus(p.status)
  const foto = p.fotos?.[0]?.url
  return (
    <article className={`cartao ${atrasado(p) ? 'cartao-atrasado' : ''}`}>
      <Link to={`/pedido/${p.id}`} className="cartao-link">
        <div className="cartao-foto">
          {foto ? <img src={foto} alt={`Foto de ${p.pet?.nome}`} loading="lazy" /> : <Icon n="image" size={22} />}
        </div>
        <div className="cartao-info">
          <span className="codigo">{p.codigo}</span>
          <strong className="pet-nome">{p.pet?.nome}</strong>
          <span className="muted small">{[p.pet?.especie === 'Outro' ? p.pet?.especieOutro || 'Outro' : p.pet?.especie, p.tutor?.nome].filter(Boolean).join(' · ')}</span>
        </div>
      </Link>
      {!compacto && (
        <div className="cartao-rodape">
          <div className="selos">
            <SeloMural pedido={p} />
            {p.entregaPrevista && (
              <span className={`selo ${atrasado(p) ? 'selo-alerta' : ''}`}>Entrega {dataInput(p.entregaPrevista).slice(0, 5)}</span>
            )}
          </div>
          <span className="muted small" title={`Registrado por ${p.criadoPor?.nome}`}>{haQuanto(p.criadoEm)}</span>
        </div>
      )}
      {!compacto && (p.status === 'pronto' || p.status === 'entregue') && p.arteFinal?.link && (
        <div className="cartao-arte"><BotoesArte pedido={p} pequeno /></div>
      )}
      {aoAvancar && prox && (
        <button className="cartao-acao" onClick={() => aoAvancar(p, prox.id)}>
          Mover para <strong>{prox.nome}</strong> <Icon n="arrow" size={14} />
        </button>
      )}
    </article>
  )
}
