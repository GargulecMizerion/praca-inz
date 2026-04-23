package com.objectflowcodegen.model;

import lombok.Data;

import java.util.List;
import java.util.Map;

@Data
public class MapSchema {
    private String id;
    private String name;
    private List<NodeDto> nodes;
    private List<EdgeDto> edges;
    private Map<String, SymbolDef> symbols;
    private Map<String, SymbolDef> globalSymbols;
}
