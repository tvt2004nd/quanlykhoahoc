package com.example.backendAPI.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.backendAPI.domain.Users;
import com.example.backendAPI.domain.userRoles;

@Repository
public interface UserRepository extends JpaRepository<Users, Integer> {
  Optional<Users> findByEmail(String email);
  List<Users> findByRoleRoles(userRoles uRoles);
}
