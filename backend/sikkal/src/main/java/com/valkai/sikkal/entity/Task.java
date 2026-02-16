package com.valkai.sikkal.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "tasks")
public class Task {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;
    private String date;
    private String priority;
    private boolean completed;

    // 🔥 LINK TASK TO USER
    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;

    public Task() {}

    // Getters
    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getDate() { return date; }
    public String getPriority() { return priority; }
    public boolean isCompleted() { return completed; }
    public User getUser() { return user; }

    // Setters
    public void setId(Long id) { this.id = id; }
    public void setTitle(String title) { this.title = title; }
    public void setDate(String date) { this.date = date; }
    public void setPriority(String priority) { this.priority = priority; }
    public void setCompleted(boolean completed) { this.completed = completed; }
    public void setUser(User user) { this.user = user; }
}
