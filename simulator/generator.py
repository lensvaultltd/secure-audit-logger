import time
import random
import requests

API_URL = "http://api:8080/api/logs"

SERVICES = ["AuthService", "BillingService", "VaultService", "HRSystem"]
ACTIONS = ["UserLogin", "InvoiceGenerated", "SecretAccessed", "DataExported", "FailedLogin"]
USERS = ["admin", "sysadmin", "contractor_john", "service_account"]

def generate_log():
    log_entry = {
        "service": random.choice(SERVICES),
        "action": random.choice(ACTIONS),
        "user": random.choice(USERS)
    }
    try:
        res = requests.post(API_URL, json=log_entry)
        print(f"Ingested: {res.json()['id']} | Hash: {res.json()['current_hash'][:8]}...")
    except Exception as e:
        print("Waiting for API...")

if __name__ == "__main__":
    print("Starting Corporate Log Simulator...")
    time.sleep(5) # Wait for API to start
    while True:
        generate_log()
        time.sleep(random.randint(2, 5))
