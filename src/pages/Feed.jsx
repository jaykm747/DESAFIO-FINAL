import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../api/axios';

function tempoRelativo(dateStr) {
  if (!dateStr) return '';
  const diff = Date.now() - new Date(dateStr).getTime();
  const min = Math.floor(diff / 60000);
  if (min < 1) return 'agora';
  if (min < 60) return `há ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `há ${h} h`;
  const d = Math.floor(h / 24);
  return `há ${d} dia${d > 1 ? 's' : ''}`;
}

function FeedDecorArcs() {
  return (
    <div className="feed-right-decor" aria-hidden="true">
      {[1, 2, 3, 4, 5].map(i => (
        <div key={i} className="feed-right-arc" />
      ))}
    </div>
  );
}

function Feed() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [posts, setPosts] = useState([]);
  const [likedPosts, setLikedPosts] = useState({});
  const [openMenuId, setOpenMenuId] = useState(null);

  // create post modal
  const [createStep, setCreateStep] = useState(0); // 0=closed 1=url 2=preview 3=details
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [novoPost, setNovoPost] = useState({ title: '', description: '', photoLink: '', privatePost: false });
  const [erroPost, setErroPost] = useState('');

  // edit post modal
  const [editPost, setEditPost] = useState(null); // null or post object
  const [editLegenda, setEditLegenda] = useState('');
  const [erroEdit, setErroEdit] = useState('');

  // delete confirmation modal
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const userId = localStorage.getItem('userId');

  async function carregarPosts() {
    try {
      const response = await api.get('/posts');
      setPosts(response.data.reverse());
    } catch (err) {
      console.error('Erro ao carregar posts', err);
    }
  }

  useEffect(() => {
    carregarPosts();
  }, []);

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      setCreateStep(1);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams]);

  async function handleCurtir(postId) {
    try {
      const response = await api.patch(`/posts/${postId}/curtir`);
      setPosts(posts.map(p => p.id === postId ? response.data : p));
      setLikedPosts(prev => ({ ...prev, [postId]: !prev[postId] }));
    } catch (err) {
      console.error('Erro ao curtir', err);
    }
  }

  async function handleDeletarPost(postId) {
    try {
      await api.delete(`/posts/${postId}`);
      setPosts(posts.filter(p => p.id !== postId));
    } catch (err) {
      console.error('Erro ao deletar post', err);
    }
    setDeleteConfirmId(null);
    setOpenMenuId(null);
  }

  function handleLoadImage() {
    if (!imageUrlInput.trim()) return;
    setNovoPost(prev => ({ ...prev, photoLink: imageUrlInput.trim() }));
    setCreateStep(2);
  }

  async function handlePublicar() {
    setErroPost('');
    if (!novoPost.title.trim() && !novoPost.description.trim()) {
      setErroPost('Adicione uma legenda.');
      return;
    }
    try {
      await api.post('/posts', { ...novoPost, title: novoPost.description || novoPost.title });
      setNovoPost({ title: '', description: '', photoLink: '', privatePost: false });
      setImageUrlInput('');
      setCreateStep(0);
      carregarPosts();
    } catch (err) {
      setErroPost(err.response?.data || 'Erro ao criar post');
    }
  }

  function closeCreateModal() {
    setCreateStep(0);
    setImageUrlInput('');
    setNovoPost({ title: '', description: '', photoLink: '', privatePost: false });
    setErroPost('');
  }

  function openEditModal(post) {
    setEditPost(post);
    setEditLegenda(post.description || post.title || '');
    setErroEdit('');
    setOpenMenuId(null);
  }

  async function handleSalvarEdicao() {
    setErroEdit('');
    try {
      const response = await api.put(`/posts/${editPost.id}`, {
        title: editLegenda,
        description: editLegenda,
        photoLink: editPost.photoLink,
        privatePost: editPost.privatePost,
      });
      setPosts(posts.map(p => p.id === editPost.id ? response.data : p));
      setEditPost(null);
    } catch (err) {
      setErroEdit(err.response?.data || 'Erro ao editar post');
    }
  }

  function getInitial(name) {
    return name ? name.charAt(0).toUpperCase() : '?';
  }

  return (
    <>
      <Navbar />
      <div className="feed-page">
        <div className="feed-content">
          {posts.length === 0 ? (
            <div className="empty-state"><p>Nenhuma postagem ainda. Seja o primeiro!</p></div>
          ) : (
            posts.filter(p => !p.deleted).map(post => {
              const ehMeu = String(post.usuario?.id) === String(userId);
              return (
                <div key={post.id} className="feed-post-card">
                  <div className="feed-post-header">
                    <div
                      className="feed-post-avatar"
                      onClick={() => navigate(`/perfil/${post.usuario?.id}`)}
                    >
                      {post.usuario?.profileLink
                        ? <img src={post.usuario.profileLink} alt="avatar" onError={e => { e.target.style.display = 'none'; }} />
                        : getInitial(post.usuario?.name)
                      }
                    </div>
                    <div className="feed-post-user">
                      <div className="feed-post-username" onClick={() => navigate(`/perfil/${post.usuario?.id}`)}>
                        @{post.usuario?.userName}
                      </div>
                      <div className="feed-post-time">{tempoRelativo(post.createdAt)}</div>
                    </div>
                    {ehMeu && (
                      <div className="feed-post-menu-wrap">
                        <button
                          className="feed-post-menu-btn"
                          onClick={() => setOpenMenuId(openMenuId === post.id ? null : post.id)}
                        >
                          ···
                        </button>
                        {openMenuId === post.id && (
                          <div className="feed-post-dropdown">
                            <button className="feed-dropdown-edit" onClick={() => openEditModal(post)}>Editar</button>
                            <button className="feed-dropdown-delete" onClick={() => { setDeleteConfirmId(post.id); setOpenMenuId(null); }}>Excluir</button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {(post.description || post.title) && (
                    <div className="feed-post-text">
                      {post.description || post.title}
                    </div>
                  )}

                  {post.photoLink && (
                    <img
                      src={post.photoLink}
                      alt="post"
                      className="feed-post-img"
                      onError={e => { e.target.style.display = 'none'; }}
                    />
                  )}

                  <div className="feed-post-footer">
                    <button
                      className={`feed-like-btn ${likedPosts[post.id] ? 'liked' : ''}`}
                      onClick={() => handleCurtir(post.id)}
                    >
                      {likedPosts[post.id] ? '❤️' : '🤍'} {post.likes} curtidas
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
        <FeedDecorArcs />
      </div>

      {/* Create post modal */}
      {createStep > 0 && (
        <div className="modal-overlay" onClick={closeCreateModal}>
          <div className="criar-modal" onClick={e => e.stopPropagation()}>

            {/* Step 1: URL input */}
            {createStep === 1 && (
              <>
                <div className="criar-modal-header">
                  <h3 className="criar-modal-title">Criar nova publicação</h3>
                  <button className="criar-close-btn" onClick={closeCreateModal}>×</button>
                </div>
                <div className="criar-url-row">
                  <button className="btn-sm btn-sm-primary" onClick={handleLoadImage}>
                    Link da imagem
                  </button>
                  <input
                    className="criar-url-input"
                    type="text"
                    placeholder="Insira aqui o link da imagem..."
                    value={imageUrlInput}
                    onChange={e => setImageUrlInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleLoadImage()}
                    autoFocus
                  />
                </div>
              </>
            )}

            {/* Step 2: Image preview */}
            {createStep === 2 && (
              <>
                <div className="criar-modal-header criar-modal-header-3col">
                  <button className="criar-back-btn" onClick={() => setCreateStep(1)}>←</button>
                  <h3 className="criar-modal-title">Criar nova publicação</h3>
                  <button className="criar-avancar-btn" onClick={() => setCreateStep(3)}>
                    Avançar
                  </button>
                </div>
                <img
                  src={novoPost.photoLink}
                  alt="preview"
                  className="criar-preview-img"
                  onError={e => { e.target.style.display = 'none'; }}
                />
              </>
            )}

            {/* Step 3: Legenda */}
            {createStep === 3 && (
              <>
                <div className="criar-modal-header criar-modal-header-3col">
                  <button className="criar-back-btn" onClick={() => setCreateStep(2)}>←</button>
                  <h3 className="criar-modal-title">Criar nova publicação</h3>
                  <button className="criar-avancar-btn" onClick={handlePublicar}>Compartilhar</button>
                </div>
                <div className="criar-legenda-body">
                  {novoPost.photoLink && (
                    <img
                      src={novoPost.photoLink}
                      alt="preview"
                      className="criar-legenda-img"
                      onError={e => { e.target.style.display = 'none'; }}
                    />
                  )}
                  {erroPost && <div className="error-msg" style={{ margin: '0 16px 8px' }}>{erroPost}</div>}
                  <textarea
                    className="criar-legenda-input"
                    placeholder="Escreva uma legenda..."
                    value={novoPost.description}
                    maxLength={200}
                    onChange={e => setNovoPost({ ...novoPost, description: e.target.value, title: e.target.value })}
                    autoFocus
                  />
                </div>
              </>
            )}

          </div>
        </div>
      )}

      {/* Edit post modal */}
      {editPost && (
        <div className="modal-overlay" onClick={() => setEditPost(null)}>
          <div className="criar-modal" onClick={e => e.stopPropagation()}>
            <div className="criar-modal-header criar-modal-header-3col">
              <button className="criar-close-btn" onClick={() => setEditPost(null)}>×</button>
              <h3 className="criar-modal-title">Editar publicação</h3>
              <button className="criar-avancar-btn" onClick={handleSalvarEdicao}>Salvar</button>
            </div>
            <div className="criar-legenda-body">
              {editPost.photoLink && (
                <img
                  src={editPost.photoLink}
                  alt="post"
                  className="criar-legenda-img"
                  onError={e => { e.target.style.display = 'none'; }}
                />
              )}
              {erroEdit && <div className="error-msg" style={{ margin: '0 16px 8px' }}>{erroEdit}</div>}
              <textarea
                className="criar-legenda-input"
                placeholder="Escreva uma legenda..."
                value={editLegenda}
                maxLength={200}
                onChange={e => setEditLegenda(e.target.value)}
                autoFocus
              />
            </div>
          </div>
        </div>
      )}

      {/* Delete confirmation modal */}
      {deleteConfirmId && (
        <div className="modal-overlay" onClick={() => setDeleteConfirmId(null)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <h3 className="modal-title">Excluir publicação ?</h3>
            <div className="modal-actions">
              <button className="btn-sm btn-sm-outline" onClick={() => setDeleteConfirmId(null)}>Cancelar</button>
              <button className="btn-sm btn-sm-primary" onClick={() => handleDeletarPost(deleteConfirmId)}>Confirmar</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Feed;
