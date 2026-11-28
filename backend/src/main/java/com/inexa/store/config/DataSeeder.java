package com.inexa.store.config;

import com.inexa.store.model.Category;
import com.inexa.store.model.Product;
import com.inexa.store.model.ProductType;
import com.inexa.store.repository.CategoryRepository;
import com.inexa.store.repository.ProductRepository;
import com.inexa.store.repository.ProductTypeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;
import java.util.Map;

@Configuration
@RequiredArgsConstructor
public class DataSeeder {
    private final CategoryRepository categories;
    private final ProductTypeRepository types;
    private final ProductRepository products;

    @Bean
    CommandLineRunner seed() {
        return args -> {
            if (categories.count() == 0) {
                categories.saveAll(List.of(
                    Category.builder().name("iPhones").slug("iphones").description("Latest iPhones and premium devices").icon("📱").displayOrder(1).build(),
                    Category.builder().name("Tempered Glass").slug("tempered-glass").description("Smart screen protection for your iPhone").icon("🛡️").displayOrder(2).build(),
                    Category.builder().name("Back Covers").slug("back-covers").description("Protective cases with premium style").icon("◼️").displayOrder(3).build(),
                    Category.builder().name("Chargers").slug("chargers").description("Fast, reliable charging").icon("⚡").displayOrder(4).build(),
                    Category.builder().name("MagSafe").slug("magsafe").description("Magnetic accessories").icon("🧲").displayOrder(5).build()
                ));
            }
            if (types.count() == 0) {
                types.saveAll(List.of(
                    ProductType.builder().category("Tempered Glass").name("Normal Clear").description("Daily protection with HD clarity").icon("💎").displayOrder(1).build(),
                    ProductType.builder().category("Tempered Glass").name("Privacy").description("Reduce side-view visibility").icon("🔒").displayOrder(2).build(),
                    ProductType.builder().category("Tempered Glass").name("Anti-Glare").description("Reduce reflections").icon("☀️").displayOrder(3).build(),
                    ProductType.builder().category("Tempered Glass").name("Anti-Fingerprint").description("Cleaner, smoother touch").icon("👆").displayOrder(4).build(),
                    ProductType.builder().category("Tempered Glass").name("9H Premium").description("High hardness protection").icon("🛡️").displayOrder(5).build(),
                    ProductType.builder().category("Back Covers").name("Silicone").description("Soft premium everyday protection").icon("⬛").displayOrder(1).build(),
                    ProductType.builder().category("Back Covers").name("Clear").description("Show the original phone design").icon("◻️").displayOrder(2).build(),
                    ProductType.builder().category("Back Covers").name("Rugged").description("Maximum shock protection").icon("💥").displayOrder(3).build(),
                    ProductType.builder().category("Back Covers").name("MagSafe").description("Magnetic compatible cases").icon("🧲").displayOrder(4).build()
                ));
            }
            if (products.count() == 0) {
                products.saveAll(List.of(
                    Product.builder().name("ESR Privacy Tempered Glass").slug("esr-privacy-tempered-glass").category("Tempered Glass").brand("ESR").description("Premium privacy screen protector with smooth touch response.").price(5990.0).discountPrice(4490.0).stock(20).images(List.of("https://images.unsplash.com/photo-1602526212476-3f7d9f3a5d0e?auto=format&fit=crop&w=900&q=80")).productType("Privacy").compatibleModels(List.of("iPhone 16 Pro", "iPhone 16 Pro Max")).specifications(Map.of("Hardness","9H","Clarity","HD","Protection","Privacy")).featured(true).bestSeller(true).rating(4.8).reviewCount(126).sku("ESR-PRIV-001").warranty("6 Months").build(),
                    Product.builder().name("Spigen EZ Fit Tempered Glass").slug("spigen-ez-fit").category("Tempered Glass").brand("Spigen").description("Easy-installation premium screen protector.").price(4990.0).discountPrice(3990.0).stock(15).images(List.of("https://images.unsplash.com/photo-1556656793-08538906a9f8?auto=format&fit=crop&w=900&q=80")).productType("9H Premium").compatibleModels(List.of("iPhone 16", "iPhone 16 Pro")).specifications(Map.of("Hardness","9H","Installation","EZ Fit")).newArrival(true).rating(4.7).reviewCount(81).sku("SPG-EZ-002").warranty("6 Months").build(),
                    Product.builder().name("iNexa Silicone Back Cover").slug("inexa-silicone-case").category("Back Covers").brand("iNexa").description("Soft-touch silicone case with raised camera protection.").price(3990.0).discountPrice(3290.0).stock(25).images(List.of("https://images.unsplash.com/photo-1601593346740-925612772716?auto=format&fit=crop&w=900&q=80")).productType("Silicone").compatibleModels(List.of("iPhone 16", "iPhone 16 Pro", "iPhone 16 Pro Max")).colors(List.of("Black","Blue","Green","Purple")).specifications(Map.of("Material","Silicone","Feature","Shock Protection")).bestSeller(true).rating(4.9).reviewCount(203).sku("INX-SIL-003").warranty("3 Months").build(),
                    Product.builder().name("Anker 30W Fast Charger").slug("anker-30w-fast-charger").category("Chargers").brand("Anker").description("Compact USB-C fast charger for iPhone and accessories.").price(7990.0).stock(12).images(List.of("https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=900&q=80")).productType("30W").compatibleModels(List.of("iPhone 15", "iPhone 16", "iPhone 17")).specifications(Map.of("Output","30W","Port","USB-C","Feature","Fast Charging")).rating(4.8).reviewCount(94).sku("ANK-30W-004").warranty("12 Months").build()
                ));
            }
        };
    }
}
