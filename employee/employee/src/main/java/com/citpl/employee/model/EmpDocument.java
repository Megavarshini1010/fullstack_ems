package com.citpl.employee.model;

import java.time.LocalDateTime;

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;

import lombok.Data;

@Data
@Document(collection = "documents")
@CompoundIndex(
    name  = "emp_doctype_unique",
    def   = "{'employeeId': 1, 'documentType': 1}",
    unique = true
)
public class EmpDocument {

    @Id
    private String id;

    private String employeeId;   
    private String employeeName;  

    private DocumentType documentType;

    private String fileName;
    private String fileType;      
    private Long   fileSize;     
    private String filePath;   

    private boolean deleted = false;

    @CreatedDate
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;

    public enum DocumentType {
        PAN_CARD,
        AADHAR_CARD
    }
}
