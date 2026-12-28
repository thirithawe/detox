package com.aquabloom.detox.service;

import com.aquabloom.detox.dto.NotificationDto;
import com.aquabloom.detox.entity.User;

import java.util.List;

public interface NotificationService {
    NotificationDto createNotification(User user, String title, String message, String type);
    List<NotificationDto> getUserNotifications(Integer userId);
    long getUnreadCount(Integer userId);
    NotificationDto markAsRead(Integer userId, Integer notificationId);
    void markAllAsRead(Integer userId);
}
