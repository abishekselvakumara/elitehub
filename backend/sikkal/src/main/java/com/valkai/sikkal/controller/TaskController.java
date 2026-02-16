package com.valkai.sikkal.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import com.valkai.sikkal.entity.Task;
import com.valkai.sikkal.entity.User;
import com.valkai.sikkal.repository.TaskRepository;
import com.valkai.sikkal.repository.UserRepository;

@RestController
@RequestMapping("/api/tasks")
@CrossOrigin(origins = "http://localhost:5173")
public class TaskController {

    @Autowired
    private TaskRepository taskRepository;

    @Autowired
    private UserRepository userRepository;

    // 🔥 GET ONLY LOGGED-IN USER TASKS
    @GetMapping
    public List<Task> getTasks(@RequestParam(required = false) String date,
                               Authentication authentication) {

        String email = authentication.getName();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (date != null) {
            return taskRepository.findByUserAndDate(user, date);
        }

        return taskRepository.findByUser(user);
    }

    // 🔥 SAVE TASK FOR LOGGED-IN USER
    @PostMapping
    public Task createTask(@RequestBody Task task,
                           Authentication authentication) {

        String email = authentication.getName();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        task.setUser(user);

        return taskRepository.save(task);
    }

    @PatchMapping("/{id}")
    public Task updateTask(@PathVariable Long id,
                           @RequestBody Task updatedTask,
                           Authentication authentication) {

        String email = authentication.getName();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return taskRepository.findById(id).map(task -> {

            // 🔒 SECURITY CHECK
            if (!task.getUser().getId().equals(user.getId())) {
                throw new RuntimeException("Unauthorized");
            }

            task.setCompleted(updatedTask.isCompleted());
            return taskRepository.save(task);

        }).orElseThrow(() -> new RuntimeException("Task not found"));
    }

    @DeleteMapping("/{id}")
    public void deleteTask(@PathVariable Long id,
                           Authentication authentication) {

        String email = authentication.getName();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Task not found"));

        // 🔒 SECURITY CHECK
        if (!task.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Unauthorized");
        }

        taskRepository.delete(task);
    }
}
