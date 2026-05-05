package com.citpl.employee.service.implementation;

import com.citpl.employee.dto.request.HierarchyRequest;
import com.citpl.employee.dto.response.HierarchyResponse;
import com.citpl.employee.exception.ResourceAlreadyExistsException;
import com.citpl.employee.exception.ResourceNotFoundException;
import com.citpl.employee.utils.HierarchyMapper;
import com.citpl.employee.model.Employee;
import com.citpl.employee.model.Hierarchy;
import com.citpl.employee.repository.EmployeeRepo;
import com.citpl.employee.repository.HierarchyRepo;
import com.citpl.employee.service.HierarchyService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class HierarchyServiceImpl implements HierarchyService {

    private final HierarchyRepo hierarchyRepo;
    private final EmployeeRepo employeeRepo;
    private final HierarchyMapper hierarchyMapper;

    // ─────────────────────────────────────────────
    //  CREATE
    // ─────────────────────────────────────────────

    @Override
    @Transactional
    public HierarchyResponse createHierarchy(HierarchyRequest request) {
        log.info("Creating hierarchy for employeeId: {}", request.getEmployeeId());

        String empId = String.valueOf(request.getEmployeeId());

        if (hierarchyRepo.existsByEmployee_IdAndDeletedFalse(empId)) {
            throw new ResourceAlreadyExistsException(
                "Hierarchy already exists for employee ID: " + request.getEmployeeId()
            );
        }

        Employee employee = fetchEmployee(request.getEmployeeId());

        Hierarchy hierarchy = new Hierarchy();
        hierarchy.setEmployee(employee);
        hierarchy.setDesignation(request.getDesignation());
        hierarchy.setDesignationLevel(request.getDesignationLevel());
        hierarchy.setDeleted(false);
        hierarchy.setCreatedAt(LocalDateTime.now());
        hierarchy.setUpdatedAt(LocalDateTime.now());

        if (request.getManagerId() != null) {
            Employee manager = fetchEmployee(request.getManagerId());
            hierarchy.setManager(manager);
        }

        Hierarchy saved = hierarchyRepo.save(hierarchy);
        log.info("Hierarchy created with id: {}", saved.getId());
        return hierarchyMapper.toResponse(saved);
    }

    // ─────────────────────────────────────────────
    //  UPDATE
    // ─────────────────────────────────────────────

    @Override
    @Transactional
    public HierarchyResponse updateHierarchy(String id, HierarchyRequest request) {
        log.info("Updating hierarchy id: {}", id);

        Hierarchy hierarchy = fetchHierarchyById(id);

        hierarchy.setDesignation(request.getDesignation());
        hierarchy.setDesignationLevel(request.getDesignationLevel());
        hierarchy.setUpdatedAt(LocalDateTime.now());

        if (request.getManagerId() != null) {
            Employee manager = fetchEmployee(request.getManagerId());
            hierarchy.setManager(manager);
        } else {
            hierarchy.setManager(null);
        }

        Hierarchy updated = hierarchyRepo.save(hierarchy);
        return hierarchyMapper.toResponse(updated);
    }

    // ─────────────────────────────────────────────
    //  READ
    // ─────────────────────────────────────────────

    @Override
    public HierarchyResponse getHierarchyById(String id) {
        return hierarchyMapper.toResponse(fetchHierarchyById(id));
    }

    @Override
    public HierarchyResponse getHierarchyByEmployeeId(String employeeId) {
        Hierarchy hierarchy = hierarchyRepo.findByEmployee_IdAndDeletedFalse(employeeId)
            .orElseThrow(() -> new ResourceNotFoundException(
                "Hierarchy not found for employee ID: " + employeeId
            ));
        return hierarchyMapper.toResponse(hierarchy);
    }

    @Override
    public List<HierarchyResponse> getAllTopLevel() {
        log.info("Fetching all top-level hierarchy entries (no manager)");
        return hierarchyRepo.findByManagerIsNullAndDeletedFalse()
            .stream()
            .map(hierarchyMapper::toResponse)
            .collect(Collectors.toList());
    }

    @Override
    public List<HierarchyResponse> getSubordinates(String managerId) {
        log.info("Fetching subordinates for managerId: {}", managerId);
        return hierarchyRepo.findByManager_IdAndDeletedFalse(managerId)
            .stream()
            .map(hierarchyMapper::toResponse)
            .collect(Collectors.toList());
    }

    /**
     * Recursively builds the full org-tree starting from a given manager.
     */
    @Override
    public HierarchyResponse getFullTree(String managerId) {
        log.info("Building full org tree for managerId: {}", managerId);

        Hierarchy root = hierarchyRepo.findByEmployee_IdAndDeletedFalse(managerId)
            .orElseThrow(() -> new ResourceNotFoundException(
                "Hierarchy not found for employee ID: " + managerId
            ));

        return buildTree(root);
    }

    // ─────────────────────────────────────────────
    //  DELETE (soft)
    // ─────────────────────────────────────────────

    @Override
    @Transactional
    public void deleteHierarchy(String id) {
        log.info("Soft-deleting hierarchy id: {}", id);
        Hierarchy hierarchy = fetchHierarchyById(id);
        hierarchy.setDeleted(true);
        hierarchy.setUpdatedAt(LocalDateTime.now());
        hierarchyRepo.save(hierarchy);
    }

    // ─────────────────────────────────────────────
    //  PRIVATE HELPERS
    // ─────────────────────────────────────────────

    private HierarchyResponse buildTree(Hierarchy node) {
        String nodeEmployeeId = node.getEmployee() != null
            ? String.valueOf(node.getEmployee().getId())
            : null;

        List<HierarchyResponse> childResponses = List.of();

        if (nodeEmployeeId != null) {
            List<Hierarchy> children = hierarchyRepo.findByManager_IdAndDeletedFalse(nodeEmployeeId);
            childResponses = children.stream()
                .map(this::buildTree)
                .collect(Collectors.toList());
        }

        return hierarchyMapper.toResponseWithSubordinates(node, childResponses);
    }

    private Hierarchy fetchHierarchyById(String id) {
        return hierarchyRepo.findById(id)
            .filter(h -> !h.isDeleted())
            .orElseThrow(() -> new ResourceNotFoundException("Hierarchy not found with id: " + id));
    }

    private Employee fetchEmployee(String employeeId) {
    return employeeRepo.findByIdAndDeletedFalse(employeeId)
        .orElseThrow(() -> new ResourceNotFoundException(
            "Employee not found with id: " + employeeId
        ));
}
}