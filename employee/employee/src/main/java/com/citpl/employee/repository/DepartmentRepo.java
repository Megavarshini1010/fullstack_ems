package com.citpl.employee.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import com.citpl.employee.model.Department;

@Repository
public interface DepartmentRepo extends MongoRepository<Department, String> {

    Optional<Department> findByDepartmentName(String departmentName);

    boolean existsByDepartmentName(String departmentName);

    List<Department> findByDeletedFalse();

    Optional<Department> findByIdAndDeletedFalse(String id);

    Optional<Department> findByDepartmentNameAndDeletedFalse(String departmentName);
}