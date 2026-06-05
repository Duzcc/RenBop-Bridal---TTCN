package com.renbobridal.common.security;

import com.renbobridal.module.auth.repository.CustomerMeasurementRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Service("securityService")
@RequiredArgsConstructor
public class SecurityService {

    private final CustomerMeasurementRepository measurementRepository;

    /**
     * Kiểm tra xem userId truyền vào có khớp với userId đang đăng nhập hay không.
     * Dùng trong @PreAuthorize("@securityService.isCurrentUser(#userId)")
     * 
     * @param userId ID của người dùng cần kiểm tra
     * @return true nếu khớp, false nếu không hoặc chưa đăng nhập
     */
    public boolean isCurrentUser(Long userId) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        
        if (authentication == null || !authentication.isAuthenticated()) {
            return false;
        }

        Object principal = authentication.getPrincipal();
        
        // Trong JwtAuthFilter, chúng ta đang set principal là userId (Long)
        if (principal instanceof Long) {
            return principal.equals(userId);
        }
        
        return false;
    }

    /**
     * Kiểm tra xem người dùng hiện tại có phải là chủ sở hữu của bản ghi số đo này hay không.
     */
    public boolean isMeasurementOwner(Long measurementId) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        
        if (authentication == null || !authentication.isAuthenticated()) {
            return false;
        }

        Object principal = authentication.getPrincipal();
        if (!(principal instanceof Long)) {
            return false;
        }

        Long currentUserId = (Long) principal;
        return measurementRepository.findById(measurementId)
                .map(m -> m.getUser().getId().equals(currentUserId))
                .orElse(false);
    }
}
