#!/bin/bash

# Cron job skript za dnevni auto-commit
# Pokreće se svaki dan u 9:00 AM

# Navigiraj u direktorij projekta
cd "/Users/igorcolic/Desktop/PUGS 3"

# Pokreni auto-commit skript
./auto_commit.sh

# Loguj rezultat
echo "$(date): Auto-commit completed" >> auto_commit.log
