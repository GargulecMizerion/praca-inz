package com.objectflowcodegen.model;

import lombok.Data;

import java.util.Map;

@Data
public class NodeDto {
    private String id;
    private String type;
    private Map<String, Object> data;
    private Position position;
}
