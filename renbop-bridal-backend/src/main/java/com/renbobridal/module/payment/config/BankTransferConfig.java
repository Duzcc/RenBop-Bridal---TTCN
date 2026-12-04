package com.renbobridal.module.payment.config;

import lombok.Getter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;

/**
 * Chuyển khoản ngân hàng: mã QR tạo bằng VietQR, xác nhận tiền vào qua webhook SePay.
 */
@Configuration
@Getter
public class BankTransferConfig {

    /** Mã ngân hàng theo VietQR (vd: MB, VCB, 970422) */
    @Value("${bank-transfer.bank-id}")
    private String bankId;

    @Value("${bank-transfer.account-no}")
    private String accountNo;

    @Value("${bank-transfer.account-name}")
    private String accountName;

    @Value("${bank-transfer.qr-template:compact2}")
    private String qrTemplate;

    /** Nội dung chuyển khoản = prefix + mã thanh toán; SePay gửi lại nội dung này trong webhook */
    @Value("${bank-transfer.content-prefix:RB}")
    private String contentPrefix;

    @Value("${bank-transfer.sepay-api-key:}")
    private String sepayApiKey;

    public String transferContent(Long paymentId) {
        return contentPrefix + paymentId;
    }
}
