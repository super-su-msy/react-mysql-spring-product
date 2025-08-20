package com.example.backend.repository;

import com.example.backend.model.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {

    @Query("""
        SELECT p FROM Product p
        WHERE (:q IS NULL OR :q = '' OR
               LOWER(p.title)       LIKE LOWER(CONCAT('%', :q, '%')) OR
               LOWER(p.description) LIKE LOWER(CONCAT('%', :q, '%')) OR
               LOWER(p.imageUrl)    LIKE LOWER(CONCAT('%', :q, '%')) OR
               CAST(p.price as string) LIKE CONCAT('%', :q, '%'))
        """)
    Page<Product> search(@Param("q") String q, Pageable pageable);
}
