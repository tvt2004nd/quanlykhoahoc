package com.example.backendAPI.dto; // Nên đặt trong package 'dto' riêng biệt

import java.util.Date;

public class UserDTO {

    private int id;
    private String avatar;
    private String name;
    private String email;
    private String phone;
    private Date birthday;
    // Có thể thêm một trường đơn giản để hiển thị vai trò (role) nếu cần,
    // nhưng không cần tham chiếu đến List<userRoles> Entity.

    // Constructor mặc định
    public UserDTO() {
    }

    // Constructor để ánh xạ từ Entity Users
    public UserDTO(com.example.backendAPI.domain.Users user) {
        this.id = user.getId();
        this.avatar = user.getAvatar();
        this.name = user.getName();
        this.email = user.getEmail();
        this.phone = user.getPhone();
        this.birthday = user.getBirthday();
    }

    // --- Getters và Setters ---

    public int getId() {
        return id;
    }

    public void setId(int id) {
        this.id = id;
    }

    public String getAvatar() {
        return avatar;
    }

    public void setAvatar(String avatar) {
        this.avatar = avatar;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public Date getBirthday() {
        return birthday;
    }

    public void setBirthday(Date birthday) {
        this.birthday = birthday;
    }
}