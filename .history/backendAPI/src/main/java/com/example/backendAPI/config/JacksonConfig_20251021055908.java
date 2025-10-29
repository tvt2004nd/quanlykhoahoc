package com.example.backendAPI.config;

import com.fasterxml.jackson.datatype.hibernate5.Hibernate5Module;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class JacksonConfig {

    @Bean
    public Hibernate5Module hibernate5Module() {
        // Module này sẽ tự động xử lý các Proxy
        Hibernate5Module module = new Hibernate5Module();
        // Tùy chọn: Bật 'force lazy loading' nếu bạn muốn tải mọi thứ
        // module.configure(Hibernate5Module.Feature.FORCE_LAZY_LOADING, true);
        return module;
    }
}