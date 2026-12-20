package main

import (
	"os/exec"
	"strings"
	"testing"
)

func TestArchitecture(t *testing.T) {
	if allowed("market", "demo") || allowed("quotes", "alpaca") || allowed("api", "history") || !allowed("history", "market") {
		t.Fatal("invalid import policy")
	}
	out, err := exec.Command("go", "list", "-f", "{{.ImportPath}} {{join .Imports \" \"}}", "../../...").Output()
	if err != nil {
		t.Fatal(err)
	}
	const prefix = "sarwa.local/market/internal/"
	for _, line := range strings.Split(strings.TrimSpace(string(out)), "\n") {
		fields := strings.Fields(line)
		for _, dep := range fields[1:] {
			if strings.HasPrefix(dep, prefix) && !allowed(strings.TrimPrefix(fields[0], prefix), strings.TrimPrefix(dep, prefix)) {
				t.Errorf("forbidden import %s -> %s", fields[0], dep)
			}
		}
	}
}

func allowed(from, to string) bool {
	switch from {
	case "sarwa.local/market/cmd/marketd":
		return true
	case "sarwa.local/market/cmd/marketbench":
		return to == "bench"
	case "quotes", "history", "demo", "alpaca", "api":
		return to == "market"
	}
	return false
}
