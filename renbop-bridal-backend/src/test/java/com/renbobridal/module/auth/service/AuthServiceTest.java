package com.renbobridal.module.auth.service;

import com.renbobridal.common.exception.AppException;
import com.renbobridal.common.security.LoginAttemptService;
import com.renbobridal.common.service.EmailService;
import com.renbobridal.common.util.JwtUtil;
import com.renbobridal.module.auth.dto.AuthResponse;
import com.renbobridal.module.auth.dto.LoginRequest;
import com.renbobridal.module.auth.dto.RegisterRequest;
import com.renbobridal.common.exception.ErrorCode;
import org.mockito.ArgumentCaptor;
import com.renbobridal.module.auth.entity.User;
import com.renbobridal.module.auth.repository.PasswordResetTokenRepository;
import com.renbobridal.module.auth.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private PasswordEncoder passwordEncoder;
    @Mock
    private JwtUtil jwtUtil;
    @Mock
    private PasswordResetTokenRepository passwordResetTokenRepository;
    @Mock
    private EmailService emailService;
    @Mock
    private LoginAttemptService loginAttemptService;

    @InjectMocks
    private AuthService authService;

    @Test
    void login_Success_Without2FA() {
        // Arrange
        LoginRequest request = new LoginRequest("test@gmail.com", "password123");
        User user = User.builder()
                .id(1L)
                .email("test@gmail.com")
                .password("encodedPassword")
                .role(User.Role.CUSTOMER)
                .is2FaEnabled(false)
                .isVerified(true) // tài khoản đã xác thực email (luồng xác thực được thêm sau khi viết ca này)
                .build();

        when(loginAttemptService.isBlocked("test@gmail.com")).thenReturn(false);
        when(userRepository.findByEmail("test@gmail.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("password123", "encodedPassword")).thenReturn(true);
        when(jwtUtil.generateAccessToken(1L, "test@gmail.com", "CUSTOMER")).thenReturn("accessToken");
        when(jwtUtil.generateRefreshToken(1L, "test@gmail.com", "CUSTOMER")).thenReturn("refreshToken");

        // Act
        AuthResponse response = authService.login(request);

        // Assert
        assertNotNull(response);
        assertEquals("accessToken", response.getAccessToken());
        assertFalse(response.isRequires2Fa());
        verify(loginAttemptService).loginSucceeded("test@gmail.com");
    }

    @Test
    void login_Success_With2FA_ReturnsTempToken() {
        // Arrange
        LoginRequest request = new LoginRequest("test@gmail.com", "password123");
        User user = User.builder()
                .id(1L)
                .email("test@gmail.com")
                .password("encodedPassword")
                .role(User.Role.CUSTOMER)
                .is2FaEnabled(true)
                .isVerified(true)
                .build();

        when(loginAttemptService.isBlocked("test@gmail.com")).thenReturn(false);
        when(userRepository.findByEmail("test@gmail.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("password123", "encodedPassword")).thenReturn(true);
        when(jwtUtil.generateTempToken(1L, "test@gmail.com", "CUSTOMER")).thenReturn("tempToken");

        // Act
        AuthResponse response = authService.login(request);

        // Assert
        assertNotNull(response);
        assertTrue(response.isRequires2Fa());
        assertEquals("tempToken", response.getTempToken());
        verify(emailService).sendCustomEmail(anyString(), anyString(), anyString(), anyString());
        verify(userRepository).save(user);
    }

    @Test
    void login_AccountLocked_ThrowsException() {
        // Arrange
        LoginRequest request = new LoginRequest("test@gmail.com", "password123");
        when(loginAttemptService.isBlocked("test@gmail.com")).thenReturn(true);

        // Act & Assert
        assertThrows(AppException.class, () -> authService.login(request));
        verify(userRepository, never()).findByEmail(anyString());
    }

    @Test
    void login_WrongPassword_ThrowsExceptionAndRecordsFailedAttempt() {
        // Arrange
        LoginRequest request = new LoginRequest("test@gmail.com", "wrongPassword");
        User user = User.builder().email("test@gmail.com").password("encodedPassword").build();

        when(loginAttemptService.isBlocked("test@gmail.com")).thenReturn(false);
        when(userRepository.findByEmail("test@gmail.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("wrongPassword", "encodedPassword")).thenReturn(false);

        // Act & Assert
        assertThrows(AppException.class, () -> authService.login(request));
        verify(loginAttemptService).loginFailed("test@gmail.com");
    }

    // ── Bổ sung đợt tối ưu (v4): hồi quy mức đơn vị cho các lỗi đã sửa ───────────

    @Test
    void register_NormalizesEmailBeforeDuplicateCheck_BUG08() {
        RegisterRequest req = new RegisterRequest();
        req.setName("Cô Dâu");
        req.setEmail("  Bride.Test@Mail.COM ");
        req.setPassword("Password1");
        when(userRepository.existsByEmail("bride.test@mail.com")).thenReturn(true);

        AppException ex = assertThrows(AppException.class, () -> authService.register(req));
        assertEquals(ErrorCode.EMAIL_ALREADY_EXISTS, ex.getErrorCode());
        verify(userRepository).existsByEmail("bride.test@mail.com");
        verify(userRepository, never()).save(any());
    }

    @Test
    void register_StoresNormalizedEmail_BUG08() {
        RegisterRequest req = new RegisterRequest();
        req.setName("Cô Dâu");
        req.setEmail(" New.User@Mail.com");
        req.setPassword("Password1");
        when(userRepository.existsByEmail("new.user@mail.com")).thenReturn(false);
        when(passwordEncoder.encode("Password1")).thenReturn("enc");
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0); u.setId(7L); return u; });
        when(jwtUtil.generateTempToken(eq(7L), anyString(), anyString())).thenReturn("temp");

        authService.register(req);

        ArgumentCaptor<User> cap = ArgumentCaptor.forClass(User.class);
        verify(userRepository, atLeastOnce()).save(cap.capture());
        assertEquals("new.user@mail.com", cap.getAllValues().get(0).getEmail());
        assertFalse(cap.getAllValues().get(0).isVerified());
    }

    @Test
    void login_UnverifiedAccount_GoesToEmailVerification() {
        User user = User.builder().id(2L).email("test@gmail.com").password("enc")
                .role(User.Role.CUSTOMER).isVerified(false).build();
        when(loginAttemptService.isBlocked("test@gmail.com")).thenReturn(false);
        when(userRepository.findByEmail("test@gmail.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("password123", "enc")).thenReturn(true);
        when(jwtUtil.generateTempToken(2L, "test@gmail.com", "CUSTOMER")).thenReturn("temp");

        AuthResponse res = authService.login(new LoginRequest("test@gmail.com", "password123"));

        assertNull(res.getAccessToken(), "Chưa xác thực email thì không được cấp access token");
        verify(jwtUtil, never()).generateAccessToken(anyLong(), anyString(), anyString());
    }

    @Test
    void login_AdminAlwaysRequires2FA_BR02() {
        User admin = User.builder().id(3L).email("admin@renbop.com").password("enc")
                .role(User.Role.ADMIN).isVerified(true).is2FaEnabled(false).build();
        when(loginAttemptService.isBlocked("admin@renbop.com")).thenReturn(false);
        when(userRepository.findByEmail("admin@renbop.com")).thenReturn(Optional.of(admin));
        when(passwordEncoder.matches("Admin@123", "enc")).thenReturn(true);
        when(jwtUtil.generateTempToken(3L, "admin@renbop.com", "ADMIN")).thenReturn("temp");

        AuthResponse res = authService.login(new LoginRequest("admin@renbop.com", "Admin@123"));

        assertTrue(res.isRequires2Fa());
        assertNull(res.getAccessToken());
    }

    @Test
    void login_EmailUppercase_IsNormalizedLikeRegister_BUG08() {
        User user = User.builder().id(1L).email("test@gmail.com").password("enc")
                .role(User.Role.CUSTOMER).isVerified(true).build();
        when(loginAttemptService.isBlocked("test@gmail.com")).thenReturn(false);
        when(userRepository.findByEmail("test@gmail.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("password123", "enc")).thenReturn(true);
        when(jwtUtil.generateAccessToken(1L, "test@gmail.com", "CUSTOMER")).thenReturn("access");
        when(jwtUtil.generateRefreshToken(1L, "test@gmail.com", "CUSTOMER")).thenReturn("refresh");

        AuthResponse res = authService.login(new LoginRequest("Test@Gmail.COM", "password123"));

        assertEquals("access", res.getAccessToken());
    }

    // ── v5 (sửa lần 4): thông điệp riêng cho OTP – BUG-06, BR21 ───────────────────────

    private User adminWithOtp(String code, java.time.Instant expiry) {
        User u = User.builder().id(3L).email("admin@renbop.com").password("enc").role(User.Role.ADMIN).isVerified(true).build();
        u.setTwoFactorCode(code); u.setTwoFactorExpiry(expiry);
        return u;
    }

    @Test
    void verify2Fa_WrongCode_ReturnsInvalidOtp_BUG06() {
        com.renbobridal.module.auth.dto.Verify2FaRequest req = new com.renbobridal.module.auth.dto.Verify2FaRequest();
        req.setTempToken("temp"); req.setCode("000000");
        when(jwtUtil.isTempToken("temp")).thenReturn(true);
        when(jwtUtil.getUserIdFromToken("temp")).thenReturn(3L);
        when(userRepository.findById(3L)).thenReturn(Optional.of(adminWithOtp("123456", java.time.Instant.now().plusSeconds(120))));
        AppException ex = assertThrows(AppException.class, () -> authService.verify2Fa(req));
        assertEquals(ErrorCode.INVALID_OTP, ex.getErrorCode());
        assertEquals("Mã xác thực không đúng", ex.getErrorCode().getMessage());
    }

    @Test
    void verify2Fa_ExpiredCode_ReturnsOtpExpired_BUG06() {
        com.renbobridal.module.auth.dto.Verify2FaRequest req = new com.renbobridal.module.auth.dto.Verify2FaRequest();
        req.setTempToken("temp"); req.setCode("123456");
        when(jwtUtil.isTempToken("temp")).thenReturn(true);
        when(jwtUtil.getUserIdFromToken("temp")).thenReturn(3L);
        when(userRepository.findById(3L)).thenReturn(Optional.of(adminWithOtp("123456", java.time.Instant.now().minusSeconds(60))));
        AppException ex = assertThrows(AppException.class, () -> authService.verify2Fa(req));
        assertEquals(ErrorCode.OTP_EXPIRED, ex.getErrorCode());
    }
}
