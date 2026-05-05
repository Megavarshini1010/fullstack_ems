package com.citpl.employee.service.implementation;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.citpl.employee.dto.response.DocumentResponse;
import com.citpl.employee.exception.ResourceNotFoundException;
import com.citpl.employee.model.Employee;
import com.citpl.employee.model.EmpDocument;
import com.citpl.employee.model.EmpDocument.DocumentType;
import com.citpl.employee.repository.DocumentRepo;
import com.citpl.employee.repository.EmployeeRepo;
import com.citpl.employee.service.DocumentService;
import com.citpl.employee.utils.DocumentMapper;
import com.citpl.employee.validator.FileValidator;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class DocumentImpl implements DocumentService {

    private static final Logger log = LoggerFactory.getLogger(DocumentImpl.class);

    private final DocumentRepo documentRepo;
    private final EmployeeRepo employeeRepo;
    private final FileValidator fileValidator;
    private final DocumentMapper documentMapper;

    @Value("${file.upload.dir:uploads/documents}")
    private String uploadDir;

    // ─── UPLOAD ───────────────────────────────────────────────────────────────

    @Override
    public DocumentResponse uploadDocument(String employeeId, DocumentType documentType, MultipartFile file) {
        validateFile(file);

        Employee employee = employeeRepo.findByIdAndDeletedFalse(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Employee not found with id: " + employeeId));

        // Check if a non-deleted doc of this type already exists → use update instead
        if (documentRepo.existsByEmployeeIdAndDocumentTypeAndDeletedFalse(employeeId, documentType)) {
            throw new IllegalArgumentException(
                    "A " + documentType.name().replace("_", " ") +
                    " already exists for this employee. Use the update endpoint to replace it.");
        }

        EmpDocument doc = new EmpDocument();
        doc.setEmployeeId(employeeId);
        doc.setEmployeeName(employee.getEmployeeName());
        doc.setDocumentType(documentType);

        if (file != null && !file.isEmpty()) {
            Path uploadPath = resolveUploadPath();
            String savedFileName = saveFile(file, employee, documentType.name(), uploadPath);
            doc.setFileName(savedFileName);
            doc.setFileType(file.getContentType());
            doc.setFileSize(file.getSize());
            doc.setFilePath(uploadPath.toString() + "/" + savedFileName);
            log.info("Document saved at: {}", doc.getFilePath());
        }

        return documentMapper.toResponse(documentRepo.save(doc));
    }

    // ─── GET ALL BY EMPLOYEE ──────────────────────────────────────────────────

    @Override
    public List<DocumentResponse> getDocumentsByEmployee(String employeeId) {
        // Ensure employee exists
        if (!employeeRepo.existsById(employeeId)) {
            throw new ResourceNotFoundException("Employee not found with id: " + employeeId);
        }
        return documentRepo.findByEmployeeIdAndDeletedFalse(employeeId)
                .stream()
                .map(documentMapper::toResponse)
                .collect(Collectors.toList());
    }

    // ─── GET BY TYPE ──────────────────────────────────────────────────────────

    @Override
    public DocumentResponse getDocumentByType(String employeeId, DocumentType documentType) {
        EmpDocument doc = findDocument(employeeId, documentType);
        return documentMapper.toResponse(doc);
    }

    // ─── UPDATE (re-upload) ───────────────────────────────────────────────────

    @Override
    public DocumentResponse updateDocument(String employeeId, DocumentType documentType, MultipartFile file) {
        validateFile(file);

        EmpDocument doc = findDocument(employeeId, documentType);

        if (file != null && !file.isEmpty()) {
            // Delete old physical file first
            deletePhysicalFile(doc.getFilePath());

            Employee employee = employeeRepo.findByIdAndDeletedFalse(employeeId)
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Employee not found with id: " + employeeId));

            Path uploadPath = resolveUploadPath();
            String savedFileName = saveFile(file, employee, documentType.name(), uploadPath);
            doc.setFileName(savedFileName);
            doc.setFileType(file.getContentType());
            doc.setFileSize(file.getSize());
            doc.setFilePath(uploadPath.toString() + "/" + savedFileName);
            log.info("Document updated at: {}", doc.getFilePath());
        }

        return documentMapper.toResponse(documentRepo.save(doc));
    }

    // ─── SOFT DELETE ──────────────────────────────────────────────────────────

    @Override
    public void softDeleteDocument(String employeeId, DocumentType documentType) {
        EmpDocument doc = findDocument(employeeId, documentType);
        doc.setDeleted(true);
        documentRepo.save(doc);
        log.info("Soft-deleted {} document for employee {}", documentType, employeeId);
    }

    // ─── HARD DELETE ──────────────────────────────────────────────────────────

    @Override
    public void hardDeleteDocument(String employeeId, DocumentType documentType) {
        EmpDocument doc = findDocument(employeeId, documentType);
        deletePhysicalFile(doc.getFilePath());
        documentRepo.deleteById(doc.getId());
        log.info("Hard-deleted {} document for employee {}", documentType, employeeId);
    }

    // ─── DOWNLOAD ─────────────────────────────────────────────────────────────

    @Override
    public Resource downloadDocument(String employeeId, DocumentType documentType) {
        EmpDocument doc = findDocument(employeeId, documentType);

        if (doc.getFilePath() == null || doc.getFilePath().isBlank()) {
            throw new ResourceNotFoundException(
                    "No file uploaded for employee " + employeeId + " / type: " + documentType);
        }

        try {
            Path filePath = Paths.get(doc.getFilePath()).toAbsolutePath().normalize();
            Resource resource = new UrlResource(filePath.toUri());
            if (!resource.exists()) {
                throw new ResourceNotFoundException(
                        "File not found on disk for employee " + employeeId + " / type: " + documentType);
            }
            return resource;
        } catch (MalformedURLException e) {
            throw new ResourceNotFoundException("File path is invalid for employee " + employeeId);
        }
    }

    // ─── CONTENT TYPE ─────────────────────────────────────────────────────────

    @Override
    public String getFileContentType(String employeeId, DocumentType documentType) {
        EmpDocument doc = findDocument(employeeId, documentType);
        return doc.getFileType() != null ? doc.getFileType() : "application/octet-stream";
    }

    // ─── PRIVATE HELPERS ──────────────────────────────────────────────────────

    private EmpDocument findDocument(String employeeId, DocumentType documentType) {
        return documentRepo.findByEmployeeIdAndDocumentTypeAndDeletedFalse(employeeId, documentType)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Document not found for employee: " + employeeId +
                        " with type: " + documentType));
    }

    private void validateFile(MultipartFile file) {
        try {
            fileValidator.validate(file);
        } catch (IOException e) {
            throw new IllegalArgumentException("File validation failed: " + e.getMessage());
        }
    }

    private Path resolveUploadPath() {
        return Paths.get(uploadDir).toAbsolutePath().normalize();
    }

    private String saveFile(MultipartFile file, Employee employee,
                            String documentType, Path uploadPath) {
        try {
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            String originalName = file.getOriginalFilename();
            String extension = (originalName != null && originalName.contains("."))
                    ? originalName.substring(originalName.lastIndexOf(".")).toLowerCase()
                    : "";

            String sanitizedName = sanitize(employee.getEmployeeName());
            // Format: EMP001_John_PAN_CARD.pdf
            String baseName = employee.getEmployeeId() + "_" + sanitizedName + "_" + documentType;
            String finalName = baseName + extension;
            Path targetPath = uploadPath.resolve(finalName);

            // Handle duplicate filenames by appending a counter
            int counter = 1;
            while (Files.exists(targetPath)) {
                finalName = baseName + "_" + counter + extension;
                targetPath = uploadPath.resolve(finalName);
                counter++;
            }

            Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);
            log.info("File stored at: {}", targetPath);
            return finalName;

        } catch (IOException e) {
            throw new RuntimeException("Failed to store file: " + e.getMessage());
        }
    }

    private String sanitize(String name) {
        return name == null ? "unknown" : name.replaceAll("[^a-zA-Z0-9]", "");
    }

    private void deletePhysicalFile(String filePath) {
        if (filePath == null) return;
        try {
            Path path = Paths.get(filePath).toAbsolutePath().normalize();
            Files.deleteIfExists(path);
            log.info("Deleted physical file: {}", path);
        } catch (IOException e) {
            log.warn("Could not delete file: {}", filePath);
        }
    }
}
