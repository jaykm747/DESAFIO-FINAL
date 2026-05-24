package com.redesocial.service;

import com.redesocial.dto.UsuarioRequest;
import com.redesocial.entity.Usuario;
import com.redesocial.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.util.List;

@Service
@Transactional
public class UsuarioService {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public Usuario criar(UsuarioRequest request) {
        if (request.getName() == null || request.getUserName() == null
                || request.getMail() == null || request.getPassword() == null) {
            throw new RuntimeException("Nome, userName, email e senha são obrigatórios");
        }

        if (!request.getMail().contains("@")) {
            throw new RuntimeException("Email inválido");
        }

        if (usuarioRepository.findByUserName(request.getUserName()).isPresent()) {
            throw new RuntimeException("UserName já está em uso");
        }

        if (usuarioRepository.findByMail(request.getMail()).isPresent()) {
            throw new RuntimeException("Email já está em uso");
        }

        if (request.getPhone() != null && !request.getPhone().isEmpty()
                && usuarioRepository.findByPhone(request.getPhone()).isPresent()) {
            throw new RuntimeException("Telefone já está em uso");
        }

        Usuario usuario = new Usuario();
        usuario.setName(request.getName());
        usuario.setUserName(request.getUserName());
        usuario.setPhone(request.getPhone());
        usuario.setMail(request.getMail());
        usuario.setPassword(passwordEncoder.encode(request.getPassword()));
        usuario.setProfileLink(request.getProfileLink());
        usuario.setBio(request.getBio());
        usuario.setDeleted(false);
        usuario.setCreatedAt(LocalDate.now());
        usuario.setUpdatedAt(LocalDate.now());

        return usuarioRepository.save(usuario);
    }

    public Usuario atualizar(Long id, UsuarioRequest request) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));

        if (request.getName() != null) usuario.setName(request.getName());
        if (request.getPhone() != null) usuario.setPhone(request.getPhone());
        if (request.getProfileLink() != null) usuario.setProfileLink(request.getProfileLink());
        if (request.getBio() != null) usuario.setBio(request.getBio());
        if (request.getMail() != null) {
            if (!request.getMail().contains("@")) throw new RuntimeException("Email inválido");
            usuario.setMail(request.getMail());
        }
        if (request.getPassword() != null && !request.getPassword().isEmpty()) {
            usuario.setPassword(passwordEncoder.encode(request.getPassword()));
        }
        usuario.setUpdatedAt(LocalDate.now());

        return usuarioRepository.save(usuario);
    }

    public void deletar(Long id) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));
        usuario.setDeleted(true);
        usuarioRepository.save(usuario);
    }

    public List<Usuario> listarTodos() {
        return usuarioRepository.findByDeletedFalse();
    }

    public Usuario buscarPorId(Long id) {
        return usuarioRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));
    }

    public List<Usuario> listarAmigos(Long userId) {
        return usuarioRepository.findAmigosByUsuarioId(userId);
    }

    public void adicionarAmigo(Long userId, Long amigoId) {
        Usuario usuario = usuarioRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));
        Usuario amigo = usuarioRepository.findById(amigoId)
                .orElseThrow(() -> new RuntimeException("Amigo não encontrado"));

        if (!usuario.getAmigos().contains(amigo)) {
            usuario.getAmigos().add(amigo);
            usuarioRepository.save(usuario);
        }
    }
}