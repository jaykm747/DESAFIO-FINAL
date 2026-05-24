package com.redesocial.service;

import com.redesocial.dto.PostRequest;
import com.redesocial.entity.Post;
import com.redesocial.entity.Usuario;
import com.redesocial.repository.PostRepository;
import com.redesocial.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.util.List;

@Service
@Transactional
public class PostService {

    @Autowired
    private PostRepository postRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    public Post criar(PostRequest request, Long usuarioId) {
        if (request.getTitle() == null || request.getPrivatePost() == null) {
            throw new RuntimeException("Título e privacidade são obrigatórios");
        }

        if (request.getTitle().length() > 50) {
            throw new RuntimeException("Título pode ter no máximo 50 caracteres");
        }

        if (request.getDescription() != null && request.getDescription().length() > 200) {
            throw new RuntimeException("Descrição pode ter no máximo 200 caracteres");
        }

        Usuario usuario = usuarioRepository.findById(usuarioId)
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));

        Post post = new Post();
        post.setTitle(request.getTitle());
        post.setDescription(request.getDescription());
        post.setPhotoLink(request.getPhotoLink());
        post.setVideoLink(request.getVideoLink());
        post.setPrivatePost(request.getPrivatePost());
        post.setLikes(0);
        post.setDeleted(false);
        post.setCreatedAt(LocalDate.now());
        post.setUpdatedAt(LocalDate.now());
        post.setUsuario(usuario);

        return postRepository.save(post);
    }

    public Post atualizar(Long id, PostRequest request) {
        Post post = postRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Post não encontrado"));

        if (request.getTitle() != null) {
            if (request.getTitle().length() > 50) throw new RuntimeException("Título máximo 50 caracteres");
            post.setTitle(request.getTitle());
        }
        if (request.getDescription() != null) {
            if (request.getDescription().length() > 200) throw new RuntimeException("Descrição máximo 200 caracteres");
            post.setDescription(request.getDescription());
        }
        if (request.getPhotoLink() != null) post.setPhotoLink(request.getPhotoLink());
        if (request.getVideoLink() != null) post.setVideoLink(request.getVideoLink());
        if (request.getPrivatePost() != null) post.setPrivatePost(request.getPrivatePost());
        post.setUpdatedAt(LocalDate.now());

        return postRepository.save(post);
    }

    public void deletar(Long id) {
        Post post = postRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Post não encontrado"));
        post.setDeleted(true);
        postRepository.save(post);
    }

    public List<Post> listarPorUsuario(Long usuarioId) {
        return postRepository.findByUsuarioIdAndDeletedFalse(usuarioId);
    }

    public List<Post> listarTodos() {
        return postRepository.findByDeletedFalse();
    }

    public Post alterarPrivacidade(Long id, Boolean privatePost) {
        Post post = postRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Post não encontrado"));
        post.setPrivatePost(privatePost);
        post.setUpdatedAt(LocalDate.now());
        return postRepository.save(post);
    }

    public Post curtir(Long id) {
        Post post = postRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Post não encontrado"));
        post.setLikes(post.getLikes() + 1);
        return postRepository.save(post);
    }
}
