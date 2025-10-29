package com.example.backendAPI.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.backendAPI.domain.Roles;

@Repository
public interface RoleRepository extends  JpaRepository<Roles,Integer> {
    Optional <Roles> findByName(String name);
}
