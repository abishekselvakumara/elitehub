package com.valkai.sikkal.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.valkai.sikkal.entity.Note;
import com.valkai.sikkal.entity.User;

public interface NoteRepository extends JpaRepository<Note, Long> {

    List<Note> findByUser(User user);
}
