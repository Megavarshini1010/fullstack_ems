package com.citpl.employee.dto.response;

import com.citpl.employee.model.EmpDocument.DocumentType;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class DocumentResponse {
    private String documentId;
    private String employeeId;
    private String employeeName;
    private DocumentType documentType;
    private String fileName;
    private String fileType;
    private Long fileSize;
    private boolean hasFile;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updatedAt;
}
