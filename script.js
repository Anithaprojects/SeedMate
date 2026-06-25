// Language Management
let currentLang = 'en';
const engBtn = document.getElementById('engBtn');
const taBtn = document.getElementById('taBtn');

engBtn.addEventListener('click', () => switchLanguage('en'));
taBtn.addEventListener('click', () => switchLanguage('ta'));

function switchLanguage(lang) {
    currentLang = lang;
    
    // Update button states
    if (lang === 'en') {
        engBtn.classList.add('active');
        taBtn.classList.remove('active');
    } else {
        taBtn.classList.add('active');
        engBtn.classList.remove('active');
    }
    
    translatePage();
}

function translatePage() {
    const elements = document.querySelectorAll('[data-en][data-ta]');
    elements.forEach(el => {
        el.textContent = el.getAttribute(`data-${currentLang}`);
    });
}

// Mobile Menu Toggle
const mobileToggle = document.getElementById('mobileToggle');
const navMenu = document.getElementById('navMenu');

mobileToggle.addEventListener('click', () => {
    navMenu.classList.toggle('active');
});

// Close mobile menu when clicking a link
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
        navMenu.classList.remove('active');
    });
});

// Smooth scroll for navigation
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Farmers Database
let farmers = [];

// Seed Exchange System
const addFarmerBtn = document.getElementById('addFarmerBtn');
const farmersGrid = document.getElementById('farmersGrid');
const matchNotification = document.getElementById('matchNotification');

addFarmerBtn.addEventListener('click', addFarmer);

