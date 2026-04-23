package com.objectflowcodegen.service;

import com.objectflowcodegen.model.FlowModels.*;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;
import java.util.stream.Collectors;

@Service
public class CodeGeneratorService {

    public byte[] generateProjectZip(FlowRequest request) throws IOException {
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        try (ZipOutputStream zos = new ZipOutputStream(baos)) {
            for (MapSchema map : request.getMaps()) {
                String className = capitalize(map.getName());
                String code = generateClassCode(map, request);

                ZipEntry entry = new ZipEntry(className + ".java");
                zos.putNextEntry(entry);
                zos.write(code.getBytes(StandardCharsets.UTF_8));
                zos.closeEntry();
            }
        }
        return baos.toByteArray();
    }

    private String generateClassCode(MapSchema map, FlowRequest request) {
        StringBuilder sb = new StringBuilder();
        String className = capitalize(map.getName());
        sb.append("import java.util.*;\n\n");
        sb.append("public class ").append(className).append(" {\n\n");
        if (map.getGlobalSymbols() != null) {
            map.getGlobalSymbols().forEach((name, def) -> {
                sb.append("    public ").append(mapType(def.getType()));
                if (def.isArray()) sb.append("[]");
                sb.append(" ").append(name).append(";\n");
            });
            sb.append("\n");
        }
        NodeDto startNode = findStartNode(map.getNodes());
        if (startNode != null) {
            if ("Main".equals(className)) {
                sb.append("    public static void main(String[] args) {\n");
                sb.append("        new Main().run();\n");
                sb.append("    }\n\n");
                sb.append("    public void run() {\n");
                sb.append(traverseGraph(startNode, map.getNodes(), map.getEdges(), "        "));
                sb.append("    }\n");
            }
        }
        List<NodeDto> funcStarts = map.getNodes().stream()
                .filter(n -> "function-start".equals(n.getType()))
                .toList();
        for (NodeDto funcNode : funcStarts) {
            sb.append("\n").append(generateMethod(funcNode, map.getNodes(), map.getEdges()));
        }
        sb.append("}\n");
        return sb.toString();
    }

    // Generowanie pojedynczej metody
    private String generateMethod(NodeDto startNode, List<NodeDto> nodes, List<EdgeDto> edges) {
        String name = (String) startNode.getData().get("name");
        String returnType = (String) startNode.getData().get("returnType");
        List<Map<String, String>> args = (List<Map<String, String>>) startNode.getData().get("args");
        StringBuilder sb = new StringBuilder();
        sb.append("    public ").append(mapType(returnType)).append(" ").append(name).append("(");
        if (args != null) {
            for (int i = 0; i < args.size(); i++) {
                Map<String, String> arg = args.get(i);
                sb.append(mapType(arg.get("type"))).append(" ").append(arg.get("name"));
                if (i < args.size() - 1) sb.append(", ");
            }
        }
        sb.append(") {\n");
        NodeDto firstNode = findNextNode(startNode.getId(), edges, nodes, null);
        sb.append(traverseGraph(firstNode, nodes, edges, "        "));
        sb.append("    }\n");
        return sb.toString();
    }

