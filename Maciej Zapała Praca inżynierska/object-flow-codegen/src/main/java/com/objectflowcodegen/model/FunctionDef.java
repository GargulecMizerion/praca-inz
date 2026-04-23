package com.objectflowcodegen.model;

import lombok.Data;

import java.util.List;

@Data
public class FunctionDef {
    private String id;
    private String name;
    private List<ArgDef> args;
    private String returnType;
}
