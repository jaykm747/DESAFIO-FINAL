package com.redesocial.controller;

import com.redesocial.dto.PostRequest;
import com.redesocial.entity.Post;
import com.redesocial.entity.Usuario;
import com.redesocial.repository.UsuarioRepository;
import com.redesocial.service.PostService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/posts")
public class PostController {

    @Autowired
    private PostService postService;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @PostMapping
    public ResponseEntity<?> criar(@RequestBody PostRequest request, Authentication authentication) {
        try {
            Usuario usuario = usuarioRepository.findByUserName(authentication.getName())
                    .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));
            return ResponseEntity.ok(postService.criar(request, usuario.getId()));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping
    public ResponseEntity<List<Post>> listar() {
        return ResponseEntity.ok(postService.listarTodos());
    }

    @GetMapping("/usuario/{usuarioId}")
    public ResponseEntity<List<Post>> listarPorUsuario(@PathVariable Long usuarioId) {
        return ResponseEntity.ok(postService.listarPorUsuario(usuarioId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> atualizar(@PathVariable Long id, @RequestBody PostRequest request) {
        try {
            return ResponseEntity.ok(postService.atualizar(id, request));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deletar(@PathVariable Long id) {
        try {
            postService.deletar(id);
            return ResponseEntity.ok("Post deletado com sucesso");
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PatchMapping("/{id}/privacidade")
    public ResponseEntity<?> alterarPrivacidade(@PathVariable Long id, @RequestBody Map<String, Boolean> body) {
        try {
            return ResponseEntity.ok(postService.alterarPrivacidade(id, body.get("privatePost")));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PatchMapping("/{id}/curtir")
    public ResponseEntity<?> curtir(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(postService.curtir(id));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}