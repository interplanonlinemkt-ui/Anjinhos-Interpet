// Tutorial de boas-vindas. Abre sozinho a cada acesso até a pessoa marcar
// "Não mostrar novamente" no último passo. Os passos mudam conforme o papel.
import { useEffect, useRef, useState } from 'react'
import Icon from './Icon'
import { podeProduzir } from '../constants'

// Pequenas "amostras" da interface, para a pessoa reconhecer o botão na tela
const Amostra = {
  novo: <span className="btn btn-primary btn-sm tut-amostra"><Icon n="plus" size={15} /> Novo pedido</span>,
  mover: <span className="btn btn-ghost btn-sm tut-amostra">Mover para <strong>Em produção</strong> <Icon n="arrow" size={14} /></span>,
  etapas: (
    <span className="tut-etapas">
      <span className="status st-recebido">Recebido</span><Icon n="arrow" size={13} />
      <span className="status st-em_producao">Em produção</span><Icon n="arrow" size={13} />
      <span className="status st-pronto">Pronto</span><Icon n="arrow" size={13} />
      <span className="status st-entregue">Entregue</span>
    </span>
  ),
  arte: (
    <span className="tut-linha">
      <span className="btn btn-primary btn-sm tut-amostra"><Icon n="file" size={15} /> Abrir arte</span>
      <span className="btn btn-ghost btn-sm tut-amostra"><Icon n="download" size={15} /> Baixar PDF</span>
    </span>
  ),
  avisos: (
    <span className="tut-linha">
      <span className="btn btn-ghost btn-sm tut-amostra"><Icon n="bell" size={15} /> Ativar avisos</span>
      <span className="icon-btn som-on tut-amostra"><Icon n="som" /></span>
    </span>
  ),
  mural: (
    <span className="tut-linha">
      <span className="selo selo-mural"><Icon n="polaroid" size={13} /> Mural pendente</span>
      <Icon n="arrow" size={13} />
      <span className="selo selo-ok"><Icon n="check" size={13} /> Mural no memorial</span>
    </span>
  ),
}

function passosVendedora(nome) {
  return [
    {
      icone: 'heart', titulo: `Bem-vinda, ${nome}!`,
      texto: 'Aqui você registra os pedidos de Anjinho e de Mural e acompanha cada um até a entrega. Leva um minuto para conhecer.',
    },
    {
      icone: 'plus', titulo: 'Registre um pedido', amostra: Amostra.novo,
      texto: 'Toque em "Novo pedido", envie as fotos do pet no tamanho original (até 6) e escreva o nome dele. Tutor, WhatsApp e observações são opcionais. Se a família escolheu o Mural, ligue a opção.',
    },
    {
      icone: 'board', titulo: 'Acompanhe o andamento', amostra: Amostra.etapas,
      texto: 'Seus pedidos aparecem em quatro etapas. Enquanto o pedido estiver em "Recebido", você ainda pode abrir e corrigir os dados.',
    },
    {
      icone: 'file', titulo: 'Arte pronta? Baixe por aqui', amostra: Amostra.arte,
      texto: 'Quando a produção termina, o pedido vai para "Pronto" e você recebe um aviso. Abra o pedido para ver ou baixar a arte final e mostrar para a família.',
    },
    {
      icone: 'bell', titulo: 'Não perca nenhum aviso', amostra: Amostra.avisos,
      texto: 'Clique em "Ativar avisos" para receber o alerta do navegador e deixe o som ligado no ícone de alto-falante. O "?" no topo abre este tutorial de novo quando quiser.',
    },
  ]
}

