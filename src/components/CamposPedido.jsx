// Campos de dados do pedido, usados no cadastro e na edição.
import { ESPECIES } from '../constants'
import { mascaraTelefone } from '../util'
import Icon from './Icon'

export const vazio = () => ({
  tutor: { nome: '', telefone: '' },
  pet: { nome: '', especie: 'Cachorro', especieOutro: '', nascimento: '', partida: '' },
  produtos: { anjinho: true, mural: false },
  entregaPrevista: '',
  observacoes: '',
})

export function validar(d) {
  const e = {}
  if (!d.tutor.nome.trim()) e.tutorNome = 'Informe o nome do tutor.'
  if (d.tutor.telefone.replace(/\D/g, '').length < 10) e.tutorTelefone = 'Informe o telefone com DDD.'
  if (!d.pet.nome.trim()) e.petNome = 'Informe o nome do pet.'
  if (d.pet.especie === 'Outro' && !d.pet.especieOutro.trim()) e.especieOutro = 'Qual é o animal?'
  return e
}

// Limpa espaços antes de gravar.
export const limpar = (d) => ({
  tutor: { nome: d.tutor.nome.trim(), telefone: d.tutor.telefone.trim() },
  pet: { ...d.pet, nome: d.pet.nome.trim(), especieOutro: d.pet.especie === 'Outro' ? d.pet.especieOutro.trim() : '' },
  produtos: { anjinho: true, mural: !!d.produtos.mural },
  entregaPrevista: d.entregaPrevista || '',
  observacoes: d.observacoes.trim(),
})

export default function CamposPedido({ dados, setDados, erros = {} }) {
  const set = (grupo, campo, valor) => setDados((d) => ({ ...d, [grupo]: { ...d[grupo], [campo]: valor } }))

  return (
    <>
      <fieldset className="bloco">
        <legend>Família</legend>
        <div className="grade-2">
          <label className={`campo ${erros.tutorNome ? 'com-erro' : ''}`}>
            <span>Nome do tutor *</span>
            <input value={dados.tutor.nome} onChange={(e) => set('tutor', 'nome', e.target.value)} autoComplete="off" />
            {erros.tutorNome && <small className="erro-txt">{erros.tutorNome}</small>}
          </label>
          <label className={`campo ${erros.tutorTelefone ? 'com-erro' : ''}`}>
            <span>WhatsApp do tutor *</span>
            <input inputMode="tel" placeholder="(18) 99999-9999" value={dados.tutor.telefone}
              onChange={(e) => set('tutor', 'telefone', mascaraTelefone(e.target.value))} />
            {erros.tutorTelefone && <small className="erro-txt">{erros.tutorTelefone}</small>}
          </label>
        </div>
      </fieldset>

      <fieldset className="bloco">
        <legend>Pet</legend>
        <div className="grade-2">
          <label className={`campo ${erros.petNome ? 'com-erro' : ''}`}>
            <span>Nome do pet *</span>
            <input value={dados.pet.nome} onChange={(e) => set('pet', 'nome', e.target.value)} autoComplete="off" />
            {erros.petNome && <small className="erro-txt">{erros.petNome}</small>}
          </label>
          <div className="campo">
            <span>Espécie *</span>
            <div className="chips" role="radiogroup" aria-label="Espécie">
              {ESPECIES.map((esp) => (
                <button type="button" key={esp} role="radio" aria-checked={dados.pet.especie === esp}
                  className={`chip ${dados.pet.especie === esp ? 'ativo' : ''}`} onClick={() => set('pet', 'especie', esp)}>
                  {esp}
                </button>
              ))}
            </div>
          </div>
          {dados.pet.especie === 'Outro' && (
            <label className={`campo ${erros.especieOutro ? 'com-erro' : ''}`}>
              <span>Qual animal? *</span>
              <input placeholder="Ex.: coelho, calopsita" value={dados.pet.especieOutro} onChange={(e) => set('pet', 'especieOutro', e.target.value)} />
              {erros.especieOutro && <small className="erro-txt">{erros.especieOutro}</small>}
            </label>
          )}
          <label className="campo">
            <span>Data de nascimento <em>(opcional)</em></span>
            <input type="date" value={dados.pet.nascimento} onChange={(e) => set('pet', 'nascimento', e.target.value)} />
          </label>
          <label className="campo">
            <span>Data da partida <em>(opcional)</em></span>
            <input type="date" value={dados.pet.partida} onChange={(e) => set('pet', 'partida', e.target.value)} />
          </label>
        </div>
      </fieldset>

      <fieldset className="bloco">
        <legend>Produtos</legend>
        <div className="produtos">
          <div className="produto fixo">
            <Icon n="heart" size={22} />
            <div><strong>Anjinho</strong><span className="muted small">Porta-retrato com a arte do pet · sempre incluso</span></div>
            <Icon n="check" size={18} className="produto-check" />
          </div>
          <button type="button" className={`produto ${dados.produtos.mural ? 'ativo' : ''}`} aria-pressed={dados.produtos.mural}
            onClick={() => set('produtos', 'mural', !dados.produtos.mural)}>
            <Icon n="polaroid" size={22} />
            <div><strong>Mural</strong><span className="muted small">Foto polaroid que fica no memorial da Interpet</span></div>
            <span className="interruptor" aria-hidden="true" />
          </button>
        </div>
      </fieldset>

      <fieldset className="bloco">
        <legend>Detalhes</legend>
        <div className="grade-2">
          <label className="campo">
            <span>Entrega combinada com a família <em>(opcional)</em></span>
            <input type="date" value={dados.entregaPrevista} onChange={(e) => setDados((d) => ({ ...d, entregaPrevista: e.target.value }))} />
          </label>
        </div>
        <label className="campo">
          <span>Observações para a produção <em>(opcional)</em></span>
          <textarea rows="4" placeholder="Pedidos da família: frase, cor de fundo, acessório, qual foto prefere…"
            value={dados.observacoes} onChange={(e) => setDados((d) => ({ ...d, observacoes: e.target.value }))} />
        </label>
      </fieldset>
    </>
  )
}
