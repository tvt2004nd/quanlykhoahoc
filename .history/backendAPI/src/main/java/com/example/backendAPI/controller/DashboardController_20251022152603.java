package com.example.backendAPI.controller;

import org.springframework.web.bind.annotation.RestController;

import com.example.backendAPI.service.DashboardService;

@RestController
public class DashboardController {
    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }
  
}
