package com.redesocial.repository;

import com.redesocial.entity.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {
    Optional<Usuario> findByUserName(String userName);
    Optional<Usuario> findByMail(String mail);
    Optional<Usuario> findByPhone(String phone);
    List<Usuario> findByDeletedFalse();

    @Query("SELECT a FROM Usuario u JOIN u.amigos a WHERE u.id = :userId")
    List<Usuario> findAmigosByUsuarioId(@Param("userId") Long userId);
}
