package com.renbobridal.module.order.service;

import com.renbobridal.common.exception.AppException;
import com.renbobridal.common.exception.ErrorCode;
import com.renbobridal.module.auth.entity.User;
import com.renbobridal.module.auth.repository.CustomerMeasurementRepository;
import com.renbobridal.module.auth.repository.UserRepository;
import com.renbobridal.module.email.service.EmailService;
import com.renbobridal.module.gamification.service.GamificationService;
import com.renbobridal.module.order.dto.OrderRequest;
import com.renbobridal.module.order.entity.Order;
import com.renbobridal.module.order.repository.OrderItemRepository;
import com.renbobridal.module.order.repository.OrderRepository;
import com.renbobridal.module.order.repository.TailoringOrderRepository;
import com.renbobridal.module.product.repository.ProductItemRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Stream;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/**
 * Kiểm thử đơn vị cho quy tắc nghiệp vụ của OrderService (bổ sung đợt tối ưu v4).
 * Hồi quy mức đơn vị cho BUG-09 (ngày thuê) và BUG-10 (chuyển trạng thái, BR15),
 * bao phủ đủ 16 cặp trạng thái (4 x 4) thay vì 6 ca chọn lọc ở mức API (SC17).
 */
@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class OrderServiceRulesTest {

    @Mock OrderRepository orderRepository;
    @Mock OrderItemRepository orderItemRepository;
    @Mock TailoringOrderRepository tailoringOrderRepository;
    @Mock CustomerMeasurementRepository measurementRepository;
    @Mock UserRepository userRepository;
    @Mock ProductItemRepository productItemRepository;
    @Mock EmailService emailService;
    @Mock GamificationService gamificationService;

    @InjectMocks OrderService orderService;

    private static final Set<String> ALLOWED = Set.of(
            "PENDING>IN_PROGRESS", "PENDING>CANCELLED",
            "IN_PROGRESS>COMPLETED", "IN_PROGRESS>CANCELLED");

    static Stream<Arguments> allPairs() {
        List<Arguments> out = new ArrayList<>();
        for (Order.Status from : Order.Status.values())
            for (Order.Status to : Order.Status.values())
                out.add(Arguments.of(from, to));
        return out.stream();
    }

    private Order order(Order.Status st) {
        User c = User.builder().id(10L).email("c@mail.com").fullName("Khách").role(User.Role.CUSTOMER).build();
        return Order.builder().id(1L).customer(c).orderType(Order.OrderType.PURCHASE)
                .status(st).totalAmount(BigDecimal.TEN).items(new ArrayList<>()).build();
    }

    @ParameterizedTest(name = "{0} -> {1}")
    @MethodSource("allPairs")
    void updateOrderStatus_FollowsStateMachine_BUG10(Order.Status from, Order.Status to) {
        when(orderRepository.findById(1L)).thenReturn(Optional.of(order(from)));
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> inv.getArgument(0));

        boolean allowed = from == to || ALLOWED.contains(from + ">" + to);
        if (allowed) {
            assertEquals(to.name(), orderService.updateOrderStatus(1L, to).getStatus());
        } else {
            AppException ex = assertThrows(AppException.class, () -> orderService.updateOrderStatus(1L, to));
            assertEquals(ErrorCode.INVALID_ORDER_STATUS_TRANSITION, ex.getErrorCode());
            verify(orderRepository, never()).save(any());
        }
    }

    private OrderRequest rental(LocalDate start, LocalDate end) {
        OrderRequest.ItemRequest it = new OrderRequest.ItemRequest();
        it.setProductItemId(5L);
        it.setPrice(BigDecimal.valueOf(1_000_000));
        it.setRentalStartDate(start);
        it.setRentalEndDate(end);
        OrderRequest r = new OrderRequest();
        r.setOrderType("RENTAL");
        r.setItems(List.of(it));
        return r;
    }

    private void assertRejectedBeforeReserving(OrderRequest r, ErrorCode expected) {
        when(userRepository.findById(10L)).thenReturn(Optional.of(order(Order.Status.PENDING).getCustomer()));
        AppException ex = assertThrows(AppException.class, () -> orderService.createOrder(10L, r));
        assertEquals(expected, ex.getErrorCode());
        // Lỗi gốc BUG-09: biến thể sản phẩm bị giữ (RENTED) dù đơn bị từ chối
        verifyNoInteractions(productItemRepository);
        verify(orderRepository, never()).save(any());
    }

    @Test
    void createRental_EndBeforeStart_Rejected_BUG09() {
        LocalDate s = LocalDate.now().plusDays(5);
        assertRejectedBeforeReserving(rental(s, s.minusDays(1)), ErrorCode.INVALID_RETURN_DATE);
    }

    @Test
    void createRental_EndEqualsStart_Rejected_BUG09() {
        LocalDate s = LocalDate.now().plusDays(5);
        assertRejectedBeforeReserving(rental(s, s), ErrorCode.INVALID_RETURN_DATE);
    }

    @Test
    void createRental_MissingDates_Rejected_BUG09() {
        assertRejectedBeforeReserving(rental(null, null), ErrorCode.INVALID_RETURN_DATE);
    }

    @Test
    void createRental_StartInPast_Rejected_BUG09() {
        LocalDate s = LocalDate.now().minusDays(1);
        assertRejectedBeforeReserving(rental(s, s.plusDays(3)), ErrorCode.INVALID_RENTAL_START);
    }

    @Test
    void createOrder_UnknownType_Rejected() {
        OrderRequest r = rental(LocalDate.now().plusDays(1), LocalDate.now().plusDays(3));
        r.setOrderType("LEASE");
        assertRejectedBeforeReserving(r, ErrorCode.BAD_REQUEST);
    }
}
