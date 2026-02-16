package com.valkai.sikkal.controller;

import com.valkai.sikkal.entity.Note;
import com.valkai.sikkal.entity.User;
import com.valkai.sikkal.repository.NoteRepository;
import com.valkai.sikkal.repository.UserRepository;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notes")
@CrossOrigin(origins = "http://localhost:5173")
public class NoteController {

    private final NoteRepository noteRepository;
    private final UserRepository userRepository;

    public NoteController(NoteRepository noteRepository,
                          UserRepository userRepository) {
        this.noteRepository = noteRepository;
        this.userRepository = userRepository;
    }

    // 🔥 GET ONLY LOGGED-IN USER NOTES
    @GetMapping
    public List<Note> getAllNotes(Authentication authentication) {

        String email = authentication.getName();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return noteRepository.findByUser(user);
    }

    // 🔥 CREATE NOTE FOR LOGGED-IN USER
    @PostMapping
    public Note createNote(@RequestBody Note note,
                           Authentication authentication) {

        String email = authentication.getName();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        note.setUser(user);

        return noteRepository.save(note);
    }

    // 🔥 UPDATE ONLY IF OWNER
    @PatchMapping("/{id}")
    public Note updateNote(@PathVariable Long id,
                           @RequestBody Note updatedNote,
                           Authentication authentication) {

        String email = authentication.getName();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return noteRepository.findById(id).map(note -> {

            if (!note.getUser().getId().equals(user.getId())) {
                throw new RuntimeException("Unauthorized");
            }

            note.setTitle(updatedNote.getTitle());
            note.setContent(updatedNote.getContent());
            note.setSubject(updatedNote.getSubject());

            return noteRepository.save(note);

        }).orElseThrow(() -> new RuntimeException("Note not found"));
    }

    // 🔥 DELETE ONLY IF OWNER
    @DeleteMapping("/{id}")
    public void deleteNote(@PathVariable Long id,
                           Authentication authentication) {

        String email = authentication.getName();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Note note = noteRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Note not found"));

        if (!note.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Unauthorized");
        }

        noteRepository.delete(note);
    }
}
