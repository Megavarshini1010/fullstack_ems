package com.citpl.employee.utils;

import org.springframework.stereotype.Component;

import com.citpl.employee.dto.response.DocumentResponse;
import com.citpl.employee.model.EmpDocument;

@Component
public class DocumentMapper {

    public DocumentResponse toResponse(EmpDocument doc) {
        DocumentResponse dto = new DocumentResponse();
        dto.setDocumentId(doc.getId());
        dto.setEmployeeId(doc.getEmployeeId());
        dto.setEmployeeName(doc.getEmployeeName());
        dto.setDocumentType(doc.getDocumentType());
        dto.setFileName(doc.getFileName());
        dto.setFileType(doc.getFileType());
        dto.setFileSize(doc.getFileSize());
        dto.setHasFile(doc.getFilePath() != null && !doc.getFilePath().isBlank());
        dto.setCreatedAt(doc.getCreatedAt());
        dto.setUpdatedAt(doc.getUpdatedAt());
        return dto;
    }
}
