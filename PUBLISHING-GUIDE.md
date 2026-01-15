# Step-by-Step Publishing Guide

## 1️⃣ Create GitHub Repository (5 minutes)

### Go to GitHub and create a new repository:
1. Visit: https://github.com/new
2. Repository name: `code-complexity-analyzer`
3. Description: "Real-time Big O complexity analysis for VS Code"
4. ✅ Public repository
5. ❌ Don't initialize with README (we have one)
6. Click "Create repository"

### Push your code:
```bash
git init
git add .
git commit -m "Initial commit: Code Complexity Analyzer v0.1.0"
git branch -M main
git remote add origin https://github.com/YashSiwach/code-complexity-analyzer.git
git push -u origin main
```

## 2️⃣ Create Publisher Account (10 minutes)

### A. Get Azure DevOps Account:
1. Go to: https://aka.ms/SignupAzureDevOps
2. Sign in with Microsoft account (or create one)
3. Create an organization (can use any name)

### B. Create Personal Access Token (PAT):
1. Go to: https://dev.azure.com/[YOUR-ORG]/_usersSettings/tokens
2. Click "New Token"
3. Name: "VS Code Publishing"
4. Organization: All accessible organizations
5. Scopes: **Marketplace** → ✅ Manage (check the box)
6. Click "Create"
7. **COPY THE TOKEN** (you won't see it again!)

### C. Create Publisher:
```bash
vsce create-publisher YashSiwach
# It will ask for your PAT token - paste it
# Name: Yash Siwach
# Email: your@email.com
```

Or create at: https://marketplace.visualstudio.com/manage/createpublisher

## 3️⃣ Login and Publish (2 minutes)

```bash
# Login with your PAT
vsce login YashSiwach
# Paste your token when prompted

# Publish!
vsce publish
```

## 🎉 Done!

Your extension will be live at:
https://marketplace.visualstudio.com/items?itemName=YashSiwach.code-complexity-analyzer

It takes 5-10 minutes to appear in search after publishing.

---

## 📝 Quick Checklist

- [ ] GitHub repo created
- [ ] Code pushed to GitHub
- [ ] Azure DevOps account created
- [ ] Personal Access Token created
- [ ] Publisher account created
- [ ] Logged in with `vsce login`
- [ ] Published with `vsce publish`

---

## 🔄 For Future Updates

When you want to update:

```bash
# Update version in package.json
npm version patch  # 0.1.0 → 0.1.1
# or
npm version minor  # 0.1.0 → 0.2.0

# Publish update
vsce publish
```

---

## ⚠️ Important Notes

1. **Keep your PAT token secret** - don't commit it to GitHub
2. **First publish takes ~5-10 minutes** to appear in marketplace
3. **You can unpublish** within 24 hours if needed
4. **Updates are instant** after the first publish

---

## 🆘 Troubleshooting

**"Publisher not found"**
- Make sure you created the publisher account
- Use the exact same name in package.json

**"Authentication failed"**
- PAT token expired or wrong
- Create a new token with Marketplace scope

**"Version already exists"**
- Update version number in package.json
- Use `npm version patch`

---

## 📞 Need Help?

- **VS Code Publishing Guide**: https://code.visualstudio.com/api/working-with-extensions/publishing-extension
- **Marketplace Management**: https://marketplace.visualstudio.com/manage
- **Azure DevOps**: https://dev.azure.com
