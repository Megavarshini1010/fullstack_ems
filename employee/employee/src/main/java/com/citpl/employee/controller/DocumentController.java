package com.citpl.employee.controller;

import java.util.List;

import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.citpl.employee.dto.response.DocumentResponse;
import com.citpl.employee.model.EmpDocument.DocumentType;
import com.citpl.employee.response.ApiResponse;
import com.citpl.employee.service.DocumentService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/documents")
@RequiredArgsConstructor
public class DocumentController {

    private final DocumentService documentService;

    // --- UPLOAD ----
    // Send: employeeId (hidden), documentType (dropdown), file (drag & drop)
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<DocumentResponse>> uploadDocument(
            @RequestParam String employeeId,
            @RequestParam DocumentType documentType,
            @RequestPart(value = "file", required = false) MultipartFile file) {

        return new ResponseEntity<>(
                new ApiResponse<>(201, "Document uploaded successfully",
                        documentService.uploadDocument(employeeId, documentType, file)),
                HttpStatus.CREATED);
    }

    // ─── GET ALL DOCS FOR AN EMPLOYEE ───
    // Frontend: View modal — shows all documents for the employee
    @GetMapping("/employee/{employeeId}")
    public ResponseEntity<ApiResponse<List<DocumentResponse>>> getDocumentsByEmployee(
            @PathVariable String employeeId) {

        return ResponseEntity.ok(
                new ApiResponse<>(200, "Documents fetched successfully",
                        documentService.getDocumentsByEmployee(employeeId)));
    }

    // ─── GET SPECIFIC DOC BY TYPE ──
    @GetMapping("/employee/{employeeId}/{documentType}")
    public ResponseEntity<ApiResponse<DocumentResponse>> getDocumentByType(
            @PathVariable String employeeId,
            @PathVariable DocumentType documentType) {

        return ResponseEntity.ok(
                new ApiResponse<>(200, "Document fetched successfully",
                        documentService.getDocumentByType(employeeId, documentType)));
    }

    // ─── DOWNLOAD ─────────────────────────────────────────────────────────────
    // GET /api/documents/employee/{employeeId}/download?documentType=PAN_CARD
    // Frontend: user clicks document in View modal → file downloads immediately
    @GetMapping("/employee/{employeeId}/download")
    public ResponseEntity<Resource> downloadDocument(
            @PathVariable String employeeId,
            @RequestParam DocumentType documentType) {

        Resource resource = documentService.downloadDocument(employeeId, documentType);
        String contentType = documentService.getFileContentType(employeeId, documentType);

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(contentType))
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"" + resource.getFilename() + "\"")
                .body(resource);
    }

    // ─── UPDATE (RE-UPLOAD) ──────────
    // Frontend: user uploads a replacement file for existing document
    @PutMapping(value = "/{employeeId}/{documentType}",
                consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<DocumentResponse>> updateDocument(
            @PathVariable String employeeId,
            @PathVariable DocumentType documentType,
            @RequestPart(value = "file", required = false) MultipartFile file) {

        return ResponseEntity.ok(
                new ApiResponse<>(200, "Document updated successfully",
                        documentService.updateDocument(employeeId, documentType, file)));
    }

    // ─── SOFT DELETE ────
    // Example: DELETE /api/documents/abc123/PAN_CARD
    @DeleteMapping("/{employeeId}/{documentType}")
    public ResponseEntity<ApiResponse<String>> softDeleteDocument(
            @PathVariable String employeeId,
            @PathVariable DocumentType documentType) {

        documentService.softDeleteDocument(employeeId, documentType);
        return ResponseEntity.ok(
                new ApiResponse<>(200, "Document deleted successfully", null));
    }

    // ─── HARD DELETE (permanent) ────────
    // DELETE /api/documents/{employeeId}/{documentType}/permanent
    @DeleteMapping("/{employeeId}/{documentType}/permanent")
    public ResponseEntity<ApiResponse<String>> hardDeleteDocument(
            @PathVariable String employeeId,
            @PathVariable DocumentType documentType) {

        documentService.hardDeleteDocument(employeeId, documentType);
        return ResponseEntity.ok(
                new ApiResponse<>(200, "Document permanently deleted", null));
    }
}