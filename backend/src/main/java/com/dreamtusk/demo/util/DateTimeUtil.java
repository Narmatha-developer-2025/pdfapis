package com.dreamtusk.demo.util;

import java.time.LocalDateTime;

public class DateTimeUtil {

    private DateTimeUtil() {}

    public static boolean isExpired(LocalDateTime expiresAt) {
        return LocalDateTime.now().isAfter(expiresAt);
    }
}
