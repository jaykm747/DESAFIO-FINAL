import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../api/axios';

function Perfil() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState(null);
  const [posts, setPosts] = useState([]);
  const [amigosCount, setAmigosCount] = useState(0);
  const [jaEhAmigo, setJaEhAmigo] = useState(false);
  const [msg, setMsg] = useState('');
  const meuId = localStorage.getItem('userId');
  const ehMeuPerfil = String(meuId) === String(id);

  async function carregarDados() {
    try {
      const [usuarioRes, postsRes] = await Promise.all([
        api.get(`/usuarios/${id}`),
        api.get(`/posts/usuario/${id}`),
      ]);
      setUsuario(usuarioRes.data);
      setPosts(postsRes.data.reverse());
    } catch (err) {
      console.error('Erro ao carregar perfil', err);
    }
    try {
      const amigosRes = await api.get(`/usuarios/${id}/amigos`);
      const lista = Array.isArray(amigosRes.data) ? amigosRes.data : [];
      setAmigosCount(lista.length);
      setJaEhAmigo(lista.some(a => String(a.id) === String(meuId)));
    } catch {
      setAmigosCount(0);
    }
  }

  useEffect(() => {
    carregarDados();
  }, [id]);

  async function handleAdicionarAmigo() {
    try {
      await api.post(`/usuarios/${meuId}/amigos/${id}`);
      setJaEhAmigo(true);
      setAmigosCount(c => c + 1);
      setMsg('Amigo adicionado!');
      setTimeout(() => setMsg(''), 2000);
    } catch (err) {
      setMsg(err.response?.data || 'Erro');
    }
  }

  async function handleDeletarPost(postId) {
    if (!window.confirm('Deletar este post?')) return;
    try {
      await api.delete(`/posts/${postId}`);
      setPosts(posts.filter(p => p.id !== postId));
    } catch (err) {
      console.error('Erro ao deletar post', err);
    }
  }

  function getInitial(name) {
    return name ? name.charAt(0).toUpperCase() : '?';
  }

  const postsFiltrados = posts.filter(p => !p.deleted);

  if (!usuario) return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Navbar />
      <div className="perfil-main" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--muted)' }}>
        Carregando...
      </div>
    </div>
  );

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar />
      <main className="perfil-main">
        <div className="perfil-header">
          <div className="perfil-avatar">
            {usuario.profileLink
              ? <img src={usuario.profileLink} alt="perfil" onError={e => e.target.style.display = 'none'} />
              : getInitial(usuario.name)
            }
          </div>
          <div className="perfil-info">
            <div className="perfil-name-row">
              <div className="perfil-name">{usuario.name}</div>
              <button className="perfil-gear-btn" onClick={() => navigate('/editar-perfil')} title="Configurações">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="3"/>
                  <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/>
                </svg>
              </button>
            </div>
            <div className="perfil-username">{usuario.userName}</div>
            {usuario.bio && <div className="perfil-bio">{usuario.bio}</div>}
            <div className="perfil-actions">
              {ehMeuPerfil ? (
                <button className="btn-sm btn-sm-outline" onClick={() => navigate('/editar-perfil?v=perfil')}>
                  Editar Perfil
                </button>
              ) : jaEhAmigo ? (
                <button className="btn-sm btn-sm-outline btn-amigo">
                  Amigos ✓
                </button>
              ) : (
                <button className="btn-sm btn-sm-primary" onClick={handleAdicionarAmigo}>
                  Adicionar
                </button>
              )}
            </div>
            {msg && <div style={{ fontSize: '13px', color: 'var(--success)', marginTop: '8px' }}>{msg}</div>}
          </div>
        </div>

        <div className="perfil-stats">
          <div className="perfil-stat">
            <span className="perfil-stat-count">{postsFiltrados.length}</span>
            <span className="perfil-stat-label">Posts</span>
          </div>
          <div className="perfil-stat">
            <span className="perfil-stat-count">{amigosCount}</span>
            <span className="perfil-stat-label">Amigos</span>
          </div>
        </div>

        <div className="perfil-grid">
          {postsFiltrados.length === 0 ? (
            <div className="empty-state" style={{ gridColumn: 'span 3' }}>
              <p>Nenhuma postagem ainda.</p>
            </div>
          ) : (
            postsFiltrados.map(post => (
              <div key={post.id} className="perfil-grid-item" onClick={() => {}}>
                {post.photoLink
                  ? <img src={post.photoLink} alt={post.title} onError={e => e.target.style.display = 'none'} />
                  : <div className="perfil-grid-placeholder">{post.title?.charAt(0)}</div>
                }
                {ehMeuPerfil && (
                  <button
                    className="perfil-grid-delete"
                    onClick={e => { e.stopPropagation(); handleDeletarPost(post.id); }}
                    title="Deletar post"
                  >
                    ×
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}

export default Perfil;
