package com.citpl.employee.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.CountQuery;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import com.citpl.employee.model.Employee;
import com.citpl.employee.model.Employee.EmployeeStatus;

@Repository
public interface EmployeeRepo extends MongoRepository<Employee, String> {

    Optional<Employee> findByIdAndDeletedFalse(String id);
    Optional<Employee> findByEmployeeIdAndDeletedFalse(String employeeId);
    boolean existsByEmployeeId(String employeeId);

    // ─── Paginated listing ────────────────────────────────────────────────────
    Page<Employee> findByDeletedFalse(Pageable pageable);
    Page<Employee> findByDeletedFalseAndStatus(EmployeeStatus status, Pageable pageable);
    Page<Employee> findByDeletedFalseAndDepartmentId(String departmentId, Pageable pageable);
    Page<Employee> findByDeletedFalseAndDepartmentIdAndStatus(String departmentId, EmployeeStatus status, Pageable pageable);

    @Query("{ 'deleted': false, 'roleId': ?0 }")
    Page<Employee> findByDeletedFalseAndRoleId(String roleId, Pageable pageable);

    @Query("{ 'deleted': false, 'roleId': ?0, 'status': ?1 }")
    Page<Employee> findByDeletedFalseAndRoleIdAndStatus(String roleId, EmployeeStatus status, Pageable pageable);

    // ─── Keyword search ───────────────────────────────────────────────────────
    @Query("{ 'deleted': false, $or: [ " +
           "{ 'employeeName':   { $regex: ?0, $options: 'i' } }, " +
           "{ 'employeeId':     { $regex: ?0, $options: 'i' } }, " +
           "{ 'departmentName': { $regex: ?0, $options: 'i' } }, " +
           "{ 'roleName':       { $regex: ?0, $options: 'i' } } " +
           "] }")
    Page<Employee> searchByKeyword(String keyword, Pageable pageable);

    @Query("{ 'deleted': false, 'status': ?1, $or: [ " +
           "{ 'employeeName':   { $regex: ?0, $options: 'i' } }, " +
           "{ 'employeeId':     { $regex: ?0, $options: 'i' } }, " +
           "{ 'departmentName': { $regex: ?0, $options: 'i' } }, " +
           "{ 'roleName':       { $regex: ?0, $options: 'i' } } " +
           "] }")
    Page<Employee> searchByKeywordAndStatus(String keyword, EmployeeStatus status, Pageable pageable);

    // ─── Department helpers (cascade + delete guard) ──────────────────────────
    @CountQuery("{ 'deleted': false, 'departmentId': ?0 }")
    long countByDepartmentId(String departmentId);

    @Query("{ 'deleted': false, 'departmentId': ?0 }")
    List<Employee> findAllByDepartmentId(String departmentId);

    // ─── Role helpers (cascade + delete guard) ────────────────────────────────
    // roleId field in MongoDB is an array — check if it contains the given roleId
    @CountQuery("{ 'deleted': false, 'roleId': ?0 }")
    long countByRoleId(String roleId);

    // Fetch all employees who have this roleId in their roleId array
    @Query("{ 'deleted': false, 'roleId': ?0 }")
    List<Employee> findAllByRoleId(String roleId);
}