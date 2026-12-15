// Toda a conversa com o Firebase fica aqui. As telas só chamam estas funções.
import {
  onAuthStateChanged, signInWithEmailAndPassword, signOut, sendPasswordResetEmail,
} from 'firebase/auth'
import {
  doc, getDoc, setDoc, updateDoc, deleteDoc, collection, query, where, onSnapshot,
  runTransaction, serverTimestamp, Timestamp, arrayUnion,
} from 'firebase/firestore'
import { ref, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage'
import { auth, db, storage } from './firebase'
import { podeProduzir, STATUS_POR_ID } from './constants'

// ---------- Autenticação ----------

export const observarLogin = (cb) => onAuthStateChanged(auth, cb)
export const entrar = (email, senha) => signInWithEmailAndPassword(auth, email.trim(), senha)
export const sair = () => signOut(auth)
export const redefinirSenha = (email) => sendPasswordResetEmail(auth, email.trim())

// Busca o perfil do usuário. No primeiro acesso, cria como "vendedora".
// Para tornar alguém Produção ou Administrador, use a tela Equipe (ou o console).
export async function carregarPerfil(user) {
  const refUser = doc(db, 'usuarios', user.uid)
  const snap = await getDoc(refUser)
  if (snap.exists()) return { uid: user.uid, ...snap.data() }
  const novo = {
    nome: user.displayName || user.email.split('@')[0],
    email: user.email,
    papel: 'vendedora',
    criadoEm: serverTimestamp(),
  }
  await setDoc(refUser, novo)
  return { uid: user.uid, ...novo }
}

export const atualizarNome = (uid, nome) => updateDoc(doc(db, 'usuarios', uid), { nome: nome.trim() })

// Guarda se a pessoa marcou "Não mostrar novamente" no tutorial
export const marcarTutorial = (uid, visto) => updateDoc(doc(db, 'usuarios', uid), { tutorialVisto: !!visto })

// ---------- Pedidos ----------

const ordenar = (lista) =>
  lista.sort((a, b) => (b.criadoEm?.toMillis?.() ?? Date.now()) - (a.criadoEm?.toMillis?.() ?? Date.now()))

// Produção e admin veem tudo; vendedora vê só os pedidos que ela registrou.
export function observarPedidos(perfil, cb, erro) {
  const base = collection(db, 'pedidos')
  const q = podeProduzir(perfil) ? query(base) : query(base, where('criadoPor.uid', '==', perfil.uid))
  return onSnapshot(
    q,
    (snap) => cb(ordenar(snap.docs.map((d) => ({ id: d.id, ...d.data() })))),
    erro,
  )
}

export function observarPedido(id, cb, erro) {
  return onSnapshot(
    doc(db, 'pedidos', id),
    (snap) => cb(snap.exists() ? { id: snap.id, ...snap.data() } : null),
    erro,
  )
}

const quem = (perfil) => ({ uid: perfil.uid, nome: perfil.nome })
const evento = (perfil, acao, extra = {}) => ({ acao, por: quem(perfil), em: Timestamp.now(), ...extra })

function enviarFoto(pedidoId, arquivo, indice, aoProgredir) {
  const ext = (arquivo.name.split('.').pop() || 'jpg').toLowerCase()
  const caminho = `pedidos/${pedidoId}/foto-${indice + 1}-${Date.now()}.${ext}`
  const tarefa = uploadBytesResumable(ref(storage, caminho), arquivo, { contentType: arquivo.type })
  return new Promise((resolve, reject) => {
    tarefa.on(
      'state_changed',
      (s) => aoProgredir?.(s.bytesTransferred, s.totalBytes),
      reject,
      async () => resolve({
        caminho,
        url: await getDownloadURL(tarefa.snapshot.ref),
        nome: arquivo.name,
        tamanho: arquivo.size,
      }),
    )
  })
}

// Cria o pedido: envia as fotos e depois grava o documento com número sequencial.
export async function criarPedido(dados, arquivos, perfil, aoProgredir) {
  const novoRef = doc(collection(db, 'pedidos'))
  const total = arquivos.reduce((s, a) => s + a.size, 0) || 1
  const enviados = arquivos.map(() => 0)
  const fotos = []
  for (let i = 0; i < arquivos.length; i++) {
    fotos.push(await enviarFoto(novoRef.id, arquivos[i], i, (b) => {
      enviados[i] = b
      aoProgredir?.(Math.round((enviados.reduce((s, x) => s + x, 0) / total) * 100))
    }))
  }

  const numero = await runTransaction(db, async (tx) => {
    const contRef = doc(db, 'config', 'contador')
    const cont = await tx.get(contRef)
    const n = (cont.exists() ? cont.data().ultimo : 0) + 1
    tx.set(contRef, { ultimo: n })
    tx.set(novoRef, {
      ...dados,
      numero: n,
      codigo: `ANJ-${String(n).padStart(4, '0')}`,
      fotos,
      status: 'recebido',
      muralNoMemorial: false,
      criadoPor: quem(perfil),
      criadoEm: serverTimestamp(),
      atualizadoEm: serverTimestamp(),
      historico: [evento(perfil, 'criado', { status: 'recebido' })],
    })
    return n
  })
  return { id: novoRef.id, numero }
}

// arteLink: link do Drive da arte final, pedido ao mover para "Pronto".
export function mudarStatus(pedido, novo, perfil, arteLink) {
  const mudancas = {
    status: novo,
    atualizadoEm: serverTimestamp(),
    [`datas.${novo}`]: serverTimestamp(),
  }
  const eventos = [evento(perfil, 'status', { de: pedido.status, status: novo })]
  if (arteLink && arteLink !== pedido.arteFinal?.link) {
    mudancas.arteFinal = { link: arteLink, por: quem(perfil), em: Timestamp.now() }
    eventos.push(evento(perfil, 'arte'))
  }
  return updateDoc(doc(db, 'pedidos', pedido.id), { ...mudancas, historico: arrayUnion(...eventos) })
}

export function definirArte(pedido, link, perfil) {
  return updateDoc(doc(db, 'pedidos', pedido.id), {
    arteFinal: { link, por: quem(perfil), em: Timestamp.now() },
    atualizadoEm: serverTimestamp(),
    historico: arrayUnion(evento(perfil, 'arte')),
  })
}

export function marcarMural(pedido, feito, perfil) {
  return updateDoc(doc(db, 'pedidos', pedido.id), {
    muralNoMemorial: feito,
    atualizadoEm: serverTimestamp(),
    historico: arrayUnion(evento(perfil, feito ? 'mural_feito' : 'mural_desfeito')),
  })
}

export function adicionarNota(pedido, texto, perfil) {
  return updateDoc(doc(db, 'pedidos', pedido.id), {
    atualizadoEm: serverTimestamp(),
    historico: arrayUnion(evento(perfil, 'nota', { texto: texto.trim() })),
  })
}

// Edição dos dados (a vendedora só consegue enquanto o pedido está "Recebido").
export function editarPedido(pedido, dados, perfil) {
  return updateDoc(doc(db, 'pedidos', pedido.id), {
    ...dados,
    atualizadoEm: serverTimestamp(),
    historico: arrayUnion(evento(perfil, 'editado')),
  })
}

export async function excluirPedido(pedido) {
  await Promise.all((pedido.fotos || []).map((f) => deleteObject(ref(storage, f.caminho)).catch(() => {})))
  await deleteDoc(doc(db, 'pedidos', pedido.id))
}

export const nomeStatus = (id) => STATUS_POR_ID[id]?.nome || id

// ---------- Equipe ----------

export function observarUsuarios(cb, erro) {
  return onSnapshot(
    collection(db, 'usuarios'),
    (snap) => cb(snap.docs.map((d) => ({ uid: d.id, ...d.data() })).sort((a, b) => a.nome.localeCompare(b.nome))),
    erro,
  )
}

export const mudarPapel = (uid, papel) => updateDoc(doc(db, 'usuarios', uid), { papel })
