package com.inexa.store.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "website_settings")
public class WebsiteSettings {

    @Id
    private String id;

    private String heroImage;
    private String heroMediaType = "image";
    private String heroBadge;
    private String heroTitle;
    private String heroSubtitle;
    private String heroDescription;
    private String heroButton1Text;
    private String heroButton2Text;

    public WebsiteSettings() {
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getHeroImage() {
        return heroImage;
    }

    public void setHeroImage(String heroImage) {
        this.heroImage = heroImage;
    }

    public String getHeroMediaType() {
        return heroMediaType;
    }

    public void setHeroMediaType(String heroMediaType) {
        this.heroMediaType = heroMediaType;
    }

    public String getHeroBadge() {
        return heroBadge;
    }

    public void setHeroBadge(String heroBadge) {
        this.heroBadge = heroBadge;
    }

    public String getHeroTitle() {
        return heroTitle;
    }

    public void setHeroTitle(String heroTitle) {
        this.heroTitle = heroTitle;
    }

    public String getHeroSubtitle() {
        return heroSubtitle;
    }

    public void setHeroSubtitle(String heroSubtitle) {
        this.heroSubtitle = heroSubtitle;
    }

    public String getHeroDescription() {
        return heroDescription;
    }

    public void setHeroDescription(String heroDescription) {
        this.heroDescription = heroDescription;
    }

    public String getHeroButton1Text() {
        return heroButton1Text;
    }

    public void setHeroButton1Text(String heroButton1Text) {
        this.heroButton1Text = heroButton1Text;
    }

    public String getHeroButton2Text() {
        return heroButton2Text;
    }

    public void setHeroButton2Text(String heroButton2Text) {
        this.heroButton2Text = heroButton2Text;
    }
}