import { useEffect, useState } from 'react'
import { useAuth } from '../auth'
import { observarUsuarios, mudarPapel, atualizarNome } from '../data'
import { PAPEIS } from '../constants'

export default function Equipe() {
  const { perfil, atualizarPerfil } = useAuth()
  const [usuarios, setUsuarios] = useState(null)
  const [falha, setFalha] = useState(null)

  useEffect(() => observarUsuarios(setUsuarios, () => setFalha('Não foi possível carregar a equipe.')), [])

  async function trocar(u, papel) {
    setFalha(null)
    try { await mudarPapel(u.uid, papel) } catch { setFalha('Não foi possível alterar o papel.') }
  }

  async function salvarNome(u, nome) {
    setFalha(null)
    try {
      await atualizarNome(u.uid, nome)
      if (u.uid === perfil.uid) atualizarPerfil({ nome })
    } catch { setFalha('Não foi possível salvar o nome.') }
  }

  return (
    <div className="equipe">
      <span className="eyebrow">Administração</span>
      <h1>Equipe</h1>
      <p className="muted">
        Para incluir alguém, crie o usuário em <strong>Firebase → Authentication → Adicionar usuário</strong>.
        Depois do primeiro login a pessoa aparece aqui como vendedora. Ajuste o nome (é ele que aparece nos pedidos) e o papel.
      </p>

      <ul className="papeis-legenda">
        {Object.entries(PAPEIS).map(([id, p]) => <li key={id}><strong>{p.nome}:</strong> {p.descricao}</li>)}
      </ul>

      {falha && <p className="alerta erro">{falha}</p>}
      {!usuarios ? <div className="centro"><span className="spinner" /></div> : (
        <div className="tabela-wrap">
          <table className="tabela">
            <thead><tr><th>Nome</th><th>E-mail</th><th>Papel</th></tr></thead>
            <tbody>
              {usuarios.map((u) => (
                <tr key={u.uid}>
                  <td>
                    <input defaultValue={u.nome} aria-label={`Nome de ${u.email}`}
                      onBlur={(e) => {
                        const nome = e.target.value.trim()
                        if (!nome) { e.target.value = u.nome; return }
                        if (nome !== u.nome) salvarNome(u, nome)
                      }}
                      onKeyDown={(e) => e.key === 'Enter' && e.target.blur()} />
                  </td>
                  <td className="muted">{u.email}</td>
                  <td>
                    <select value={u.papel} disabled={u.uid === perfil.uid} onChange={(e) => trocar(u, e.target.value)}
                      title={u.uid === perfil.uid ? 'Você não pode mudar o seu próprio papel' : ''}>
                      {Object.entries(PAPEIS).map(([id, p]) => <option key={id} value={id}>{p.nome}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
