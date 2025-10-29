package com.example.backendAPI.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.backendAPI.domain.Roles;
import com.example.backendAPI.domain.userRoles;
@Repository
public interface UserRoleRepository extends JpaRepository<userRoles, Integer>{
    List <userRoles> findByRole(Roles role);
    List<userRoles> findByUserId(Integer userId);
}
