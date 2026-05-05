package com.citpl.employee.repository;

import com.citpl.employee.model.Hierarchy;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface HierarchyRepo extends MongoRepository<Hierarchy, String> {

    Optional<Hierarchy> findByEmployee_IdAndDeletedFalse(String employeeId);

    List<Hierarchy> findByManagerIsNullAndDeletedFalse();

    List<Hierarchy> findByManager_IdAndDeletedFalse(String managerId);

    boolean existsByEmployee_IdAndDeletedFalse(String employeeId);

    // NEW: used by HierarchyMapper to set hasSubordinates flag
    boolean existsByManager_IdAndDeletedFalse(String managerId);
}