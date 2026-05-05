package com.citpl.employee.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.DBRef;
import org.springframework.data.mongodb.core.index.Indexed;

import java.time.LocalDateTime;

@Document(collection = "hierarchy")
@Data
public class Hierarchy {

    @Id
    private String id;  // MongoDB auto-generates ObjectId

    @DBRef
    @Indexed(unique = true)  // one hierarchy record per employee
    private Employee employee;

    @DBRef
    private Employee manager;  // null if top-level (CEO/Admin)

    private String designation;       // e.g. "Senior Manager"
    private Integer designationLevel; // e.g. 1=CEO, 2=VP, 3=Manager...

    private boolean deleted = false;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}