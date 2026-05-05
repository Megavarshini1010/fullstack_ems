package com.citpl.employee.validator;

import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Set;

@Component
public class FileValidator {

    private static final long MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

    private static final Set<String> ALLOWED_MIME_TYPES = Set.of(
            "image/jpeg",
            "image/png",
            "application/pdf"
    );

    public void validate(MultipartFile file) throws IOException {
        if (file == null || file.isEmpty()) {
            return; // file is optional — skip validation
        }

        // 1. Size check
        if (file.getSize() > MAX_FILE_SIZE) {
            throw new IllegalArgumentException(
                    "File size exceeds the maximum allowed limit of 5 MB. " +
                    "Uploaded size: " + toMb(file.getSize()) + " MB");
        }

        // 2. MIME type from Content-Type header
        String declaredMime = file.getContentType();
        if (declaredMime == null || !ALLOWED_MIME_TYPES.contains(declaredMime)) {
            throw new IllegalArgumentException(
                    "Invalid file type '" + declaredMime + "'. " +
                    "Allowed types: JPEG, PNG, PDF");
        }

        // 3. Magic-bytes check (actual file content)
        byte[] header = file.getBytes();
        String detectedMime = detectMimeType(header);
        if (!ALLOWED_MIME_TYPES.contains(detectedMime)) {
            throw new IllegalArgumentException(
                    "File content does not match an allowed type. " +
                    "Detected: " + detectedMime + ". Allowed types: JPEG, PNG, PDF");
        }

        // 4. Declared vs actual MIME mismatch
        if (!declaredMime.equals(detectedMime)) {
            throw new IllegalArgumentException(
                    "File type mismatch: declared '" + declaredMime +
                    "' but actual content is '" + detectedMime + "'");
        }
    }

    private String detectMimeType(byte[] bytes) {
        if (bytes == null || bytes.length < 4) {
            return "application/octet-stream";
        }
        // JPEG: FF D8 FF
        if (bytes[0] == (byte) 0xFF && bytes[1] == (byte) 0xD8 && bytes[2] == (byte) 0xFF) {
            return "image/jpeg";
        }
        // PNG: 89 50 4E 47
        if (bytes.length >= 8 &&
            bytes[0] == (byte) 0x89 && bytes[1] == (byte) 0x50 &&
            bytes[2] == (byte) 0x4E && bytes[3] == (byte) 0x47) {
            return "image/png";
        }
        // PDF: %PDF
        if (bytes[0] == (byte) 0x25 && bytes[1] == (byte) 0x50 &&
            bytes[2] == (byte) 0x44 && bytes[3] == (byte) 0x46) {
            return "application/pdf";
        }
        return "application/octet-stream";
    }

    private String toMb(long bytes) {
        return String.format("%.2f", bytes / (1024.0 * 1024.0));
    }
}
