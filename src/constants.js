// Etapas do pedido, na ordem em que acontecem.
export const STATUS = [
  { id: 'recebido', nome: 'Recebido', descricao: 'Pedido registrado pela vendedora' },
  { id: 'em_producao', nome: 'Em produção', descricao: 'Arte do Anjinho sendo feita' },
  { id: 'pronto', nome: 'Pronto', descricao: 'Porta-retrato pronto para entregar' },
  { id: 'entregue', nome: 'Entregue', descricao: 'Entregue para a família' },
]

export const STATUS_POR_ID = Object.fromEntries(STATUS.map((s, i) => [s.id, { ...s, ordem: i }]))

export const proximoStatus = (id) => STATUS[STATUS_POR_ID[id].ordem + 1] || null
export const statusAnterior = (id) => STATUS[STATUS_POR_ID[id].ordem - 1] || null

export const ESPECIES = ['Cachorro', 'Gato', 'Outro']

export const PAPEIS = {
  vendedora: { nome: 'Vendedora', descricao: 'Registra pedidos e acompanha os seus' },
  producao: { nome: 'Produção', descricao: 'Vê todos os pedidos e muda o status' },
  admin: { nome: 'Administrador', descricao: 'Tudo da produção, mais a gestão da equipe' },
}

export const podeProduzir = (perfil) => perfil?.papel === 'producao' || perfil?.papel === 'admin'

export const LIMITE_FOTOS = 6
export const LIMITE_MB = 15
