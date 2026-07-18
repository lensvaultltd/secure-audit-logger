package main

import (
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"time"

	"github.com/gorilla/mux"
)

type AuditLog struct {
	ID           string `json:"id"`
	Timestamp    string `json:"timestamp"`
	Service      string `json:"service"`
	Action       string `json:"action"`
	User         string `json:"user"`
	PreviousHash string `json:"previous_hash"`
	CurrentHash  string `json:"current_hash"`
}

// In-memory store for demonstration (in production this goes to MongoDB/Postgres)
var logChain []AuditLog

func calculateHash(logEntry AuditLog) string {
	record := logEntry.Timestamp + logEntry.Service + logEntry.Action + logEntry.User + logEntry.PreviousHash
	h := sha256.New()
	h.Write([]byte(record))
	return hex.EncodeToString(h.Sum(nil))
}

func ingestLog(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Access-Control-Allow-Origin", "*")
	var newLog AuditLog
	_ = json.NewDecoder(r.Body).Decode(&newLog)

	newLog.Timestamp = time.Now().UTC().Format(time.RFC3339)
	newLog.ID = fmt.Sprintf("evt-%d", len(logChain)+1)

	if len(logChain) == 0 {
		newLog.PreviousHash = "0000000000000000000000000000000000000000000000000000000000000000" // Genesis
	} else {
		newLog.PreviousHash = logChain[len(logChain)-1].CurrentHash
	}

	newLog.CurrentHash = calculateHash(newLog)
	logChain = append(logChain, newLog)

	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(newLog)
}

func getLogs(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Access-Control-Allow-Origin", "*")
	json.NewEncoder(w).Encode(logChain)
}

func main() {
	r := mux.NewRouter()
	r.HandleFunc("/api/logs", getLogs).Methods("GET")
	r.HandleFunc("/api/logs", ingestLog).Methods("POST")
	
	fmt.Println("Tamper-Evident Logging API listening on :8080")
	log.Fatal(http.ListenAndServe(":8080", r))
}
