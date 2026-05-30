# DevVault 💻📦

DevVault is an offline-first mobile application built with **Expo, React Native, and TypeScript** that helps developers save, organize, manage, and understand code snippets directly on their device.

The app combines **SQLite**, **FileSystem**, and **AI-powered code explanations** to create a portable developer workspace.

---

## ✨ Features

### Snippet Management
- Create, edit, and delete snippets
- Search snippets instantly
- Mark snippets as favorites
- Organize snippets with tags and programming languages

### Offline-First Storage
- SQLite-powered local database
- Full CRUD operations without internet
- Fast local search and filtering
- Persistent favorites and preferences

### File Management
- Attach screenshots to snippets
- Save code files locally
- Browse stored resources
- Delete, move, and organize files
- Export snippets in multiple formats

### AI Code Explanation
- Generate code explanations
- Create concise summaries
- Receive improvement suggestions
- Cached locally for quick access

### Export & Sharing
- Export as:
  - `.txt`
  - `.js`
  - `.json`
- Share snippets with other applications

---

## 🛠 Tech Stack

- Expo SDK 55
- React Native
- TypeScript
- Expo Router
- SQLite
- AsyncStorage
- SecureStore
- Expo FileSystem
- React Native Code Editor

---

## 📱 Navigation Structure

```txt
Tabs
│
├── Home
├── Favorites
├── Files
└── Settings

Routes
│
├── /snippets/create
├── /snippets/[id]
├── /snippets/edit/[id]
└── /ai/[id]
```

---

## 🗄 Database Structure

### snippets

```sql
id
title
code
language
tags
isFavorite
createdAt
updatedAt
```

### files

```sql
id
snippetId
fileName
fileUri
fileType
createdAt
```

### ai_explanations

```sql
id
snippetId
response
generatedAt
```

---

## 🚀 Run Locally

```bash
git clone <repository-url>

cd dev-snippets

npm install

npx expo start
```

---

## 📸 Screens

- Home Dashboard
- Create Snippet
- Snippet Details
- AI Explanation
- Favorites
- File Manager
- Settings

---

## 👨‍💻 Author

**Omkar Tavva**

Built with ❤️ using Expo Router and SQLite.
