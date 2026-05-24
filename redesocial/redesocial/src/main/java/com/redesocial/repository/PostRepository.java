package com.redesocial.repository;

import com.redesocial.entity.Post;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PostRepository extends JpaRepository<Post, Long> {
    List<Post> findByUsuarioIdAndDeletedFalse(Long usuarioId);
    List<Post> findByDeletedFalse();
}
