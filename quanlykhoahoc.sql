USE quanlykhoahoc;

SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE user_roles;
TRUNCATE TABLE roles;
truncate table users;
ALTER TABLE user_roles AUTO_INCREMENT = 1;
ALTER TABLE users AUTO_INCREMENT = 1;
ALTER TABLE roles AUTO_INCREMENT = 1;
SET FOREIGN_KEY_CHECKS = 1;

INSERT INTO roles (name) VALUES
('ROLE_ADMIN'),
('ROLE_TEACHER'),
('ROLE_STUDENT');


insert into users
values(null,null,null,'admin@gmail.com','admin','$2a$12$OAD8c.jwCHJ1a2t.QaNrouR5Tud2Lq5u4pOqmPI3mHXYHYhTnGu7u',null);
insert into user_roles
values(null,1,1)