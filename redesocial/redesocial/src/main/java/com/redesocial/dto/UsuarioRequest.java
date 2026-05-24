package com.redesocial.dto;

import lombok.Data;

@Data
public class UsuarioRequest {
    private String name;
    private String userName;
    private String phone;
    private String mail;
    private String password;
    private String profileLink;
    private String bio;
}