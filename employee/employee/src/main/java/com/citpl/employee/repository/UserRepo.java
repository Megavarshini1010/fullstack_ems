package com.citpl.employee.repository;

import com.citpl.employee.model.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepo extends MongoRepository<User, String> {

    Optional<User> findByUsernameAndDeletedFalse(String username);

    Optional<User> findByUsername(String username);

    Optional<User> findByIdAndDeletedFalse(String id);

    Page<User> findAllByDeletedFalse(Pageable pageable);

    boolean existsByUsername(String username);

    boolean existsByEmail(String email);
}