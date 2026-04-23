package com.objectflowcodegen.model;

import lombok.Data;

import java.util.List;
import java.util.Map;

@Data
public class FlowRequest {
    private List<MapSchema> maps;
    private String currentMapId;
    private Map<String, SymbolDef> globalSymbols;
    private Map<String, FunctionDef> functions;
}

