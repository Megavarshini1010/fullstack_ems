package com.citpl.employee.utils;

import com.citpl.employee.dto.response.HierarchyResponse;
import com.citpl.employee.model.Hierarchy;
import com.citpl.employee.repository.HierarchyRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.Collections;
import java.util.List;

@Component
@RequiredArgsConstructor
public class HierarchyMapper {

    private final HierarchyRepo hierarchyRepo;

    public HierarchyResponse toResponse(Hierarchy hierarchy) {
        if (hierarchy == null) return null;

        HierarchyResponse response = new HierarchyResponse();

        response.setId(hierarchy.getId());                    // Hierarchy document id
        response.setDesignation(hierarchy.getDesignation());
        response.setDesignationLevel(hierarchy.getDesignationLevel());
        response.setCreatedAt(hierarchy.getCreatedAt());
        response.setUpdatedAt(hierarchy.getUpdatedAt());

        if (hierarchy.getEmployee() != null) {
            // mongoEmployeeId = the Employee's MongoDB _id — required for /subordinates/{managerId}
            response.setMongoEmployeeId(hierarchy.getEmployee().getId());
            response.setEmployeeId(hierarchy.getEmployee().getEmployeeId()); // "EMP001"
            response.setEmployeeName(hierarchy.getEmployee().getEmployeeName());
            response.setDepartmentName(hierarchy.getEmployee().getDepartmentName());
            response.setRoleNames(hierarchy.getEmployee().getRoleNames());

            // Check if this employee has any direct reports in the hierarchy
            boolean hasSubs = hierarchyRepo.existsByManager_IdAndDeletedFalse(
                hierarchy.getEmployee().getId()
            );
            response.setHasSubordinates(hasSubs);
        } else {
            response.setHasSubordinates(false);
        }

        if (hierarchy.getManager() != null) {
            response.setManagerId(hierarchy.getManager().getEmployeeId()); // "EMP001" display
            response.setManagerName(hierarchy.getManager().getEmployeeName());
        }

        response.setSubordinates(Collections.emptyList());

        return response;
    }

    public HierarchyResponse toResponseWithSubordinates(Hierarchy hierarchy,
                                                         List<HierarchyResponse> subordinates) {
        HierarchyResponse response = toResponse(hierarchy);
        if (response != null) {
            response.setSubordinates(subordinates != null ? subordinates : Collections.emptyList());
            response.setHasSubordinates(subordinates != null && !subordinates.isEmpty());
        }
        return response;
    }
}