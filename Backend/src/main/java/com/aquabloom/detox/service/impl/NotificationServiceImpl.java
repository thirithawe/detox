package com.aquabloom.detox.service.impl;

import com.aquabloom.detox.dto.NotificationDto;
import com.aquabloom.detox.entity.Notification;
import com.aquabloom.detox.entity.User;
import com.aquabloom.detox.event.NotificationCreatedEvent;
import com.aquabloom.detox.exception.ResourceNotFoundException;
import com.aquabloom.detox.repository.NotificationRepository;
import com.aquabloom.detox.repository.UserSettingRepository;
import com.aquabloom.detox.service.NotificationService;
import com.aquabloom.detox.util.DtoMapper;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class NotificationServiceImpl implements NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserSettingRepository userSettingRepository;
    private final ApplicationEventPublisher eventPublisher;

    public NotificationServiceImpl(
            NotificationRepository notificationRepository,
            UserSettingRepository userSettingRepository,
            ApplicationEventPublisher eventPublisher) {
        this.notificationRepository = notificationRepository;
        this.userSettingRepository = userSettingRepository;
        this.eventPublisher = eventPublisher;
    }

    @Override
    @Transactional
    public NotificationDto createNotification(User user, String title, String message, String type) {
        Notification notification = new Notification();
        notification.setUser(user);
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setType(type);
        notification.setIsRead(false);
        NotificationDto dto = DtoMapper.toNotificationDto(notificationRepository.save(notification));

        boolean enabled = userSettingRepository.findByUserId(user.getId())
                .map(s -> Boolean.TRUE.equals(s.getNotificationsEnabled()))
                .orElse(true);

        if (enabled) {
            eventPublisher.publishEvent(new NotificationCreatedEvent(user.getEmail(), dto));
        }
        return dto;
    }

    @Override
    public List<NotificationDto> getUserNotifications(Integer userId) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(DtoMapper::toNotificationDto)
                .toList();
    }

    @Override
    public long getUnreadCount(Integer userId) {
        return notificationRepository.countByUserIdAndIsReadFalse(userId);
    }

    @Override
    @Transactional
    public NotificationDto markAsRead(Integer userId, Integer notificationId) {
        Notification notification = notificationRepository.findById(notificationId)
                .filter(n -> n.getUser().getId().equals(userId))
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found."));
        notification.setIsRead(true);
        return DtoMapper.toNotificationDto(notificationRepository.save(notification));
    }

    @Override
    @Transactional
    public void markAllAsRead(Integer userId) {
        notificationRepository.markAllAsReadByUserId(userId);
    }
}
