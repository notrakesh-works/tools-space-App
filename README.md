# Rakesh's Tools Workspace 🌌

A premium, highly aesthetic single-page workspace application featuring a comprehensive Note Taking workspace and a slot-based Focus Todo manager. 

Built with **vanilla HTML, CSS, and JavaScript**, AetherFlow features a futuristic dark glassmorphism layout, vibrant neon glowing accent backgrounds, micro-animations, and complete LocalStorage synchronization.

---

## Key Features 🚀

### 📁 Notes Vault
* **Workspace Notebook**: Create, edit, search, and delete multiple notes seamlessly.
* **Category Organization**: Tag notes into categories (`General`, `Work`, `Personal`, `Ideas`) with automatic emoji badges.
* **Smart Word Tracker**:
  * Realtime counter tracking words and characters.
  * **Strict 1500 Word Limit**: Limits the workspace to a maximum of 1,500 words per note. Automatically truncates overflow text and triggers warning state progress bars.
* **Full-text Search**: Realtime filtering of notes from your sidebar matching keywords in title, body, or category tags.

### ⚡ Focus Core Todo
* **The 3-Slot Rule**: Enforces absolute prioritization. You can only maintain up to **3 major focus tasks** at any given time.
* **Occupancy Segments**: Visually monitors active slots using neon glow status indicators.
* **Limit Prevention**: Automatically disables input forms and displays warnings if all 3 slots are occupied. Completing a task frees up its slot.
* **Progress Motivation**: Tracks historical completion stats and showcases contextual banner messages depending on slot occupancy.
* **Completion Delay**: Features a smooth strike-through delay before clearing slots so you can celebrate wins.

### 🎨 Visual & Technical Aesthetics
* **Glassmorphic Cards**: Frosted layout with semi-transparent borders, blur, saturation shifts, and double shadow depths.
* **Glow Orbs**: Slowly breathing ambient background glow elements.
* **Live System Time**: Synchronized digital clock with current weekday date format.
* **Toast Notification System**: Glowing temporary status popups for actions like Saving, Deleting, Slot limits, and Goals.
* **Responsive Layout**: Fluid flex/grid structures built with CSS custom properties.

---

## File Structure 📂

* [index.html](file:///C:/Users/thera/Desktop/Apps/vercel-apps/tools-app/index.html) - Structural markup, inline SVG icons, and Google Fonts linking.
* [style.css](file:///C:/Users/thera/Desktop/Apps/vercel-apps/tools-app/style.css) - CSS properties, glassmorphism design variables, responsive layouts, animations.
* [app.js](file:///C:/Users/thera/Desktop/Apps/vercel-apps/tools-app/app.js) - Engine script tracking notes validation, input event limits, local storage save states, clock threads.

---

## Setup & Running ⚙️

Open [index.html](file:///C:/Users/thera/Desktop/Apps/vercel-apps/tools-app/index.html) directly in any modern browser, or run a local dev server (e.g. VS Code Live Server or python http module) to preview.