function passosProducao(nome, admin) {
  return [
    {
      icone: 'heart', titulo: `Bem-vindo(a), ${nome}!`,
      texto: 'Os pedidos de Anjinho chegam direto aqui, assim que a vendedora registra. Vamos ver o caminho de um pedido.',
    },
    {
      icone: 'bell', titulo: 'Pedido novo chega com aviso', amostra: Amostra.avisos,
      texto: 'Um aviso aparece na tela com um som. Ative os avisos do navegador e deixe o som ligado. A aba do navegador mostra quantos pedidos aguardam, por exemplo "(3) Anjinho".',
    },
    {
      icone: 'board', titulo: 'Mova o pedido pelas etapas', amostra: Amostra.mover,
      texto: 'Use o botão no rodapé do cartão para passar à próxima etapa. Moveu errado? Abra o pedido e use "Voltar para…".',
    },
    {
      icone: 'file', titulo: 'Anexe a arte ao finalizar', amostra: Amostra.arte,
      texto: 'Ao mover para "Pronto", cole o link do Google Drive do PDF da arte final, com o arquivo compartilhado como "Qualquer pessoa com o link". A vendedora recebe um aviso e baixa por ali.',
    },
    {
      icone: 'polaroid', titulo: 'Cuide do Mural', amostra: Amostra.mural,
      texto: 'Pedidos com Mural mostram o selo "Mural pendente". Quando a polaroid estiver no memorial, abra o pedido e marque a caixa. O filtro "Mural pendente" mostra o que falta.',
    },
    {
      icone: 'note', titulo: 'Tudo fica registrado',
      texto: `Cada mudança entra no histórico do pedido, com nome e horário. Use "Anotar" para registrar combinados com a família.${admin ? ' No menu "Equipe" você define quem é vendedora, produção ou administrador.' : ''} O "?" no topo abre este tutorial de novo.`,
    },
  ]
}

export default function Tutorial({ perfil, aoFechar }) {
  const primeiroNome = (perfil.nome || '').split(' ')[0]
  const passos = podeProduzir(perfil)
    ? passosProducao(primeiroNome, perfil.papel === 'admin')
    : passosVendedora(primeiroNome)
  const [i, setI] = useState(0)
  const [naoMostrar, setNaoMostrar] = useState(!!perfil.tutorialVisto)
  const caixa = useRef()
  const ultimo = i === passos.length - 1
  const p = passos[i]

  const fechar = () => aoFechar(naoMostrar)

  useEffect(() => {
    caixa.current?.focus()
    const teclas = (e) => {
      if (e.key === 'Escape') fechar()
      if (e.key === 'ArrowRight') setI((n) => Math.min(n + 1, passos.length - 1))
      if (e.key === 'ArrowLeft') setI((n) => Math.max(n - 1, 0))
    }
    window.addEventListener('keydown', teclas)
    return () => window.removeEventListener('keydown', teclas)
  }) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="modal-fundo" onMouseDown={(e) => e.target === e.currentTarget && fechar()}>
      <div className="modal tutorial" role="dialog" aria-modal="true" aria-labelledby="tut-titulo" tabIndex={-1} ref={caixa}>
        <button className="icon-btn tut-fechar" onClick={fechar} aria-label="Fechar tutorial"><Icon n="x" /></button>

        <span className="tut-contador">Passo {i + 1} de {passos.length}</span>
        <div className="tut-icone"><Icon n={p.icone} size={30} /></div>
        <h2 id="tut-titulo">{p.titulo}</h2>
        <p className="tut-texto">{p.texto}</p>
        {p.amostra && <div className="tut-amostras" aria-hidden="true">{p.amostra}</div>}

        <div className="tut-pontos" role="tablist" aria-label="Passos do tutorial">
          {passos.map((_, n) => (
            <button key={n} role="tab" aria-selected={n === i} aria-label={`Ir para o passo ${n + 1}`}
              className={n === i ? 'ativo' : ''} onClick={() => setI(n)} />
          ))}
        </div>

        {ultimo && (
          <label className="marcar tut-marcar">
            <input type="checkbox" checked={naoMostrar} onChange={(e) => setNaoMostrar(e.target.checked)} />
            <span>Não mostrar novamente</span>
          </label>
        )}

        <div className="linha-acoes tut-acoes">
          {i > 0
            ? <button className="btn btn-ghost" onClick={() => setI(i - 1)}><Icon n="back" size={16} /> Voltar</button>
            : <button className="btn btn-ghost" onClick={fechar}>Pular</button>}
          {ultimo
            ? <button className="btn btn-primary" onClick={fechar}>Começar a usar</button>
            : <button className="btn btn-primary" onClick={() => setI(i + 1)}>Próximo <Icon n="arrow" size={16} /></button>}
        </div>
      </div>
    </div>
  )
}
