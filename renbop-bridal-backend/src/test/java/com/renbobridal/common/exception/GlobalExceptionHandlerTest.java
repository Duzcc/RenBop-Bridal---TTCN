package com.renbobridal.common.exception;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/** Sửa lần 9 – lỗi phía máy khách phải trả mã 4xx đúng chuẩn, không rơi xuống 500. */
class GlobalExceptionHandlerTest {

    @RestController
    @RequestMapping("/demo")
    static class DemoController {
        @PostMapping("/payments")
        Map<String, String> create(@RequestParam Long orderId, @RequestBody Map<String, Object> body) {
            return Map.of("ok", "true");
        }

        @GetMapping("/boom")
        String boom() {
            throw new IllegalStateException("lỗi thật bên trong");
        }
    }

    MockMvc mvc;

    @BeforeEach
    void setUp() {
        mvc = MockMvcBuilders.standaloneSetup(new DemoController())
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    @Test
    @DisplayName("GET vào API chỉ nhận POST → 405, header Allow: POST, mã METHOD_NOT_ALLOWED")
    void wrongMethod_returns405() throws Exception {
        mvc.perform(get("/demo/payments").param("orderId", "1"))
                .andExpect(status().isMethodNotAllowed())
                .andExpect(header().string("Allow", containsString("POST")))
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.code").value("METHOD_NOT_ALLOWED"))
                .andExpect(jsonPath("$.message").value(containsString("GET")));
    }

    @Test
    @DisplayName("Thiếu tham số bắt buộc orderId → 400 MISSING_PARAMETER")
    void missingParameter_returns400() throws Exception {
        mvc.perform(post("/demo/payments").contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("MISSING_PARAMETER"))
                .andExpect(jsonPath("$.message").value(containsString("orderId")));
    }

    @Test
    @DisplayName("Gửi text/plain vào API nhận JSON → 415 UNSUPPORTED_MEDIA_TYPE")
    void wrongContentType_returns415() throws Exception {
        mvc.perform(post("/demo/payments").param("orderId", "1").contentType(MediaType.TEXT_PLAIN).content("x"))
                .andExpect(status().isUnsupportedMediaType())
                .andExpect(jsonPath("$.code").value("UNSUPPORTED_MEDIA_TYPE"));
    }

    @Test
    @DisplayName("Lỗi thật bên trong máy chủ vẫn trả 500 INTERNAL_ERROR, không lộ chi tiết")
    void realServerError_stillReturns500() throws Exception {
        mvc.perform(get("/demo/boom"))
                .andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.code").value("INTERNAL_ERROR"))
                .andExpect(jsonPath("$.message").value(org.hamcrest.Matchers.not(containsString("lỗi thật bên trong"))));
    }
}
