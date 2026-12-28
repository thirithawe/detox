package com.aquabloom.detox.event;

import com.aquabloom.detox.dto.NotificationDto;

public class NotificationCreatedEvent {

    private final String recipientEmail;
    private final NotificationDto notification;

    public NotificationCreatedEvent(String recipientEmail, NotificationDto notification) {
        this.recipientEmail = recipientEmail;
        this.notification = notification;
    }

    public String getRecipientEmail() {
        return recipientEmail;
    }

    public NotificationDto getNotification() {
        return notification;
    }
}
