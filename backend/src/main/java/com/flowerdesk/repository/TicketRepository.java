package com.flowerdesk.repository;

import com.flowerdesk.entity.Ticket;
import com.flowerdesk.entity.TicketPriority;
import com.flowerdesk.entity.TicketStatus;
import com.flowerdesk.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface TicketRepository extends JpaRepository<Ticket, Long> {
    Page<Ticket> findByCreatedBy(User user, Pageable pageable);
    Page<Ticket> findByAssignedTo(User user, Pageable pageable);
    
    List<Ticket> findByCreatedByOrderByCreatedAtDesc(User user);
    List<Ticket> findByAssignedToOrderByCreatedAtDesc(User user);
    
    long countByStatus(TicketStatus status);
    long countByPriority(TicketPriority priority);
    
    @Query("SELECT COUNT(t) FROM Ticket t WHERE t.assignedTo IS NULL")
    long countUnassignedTickets();
    
    List<Ticket> findByStatus(TicketStatus status);
}
