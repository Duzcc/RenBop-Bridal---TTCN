package com.renbobridal.module.payment.dto;

import lombok.Data;

import java.math.BigDecimal;

/**
 * Payload SePay gửi tới webhook khi tài khoản có biến động (https://docs.sepay.vn/tich-hop-webhooks.html).
 */
@Data
public class SePayWebhookRequest {
    private Long id;
    private String gateway;
    private String transactionDate;
    private String accountNumber;
    private String subAccount;
    private String code;
    private String content;
    private String transferType;
    private String description;
    private BigDecimal transferAmount;
    private BigDecimal accumulated;
    private String referenceCode;
}
