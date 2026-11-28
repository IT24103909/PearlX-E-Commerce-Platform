package com.inexa.store.controller;

import com.inexa.store.model.WebsiteSettings;
import com.inexa.store.repository.WebsiteSettingsRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/website")
public class WebsiteSettingsController {

    private final WebsiteSettingsRepository repository;

    public WebsiteSettingsController(
            WebsiteSettingsRepository repository) {
        this.repository = repository;
    }

    @GetMapping("/settings")
    public WebsiteSettings getSettings() {
        return repository.findAll()
                .stream()
                .findFirst()
                .orElseGet(this::createDefaultSettings);
    }

    @PutMapping("/settings")
    public WebsiteSettings updateSettings(
            @RequestBody WebsiteSettings settings) {

        WebsiteSettings existing = repository.findAll()
                .stream()
                .findFirst()
                .orElse(new WebsiteSettings());

        existing.setHeroImage(settings.getHeroImage());
        existing.setHeroMediaType(settings.getHeroMediaType());
        existing.setHeroBadge(settings.getHeroBadge());
        existing.setHeroTitle(settings.getHeroTitle());
        existing.setHeroSubtitle(settings.getHeroSubtitle());
        existing.setHeroDescription(settings.getHeroDescription());
        existing.setHeroButton1Text(settings.getHeroButton1Text());
        existing.setHeroButton2Text(settings.getHeroButton2Text());

        return repository.save(existing);
    }

    private WebsiteSettings createDefaultSettings() {
        WebsiteSettings settings = new WebsiteSettings();

        settings.setHeroImage("");
        settings.setHeroBadge("Next-generation shopping");
        settings.setHeroTitle("Protect your iPhone.");
        settings.setHeroSubtitle("Upgrade your experience.");
        settings.setHeroDescription(
                "Premium iPhones, tempered glass and accessories — curated for people who care about every detail."
        );
        settings.setHeroButton1Text("Shop iPhones");
        settings.setHeroButton2Text("Explore Protection");

        return repository.save(settings);
    }
}