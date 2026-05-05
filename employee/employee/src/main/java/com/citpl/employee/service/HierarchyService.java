package com.citpl.employee.service;

import com.citpl.employee.dto.request.HierarchyRequest;
import com.citpl.employee.dto.response.HierarchyResponse;

import java.util.List;

public interface HierarchyService {

    HierarchyResponse createHierarchy(HierarchyRequest request);

    HierarchyResponse updateHierarchy(String id, HierarchyRequest request);

    HierarchyResponse getHierarchyByEmployeeId(String employeeId);

    HierarchyResponse getHierarchyById(String id);

    List<HierarchyResponse> getAllTopLevel();

    List<HierarchyResponse> getSubordinates(String managerId);

    HierarchyResponse getFullTree(String managerId);

    void deleteHierarchy(String id);
}