# CineAI 2.0

A mobile-friendly movie and TV discovery website for GitHub Pages.

## Setup
1. Upload the contents of this folder to the root of your existing `CineAI` GitHub repository, replacing the old files.
2. Keep GitHub Pages set to deploy from `main` / root.
3. Open your existing Pages URL and refresh.

## Live catalog
CineAI uses The Movie Database (TMDB) API. In the app, open **API settings** and paste your own TMDB API Read Access Token. The token is saved in local browser storage on that device and is not written into this repository. TMDB says its API is free for non-commercial use subject to its terms and attribution requirements. API registration may be easier on a desktop browser.

Official docs: https://developer.themoviedb.org/docs/getting-started
API settings: https://www.themoviedb.org/settings/api

Streaming availability is shown where TMDB provides it, using TMDB/JustWatch data. It varies by country and may not be available for every title. CineAI does not host or stream copyrighted content.

Required attribution: "This product uses the TMDB API but is not endorsed or certified by TMDB." Provider data requires JustWatch attribution; see TMDB's terms.

## Privacy
The API token is stored in localStorage on the device/browser where it is entered. Do not put personal tokens into public source files or share them.
