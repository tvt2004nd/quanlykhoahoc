package com.example.backendAPI.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.backendAPI.domain.userRoles;
@Repository
public interface UserRoleRepository extends JpaRepository<userRoles, Integer>{
    Optional <List<userRoles>> findByRoleId(int role_id);
}
