package com.citpl.employee.dto.response;

import java.time.LocalDateTime;
import java.util.List;

import lombok.Data;

@Data
public class HierarchyResponse {
    private String id;                  // Hierarchy document id
    private String mongoEmployeeId;     // Employee's MongoDB _id — used by frontend for /subordinates lookup
    private String employeeId;          // Human-readable ID e.g. "EMP001"
    private String employeeName;
    private String designation;
    private Integer designationLevel;
    private String managerId;           // Manager's human-readable employeeId e.g. "EMP001"
    private String managerName;
    private String managerDesignation;
    private List<String> roleNames;
    private String departmentName;
    private boolean hasSubordinates;
    private List<HierarchyResponse> subordinates;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}