import { createContext, useContext, useEffect, useState } from 'react'
import { observarLogin, carregarPerfil } from './data'

const Ctx = createContext(null)

export function AuthProvider({ children }) {
  const [estado, setEstado] = useState({ carregando: true, perfil: null, erro: null })

  useEffect(() => observarLogin(async (user) => {
    if (!user) return setEstado({ carregando: false, perfil: null, erro: null })
    try {
      setEstado({ carregando: false, perfil: await carregarPerfil(user), erro: null })
    } catch (e) {
      console.error(e)
      setEstado({ carregando: false, perfil: null, erro: 'Não foi possível carregar seu perfil. Verifique as regras do Firestore.' })
    }
  }), [])

  const atualizarPerfil = (parcial) => setEstado((s) => ({ ...s, perfil: { ...s.perfil, ...parcial } }))

  return <Ctx.Provider value={{ ...estado, atualizarPerfil }}>{children}</Ctx.Provider>
}

export const useAuth = () => useContext(Ctx)
