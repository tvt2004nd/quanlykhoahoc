package com.example.backendAPI.repository;

import org.springframework.stereotype.Repository;

@Repository
public interface RoleRepository implements JpaRepository<Roles,Integer> {
    
}
