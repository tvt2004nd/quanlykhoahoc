package com.example.backendAPI.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.backendAPI.domain.Teachers;
import com.example.backendAPI.domain.Users;

@Repository
public interface UserRepository extends JpaRepository<Users, Integer> {

    Optional<Users> findByEmail(String email);

    List<Users> findDistinctByUserRoles_Role_Name(String roleName);
   Optional< Users> findByTeacher(Teachers teacher);
}

