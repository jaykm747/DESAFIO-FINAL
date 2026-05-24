package com.redesocial.controller;

import com.redesocial.config.JwtUtil;
import com.redesocial.dto.LoginRequest;
import com.redesocial.dto.LoginResponse;
import com.redesocial.dto.UsuarioRequest;
import com.redesocial.entity.Usuario;
import com.redesocial.repository.UsuarioRepository;
import com.redesocial.service.UsuarioService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
public class AuthController {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private UsuarioService usuarioService;

    @PostMapping("/signup")
    public ResponseEntity<?> signup(@RequestBody UsuarioRequest request) {
        try {
            Usuario usuario = usuarioService.criar(request);
            return ResponseEntity.ok("Usuário criado com sucesso! ID: " + usuario.getId());
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.getUserName(), request.getPassword())
            );

            Usuario usuario = usuarioRepository.findByUserName(request.getUserName()).get();
            String token = jwtUtil.generateToken(request.getUserName());

            return ResponseEntity.ok(new LoginResponse(
                    token, usuario.getId(), usuario.getUserName(), usuario.getName(), usuario.getProfileLink()
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Usuário ou senha incorretos");
        }
    }
}