function addFarmer() {
    const name = document.getElementById('farmerName').value.trim();
    const location = document.getElementById('farmerLocation').value.trim();
    const seedsHave = document.getElementById('seedsHave').value.trim();
    const seedsNeed = document.getElementById('seedsNeed').value.trim();

    if (!name || !location || !seedsHave || !seedsNeed) {
        alert(currentLang === 'en' ? 'Please fill all fields!' : 'அனைத்து புலங்களையும் நிரப்பவும்!');
        return;
    }

    const farmer = {
        id: Date.now(),
        name,
        location,
        seedsHave: seedsHave.split(',').map(s => s.trim()),
        seedsNeed: seedsNeed.split(',').map(s => s.trim()),
        rating: Math.floor(Math.random() * 3) + 3
    };

    farmers.push(farmer);
    displayFarmers();
    checkMatches(farmer);
    clearForm();
    updateFarmersList();
    
    // Scroll to farmers grid
    setTimeout(() => {
        farmersGrid.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 300);
}

function displayFarmers() {
    if (farmers.length === 0) {
        farmersGrid.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 3rem; color: #6b7c5b;">
                <p style="font-size: 1.2rem;">${currentLang === 'en' ? 'No farmers registered yet. Be the first!' : 'இன்னும் விவசாயிகள் பதிவு செய்யவில்லை. முதல் நபராக இருங்கள்!'}</p>
            </div>
        `;
        return;
    }
    
    farmersGrid.innerHTML = '';
    farmers.forEach(farmer => {
        const card = document.createElement('div');
        card.className = 'farmer-card';
        card.innerHTML = `
            <h3>${farmer.name}</h3>
            <p><strong>${currentLang === 'en' ? 'Location:' : 'இடம்:'}</strong> ${farmer.location}</p>
            <p><strong>${currentLang === 'en' ? 'Has:' : 'உள்ளவை:'}</strong> ${farmer.seedsHave.join(', ')}</p>
            <p><strong>${currentLang === 'en' ? 'Needs:' : 'தேவை:'}</strong> ${farmer.seedsNeed.join(', ')}</p>
            <div class="star-rating" data-id="${farmer.id}">
                ${generateStars(farmer.rating, farmer.id)}
            </div>
            ${farmer.rating >= 4 ? `<span class="verified-badge">${currentLang === 'en' ? '✓ Verified' : '✓ சரிபார்க்கப்பட்டது'}</span>` : ''}
        `;
        farmersGrid.appendChild(card);
    });

    // Add star rating functionality
    document.querySelectorAll('.star').forEach(star => {
        star.addEventListener('click', handleStarClick);
    });
}

function generateStars(rating, farmerId) {
    let stars = '';
    for (let i = 1; i <= 5; i++) {
        stars += `<span class="star" data-value="${i}" data-farmer="${farmerId}">${i <= rating ? '★' : '☆'}</span>`;
    }
    return stars;
}

function handleStarClick(e) {
    const rating = parseInt(e.target.dataset.value);
    const farmerId = parseInt(e.target.dataset.farmer);
    
    const farmer = farmers.find(f => f.id === farmerId);
    if (farmer) {
        farmer.rating = rating;
        displayFarmers();
    }
}

function checkMatches(newFarmer) {
    const matches = [];
    
    farmers.forEach(farmer => {
        if (farmer.id === newFarmer.id) return;
        
        const hasMatch = newFarmer.seedsHave.some(seed => 
            farmer.seedsNeed.some(need => 
                seed.toLowerCase().includes(need.toLowerCase()) || 
                need.toLowerCase().includes(seed.toLowerCase())
            )
        );
        
        const needMatch = newFarmer.seedsNeed.some(seed => 
            farmer.seedsHave.some(has => 
                seed.toLowerCase().includes(has.toLowerCase()) || 
                has.toLowerCase().includes(seed.toLowerCase())
            )
        );
        
        if (hasMatch || needMatch) {
            matches.push(farmer);
        }
    });

    if (matches.length > 0) {
        const matchNames = matches.map(m => m.name).join(', ');
        const message = currentLang === 'en' 
            ? `🎉 Match Found! ${newFarmer.name} can connect with ${matchNames}!`
            : `🎉 பொருத்தம் கண்டறியப்பட்டது! ${newFarmer.name} மற்றும் ${matchNames} இணைக்கலாம்!`;
        
        showMatchNotification(message);
        speakMessage(message);
    }
}

function showMatchNotification(message) {
    const voiceText = currentLang === 'en' ? 'Listen' : 'கேளுங்கள்';
    matchNotification.innerHTML = `
        ${message}
        <button class="voice-btn" onclick="speakMessage('${message.replace(/'/g, "\\'")}')">🔊 ${voiceText}</button>
    `;
    matchNotification.classList.remove('hidden');
    
    setTimeout(() => {
        matchNotification.classList.add('hidden');
    }, 8000);
}

function speakMessage(message) {
    if ('speechSynthesis' in window) {
        speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(message);
        utterance.lang = currentLang === 'en' ? 'en-IN' : 'ta-IN';
        utterance.rate = 0.9;
        speechSynthesis.speak(utterance);
    }
}

function clearForm() {
    document.getElementById('farmerName').value = '';
    document.getElementById('farmerLocation').value = '';
    document.getElementById('seedsHave').value = '';
    document.getElementById('seedsNeed').value = '';
}

// Weather-Based Recommendations
const cropRecommendations = {
    'Coimbatore': {
        'January': ['Cotton', 'Groundnut', 'Maize'],
        'February': ['Cotton', 'Sunflower'],
        'March': ['Cotton', 'Groundnut'],
        'April': ['Groundnut', 'Maize'],
        'May': ['Maize', 'Cotton'],
        'June': ['Cotton', 'Maize', 'Rice'],
        'July': ['Rice', 'Cotton'],
        'August': ['Rice', 'Cotton'],
        'September': ['Rice', 'Cotton'],
        'October': ['Cotton', 'Groundnut'],
        'November': ['Cotton', 'Groundnut'],
        'December': ['Cotton', 'Groundnut']
    },
    'Erode': {
        'January': ['Turmeric', 'Banana', 'Cotton'],
        'February': ['Cotton', 'Turmeric'],
        'March': ['Cotton', 'Banana'],
        'April': ['Banana', 'Cotton'],
        'May': ['Cotton', 'Maize'],
        'June': ['Rice', 'Cotton'],
        'July': ['Rice', 'Turmeric'],
        'August': ['Rice', 'Turmeric'],
        'September': ['Rice', 'Cotton'],
        'October': ['Cotton', 'Turmeric'],
        'November': ['Cotton', 'Turmeric'],
        'December': ['Cotton', 'Banana']
    },
    'Salem': {
        'January': ['Tapioca', 'Cotton', 'Groundnut'],
        'February': ['Cotton', 'Groundnut'],
        'March': ['Cotton', 'Tapioca'],
        'April': ['Tapioca', 'Cotton'],
        'May': ['Cotton', 'Maize'],
        'June': ['Rice', 'Cotton'],
        'July': ['Rice', 'Cotton'],
        'August': ['Rice', 'Tapioca'],
        'September': ['Rice', 'Cotton'],
        'October': ['Cotton', 'Groundnut'],
        'November': ['Cotton', 'Groundnut'],
        'December': ['Cotton', 'Tapioca']
    },
    'Madurai': {
        'January': ['Cotton', 'Groundnut', 'Chilli'],
        'February': ['Cotton', 'Chilli'],
        'March': ['Cotton', 'Groundnut'],
        'April': ['Groundnut', 'Cotton'],
        'May': ['Cotton', 'Maize'],
        'June': ['Rice', 'Cotton'],
        'July': ['Rice', 'Cotton'],
        'August': ['Rice', 'Chilli'],
        'September': ['Rice', 'Cotton'],
        'October': ['Cotton', 'Groundnut'],
        'November': ['Cotton', 'Groundnut'],
        'December': ['Cotton', 'Chilli']
    },
    'Tiruchirappalli': {
        'January': ['Rice', 'Cotton', 'Sugarcane'],
        'February': ['Cotton', 'Sugarcane'],
        'March': ['Cotton', 'Rice'],
        'April': ['Rice', 'Cotton'],
        'May': ['Cotton', 'Maize'],
        'June': ['Rice', 'Cotton'],
        'July': ['Rice', 'Sugarcane'],
        'August': ['Rice', 'Cotton'],
        'September': ['Rice', 'Cotton'],
        'October': ['Cotton', 'Rice'],
        'November': ['Cotton', 'Rice'],
        'December': ['Cotton', 'Sugarcane']
    }
};

const cropTranslations = {
    'Cotton': 'பருத்தி',
    'Groundnut': 'வேர்க்கடலை',
    'Maize': 'சோளம்',
    'Rice': 'நெல்',
    'Sunflower': 'சூரியகாந்தி',
    'Turmeric': 'மஞ்சள்',
    'Banana': 'வாழை',
    'Tapioca': 'மரவள்ளி',
    'Chilli': 'மிளகாய்',
    'Sugarcane': 'கரும்பு'
};

const getRecommendationBtn = document.getElementById('getRecommendationBtn');
const recommendationResult = document.getElementById('recommendationResult');

getRecommendationBtn.addEventListener('click', () => {
    const district = document.getElementById('districtSelect').value;
    const month = document.getElementById('monthSelect').value;

    if (!district || !month) {
        alert(currentLang === 'en' ? 'Please select both district and month!' : 'மாவட்டம் மற்றும் மாதம் இரண்டையும் தேர்ந்தெடுக்கவும்!');
        return;
    }

    const crops = cropRecommendations[district][month];
    displayRecommendations(crops, district, month);
});

function displayRecommendations(crops, district, month) {
    const cropsHTML = crops.map(crop => {
        const tamil = cropTranslations[crop];
        return `<div class="crop-tag">${crop} / ${tamil}</div>`;
    }).join('');

    const title = currentLang === 'en' 
        ? `Recommended Seeds for ${district} in ${month}:`
        : `${district} - ${month} மாதத்திற்கான பரிந்துரைக்கப்பட்ட விதைகள்:`;

    recommendationResult.innerHTML = `
        <h3>${title}</h3>
        <div class="crop-recommendations">
            ${cropsHTML}
        </div>
    `;
    recommendationResult.classList.remove('hidden');
    
    setTimeout(() => {
        recommendationResult.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 100);
}

// Seed Library
const seedDatabase = {
    'tomato': {
        name: 'Tomato',
        tamil: 'தக்காளி',
        growthTime: '90 days / 90 நாட்கள்',
        soil: 'Loamy / களிமண்',
        water: 'Medium / நடுத்தர',
        season: 'Winter / குளிர்காலம்'
    },
    'rice': {
        name: 'Rice',
        tamil: 'நெல்',
        growthTime: '120-150 days / 120-150 நாட்கள்',
        soil: 'Clay / களிமண்',
        water: 'High / அதிகம்',
        season: 'Monsoon / பருவமழை'
    },
    'cotton': {
        name: 'Cotton',
        tamil: 'பருத்தி',
        growthTime: '150-180 days / 150-180 நாட்கள்',
        soil: 'Black Soil / கருப்பு மண்',
        water: 'Medium / நடுத்தர',
        season: 'Summer / கோடை'
    },
    'groundnut': {
        name: 'Groundnut',
        tamil: 'வேர்க்கடலை',
        growthTime: '100-120 days / 100-120 நாட்கள்',
        soil: 'Sandy Loam / மணல் களிமண்',
        water: 'Low-Medium / குறைவு-நடுத்தர',
        season: 'Monsoon / பருவமழை'
    },
    'maize': {
        name: 'Maize',
        tamil: 'சோளம்',
        growthTime: '80-110 days / 80-110 நாட்கள்',
        soil: 'Loamy / களிமண்',
        water: 'Medium / நடுத்தர',
        season: 'Monsoon / பருவமழை'
    },
    'chilli': {
        name: 'Chilli',
        tamil: 'மிளகாய்',
        growthTime: '80-100 days / 80-100 நாட்கள்',
        soil: 'Loamy / களிமண்',
        water: 'Medium / நடுத்தர',
        season: 'Summer / கோடை'
    },
    'banana': {
        name: 'Banana',
        tamil: 'வாழை',
        growthTime: '270-365 days / 270-365 நாட்கள்',
        soil: 'Loamy / களிமண்',
        water: 'High / அதிகம்',
        season: 'Year-round / ஆண்டு முழுவதும்'
    },
    'turmeric': {
        name: 'Turmeric',
        tamil: 'மஞ்சள்',
        growthTime: '210-300 days / 210-300 நாட்கள்',
        soil: 'Loamy / களிமண்',
        water: 'Medium-High / நடுத்தர-அதிகம்',
        season: 'Monsoon / பருவமழை'
    }
};

const searchBtn = document.getElementById('searchBtn');
const seedSearch = document.getElementById('seedSearch');
const seedInfo = document.getElementById('seedInfo');

searchBtn.addEventListener('click', searchSeed);
seedSearch.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') searchSeed();
});

function searchSeed() {
    const query = seedSearch.value.trim().toLowerCase();
    
    if (!query) {
        alert(currentLang === 'en' ? 'Please enter a crop name!' : 'பயிர் பெயரை உள்ளிடவும்!');
        return;
    }

    const seed = seedDatabase[query];
    
    if (seed) {
        displaySeedInfo(seed);
    } else {
        const availableCrops = currentLang === 'en' 
            ? 'Try searching: Tomato, Rice, Cotton, Groundnut, Maize, Chilli, Banana, Turmeric'
            : 'தேட முயற்சிக்கவும்: Tomato, Rice, Cotton, Groundnut, Maize, Chilli, Banana, Turmeric';
            
        seedInfo.innerHTML = `
            <h3>${currentLang === 'en' ? '❌ Crop not found!' : '❌ பயிர் கிடைக்கவில்லை!'}</h3>
            <p style="margin-top: 1rem; font-size: 1.1rem;">${availableCrops}</p>
        `;
        seedInfo.classList.remove('hidden');
    }
    
    setTimeout(() => {
        seedInfo.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 100);
}

function displaySeedInfo(seed) {
    seedInfo.innerHTML = `
        <h3>🌱 ${seed.name} / ${seed.tamil}</h3>
        <div class="seed-detail">
            <div class="seed-detail-item">
                <strong>${currentLang === 'en' ? '⏱️ Growth Time' : '⏱️ வளர்ச்சி நேரம்'}</strong>
                <p>${seed.growthTime}</p>
            </div>
            <div class="seed-detail-item">
                <strong>${currentLang === 'en' ? '🌍 Soil Type' : '🌍 மண் வகை'}</strong>
                <p>${seed.soil}</p>
            </div>
            <div class="seed-detail-item">
                <strong>${currentLang === 'en' ? '💧 Water Need' : '💧 நீர் தேவை'}</strong>
                <p>${seed.water}</p>
            </div>
            <div class="seed-detail-item">
                <strong>${currentLang === 'en' ? '🌤️ Best Season' : '🌤️ சிறந்த பருவம்'}</strong>
                <p>${seed.season}</p>
            </div>
        </div>
    `;
    seedInfo.classList.remove('hidden');
}

// Farmer List for Map Section
function updateFarmersList() {
    const farmersList = document.getElementById('farmersList');
    
    if (farmers.length === 0) {
        farmersList.innerHTML = `<p style="color: #6b7c5b; text-align: center; padding: 1rem;">${currentLang === 'en' ? 'No farmers registered yet' : 'இன்னும் விவசாயிகள் பதிவு செய்யவில்லை'}</p>`;
        return;
    }
    
    farmersList.innerHTML = farmers.map(farmer => `
        <div class="farmer-list-item">
            <strong>${farmer.name}</strong>
            <p style="font-size: 0.9rem; color: #6b7c5b; margin-top: 0.3rem;">📍 ${farmer.location}</p>
        </div>
    `).join('');
}

// Initialize with sample data
function initializeSampleData() {
    farmers.push({
        id: 1,
        name: 'Ramesh Kumar',
        location: 'Coimbatore',
        seedsHave: ['Cotton', 'Groundnut'],
        seedsNeed: ['Rice', 'Maize'],
        rating: 5
    });
    farmers.push({
        id: 2,
        name: 'Selvi Devi',
        location: 'Erode',
        seedsHave: ['Rice', 'Turmeric'],
        seedsNeed: ['Cotton', 'Groundnut'],
        rating: 4
    });
    farmers.push({
        id: 3,
        name: 'Kumar Raja',
        location: 'Salem',
        seedsHave: ['Maize', 'Chilli'],
        seedsNeed: ['Turmeric', 'Rice'],
        rating: 4
    });
    
    displayFarmers();
    updateFarmersList();
}

// Initialize app
setTimeout(initializeSampleData, 1000);