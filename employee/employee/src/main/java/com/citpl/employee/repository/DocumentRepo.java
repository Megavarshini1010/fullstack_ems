package com.citpl.employee.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import com.citpl.employee.model.EmpDocument;
import com.citpl.employee.model.EmpDocument.DocumentType;

@Repository
public interface DocumentRepo extends MongoRepository<EmpDocument, String> {

    // All non-deleted docs for an employee
    List<EmpDocument> findByEmployeeIdAndDeletedFalse(String employeeId);

    // Specific doc type for an employee (non-deleted)
    Optional<EmpDocument> findByEmployeeIdAndDocumentTypeAndDeletedFalse(
            String employeeId, DocumentType documentType);

    // Check existence (upsert logic)
    boolean existsByEmployeeIdAndDocumentTypeAndDeletedFalse(
            String employeeId, DocumentType documentType);
}
