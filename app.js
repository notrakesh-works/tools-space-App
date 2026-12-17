/**
 * AetherFlow Workspace Engine
 * Handles State management, LocalStorage Sync, Word Counter Limiters, and slot-based Todo list.
 */

// Global State
const state = {
    notes: [],
    activeNoteId: null,
    todos: [], // Max size: 3
    completedCount: 0,
    
    // Focus Mode Session Properties
    activeFocusTodoId: null,
    timerInterval: null,
    timerSecondsRemaining: 25 * 60,
    timerIsRunning: false,
    audioContext: null,
    ambientNoiseSource: null,
    ambientIsPlaying: false
};

// DOM Elements
const elements = {
    // Clock
    clockTime: document.querySelector('#liveClock .clock-time'),
    clockDate: document.querySelector('#liveClock .clock-date'),
    
    // Notes List
    notesList: document.getElementById('notesList'),
    noteSearch: document.getElementById('noteSearch'),
    newNoteBtn: document.getElementById('newNoteBtn'),
    
    // Note Editor
    noteTitle: document.getElementById('noteTitle'),
    noteCategory: document.getElementById('noteCategory'),
    noteContent: document.getElementById('noteContent'),
    wordCount: document.getElementById('wordCount'),
    charCount: document.getElementById('charCount'),
    wordProgressBar: document.getElementById('wordProgressBar'),
    saveNoteBtn: document.getElementById('saveNoteBtn'),
    deleteNoteBtn: document.getElementById('deleteNoteBtn'),
    
    // Todo List
    todoForm: document.getElementById('todoForm'),
    todoInput: document.getElementById('todoInput'),
    addTodoBtn: document.getElementById('addTodoBtn'),
    todoError: document.getElementById('todoError'),
    todoList: document.getElementById('todoList'),
    slotCounter: document.getElementById('slotCounter'),
    motivationBanner: document.getElementById('motivationBanner'),
    completedCountSpan: document.getElementById('completedCount'),
    resetStatsBtn: document.getElementById('resetStatsBtn'),
    
    // Toast
    toastContainer: document.getElementById('toastContainer'),
    
    // Zen Focus Mode Overlay
    focusOverlay: document.getElementById('focusOverlay'),
    closeFocusBtn: document.getElementById('closeFocusBtn'),
    focusTaskTitle: document.getElementById('focusTaskTitle'),
    timerProgressRing: document.getElementById('timerProgressRing'),
    timerDisplay: document.getElementById('timerDisplay'),
    timerPlayPauseBtn: document.getElementById('timerPlayPauseBtn'),
    timerResetBtn: document.getElementById('timerResetBtn'),
    playPauseIcon: document.getElementById('playPauseIcon'),
    playPauseText: document.getElementById('playPauseText'),
    ambientSoundBtn: document.getElementById('ambientSoundBtn'),
    ambientStatus: document.getElementById('ambientStatus'),
    completeFocusTaskBtn: document.getElementById('completeFocusTaskBtn'),
    
    // View Panels & Navigation
    navDashboard: document.getElementById('navDashboard'),
    navNotes: document.getElementById('navNotes'),
    navTodo: document.getElementById('navTodo'),
    viewDashboard: document.getElementById('viewDashboard'),
    viewNotes: document.getElementById('viewNotes'),
    viewTodo: document.getElementById('viewTodo'),
    backToDashBtns: document.querySelectorAll('.back-to-dash-btn'),
    openNotesToolBtn: document.getElementById('openNotesToolBtn'),
    openTodoToolBtn: document.getElementById('openTodoToolBtn'),
    notesCountBadge: document.getElementById('notesCountBadge'),
    todoCountBadge: document.getElementById('todoCountBadge'),
    notesPreviewList: document.getElementById('notesPreviewList'),
    todoPreviewList: document.getElementById('todoPreviewList'),
    clearAllNotesBtn: document.getElementById('clearAllNotesBtn'),
    clearAllTodosBtn: document.getElementById('clearAllTodosBtn')
};

// Word Limit Constant
const WORD_LIMIT = 1500;

