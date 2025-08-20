package com.example.backend;

import com.example.backend.model.Product;
import com.example.backend.service.ProductService;
import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.CommandLineRunner;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.util.Arrays;
import java.util.List;

@Component
public class MyCommandLineRunner implements CommandLineRunner {

    private final ProductService productService;
    private final RestTemplate restTemplate = new RestTemplate();

    public MyCommandLineRunner(ProductService productService) {
        this.productService = productService;
    }

    @Override
    public void run(String... args) {
        if (!productService.findAll().isEmpty()) {
            System.out.println("Seed skipped (product table already has rows).");
            return;
        }

        final int pageSize = 10;
        final int startSkip = 0;  // start from beginning this time
        final int maxPages = 1000; // effectively "all"

        int totalInserted = 0;
        for (int page = 0; page < maxPages; page++) {
            int skip = startSkip + page * pageSize;
            String url = String.format(
                    "https://dummyjson.com/products?limit=%d&skip=%d&select=title,price,description,minimumOrderQuantity,images",
                    pageSize, skip
            );

            try {
                ResponseEntity<DjResponse> resp = restTemplate.getForEntity(url, DjResponse.class);
                DjResponse body = resp.getBody();
                if (body == null || body.getProducts() == null || body.getProducts().isEmpty()) {
                    System.out.println("No more products at skip=" + skip + ". Stopping.");
                    break; // 🚨 stop if no more
                }

                for (DjProduct dj : body.getProducts()) {
                    Product p = new Product();
                    p.setTitle(dj.getTitle());
                    p.setPrice(dj.getPrice());
                    p.setDescription(dj.getDescription());
                    p.setQuantity(dj.getMinimumOrderQuantity() != null ? dj.getMinimumOrderQuantity() : 1);
                    p.setImageUrl((dj.getImages() != null && !dj.getImages().isEmpty()) ? dj.getImages().get(0) : null);
                    productService.save(p);
                    totalInserted++;
                }
                System.out.printf("Inserted page %d (skip=%d), total so far=%d%n", page, skip, totalInserted);
            } catch (Exception e) {
                System.err.println("Fetch failed for skip=" + skip + " : " + e.getMessage());
                break;
            }
        }

        System.out.println("Seeding complete. Total inserted: " + totalInserted);
    }

    // --- DTOs for DummyJSON ---

    @Setter
    @Getter
    public static class DjResponse {
        private List<DjProduct> products;
        private Integer total;
        private Integer skip;
        private Integer limit;

    }

    @Setter
    @Getter
    public static class DjProduct {
        private String title;
        private Double price;
        private String description;
        private Integer minimumOrderQuantity;
        private List<String> images;

    }
}