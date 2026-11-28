package com.inexa.store.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@RestController
@RequestMapping("/api/uploads")
public class ImageUploadController {

    private static final Path UPLOAD_DIR =
            Paths.get("uploads").toAbsolutePath().normalize();

    private static final Set<String> ALLOWED_TYPES = Set.of(
            MediaType.IMAGE_JPEG_VALUE,
            MediaType.IMAGE_PNG_VALUE,
            "image/webp",
            "video/mp4",
            "video/webm"
    );

    @PostMapping(
            value = "/image",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<?> uploadImage(
            @RequestParam("file") MultipartFile file) {

        try {
            if (file == null || file.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(Map.of("message", "No image selected."));
            }

            String contentType = file.getContentType();

            if (contentType == null ||
                    !ALLOWED_TYPES.contains(contentType.toLowerCase())) {

                return ResponseEntity.badRequest()
                        .body(Map.of(
                                "message",
                                "Only JPG, PNG and WEBP images are allowed."
                        ));
            }

            // 100 MB limit for image and video uploads
            if (file.getSize() > 100L * 1024 * 1024) {
                return ResponseEntity.badRequest()
                        .body(Map.of(
                                "message",
                                "File must be smaller than 100MB."
                        ));
            }

            Files.createDirectories(UPLOAD_DIR);

            String originalName =
                    StringUtils.cleanPath(
                            file.getOriginalFilename() == null
                                    ? "image"
                                    : file.getOriginalFilename()
                    );

            String extension = "";

            int dot = originalName.lastIndexOf('.');

            if (dot >= 0) {
                extension = originalName.substring(dot)
                        .toLowerCase();
            }

            String filename =
                    UUID.randomUUID() + extension;

            Path target =
                    UPLOAD_DIR.resolve(filename)
                            .normalize();

            if (!target.startsWith(UPLOAD_DIR)) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(Map.of(
                                "message",
                                "Invalid file name."
                        ));
            }

            Files.copy(
                    file.getInputStream(),
                    target,
                    StandardCopyOption.REPLACE_EXISTING
            );

            String url = "/uploads/" + filename;

            return ResponseEntity.ok(
                    Map.of(
                            "url", url,
                            "filename", filename
                    )
            );

        } catch (IOException e) {
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of(
                            "message",
                            "Failed to upload image."
                    ));
        }
    }
}