    private String traverseGraph(NodeDto currentNode, List<NodeDto> nodes, List<EdgeDto> edges, String indent) {
        if (currentNode == null) return "";
        StringBuilder sb = new StringBuilder();
        Set<String> visitedInPath = new HashSet<>();
        while (currentNode != null) {
            if (visitedInPath.contains(currentNode.getId()) && !"loop-end".equals(currentNode.getType())) {
                break;
            }
            visitedInPath.add(currentNode.getId());
            boolean stopFlow = false;
            NodeDto nextNode = null;
            switch (currentNode.getType()) {
                case "loop":
                    String reps = String.valueOf(currentNode.getData().get("repetitions"));
                    String iVar = "i" + Math.abs(currentNode.getId().hashCode() % 1000);
                    sb.append(indent).append("for (int ").append(iVar).append("=0; ")
                            .append(iVar).append("<").append(reps).append("; ")
                            .append(iVar).append("++) {\n");
                    NodeDto bodyNode = findNextNode(currentNode.getId(), edges, nodes, "loop-body-start");
                    sb.append(traverseGraph(bodyNode, nodes, edges, indent + "    "));
                    sb.append(indent).append("}\n");
                    nextNode = findNextNode(currentNode.getId(), edges, nodes, "out");
                    break;
                case "declaration":
                    String name = (String) currentNode.getData().get("name");
                    String type = (String) currentNode.getData().get("type");
                    boolean isArray = Boolean.TRUE.equals(currentNode.getData().get("isArray"));
                    String javaType = mapType(type);
                    sb.append(indent).append(javaType);
                    if (isArray) sb.append("[]");
                    sb.append(" ").append(name);
                    if (isArray) sb.append(" = new ").append(javaType).append("[0]");
                    else if ("int".equals(javaType) || "double".equals(javaType)) sb.append(" = 0");
                    else if ("boolean".equals(javaType)) sb.append(" = false");
                    else sb.append(" = null");
                    sb.append(";\n");
                    break;
                case "assign":
                    String varName = (String) currentNode.getData().get("varName");
                    String val = String.valueOf(currentNode.getData().get("value"));
                    sb.append(indent).append(varName).append(" = ").append(val).append(";\n");
                    break;
                case "output":
                    String msg = String.valueOf(currentNode.getData().get("message"));
                    sb.append(indent).append("System.out.println(").append(msg).append(");\n");
                    break;
                case "call":
                    String funcName = (String) currentNode.getData().get("functionName");
                    String targetObj = (String) currentNode.getData().get("targetObject");
                    Map<String, Object> argMap = (Map<String, Object>) currentNode.getData().get("argValues");
                    String argsStr = "";
                    if (argMap != null && !argMap.isEmpty()) {
                        argsStr = String.join(", ", argMap.values().stream().map(String::valueOf).toList());
                    }
                    sb.append(indent);
                    if (targetObj != null && !targetObj.isEmpty()) {
                        sb.append(targetObj).append(".");
                    }
                    sb.append(funcName).append("(").append(argsStr).append(");\n");
                    break;
                case "decision":
                    String cond = (String) currentNode.getData().get("condition");
                    sb.append(indent).append("if (").append(cond).append(") {\n");
                    NodeDto trueNode = findNextNode(currentNode.getId(), edges, nodes, "true");
                    sb.append(traverseGraph(trueNode, nodes, edges, indent + "    "));
                    sb.append(indent).append("} else {\n");
                    NodeDto falseNode = findNextNode(currentNode.getId(), edges, nodes, "false");
                    sb.append(traverseGraph(falseNode, nodes, edges, indent + "    "));
                    sb.append(indent).append("}\n");
                    stopFlow = true;
                    break;
                case "function-end":
                    String retVal = (String) currentNode.getData().get("returnValue");
                    if (retVal != null && !retVal.isEmpty()) {
                        sb.append(indent).append("return ").append(retVal).append(";\n");
                    }
                    stopFlow = true;
                    break;
                case "finish":
                    stopFlow = true;
                    break;
            }

            if (stopFlow) break;
            if (nextNode == null) {
                nextNode = findNextNode(currentNode.getId(), edges, nodes, null);
            }
            currentNode = nextNode;
        }
        return sb.toString();
    }

    // --- Helpers ---

    private NodeDto findStartNode(List<NodeDto> nodes) {
        return nodes.stream().filter(n -> "start".equals(n.getType())).findFirst().orElse(null);
    }

    private NodeDto findNextNode(String currentId, List<EdgeDto> edges, List<NodeDto> nodes, String sourceHandle) {
        for (EdgeDto edge : edges) {
            if (edge.getSource().equals(currentId)) {
                if (sourceHandle != null) {
                    if (sourceHandle.equals(edge.getSourceHandle())) {
                        return findNodeById(edge.getTarget(), nodes);
                    }
                } else {
                    if (!"back".equals(edge.getTargetHandle())) {
                        return findNodeById(edge.getTarget(), nodes);
                    }
                }
            }
        }
        return null;
    }

    private NodeDto findNodeById(String id, List<NodeDto> nodes) {
        return nodes.stream().filter(n -> n.getId().equals(id)).findFirst().orElse(null);
    }

    private String mapType(String type) {
        if (type == null || Objects.equals(type, "void")) return "void";
        switch (type) {
            case "integer": return "int";
            case "string": return "String";
            case "boolean": return "boolean";
            case "double": return "double";
            default: return capitalize(type);
        }
    }

    private String capitalize(String str) {
        if (str == null || str.isEmpty()) return str;
        return str.substring(0, 1).toUpperCase() + str.substring(1);
    }
}