package com.example.backendAPI.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.backendAPI.domain.Users;

@Repository
public interface UserRepository extends JpaRepository<Users, Integer> {
    public  User  findByName(String name){
        return 
    }
}
