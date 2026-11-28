package com.inexa.store.repository;

import com.inexa.store.model.WebsiteSettings;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface WebsiteSettingsRepository
        extends MongoRepository<WebsiteSettings, String> {
}