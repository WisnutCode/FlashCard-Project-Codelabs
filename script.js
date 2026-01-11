// API Configuration
const API_URL = 'https://pabcl.codelabspace.or.id/flashcards';

// Global Variables
let flashcards = [];
let currentCardIndex = 0;
let quizQuestions = [];
let currentQuizIndex = 0;
let quizScore = 0;
let isSfxEnabled = true;
let isBgMusicEnabled = false;

// Audio Elements
const bgMusic = document.getElementById('bgMusic');
const buttonSound = document.getElementById('buttonSound');

// Initialize App
document.addEventListener('DOMContentLoaded', function() {
    fetchFlashcards();
    initializeSettings();
});

// ============ Navigation Functions ============
function navigateTo(pageId) {
    const pages = document.querySelectorAll('.page');
    pages.forEach(page => page.classList.remove('active'));
    
    const targetPage = document.getElementById(pageId);
    targetPage.classList.add('active');
    
    // Special initialization for certain pages
    if (pageId === 'flashcardPage') {
        loadFlashcard(0);
    } else if (pageId === 'deletePage') {
        document.getElementById('searchInput').value = '';
        document.getElementById('searchResults').innerHTML = '<p class="info-text">Type to search for flashcards...</p>';
    }
}

// ============ Sound Functions ============
function playSound() {
    if (isSfxEnabled && buttonSound) {
        buttonSound.currentTime = 0;
        buttonSound.play().catch(err => console.log('Sound play failed:', err));
    }
}

function toggleBackgroundMusic() {
    isBgMusicEnabled = document.getElementById('bgMusicToggle').checked;
    const status = document.getElementById('bgMusicStatus');
    
    if (isBgMusicEnabled) {
        bgMusic.play().catch(err => console.log('Music play failed:', err));
        status.textContent = 'On';
    } else {
        bgMusic.pause();
        status.textContent = 'Off';
    }
}

function toggleSoundEffects() {
    isSfxEnabled = document.getElementById('sfxToggle').checked;
    const status = document.getElementById('sfxStatus');
    status.textContent = isSfxEnabled ? 'On' : 'Off';
}

// ============ Settings Functions ============
function initializeSettings() {
    setFontSize('medium');
}

function setFontSize(size) {
    const body = document.body;
    body.classList.remove('font-small', 'font-medium', 'font-big');
    body.classList.add(`font-${size}`);
    
    // Update active button
    const buttons = document.querySelectorAll('.btn-setting');
    buttons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
}

// ============ API Functions ============
async function fetchFlashcards() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error('Failed to fetch flashcards');
        
        const result = await response.json();
        if (result.success && result.data) {
            flashcards = result.data;
        } else {
            flashcards = [];
        }
    } catch (error) {
        console.error('Error fetching flashcards:', error);
        flashcards = [];
    }
}

// ============ Delete Page Functions ============
function searchFlashcard() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase().trim();
    const resultsContainer = document.getElementById('searchResults');
    
    if (searchTerm === '') {
        resultsContainer.innerHTML = '<p class="info-text">Type to search for flashcards...</p>';
        return;
    }
    
    const filtered = flashcards.filter(card => 
        card.question.toLowerCase().includes(searchTerm) || 
        card.answer.toLowerCase().includes(searchTerm)
    );
    
    if (filtered.length === 0) {
        resultsContainer.innerHTML = '<p class="info-text">No flashcards found. Try another search term.</p>';
        return;
    }
    
    resultsContainer.innerHTML = filtered.map(card => `
        <div class="result-card">
            <div class="result-info">
                <h3>${escapeHtml(card.question)}</h3>
                <p>${escapeHtml(card.answer)}</p>
            </div>
            <button class="btn btn-delete" onclick="deleteFlashcard('${card.id}')">
                Delete
            </button>
        </div>
    `).join('');
}

async function deleteFlashcard(id) {
    if (!confirm('Are you sure you want to delete this flashcard? 👻')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) throw new Error('Failed to delete flashcard');
        
        await fetchFlashcards();
        searchFlashcard(); // Refresh search results
        alert('Flashcard deleted successfully! 🎃');
    } catch (error) {
        console.error('Error deleting flashcard:', error);
        alert('Failed to delete flashcard. Please try again.');
    }
}

// ============ Add Page Functions ============
function cancelAdd() {
    document.getElementById('addForm').reset();
    updatePreview();
    navigateTo('menuPage');
}

// Update preview as user types
document.addEventListener('DOMContentLoaded', function() {
    const englishInput = document.getElementById('englishVerb');
    const indonesianInput = document.getElementById('indonesianTranslation');
    
    if (englishInput) {
        englishInput.addEventListener('input', updatePreview);
    }
    if (indonesianInput) {
        indonesianInput.addEventListener('input', updatePreview);
    }
});

function updatePreview() {
    const englishVerb = document.getElementById('englishVerb').value || 'Walk';
    document.getElementById('previewEnglish').textContent = englishVerb;
}

