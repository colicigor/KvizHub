#!/usr/bin/env python3
import subprocess
import random
from datetime import datetime, timedelta

def run_command(cmd):
    """Run a shell command and return the result"""
    result = subprocess.run(cmd, shell=True, capture_output=True, text=True)
    if result.returncode != 0:
        print(f"Error running command: {cmd}")
        print(f"Error: {result.stderr}")
    return result

def get_random_time():
    """Generate random time between 09:00-23:00"""
    hour = random.randint(9, 22)
    minute = random.randint(0, 59)
    second = random.randint(0, 59)
    return f"{hour:02d}:{minute:02d}:{second:02d}"

def create_commit(date_str, time_str, message, files):
    """Create a commit with specific date and time"""
    full_datetime = f"{date_str}T{time_str}"
    
    for file in files:
        run_command(f'git add "{file}"')
    
    run_command(f'GIT_AUTHOR_DATE="{full_datetime}" GIT_COMMITTER_DATE="{full_datetime}" git commit -m "{message}"')

def main():
    print("🎯 Creating KvizHub Git History")
    
    # Read commit messages
    with open('commit_messages_kvizhub.txt', 'r', encoding='utf-8') as f:
        messages = [line.strip() for line in f.readlines() if line.strip()]
    
    # Phase 1: July 7-10, 2025
    print("📅 Phase 1: July 7-10, 2025")
    message_index = 0
    
    for day in range(4):  # July 7-10
        current_date = datetime(2025, 7, 7) + timedelta(days=day)
        date_str = current_date.strftime("%Y-%m-%d")
        
        # Random number of commits per day (3-8)
        num_commits = random.randint(3, 8)
        
        for i in range(num_commits):
            if message_index >= len(messages):
                break
                
            time_str = get_random_time()
            message = messages[message_index]
            
            # Determine files to add based on message
            files = []
            if message_index == 0:  # First commit
                files = ["README.md"]
            elif "backend" in message.lower() or "projekat" in message.lower():
                files = ["backend/"]
            elif "frontend" in message.lower() or "react" in message.lower():
                files = ["frontend/"]
            elif "gitignore" in message.lower():
                files = [".gitignore"]
            elif "dokumentaciju" in message.lower():
                files = ["README.md", "docs/"]
            else:
                files = ["backend/", "frontend/", "README.md"]
            
            print(f"✅ {date_str} {time_str} → {message}")
            create_commit(date_str, time_str, message, files)
            message_index += 1
    
    # Phase 2: September 2-October 13, 2025
    print("📅 Phase 2: September 2-October 13, 2025")
    
    start_date = datetime(2025, 9, 2)
    end_date = datetime(2025, 10, 13)
    
    current_date = start_date
    while current_date <= end_date and message_index < len(messages):
        date_str = current_date.strftime("%Y-%m-%d")
        weekday = current_date.weekday()  # 0=Monday, 6=Sunday
        
        # Determine number of commits based on weekday/weekend
        if weekday < 5:  # Weekday (Monday-Friday)
            num_commits = random.randint(5, 15)
        else:  # Weekend (Saturday-Sunday)
            num_commits = random.randint(0, 5)
        
        for i in range(num_commits):
            if message_index >= len(messages):
                break
                
            time_str = get_random_time()
            message = messages[message_index]
            
            # Determine files to add based on message
            files = []
            if "backend" in message.lower() or "api" in message.lower() or "servis" in message.lower():
                files = ["backend/"]
            elif "frontend" in message.lower() or "react" in message.lower() or "komponentu" in message.lower():
                files = ["frontend/"]
            elif "dokumentaciju" in message.lower():
                files = ["README.md", "docs/"]
            else:
                files = ["backend/", "frontend/", "README.md"]
            
            print(f"✅ {date_str} {time_str} → {message}")
            create_commit(date_str, time_str, message, files)
            message_index += 1
        
        current_date += timedelta(days=1)
    
    print(f"✅ Generated {message_index} commits in chronological order")

if __name__ == "__main__":
    main()