/* ======================================================== */
/* INITIALIZATION & LIFE CYCLE                              */
/* ======================================================== */
document.addEventListener('DOMContentLoaded', () => {
    initClock();
    loadFromLocalStorage();
    setupEventListeners();
    
    // Create an initial empty note if none exist
    if (state.notes.length === 0) {
        createNewNote();
    } else {
        selectNote(state.notes[0].id);
    }
    
    renderNotesList();
    renderTodoList();
    updateDashboardOverview();
});

// Load state from local storage
function loadFromLocalStorage() {
    try {
        const localNotes = localStorage.getItem('aether_notes');
        const localTodos = localStorage.getItem('aether_todos');
        const localCompletedCount = localStorage.getItem('aether_completed_count');
        
        state.notes = localNotes ? JSON.parse(localNotes) : [];
        state.todos = localTodos ? JSON.parse(localTodos) : [];
        state.completedCount = localCompletedCount ? parseInt(localCompletedCount, 10) : 0;
        
        // Ensure todos doesn't exceed 3
        if (state.todos.length > 3) {
            state.todos = state.todos.slice(0, 3);
        }
    } catch (e) {
        showToast('Error loading saved data. Resetting storage.', 'error');
        state.notes = [];
        state.todos = [];
        state.completedCount = 0;
    }
}

// Save specific state items to local storage
function saveNotesToStorage() {
    localStorage.setItem('aether_notes', JSON.stringify(state.notes));
}

function saveTodosToStorage() {
    localStorage.setItem('aether_todos', JSON.stringify(state.todos));
    localStorage.setItem('aether_completed_count', state.completedCount.toString());
}

