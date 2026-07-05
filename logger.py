import hashlib
import json
import time

class SecureAuditLogger:
    def __init__(self):
        self.last_hash = "0000000000000000000000000000000000000000000000000000000000000000"
        self.logs = []

    def log_event(self, action, user, resource):
        event = {
            "timestamp": time.time(),
            "action": action,
            "user": user,
            "resource": resource,
            "previous_hash": self.last_hash
        }
        
        event_str = json.dumps(event, sort_keys=True).encode('utf-8')
        current_hash = hashlib.sha256(event_str).hexdigest()
        
        event["hash"] = current_hash
        self.last_hash = current_hash
        self.logs.append(event)
        
        print(f"[AUDIT] {current_hash[:8]}... logged action: {action} by {user}")

if __name__ == "__main__":
    logger = SecureAuditLogger()
    logger.log_event("UPDATE_BILLING", "admin_01", "invoice_992")