async function addNewFlashcard(event) {
    event.preventDefault();
    
    const question = document.getElementById('englishVerb').value.trim();
    const answer = document.getElementById('indonesianTranslation').value.trim();
    
    if (!question || !answer) {
        alert('Please fill in both fields!');
        return;
    }
    
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ question, answer })
        });
        
        if (!response.ok) throw new Error('Failed to add flashcard');
        
        await fetchFlashcards();
        alert('Flashcard created successfully! 🎃');
        document.getElementById('addForm').reset();
        updatePreview();
    } catch (error) {
        console.error('Error adding flashcard:', error);
        alert('Failed to add flashcard. Please try again.');
    }
}

// ============ Flashcard Learning Functions ============
function loadFlashcard(index) {
    if (flashcards.length === 0) {
        document.getElementById('cardQuestion').textContent = 'No flashcards available';
        document.getElementById('cardAnswer').textContent = 'Add some flashcards first!';
        document.getElementById('cardCounter').textContent = 'No cards';
        return;
    }
    
    currentCardIndex = index;
    const card = flashcards[currentCardIndex];
    
    document.getElementById('cardQuestion').textContent = card.question;
    document.getElementById('cardAnswer').textContent = card.answer;
    document.getElementById('cardCounter').textContent = `Card ${currentCardIndex + 1} of ${flashcards.length}`;
    
    // Reset flip state
    document.getElementById('learningCard').classList.remove('flipped');
}

function flipLearningCard() {
    document.getElementById('learningCard').classList.toggle('flipped');
    playSound();
}

function previousCard() {
    if (flashcards.length === 0) return;
    
    const card = document.getElementById('learningCard');
    card.classList.add('slide-out-left');
    
    setTimeout(() => {
        currentCardIndex = (currentCardIndex - 1 + flashcards.length) % flashcards.length;
        loadFlashcard(currentCardIndex);
        card.classList.remove('slide-out-left');
        card.classList.add('slide-in-right');
        
        setTimeout(() => {
            card.classList.remove('slide-in-right');
        }, 500);
    }, 300);
}

function nextCard() {
    if (flashcards.length === 0) return;
    
    const card = document.getElementById('learningCard');
    card.classList.add('slide-out-left');
    
    setTimeout(() => {
        currentCardIndex = (currentCardIndex + 1) % flashcards.length;
        loadFlashcard(currentCardIndex);
        card.classList.remove('slide-out-left');
        card.classList.add('slide-in-right');
        
        setTimeout(() => {
            card.classList.remove('slide-in-right');
        }, 500);
    }, 300);
}

// ============ Quiz Functions ============
function startQuiz() {
    if (flashcards.length < 5) {
        alert('You need at least 5 flashcards to start the quiz!');
        return;
    }
    
    // Create quiz questions (5 questions)
    quizQuestions = [];
    const shuffled = [...flashcards].sort(() => Math.random() - 0.5);
    
    for (let i = 0; i < Math.min(5, shuffled.length); i++) {
        const card = shuffled[i];
        const isCorrect = Math.random() > 0.5;
        
        if (isCorrect) {
            quizQuestions.push({
                question: `Is "${card.question}" the English word for "${card.answer}"?`,
                verb: card.question,
                correctAnswer: true
            });
        } else {
            // Get a wrong answer
            const wrongCard = shuffled[(i + 1) % shuffled.length];
            quizQuestions.push({
                question: `Is "${card.question}" the English word for "${wrongCard.answer}"?`,
                verb: card.question,
                correctAnswer: false
            });
        }
    }
    
    currentQuizIndex = 0;
    quizScore = 0;
    loadQuizQuestion();
    navigateTo('quizPage');
}

function loadQuizQuestion() {
    if (currentQuizIndex >= quizQuestions.length) {
        showResults();
        return;
    }
    
    const question = quizQuestions[currentQuizIndex];
    document.getElementById('quizQuestion').textContent = question.question;
    document.getElementById('quizVerb').textContent = question.verb;
    document.getElementById('quizNumber').textContent = currentQuizIndex + 1;
}

function answerQuiz(userAnswer) {
    const question = quizQuestions[currentQuizIndex];
    
    if (userAnswer === question.correctAnswer) {
        quizScore++;
    }
    
    currentQuizIndex++;
    
    if (currentQuizIndex < quizQuestions.length) {
        // Add animation
        const quizCard = document.getElementById('quizCard');
        quizCard.style.transform = userAnswer ? 'translateX(100%)' : 'translateX(-100%)';
        quizCard.style.opacity = '0';
        
        setTimeout(() => {
            loadQuizQuestion();
            quizCard.style.transform = 'translateX(0)';
            quizCard.style.opacity = '1';
        }, 300);
    } else {
        showResults();
    }
}

function showResults() {
    document.getElementById('finalScore').textContent = `${quizScore} / 5`;
    
    let message = '';
    if (quizScore === 5) {
        message = 'Perfect! You\'re a verb master! 👻';
    } else if (quizScore >= 3) {
        message = 'Great job! Keep practicing! 🎃';
    } else {
        message = 'Keep learning! You can do better! 💪';
    }
    
    document.getElementById('scoreMessage').textContent = message;
    navigateTo('congratsPage');
}

// ============ Utility Functions ============
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}