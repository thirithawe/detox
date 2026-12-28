package com.aquabloom.detox.util;

import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.concurrent.ThreadLocalRandom;

@Component
public class OrderNumberGenerator {

    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyyMMdd");

    public String generate() {
        String datePart = LocalDate.now().format(DATE_FORMATTER);
        int randomSuffix = ThreadLocalRandom.current().nextInt(1000, 10000);
        return "ORD-" + datePart + "-" + randomSuffix;
    }
}
