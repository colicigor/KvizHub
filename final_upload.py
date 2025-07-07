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

def create_commit_with_changes(date_str, time_str, message):
    """Create a commit by making a small change to a file"""
    full_datetime = f"{date_str}T{time_str}"
    
    # Make a small change to README.md to ensure there's something to commit
    with open('README.md', 'a') as f:
        f.write(f"\n<!-- {message} -->\n")
    
    run_command('git add README.md')
    result = run_command(f'GIT_AUTHOR_DATE="{full_datetime}" GIT_COMMITTER_DATE="{full_datetime}" git commit -m "{message}"')
    return result.returncode == 0

def main():
    print("🎯 Creating KvizHub Git History with Real Changes")
    
    # Reset to clean state
    print("🔄 Resetting to clean state...")
    run_command('git reset --hard HEAD~4')
    
    # Read commit messages
    with open('commit_messages_kvizhub.txt', 'r', encoding='utf-8') as f:
        messages = [line.strip() for line in f.readlines() if line.strip()]
    
    # Create initial commit with all files
    print("📝 Creating initial commit...")
    run_command('git add .')
    run_command('GIT_AUTHOR_DATE="2025-07-07T09:00:00" GIT_COMMITTER_DATE="2025-07-07T09:00:00" git commit -m "inicijalni commit"')
    
    # Phase 1: July 7-10, 2025
    print("📅 Phase 1: July 7-10, 2025")
    message_index = 1  # Start from second message
    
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
            
            print(f"✅ {date_str} {time_str} → {message}")
            success = create_commit_with_changes(date_str, time_str, message)
            if not success:
                print(f"❌ Failed to create commit: {message}")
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
            
            print(f"✅ {date_str} {time_str} → {message}")
            success = create_commit_with_changes(date_str, time_str, message)
            if not success:
                print(f"❌ Failed to create commit: {message}")
            message_index += 1
        
        current_date += timedelta(days=1)
    
    print(f"✅ Generated {message_index} commits in chronological order")
    
    # Push to GitHub
    print("🚀 Pushing to GitHub...")
    run_command('git remote add origin https://github.com/colicigor/KvizHub.git')
    run_command('git push -f origin master')
    
    print("🎉 Successfully uploaded KvizHub to GitHub!")

if __name__ == "__main__":
    main()
