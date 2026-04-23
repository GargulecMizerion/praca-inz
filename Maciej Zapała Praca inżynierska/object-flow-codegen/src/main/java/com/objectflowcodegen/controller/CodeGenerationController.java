package com.objectflowcodegen.controller;

import com.objectflowcodegen.model.FlowModels.*;
import com.objectflowcodegen.service.CodeGeneratorService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5173")
public class CodeGenerationController {

    private final CodeGeneratorService codeGeneratorService;

    public CodeGenerationController(CodeGeneratorService codeGeneratorService) {
        this.codeGeneratorService = codeGeneratorService;
    }

    @PostMapping("/generate-code")
    public ResponseEntity<byte[]> generateCode(@RequestBody FlowRequest request) {
        try {
            byte[] zipData = codeGeneratorService.generateProjectZip(request);

            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"project_code.zip\"")
                    .contentType(MediaType.APPLICATION_OCTET_STREAM)
                    .body(zipData);

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().build();
        }
    }
}