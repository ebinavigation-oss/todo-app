#!/bin/bash
# Description: Auto-deploys the latest ToDo app changes to GitHub Pages

echo "🚀 Preparing to update Stunning ToDo on GitHub..."

# Step 1: Add all changed files
git add .

# Step 2: Commit those changes with a default message
git commit -m "Update application: $(date +'%Y-%m-%d %H:%M:%S')"

# Step 3: Push to the remote GitHub repository
git push origin main

echo "✅ Successfully pushed to GitHub!"
echo "It may take 1-2 minutes for GitHub Pages to reflect the changes."
echo "Visit: https://ebinavigation-oss.github.io/todo-app/"
