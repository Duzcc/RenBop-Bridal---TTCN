package com.renbobridal.module.payment.controller;

import com.renbobridal.module.payment.config.BankTransferConfig;
import com.renbobridal.module.payment.dto.SePayWebhookRequest;
import com.renbobridal.module.payment.service.PaymentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Map;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Payment", description = "Endpoints for payment processing")
public class PaymentController {

    private final PaymentService paymentService;
    private final BankTransferConfig bankTransferConfig;

    /** SePay gọi khi tài khoản nhận tiền có biến động; phải trả 200 kèm {"success": true}. */
    @PostMapping("/sepay-webhook")
    @Operation(summary = "SePay webhook (bank transaction notification)")
    public ResponseEntity<Map<String, Object>> sepayWebhook(
            @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authorization,
            @RequestBody SePayWebhookRequest transaction) {
        if (!validApiKey(authorization)) {
            log.warn("[SEPAY] Rejected webhook for transaction {}: invalid API key", transaction.getId());
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("success", false));
        }
        paymentService.handleSePayWebhook(transaction);
        return ResponseEntity.ok(Map.of("success", true));
    }

    private boolean validApiKey(String authorization) {
        String key = bankTransferConfig.getSepayApiKey();
        if (key == null || key.isBlank() || authorization == null) {
            return false;
        }
        return MessageDigest.isEqual(
                ("Apikey " + key).getBytes(StandardCharsets.UTF_8),
                authorization.trim().getBytes(StandardCharsets.UTF_8));
    }
}