/* ======================================================== */
/* SYSTEM CLOCK                                             */
/* ======================================================== */
function initClock() {
    const updateTime = () => {
        const now = new Date();
        
        // Time with seconds
        elements.clockTime.textContent = now.toLocaleTimeString(undefined, {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true
        });
        
        // Date format: Wed, Jul 1, 2026
        elements.clockDate.textContent = now.toLocaleDateString(undefined, {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    };
    
    updateTime();
    setInterval(updateTime, 1000);
}

/* ======================================================== */
/* TOAST NOTIFICATION SYSTEM                                */
/* ======================================================== */
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    // Choose icon based on type
    let svgIcon = '';
    if (type === 'success') {
        svgIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>`;
    } else if (type === 'error') {
        svgIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>`;
    } else {
        svgIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>`;
    }
    
    toast.innerHTML = `${svgIcon}<span>${message}</span>`;
    elements.toastContainer.appendChild(toast);
    
    // Auto-remove toast from DOM after animations finish
    setTimeout(() => {
        toast.remove();
    }, 3100);
}

/* ======================================================== */
/* NOTES SERVICE LAYER & ACTIONS                           */
/* ======================================================== */

// Setup event listeners for elements
function setupEventListeners() {
    // Note interactions
    elements.saveNoteBtn.addEventListener('click', saveActiveNote);
    elements.newNoteBtn.addEventListener('click', () => {
        createNewNote();
        elements.noteContent.focus();
    });
    elements.deleteNoteBtn.addEventListener('click', deleteActiveNote);
    elements.noteSearch.addEventListener('input', renderNotesList);
    
    // Limit and stats updates on editor typing
    elements.noteContent.addEventListener('input', handleEditorInput);
    elements.noteTitle.addEventListener('input', () => {
        // Quick update to sidebar item title in real-time
        if (state.activeNoteId) {
            const activeItemText = document.querySelector(`.note-item[data-id="${state.activeNoteId}"] .note-item-title`);
            if (activeItemText) {
                activeItemText.textContent = elements.noteTitle.value.trim() || 'Untitled Note';
            }
        }
    });

    // Todo interactions
    elements.todoForm.addEventListener('submit', handleAddTodoSubmit);
    elements.resetStatsBtn.addEventListener('click', () => {
        state.completedCount = 0;
        saveTodosToStorage();
        elements.completedCountSpan.textContent = '0';
        showToast('Stats reset successfully.', 'success');
    });

    // Zen Focus Mode interactions
    elements.closeFocusBtn.addEventListener('click', closeFocusMode);
    elements.timerPlayPauseBtn.addEventListener('click', toggleFocusTimer);
    elements.timerResetBtn.addEventListener('click', resetFocusTimer);
    elements.ambientSoundBtn.addEventListener('click', toggleAmbientNoise);
    elements.completeFocusTaskBtn.addEventListener('click', completeFocusTaskFromFocusMode);

    // View Navigation interactions
    elements.navDashboard.addEventListener('click', () => switchView('dashboard'));
    elements.navNotes.addEventListener('click', () => switchView('notes'));
    elements.navTodo.addEventListener('click', () => switchView('todo'));
    elements.openNotesToolBtn.addEventListener('click', () => switchView('notes'));
    elements.openTodoToolBtn.addEventListener('click', () => switchView('todo'));
    elements.backToDashBtns.forEach(btn => {
        btn.addEventListener('click', () => switchView('dashboard'));
    });
    
    // Clear Tool LocalStorage data events
    if (elements.clearAllNotesBtn) {
        elements.clearAllNotesBtn.addEventListener('click', clearAllNotesData);
    }
    if (elements.clearAllTodosBtn) {
        elements.clearAllTodosBtn.addEventListener('click', clearAllTodosData);
    }
}

// Triggered every time note textarea changes
function handleEditorInput(e) {
    const text = e.target.value;
    
    // Word Counting
    const words = text.trim() === '' ? [] : text.trim().split(/\s+/);
    let wordCount = words.length;
    
    // Strict word count enforcement (max 1500)
    if (wordCount > WORD_LIMIT) {
        showToast(`Word limit of ${WORD_LIMIT} reached!`, 'error');
        // Slice elements to exactly WORD_LIMIT words
        const truncatedText = words.slice(0, WORD_LIMIT).join(' ');
        e.target.value = truncatedText;
        wordCount = WORD_LIMIT;
    }
    
    const charCount = e.target.value.length;
    
    // Update stats visualizers
    elements.wordCount.textContent = wordCount;
    elements.charCount.textContent = charCount;
    
    // Progress Bar rendering
    const progressPercent = (wordCount / WORD_LIMIT) * 100;
    elements.wordProgressBar.style.width = `${progressPercent}%`;
    
    if (wordCount >= WORD_LIMIT - 50) {
        elements.wordProgressBar.classList.add('limit-warning');
    } else {
        elements.wordProgressBar.classList.remove('limit-warning');
    }
}

// Creates a fresh note object state and switches active selection
function createNewNote() {
    const newNote = {
        id: 'note_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
        title: '',
        content: '',
        category: 'general',
        updatedAt: new Date().toISOString(),
        wordCount: 0
    };
    
    state.notes.unshift(newNote);
    saveNotesToStorage();
    renderNotesList();
    if (typeof updateDashboardOverview === 'function') updateDashboardOverview();
    selectNote(newNote.id);
}

// Selects and loads a note into the editor
function selectNote(noteId) {
    state.activeNoteId = noteId;
    
    // Highlight list item
    document.querySelectorAll('.note-item').forEach(item => {
        item.classList.toggle('active', item.dataset.id === noteId);
    });
    
    const note = state.notes.find(n => n.id === noteId);
    if (!note) return;
    
    elements.noteTitle.value = note.title;
    elements.noteCategory.value = note.category;
    elements.noteContent.value = note.content;
    
    // Update word status
    const tempEvent = { target: elements.noteContent };
    handleEditorInput(tempEvent);
}

// Saves current workspace note inputs to state & storage
function saveActiveNote() {
    if (!state.activeNoteId) {
        showToast('No active note to save', 'error');
        return;
    }
    
    const titleVal = elements.noteTitle.value.trim();
    const contentVal = elements.noteContent.value;
    const categoryVal = elements.noteCategory.value;
    
    const wordCount = contentVal.trim() === '' ? 0 : contentVal.trim().split(/\s+/).length;
    
    // Find note index
    const noteIndex = state.notes.findIndex(n => n.id === state.activeNoteId);
    if (noteIndex === -1) return;
    
    state.notes[noteIndex] = {
        ...state.notes[noteIndex],
        title: titleVal,
        content: contentVal,
        category: categoryVal,
        wordCount: wordCount,
        updatedAt: new Date().toISOString()
    };
    
    saveNotesToStorage();
    renderNotesList();
    if (typeof updateDashboardOverview === 'function') updateDashboardOverview();
    
    // Re-select to keep style active
    selectNote(state.activeNoteId);
    showToast('Workspace note saved successfully.');
}

// Delete currently active workspace note
function deleteActiveNote() {
    if (!state.activeNoteId) {
        showToast('No active note to delete', 'error');
        return;
    }
    
    if (confirm('Are you sure you want to delete this note?')) {
        const deletedIndex = state.notes.findIndex(n => n.id === state.activeNoteId);
        state.notes.splice(deletedIndex, 1);
        
        saveNotesToStorage();
        renderNotesList();
        if (typeof updateDashboardOverview === 'function') updateDashboardOverview();
        
        showToast('Note deleted.', 'error');
        
        // Select next available note, or create a blank one
        if (state.notes.length > 0) {
            selectNote(state.notes[0].id);
        } else {
            createNewNote();
        }
    }
}

// Renders the note items in the sidebar list (filters if search present)
function renderNotesList() {
    const searchVal = elements.noteSearch.value.trim().toLowerCase();
    elements.notesList.innerHTML = '';
    
    const filteredNotes = state.notes.filter(note => {
        return note.title.toLowerCase().includes(searchVal) || 
               note.content.toLowerCase().includes(searchVal) ||
               note.category.toLowerCase().includes(searchVal);
    });
    
    if (filteredNotes.length === 0) {
        elements.notesList.innerHTML = `<div class="empty-state">No notes found</div>`;
        return;
    }
    
    filteredNotes.forEach(note => {
        const item = document.createElement('button');
        item.className = 'note-item';
        item.dataset.id = note.id;
        if (note.id === state.activeNoteId) {
            item.classList.add('active');
        }
        
        const titleText = note.title.trim() || 'Untitled Note';
        const dateText = new Date(note.updatedAt).toLocaleDateString(undefined, {
            month: 'short',
            day: 'numeric'
        });
        
        // Category emoji mapper
        let categoryEmoji = '📁';
        if (note.category === 'work') categoryEmoji = '💼';
        else if (note.category === 'personal') categoryEmoji = '👤';
        else if (note.category === 'ideas') categoryEmoji = '💡';
        
        item.innerHTML = `
            <span class="note-item-title">${titleText}</span>
            <div class="note-item-meta">
                <span class="note-item-date">${dateText}</span>
                <span class="note-item-tag">${categoryEmoji} ${note.category}</span>
            </div>
        `;
        
        item.addEventListener('click', () => selectNote(note.id));
        elements.notesList.appendChild(item);
    });
}


/* ======================================================== */
/* FOCUS TODO SERVICE LAYER & ACTIONS                      */
/* ======================================================== */

// Renders the todo section slots dynamically (maintaining the 3 slots rule)
function renderTodoList() {
    elements.todoList.innerHTML = '';
    const currentLength = state.todos.length;
    
    // Update headers and text state
    elements.slotCounter.textContent = `${currentLength}/3`;
    elements.completedCountSpan.textContent = state.completedCount;
    
    // Update occupancy header progress segments
    for (let i = 1; i <= 3; i++) {
        const seg = document.getElementById(`seg-${i}`);
        if (seg) {
            seg.className = 'occupancy-segment';
            if (i <= currentLength) {
                const todoItem = state.todos[i - 1];
                if (todoItem.completed) {
                    seg.classList.add('completed');
                } else {
                    seg.classList.add('active');
                }
            }
        }
    }
    
    // Update motivation banner based on slot occupancy
    if (currentLength === 3) {
        elements.motivationBanner.textContent = '🔥 Maximum productivity mode active. Focus entirely on these 3 goals!';
        elements.motivationBanner.classList.add('limit-filled');
        elements.todoInput.disabled = true;
        elements.todoInput.placeholder = 'Focus slots fully occupied...';
        elements.addTodoBtn.disabled = true;
    } else {
        elements.motivationBanner.textContent = `⚡ Focus Slots: ${3 - currentLength} open. Prioritize major high impact goals.`;
        elements.motivationBanner.classList.remove('limit-filled');
        elements.todoInput.disabled = false;
        elements.todoInput.placeholder = "What's your next focus item?";
        elements.addTodoBtn.disabled = false;
    }
    
    // Render 3 slots
    for (let index = 0; index < 3; index++) {
        const todo = state.todos[index];
        const slotEl = document.createElement('div');
        const slotNum = index + 1;
        
        if (todo) {
            // Render Occupied Slot
            slotEl.className = `todo-slot-item ${todo.completed ? 'completed' : ''}`;
            slotEl.dataset.id = todo.id;
            slotEl.innerHTML = `
                <div class="slot-number">${slotNum}</div>
                <div class="slot-content">${escapeHTML(todo.text)}</div>
                <div class="slot-actions">
                    <button class="btn-mini complete-btn" title="Toggle Completion status">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <polyline points="20 6 9 17 4 12"></polyline>
                        </svg>
                    </button>
                    <button class="btn-mini delete-btn" title="Remove focus goal">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        </svg>
                    </button>
                </div>
            `;
            
            // Add click events for interactions inside mini slot
            const compBtn = slotEl.querySelector('.complete-btn');
            const delBtn = slotEl.querySelector('.delete-btn');
            
            compBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                toggleTodoComplete(todo.id);
            });
            
            delBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                removeTodo(todo.id);
            });
            
            // Clicking the slot opens Zen Focus Mode
            slotEl.style.cursor = 'pointer';
            slotEl.addEventListener('click', (e) => {
                if (e.target.closest('.slot-actions') || e.target.closest('.btn-mini')) {
                    return;
                }
                openFocusMode(todo.id);
            });
            
        } else {
            // Render Empty Slot
            slotEl.className = 'todo-slot-item empty';
            slotEl.dataset.slot = slotNum;
            slotEl.innerHTML = `
                <div class="slot-number">${slotNum}</div>
                <div class="slot-content">Slot Available - Enter a core task above</div>
            `;
        }
        
        elements.todoList.appendChild(slotEl);
    }
    if (typeof updateDashboardOverview === 'function') {
        updateDashboardOverview();
    }
}

// Submitting new Todo
function handleAddTodoSubmit(e) {
    e.preventDefault();
    
    // Block if list already has 3 elements
    if (state.todos.length >= 3) {
        elements.todoError.classList.add('show');
        setTimeout(() => {
            elements.todoError.classList.remove('show');
        }, 3000);
        return;
    }
    
    const textVal = elements.todoInput.value.trim();
    if (!textVal) return;
    
    const newTodo = {
        id: 'todo_' + Date.now(),
        text: textVal,
        completed: false
    };
    
    state.todos.push(newTodo);
    saveTodosToStorage();
    renderTodoList();
    
    // Clear Input
    elements.todoInput.value = '';
    elements.todoInput.focus();
    
    showToast('New focus objective established!');
}

// Toggles completion state. Complete increases stats and frees slot.
function toggleTodoComplete(todoId) {
    const todoIndex = state.todos.findIndex(t => t.id === todoId);
    if (todoIndex === -1) return;
    
    const isCompletedNow = !state.todos[todoIndex].completed;
    state.todos[todoIndex].completed = isCompletedNow;
    
    if (isCompletedNow) {
        state.completedCount++;
        showToast('Goal completed! Outstanding work.', 'success');
        
        // Remove item from active focus slots after short display delay so completion strike can be seen
        setTimeout(() => {
            const indexToRemove = state.todos.findIndex(t => t.id === todoId);
            if (indexToRemove !== -1 && state.todos[indexToRemove].completed) {
                state.todos.splice(indexToRemove, 1);
                saveTodosToStorage();
                renderTodoList();
            }
        }, 800);
    } else {
        if (state.completedCount > 0) state.completedCount--;
        showToast('Goal marked back as active.');
    }
    
    saveTodosToStorage();
    renderTodoList();
}

// Forcefully removes focus goal slot without completing
function removeTodo(todoId) {
    const todoIndex = state.todos.findIndex(t => t.id === todoId);
    if (todoIndex === -1) return;
    
    state.todos.splice(todoIndex, 1);
    saveTodosToStorage();
    renderTodoList();
    
    showToast('Focus item removed from dashboard.', 'error');
}

/* ======================================================== */
/* UTILITY HELPERS                                          */
/* ======================================================== */
function escapeHTML(str) {
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

/* ======================================================== */
/* ZEN FOCUS MODE ENGINE                                    */
/* ======================================================== */

// Open Focus Mode Panel
function openFocusMode(todoId) {
    const todo = state.todos.find(t => t.id === todoId);
    if (!todo) return;
    
    state.activeFocusTodoId = todoId;
    elements.focusTaskTitle.textContent = todo.text;
    
    // Reset timer
    resetFocusTimer();
    
    // Open Overlay
    elements.focusOverlay.classList.add('show');
    showToast('Entered Zen Focus Session. Focus on this single objective.', 'info');
}

// Close Focus Mode Panel
function closeFocusMode() {
    // Clear timer
    if (state.timerInterval) {
        clearInterval(state.timerInterval);
        state.timerInterval = null;
    }
    state.timerIsRunning = false;
    
    // Stop Ambient Sound if running
    if (state.ambientIsPlaying) {
        toggleAmbientNoise();
    }
    
    state.activeFocusTodoId = null;
    elements.focusOverlay.classList.remove('show');
    showToast('Focus session suspended.');
}

// Play/Pause Focus Timer
function toggleFocusTimer() {
    const totalSeconds = 25 * 60;
    
    if (state.timerIsRunning) {
        // Pause timer
        state.timerIsRunning = false;
        if (state.timerInterval) {
            clearInterval(state.timerInterval);
            state.timerInterval = null;
        }
        
        // Update UI Button
        elements.playPauseText.textContent = 'Resume';
        elements.playPauseIcon.innerHTML = `<polygon points="5 3 19 12 5 21 5 3"></polygon>`;
        showToast('Timer paused.');
    } else {
        // Play timer
        state.timerIsRunning = true;
        
        // Update UI Button
        elements.playPauseText.textContent = 'Pause';
        elements.playPauseIcon.innerHTML = `<rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect>`;
        
        state.timerInterval = setInterval(() => {
            state.timerSecondsRemaining--;
            
            // Render Time
            const mins = Math.floor(state.timerSecondsRemaining / 60);
            const secs = state.timerSecondsRemaining % 60;
            elements.timerDisplay.textContent = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
            
            // Render Ring Progress (Circumference = 565.48)
            const ringOffset = 565.48 * (1 - (state.timerSecondsRemaining / totalSeconds));
            elements.timerProgressRing.style.strokeDashoffset = ringOffset;
            
            // Timer expired
            if (state.timerSecondsRemaining <= 0) {
                clearInterval(state.timerInterval);
                state.timerInterval = null;
                state.timerIsRunning = false;
                
                playChime();
                showToast('Focus interval complete! Celebrate your progress.', 'success');
                resetFocusTimer();
            }
        }, 1000);
        
        showToast('Timer active. Block out distractions!');
    }
}

// Reset Focus Timer
function resetFocusTimer() {
    if (state.timerInterval) {
        clearInterval(state.timerInterval);
        state.timerInterval = null;
    }
    
    state.timerIsRunning = false;
    state.timerSecondsRemaining = 25 * 60;
    
    elements.timerDisplay.textContent = '25:00';
    elements.timerProgressRing.style.strokeDashoffset = '0';
    
    elements.playPauseText.textContent = 'Start';
    elements.playPauseIcon.innerHTML = `<polygon points="5 3 19 12 5 21 5 3"></polygon>`;
}

// Complete goal directly inside Focus Mode
function completeFocusTaskFromFocusMode() {
    if (!state.activeFocusTodoId) return;
    
    const targetId = state.activeFocusTodoId;
    
    // Trigger completion
    toggleTodoComplete(targetId);
    
    // Close overlay
    closeFocusMode();
}

// Synthesize deep ambient rain/brownian noise using Web Audio API
function toggleAmbientNoise() {
    if (!state.audioContext) {
        state.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    
    if (state.ambientIsPlaying) {
        // Stop playing sound
        if (state.ambientNoiseSource) {
            try {
                state.ambientNoiseSource.stop();
                state.ambientNoiseSource.disconnect();
            } catch (err) {
                console.warn(err);
            }
            state.ambientNoiseSource = null;
        }
        
        state.ambientIsPlaying = false;
        elements.ambientStatus.textContent = 'Deep Focus Rain';
        elements.ambientSoundBtn.classList.remove('btn-primary');
        elements.ambientSoundBtn.classList.add('btn-secondary');
        showToast('Ambient sounds muted.');
    } else {
        // Start synthesizing sound
        // Ensure AudioContext is active (browsers block auto-play until user interaction)
        if (state.audioContext.state === 'suspended') {
            state.audioContext.resume();
        }
        
        const sampleRate = state.audioContext.sampleRate;
        const bufferSize = 2 * sampleRate;
        const noiseBuffer = state.audioContext.createBuffer(1, bufferSize, sampleRate);
        const output = noiseBuffer.getChannelData(0);
        
        // Synthesize Brownian Noise (sounds like soft rumbling rain/ocean)
        let lastOut = 0.0;
        for (let i = 0; i < bufferSize; i++) {
            const white = Math.random() * 2 - 1;
            // Brownian accumulation equation
            output[i] = (lastOut + (0.02 * white)) / 1.02;
            lastOut = output[i];
            output[i] *= 3.5; // Amplify gain
        }
        
        state.ambientNoiseSource = state.audioContext.createBufferSource();
        state.ambientNoiseSource.buffer = noiseBuffer;
        state.ambientNoiseSource.loop = true;
        
        // Setup Biquad lowpass filter to remove harsh frequencies (makes it feel warmer, like soft rain)
        const filter = state.audioContext.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 450; 
        
        state.ambientNoiseSource.connect(filter);
        filter.connect(state.audioContext.destination);
        
        state.ambientNoiseSource.start();
        
        state.ambientIsPlaying = true;
        elements.ambientStatus.textContent = 'Playing Rain Ambient';
        elements.ambientSoundBtn.classList.remove('btn-secondary');
        elements.ambientSoundBtn.classList.add('btn-primary');
        showToast('Ambient rain synth active.');
    }
}

// Synthesizes a warm alarm bell chime on timer completion
function playChime() {
    try {
        const ctx = state.audioContext || new (window.AudioContext || window.webkitAudioContext)();
        if (ctx.state === 'suspended') {
            ctx.resume();
        }
        
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gainNode = ctx.createGain();
        
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(523.25, ctx.currentTime); // C5 note
        osc1.frequency.exponentialRampToValueAtTime(783.99, ctx.currentTime + 0.2); // G5 note
        
        osc2.type = 'triangle';
        osc2.frequency.setValueAtTime(261.63, ctx.currentTime); // C4 note
        osc2.frequency.exponentialRampToValueAtTime(392.00, ctx.currentTime + 0.3); // G4 note
        
        gainNode.gain.setValueAtTime(0.25, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.4);
        
        osc1.connect(gainNode);
        osc2.connect(gainNode);
        gainNode.connect(ctx.destination);
        
        osc1.start();
        osc2.start();
        
        osc1.stop(ctx.currentTime + 1.5);
        osc2.stop(ctx.currentTime + 1.5);
    } catch (e) {
        console.error("Audio Context chime failed.", e);
    }
}

// Toggle view panel tabs
function switchView(viewName) {
    // 1. Toggle Active Nav items
    elements.navDashboard.classList.toggle('active', viewName === 'dashboard');
    elements.navNotes.classList.toggle('active', viewName === 'notes');
    elements.navTodo.classList.toggle('active', viewName === 'todo');
    
    // 2. Toggle Active View Panels
    elements.viewDashboard.classList.toggle('active', viewName === 'dashboard');
    elements.viewNotes.classList.toggle('active', viewName === 'notes');
    elements.viewTodo.classList.toggle('active', viewName === 'todo');
    
    // Update preview widgets when landing back on the dashboard overview
    if (viewName === 'dashboard') {
        updateDashboardOverview();
    }
}

// Update state elements inside the Dashboard Launcher panels
function updateDashboardOverview() {
    if (!elements.notesCountBadge || !elements.todoCountBadge) return;
    
    // 1. Count badges
    const noteCount = state.notes.length;
    elements.notesCountBadge.textContent = noteCount === 1 ? '1 Note Saved' : `${noteCount} Notes Saved`;
    
    const todoCount = state.todos.length;
    elements.todoCountBadge.textContent = `${todoCount} / 3 slots active`;
    
    // 2. Render recent notes preview list (top 2 notes)
    elements.notesPreviewList.innerHTML = '';
    const recentNotes = state.notes.slice(0, 2);
    
    if (recentNotes.length === 0) {
        elements.notesPreviewList.innerHTML = `<div class="preview-empty">No notes created yet.</div>`;
    } else {
        recentNotes.forEach(note => {
            const item = document.createElement('div');
            item.className = 'preview-item';
            item.style.cursor = 'pointer';
            
            const titleVal = note.title.trim() || 'Untitled Note';
            let catEmoji = '📁';
            if (note.category === 'work') catEmoji = '💼';
            else if (note.category === 'personal') catEmoji = '👤';
            else if (note.category === 'ideas') catEmoji = '💡';
            
            item.innerHTML = `
                <span class="preview-item-text">${titleVal}</span>
                <span class="preview-item-meta">${catEmoji} ${note.category}</span>
            `;
            
            // Navigate directly to notes editor and load note
            item.addEventListener('click', (e) => {
                e.stopPropagation();
                switchView('notes');
                selectNote(note.id);
            });
            
            elements.notesPreviewList.appendChild(item);
        });
    }
    
    // 3. Render active focus goals list
    elements.todoPreviewList.innerHTML = '';
    
    if (state.todos.length === 0) {
        elements.todoPreviewList.innerHTML = `<div class="preview-empty">All slots available. Click below to add.</div>`;
    } else {
        state.todos.forEach((todo, index) => {
            const item = document.createElement('div');
            item.className = 'preview-item';
            item.style.cursor = 'pointer';
            
            item.innerHTML = `
                <span class="preview-item-text">${index + 1}. ${escapeHTML(todo.text)}</span>
                <span class="preview-item-meta" style="color: ${todo.completed ? '#38ef7d' : '#00f2fe'}">
                    ${todo.completed ? '✓ Completed' : '⚡ Focusing'}
                </span>
            `;
            
            // Navigate to Todo workspace
            item.addEventListener('click', (e) => {
                e.stopPropagation();
                switchView('todo');
            });
            
            elements.todoPreviewList.appendChild(item);
        });
    }
}

// Clear Notes Vault LocalStorage data
function clearAllNotesData() {
    if (confirm('Are you sure you want to delete ALL notes? This action is permanent and cannot be undone.')) {
        localStorage.removeItem('aether_notes');
        state.notes = [];
        state.activeNoteId = null;
        
        // Setup a fresh note
        createNewNote();
        
        showToast('All notes data has been cleared.', 'error');
    }
}

// Clear Focus Core LocalStorage data
function clearAllTodosData() {
    if (confirm('Are you sure you want to delete ALL active focus items and reset completion counts? This action is permanent and cannot be undone.')) {
        localStorage.removeItem('aether_todos');
        localStorage.removeItem('aether_completed_count');
        
        state.todos = [];
        state.completedCount = 0;
        
        // Re-sync and render
        saveTodosToStorage();
        renderTodoList();
        
        showToast('All Focus Core data has been cleared.', 'error');
    }
}
