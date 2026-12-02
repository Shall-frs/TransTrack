package com.transtrack;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class TranstrackApplication {

    public static void main(String[] args) {
        SpringApplication.run(TranstrackApplication.class, args);
        System.out.println("================================================");
        System.out.println("Backend TransTrack BERHASIL JALAN di Port 8080!");
        System.out.println("================================================");
    }
}