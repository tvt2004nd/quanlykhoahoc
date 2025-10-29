package com.example.backendAPI.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.backendAPI.domain.userRoles;
@Repository
public interface UserRoleRepository extends JpaRepository<userRoles, Integer>{
    
}
