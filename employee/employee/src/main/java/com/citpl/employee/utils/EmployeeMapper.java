package com.citpl.employee.utils;

import com.citpl.employee.dto.request.EmployeeRequest;
import com.citpl.employee.dto.response.EmployeeDetailsResponse;
import com.citpl.employee.dto.response.EmployeeDetailsResponse.DocumentInfo;
import com.citpl.employee.dto.response.EmployeeListResponse;
import com.citpl.employee.model.Employee;
import com.citpl.employee.model.EmpDocument;

import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

public class EmployeeMapper {

    // Request → new Entity
    public static Employee toEntity(EmployeeRequest request,
                                     String departmentName,
                                     List<String> roleNames) {  // ← List now
        Employee employee = new Employee();
        employee.setEmployeeName(request.getEmployeeName());
        employee.setSalary(request.getSalary());
        employee.setDepartmentId(request.getDepartmentId());
        employee.setDepartmentName(departmentName);
        employee.setRoleIds(request.getRoleIds());       // ← List
        employee.setRoleNames(roleNames);                // ← List
        employee.setStatus(Employee.EmployeeStatus.ACTIVE);
        return employee;
    }

    // Entity → List DTO
    public static EmployeeListResponse toListResponse(Employee employee) {
        EmployeeListResponse dto = new EmployeeListResponse();
        dto.setId(employee.getId());
        dto.setEmployeeId(employee.getEmployeeId());
        dto.setEmployeeName(employee.getEmployeeName());
        dto.setSalary(employee.getSalary());
        dto.setDepartmentId(employee.getDepartmentId());
        dto.setDepartmentName(employee.getDepartmentName());
        dto.setRoleIds(employee.getRoleIds());           // ← List
        dto.setRoleNames(employee.getRoleNames());       // ← List
        dto.setStatus(employee.getStatus());
        dto.setCreatedAt(employee.getCreatedAt());
        return dto;
    }

    // Entity + documents → Detail DTO
    public static EmployeeDetailsResponse toDetailsResponse(Employee employee,
                                                             List<EmpDocument> documents) {
        EmployeeDetailsResponse dto = new EmployeeDetailsResponse();
        dto.setId(employee.getId());
        dto.setEmployeeId(employee.getEmployeeId());
        dto.setEmployeeName(employee.getEmployeeName());
        dto.setSalary(employee.getSalary());
        dto.setDepartmentId(employee.getDepartmentId());
        dto.setDepartmentName(employee.getDepartmentName());
        dto.setRoleIds(employee.getRoleIds());           // ← List
        dto.setRoleNames(employee.getRoleNames());       // ← List
        dto.setStatus(employee.getStatus());
        dto.setCreatedAt(employee.getCreatedAt());
        dto.setUpdatedAt(employee.getUpdatedAt());

        List<DocumentInfo> docInfos = (documents == null
                ? Collections.<EmpDocument>emptyList() : documents)
                .stream()
                .map(doc -> {
                    DocumentInfo info = new DocumentInfo();
                    info.setDocumentId(doc.getId());
                    info.setDocumentType(doc.getDocumentType().name());
                    info.setFileName(doc.getFileName());
                    info.setFileType(doc.getFileType());
                    info.setFileSize(doc.getFileSize());
                    info.setHasFile(doc.getFilePath() != null);
                    info.setUploadedAt(doc.getCreatedAt());
                    return info;
                })
                .collect(Collectors.toList());

        dto.setDocuments(docInfos);
        return dto;
    }

    // Update existing entity
    public static void updateEntityFromRequest(EmployeeRequest request,
                                                Employee employee,
                                                String departmentName,
                                                List<String> roleNames) {  // ← List now
        employee.setEmployeeName(request.getEmployeeName());
        employee.setSalary(request.getSalary());
        employee.setDepartmentId(request.getDepartmentId());
        employee.setDepartmentName(departmentName);
        employee.setRoleIds(request.getRoleIds());       // ← List
        employee.setRoleNames(roleNames);                // ← List
    }
}