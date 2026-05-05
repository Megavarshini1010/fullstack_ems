package com.citpl.employee.dto.response;

import com.citpl.employee.model.Employee.EmployeeStatus;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Full detail DTO used when clicking "View" on an employee row.
 * Includes all fields + uploaded documents.
 */
@Data
public class EmployeeDetailsResponse {

    private String id;
    private String employeeId;
    private String employeeName;
    private Double salary;

    private String departmentId;
    private String departmentName;

    private List<String> roleIds;
    private List<String> roleNames;

    private EmployeeStatus status;

    // Documents uploaded for this employee
    private List<DocumentInfo> documents;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updatedAt;

    @Data
    public static class DocumentInfo {
        private String documentId;          // MongoDB _id of the document
        private String documentType;        // PAN_CARD / AADHAR_CARD
        private String fileName;
        private String fileType;
        private Long fileSize;
        private boolean hasFile;

        @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
        private LocalDateTime uploadedAt;
    }
}
