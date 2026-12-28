package com.aquabloom.detox.event;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
public class NotificationWebSocketListener {

    private static final Logger log = LoggerFactory.getLogger(NotificationWebSocketListener.class);

    private final SimpMessagingTemplate messagingTemplate;

    public NotificationWebSocketListener(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT, fallbackExecution = true)
    public void handleNotificationCreated(NotificationCreatedEvent event) {
        log.debug("Dispatching WebSocket notification AFTER_COMMIT to {}", event.getRecipientEmail());
        messagingTemplate.convertAndSendToUser(
                event.getRecipientEmail(),
                "/queue/notifications",
                event.getNotification()
        );
    }
}
