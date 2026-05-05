package com.citpl.employee.service;

import java.util.List;

import org.springframework.core.io.Resource;
import org.springframework.web.multipart.MultipartFile;

import com.citpl.employee.dto.response.DocumentResponse;
import com.citpl.employee.model.EmpDocument.DocumentType;

public interface DocumentService {

    // UPLOAD
    DocumentResponse uploadDocument(String employeeId, DocumentType documentType, MultipartFile file);

    // GET ALL BY EMPLOYEE
    List<DocumentResponse> getDocumentsByEmployee(String employeeId);

    // GET BY TYPE
    DocumentResponse getDocumentByType(String employeeId, DocumentType documentType);

    // UPDATE (re-upload)
    DocumentResponse updateDocument(String employeeId, DocumentType documentType, MultipartFile file);

    // SOFT DELETE
    void softDeleteDocument(String employeeId, DocumentType documentType);

    // HARD DELETE
    void hardDeleteDocument(String employeeId, DocumentType documentType);

    // DOWNLOAD
    Resource downloadDocument(String employeeId, DocumentType documentType);

    // GET CONTENT TYPE
    String getFileContentType(String employeeId, DocumentType documentType);
}