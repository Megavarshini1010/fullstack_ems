package com.citpl.employee.model;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

import lombok.Data;

@Document(collection = "employee")
@Data
public class Employee {

    @Id
    private String id;
 
    @Indexed(unique = true)
    @Field("employeeId")
    private String employeeId;

    @Indexed
    @Field("employeeName")
    private String employeeName;

    @Field("salary")
    private Double salary;

    // Stored as department ID (reference to Department collection)
    @Field("departmentId")
    private String departmentId;

    // Stored as department name for easy display
    @Field("departmentName")
    private String departmentName;

 @Field("roleId")
private List<String> roleIds = new ArrayList<>();


@Field("roleName")
private List<String> roleNames = new ArrayList<>();

    @Field("status")
    private EmployeeStatus status = EmployeeStatus.ACTIVE;

    @Field("deleted")
    private boolean deleted = false;

    @CreatedDate
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;

    public enum EmployeeStatus {
        ACTIVE,
        INACTIVE
    }
}
