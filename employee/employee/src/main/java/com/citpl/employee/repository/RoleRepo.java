package com.citpl.employee.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import com.citpl.employee.model.Role;

@Repository
public interface RoleRepo extends MongoRepository<Role, String> {

    List<Role> findByDeletedFalse();

    List<Role> findByDepartmentIdAndDeletedFalse(String departmentId);

    boolean existsByRoleNameAndDepartmentIdAndDeletedFalse(String roleName, String departmentId);

    Optional<Role> findByIdAndDeletedFalse(String id);

      Optional<Role> findByRoleNameAndDepartmentIdAndDeletedFalse(String roleName, String departmentId);
}
