package com.renbobridal.common.service;

import com.renbobridal.config.AsyncConfig;
import org.junit.jupiter.api.Test;
import org.springframework.scheduling.annotation.Async;
import org.springframework.scheduling.annotation.EnableAsync;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.contains;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;

/** PERF-02: gửi email không được chặn yêu cầu HTTP. */
class EmailServiceAsyncTest {

    @Test
    void sendCustomEmail_DelegatesToAsyncDispatcher_PERF02() {
        MailDispatcher dispatcher = mock(MailDispatcher.class);
        EmailService service = new EmailService(dispatcher);

        service.sendCustomEmail("a@rbridal.test", "Mã xác nhận 2FA", "Mã xác nhận 2FA - Renbo Bridal", "<p>123456</p>");

        verify(dispatcher).send(eq("a@rbridal.test"), eq("Mã xác nhận 2FA - Renbo Bridal"), contains("123456"));
    }

    @Test
    void dispatcher_RunsOnMailExecutor_AndAsyncIsEnabled_PERF02() throws Exception {
        Async async = MailDispatcher.class.getMethod("send", String.class, String.class, String.class).getAnnotation(Async.class);
        assertThat(async).isNotNull();
        assertThat(async.value()).isEqualTo("mailExecutor");
        assertThat(AsyncConfig.class.isAnnotationPresent(EnableAsync.class)).isTrue();
    }
}
