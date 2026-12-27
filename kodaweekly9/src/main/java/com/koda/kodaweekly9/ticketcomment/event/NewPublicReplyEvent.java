package com.koda.kodaweekly9.ticketcomment.event;

public record NewPublicReplyEvent (
    Long ticketId,
    Long authorId,
    Long recipientId
) {}
