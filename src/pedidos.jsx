// Mantém a lista de pedidos em tempo real para o app inteiro
// e avisa a produção quando chega um pedido novo.
import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { useAuth } from './auth'
import { observarPedidos } from './data'
import { asset } from './util'
import { tocarAviso } from './som'
import { podeProduzir } from './constants'

const Ctx = createContext(null)

export function PedidosProvider({ children }) {
  const { perfil } = useAuth()
  const [pedidos, setPedidos] = useState(null)
  const [erro, setErro] = useState(null)
  const [avisos, setAvisos] = useState([])
  const conhecidos = useRef(null)

  useEffect(() => {
    conhecidos.current = null
    return observarPedidos(
      perfil,
      (lista) => {
        setErro(null)
        setPedidos(lista)
        const antes = conhecidos.current
        if (antes) {
          if (podeProduzir(perfil)) {
            // Produção: avisa quando chega pedido novo de outra pessoa
            lista.filter((p) => !antes.has(p.id) && p.criadoPor?.uid !== perfil.uid)
              .forEach((p) => avisar(p, 'Novo pedido', `${p.codigo} · ${p.pet?.nome} (${p.criadoPor?.nome})`))
          } else {
            // Vendedora: avisa quando a arte do pedido dela fica pronta
            lista.filter((p) => antes.has(p.id) && antes.get(p.id) !== 'pronto' && p.status === 'pronto')
              .forEach((p) => avisar(p, 'Arte pronta', `${p.codigo} · ${p.pet?.nome} já pode ser baixada`))
          }
        }
        conhecidos.current = new Map(lista.map((p) => [p.id, p.status]))
      },
      (e) => {
        console.error(e)
        setErro('Não foi possível carregar os pedidos. Confira sua conexão e as regras do Firestore.')
      },
    )
  }, [perfil.uid, perfil.papel])

  function avisar(p, titulo, texto) {
    const id = p.id
    setAvisos((a) => [...a.filter((x) => x.id !== id), { id, titulo, texto }])
    setTimeout(() => setAvisos((a) => a.filter((x) => x.id !== id)), 8000)
    tocarAviso()
    if ('Notification' in window && Notification.permission === 'granted') {
      try { new Notification(`${titulo} · Anjinho`, { body: texto, icon: asset('icon-512.png') }) } catch { /* alguns celulares não permitem */ }
    }
  }

  // Título da aba mostra quantos pedidos aguardam produção.
  useEffect(() => {
    const n = podeProduzir(perfil) ? (pedidos || []).filter((p) => p.status === 'recebido').length : 0
    document.title = n ? `(${n}) Anjinho · Interpet` : 'Anjinho · Interpet'
  }, [pedidos, perfil])

  const fecharAviso = (id) => setAvisos((a) => a.filter((x) => x.id !== id))

  return <Ctx.Provider value={{ pedidos, erro, avisos, fecharAviso }}>{children}</Ctx.Provider>
}

export const usePedidos = () => useContext(Ctx)
