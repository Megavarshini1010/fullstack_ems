package com.citpl.employee.service;

import java.util.List;

import com.citpl.employee.dto.request.RoleRequest;
import com.citpl.employee.dto.response.RoleResponse;

public interface RoleService {
    RoleResponse          createRole(RoleRequest request);
    List<RoleResponse>    getAllRoles();
    List<RoleResponse>    getRolesByDepartment(String departmentId);
    RoleResponse          getRoleById(String id);
    long                  getEmployeeCountByRole(String id);
    RoleResponse          updateRole(String id, RoleRequest request);
    void                  deleteRole(String id);
}