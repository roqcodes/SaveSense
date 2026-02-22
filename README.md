# SaveSense 🧠

SaveSense is a smart bookmarking and content organization app that uses AI to automatically categorize and extract meaningful insights from the links, text, and media you save. Built with **React Native (Expo)** and powered by **Supabase**.

## ✨ Features

- **Smart Share Intent**: Share content directly from other apps (Instagram, Reddit, Browsers) into SaveSense.
- **AI-Powered Analysis**: Automatically extracts intent, titles, summaries, and tags using Supabase Edge Functions.
- **Auto-Categorization**: Organizes your saved content into categories like **Events, Food, Travel, Products, and Watchlist**.
- **Deep Integration**:
  - **Events**: Quick RSVP and "Add to Google Calendar" buttons.
  - **Travel**: Venue location and travel-specific details.
  - **Products**: Price tracking and product details.
  - **Watchlist**: Entertainment metadata extraction.
- **Bento-style UI**: A clean, modern dashboard for quick access to your categorized content.
- **Cross-Platform**: Works on Android and iOS (built with Expo).
- **Chrome Extension**: A dedicated browser extension to save pages directly from your desktop browser, synchronized with your mobile app.

## 🚀 Tech Stack

- **Framework**: [Expo](https://expo.dev) / React Native
- **Backend**: [Supabase](https://supabase.com) (Auth, Database, Edge Functions)
- **Styling**: React Native StyleSheet with a custom design system
- **Icons**: Lucide (via IconSymbol) & Ionicons
- **Navigation**: Expo Router (File-based routing)
- **Extension**: Pure JavaScript/HTML/CSS (Manifest V3) with Supabase REST integration

## 🛠️ Getting Started

### Prerequisites

- Node.js & npm
- Expo Go app on your phone or an emulator
- A Supabase project

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/SaveSense.git
   cd SaveSense
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   Create a `.env` file in the root directory and add your Supabase credentials:
   ```env
   EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Start the development server**
   ```bash
   npx expo start
   ```

## 📱 Native Builds

### Android (APK)

To build a fresh release APK for testing:

1. **Prebuild native modules**
   ```bash
   npx expo prebuild --platform android
   ```

2. **Generate Release APK**
   ```bash
   cd android
   ./gradlew assembleRelease
   ```
   The APK will be located at: `android/app/build/outputs/apk/release/app-release.apk`

## 🧩 Browser Extension

SaveSense includes a Chrome/Brave extension to sync bookmarks from your desktop.

1.  Open **Chrome** or **Brave** and go to `chrome://extensions/`.
2.  Enable **Developer mode** (toggle in the top right).
3.  Click **Load unpacked**.
4.  Select the `savesenseext` folder from this repository.
5.  Click the extension icon, sign in with Google, and start saving!

## 📁 Project Structure

- `app/`: Expo Router application logic (tabs, auth, screens).
- `assets/`: Images, fonts, and brand assets.
- `components/`: Reusable UI components and specialized cards.
- `contexts/`: React Contexts (Auth, etc.).
- `hooks/`: Custom React hooks.
- `lib/`: API utilities, Supabase client, and scrapers.
- `savesenseext/`: Chrome/Brave browser extension source code.
- `supabase/`: Edge functions and database migrations.

## 📄 License

This project is private.
