package com.redesocial.dto;

import lombok.Data;

@Data
public class PostRequest {
    private String title;
    private String description;
    private String photoLink;
    private String videoLink;
    private Boolean privatePost;
}