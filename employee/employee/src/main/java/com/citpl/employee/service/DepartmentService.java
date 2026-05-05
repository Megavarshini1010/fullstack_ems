package com.citpl.employee.service;

import java.util.List;

import com.citpl.employee.dto.request.DepartmentRequest;
import com.citpl.employee.dto.response.DepartmentResponse;

public interface DepartmentService {
    DepartmentResponse          createDepartment(DepartmentRequest request);
    List<DepartmentResponse>    getAllDepartments();
    DepartmentResponse          getDepartmentById(String id);
    long                        getEmployeeCountByDepartment(String id);
    DepartmentResponse          updateDepartment(String id, DepartmentRequest request);
    void                        deleteDepartment(String id);
}