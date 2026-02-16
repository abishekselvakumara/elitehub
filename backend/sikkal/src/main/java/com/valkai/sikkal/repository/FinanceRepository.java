package com.valkai.sikkal.repository;

import com.valkai.sikkal.entity.Finance;
import com.valkai.sikkal.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FinanceRepository extends JpaRepository<Finance, Long> {

    List<Finance> findByUser(User user);

    List<Finance> findByUserAndDate(User user, String date);
}
