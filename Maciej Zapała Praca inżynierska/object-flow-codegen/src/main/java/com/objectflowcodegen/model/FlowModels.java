package com.objectflowcodegen.model;

import lombok.Data;
import java.util.List;
import java.util.Map;

@Data
public class FlowModels {

    @Data
    public static class FlowRequest {
        private List<MapSchema> maps;
        private String currentMapId;
        private Map<String, SymbolDef> globalSymbols;
        private Map<String, FunctionDef> functions;
    }

    @Data
    public static class MapSchema {
        private String id;
        private String name;
        private List<NodeDto> nodes;
        private List<EdgeDto> edges;
        private Map<String, SymbolDef> symbols;
        private Map<String, SymbolDef> globalSymbols; // Pola klasy
        private Map<String, FunctionDef> functions;   // Metody klasy
    }

    @Data
    public static class SymbolDef {
        private String type;
        private boolean isArray;
    }

    @Data
    public static class FunctionDef {
        private String id;
        private String name;
        private List<ArgDef> args;
        private String returnType;
    }

    @Data
    public static class ArgDef {
        private String name;
        private String type;
    }

    @Data
    public static class NodeDto {
        private String id;
        private String type;
        private Map<String, Object> data;
        private Position position;
    }

    @Data
    public static class EdgeDto {
        private String id;
        private String source;
        private String target;
        private String sourceHandle;
        private String targetHandle;
    }

    @Data
    public static class Position {
        private double x;
        private double y;
    }
}