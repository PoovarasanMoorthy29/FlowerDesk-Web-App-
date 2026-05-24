package com.flowerdesk.service;

import com.flowerdesk.entity.AuditLog;
import com.flowerdesk.entity.User;
import com.flowerdesk.repository.AuditLogRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuditLogService {
    @Autowired
    AuditLogRepository auditLogRepository;

    @Transactional
    public void log(User user, String action, String entity, Long entityId, String details, String ipAddress) {
        AuditLog log = new AuditLog(user, action, entity, entityId, details, ipAddress);
        auditLogRepository.save(log);
    }
}
