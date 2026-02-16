package com.valkai.sikkal.controller;

import com.valkai.sikkal.entity.Finance;
import com.valkai.sikkal.entity.User;
import com.valkai.sikkal.repository.FinanceRepository;
import com.valkai.sikkal.repository.UserRepository;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/finance")
@CrossOrigin(origins = "http://localhost:5173")
public class FinanceController {

    private final FinanceRepository financeRepository;
    private final UserRepository userRepository;

    public FinanceController(FinanceRepository financeRepository,
                             UserRepository userRepository) {
        this.financeRepository = financeRepository;
        this.userRepository = userRepository;
    }

    // 🔥 GET ONLY LOGGED-IN USER FINANCE
    @GetMapping
    public List<Finance> getFinance(@RequestParam(required = false) String date,
                                    Authentication authentication) {

        String email = authentication.getName();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (date != null) {
            return financeRepository.findByUserAndDate(user, date);
        }

        return financeRepository.findByUser(user);
    }

    // 🔥 SAVE FINANCE FOR LOGGED-IN USER
    @PostMapping
    public Finance addFinance(@RequestBody Finance finance,
                              Authentication authentication) {

        String email = authentication.getName();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        finance.setUser(user);

        return financeRepository.save(finance);
    }

    // 🔥 DELETE ONLY IF OWNER
    @DeleteMapping("/{id}")
    public void deleteFinance(@PathVariable Long id,
                              Authentication authentication) {

        String email = authentication.getName();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Finance finance = financeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Finance not found"));

        if (!finance.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Unauthorized");
        }

        financeRepository.delete(finance);
    }
}
