// Данные пользователя и состояние приложения
let userData = {
    points: 0,
    streak: 0,
    lessonsCompleted: 0,
    studyTime: 0,
    level: "Новичок",
    avatar: "K",
    completedDays: {},
    currentLesson: null
};

// Состояние календаря
let currentDate = new Date();
let currentMonth = currentDate.getMonth();
let currentYear = currentDate.getFullYear();

// Инициализация приложения
document.addEventListener('DOMContentLoaded', function() {
    loadUserData();
    initializeNavigation();
    initializeCalendar();
    initializeFAQ();
    updateUI();
});

// Загрузка данных пользователя из localStorage
function loadUserData() {
    const savedData = localStorage.getItem('koreanLearnUser');
    if (savedData) {
        userData = JSON.parse(savedData);
    }
}

// Сохранение данных пользователя в localStorage
function saveUserData() {
    localStorage.setItem('koreanLearnUser', JSON.stringify(userData));
}

// Обновление интерфейса с текущими данными пользователя
function updateUI() {
    // Обновляем краткую статистику
    document.querySelectorAll('.stat-number')[0].textContent = userData.lessonsCompleted;
    document.querySelectorAll('.stat-number')[1].textContent = userData.streak;
    document.querySelectorAll('.stat-number')[2].textContent = userData.points;
    document.querySelectorAll('.stat-number')[3].textContent = userData.studyTime + 'ч';
    
    // Обновление индикаторов прогресса в зависимости от прогресса пользователя
    updateProgressBars();
}

// Обновление индикаторов прогресса в зависимости от прогресса пользователя
function updateProgressBars() {
    const hangulProgress = (userData.lessonsCompleted / 10) * 100;
    const hangulFill = document.querySelector('[data-category="hangul"] .progress-fill');
    const hangulText = document.querySelector('[data-category="hangul"] .progress-text');
    
    if (hangulFill && hangulText) {
        hangulFill.style.width = Math.min(hangulProgress, 100) + '%';
        hangulText.textContent = Math.min(Math.round(hangulProgress), 100) + '%';
    }
}

// Система навигации
function initializeNavigation() {
    // Навигация для компьютера
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const section = this.getAttribute('data-section');
            showSection(section);
            
            // Обновление активных состояний
            navItems.forEach(nav => nav.classList.remove('active'));
            this.classList.add('active');
            
            // Обновление мобильной навигации
            const mobileNavItems = document.querySelectorAll('.mobile-nav-item');
            mobileNavItems.forEach(mobileNav => {
                if (mobileNav.getAttribute('data-section') === section) {
                    mobileNav.classList.add('active');
                } else {
                    mobileNav.classList.remove('active');
                }
            });
        });
    });
    
    // Мобильная навигация
    const mobileNavItems = document.querySelectorAll('.mobile-nav-item');
    mobileNavItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const section = this.getAttribute('data-section');
            showSection(section);
            
            // Обновление активных состояний
            mobileNavItems.forEach(nav => nav.classList.remove('active'));
            this.classList.add('active');
            
            // Обновление навигации для компьютера
            const navItems = document.querySelectorAll('.nav-item');
            navItems.forEach(nav => {
                if (nav.getAttribute('data-section') === section) {
                    nav.classList.add('active');
                } else {
                    nav.classList.remove('active');
                }
            });
        });
    });
    
    // Выбор категории уроков
    const categoryCards = document.querySelectorAll('.category-card:not(.locked)');
    categoryCards.forEach(card => {
        card.addEventListener('click', function() {
            const category = this.getAttribute('data-category');
            
            // Обновление активных состояний
            categoryCards.forEach(c => c.classList.remove('active'));
            this.classList.add('active');
            
            // Показ соответствующего контента урока
            showLessonCategory(category);
        });
    });
}

// Показ конкретного раздела
function showSection(sectionName) {
    // Скрываем все разделы
    const sections = document.querySelectorAll('.content-section');
    sections.forEach(section => section.classList.remove('active'));
    
    // Показываем целевой раздел
    const targetSection = document.getElementById(sectionName);
    if (targetSection) {
        targetSection.classList.add('active');
    }
    
    // Обновляем календарь, если нужно
    if (sectionName === 'calendar') {
        generateCalendar();
    }
}

// Показываем выбранную категорию уроков
function showLessonCategory(category) {
    if (category === 'hangul') {
        document.getElementById('hangulLessons').style.display = 'block';
    } else {
        document.getElementById('hangulLessons').style.display = 'none';
    }
}

// Функциональность календаря
function initializeCalendar() {
    generateCalendar();
    
    // Навигация по месяцам
    document.getElementById('prevMonth').addEventListener('click', function() {
        currentMonth--;
        if (currentMonth < 0) {
            currentMonth = 11;
            currentYear--;
        }
        generateCalendar();
    });
    
    document.getElementById('nextMonth').addEventListener('click', function() {
        currentMonth++;
        if (currentMonth > 11) {
            currentMonth = 0;
            currentYear++;
        }
        generateCalendar();
    });
}

// Генерация сетки календаря
function generateCalendar() {
    const calendarGrid = document.getElementById('calendarGrid');
    const monthNames = [
        'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
        'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
    ];
    
    // Обновление заголовка месяца
    document.getElementById('currentMonth').textContent = `${monthNames[currentMonth]} ${currentYear}`;
    
    // Очищаем предыдущий календарь
    calendarGrid.innerHTML = '';
    
    // Добавляем заголовки дней
    const dayNames = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
    dayNames.forEach(day => {
        const dayHeader = document.createElement('div');
        dayHeader.className = 'calendar-day-header';
        dayHeader.textContent = day;
        dayHeader.style.fontWeight = '600';
        dayHeader.style.color = 'var(--gray-600)';
        calendarGrid.appendChild(dayHeader);
    });
    
    // Получаем первый день месяца и общее количество дней
    const firstDay = new Date(currentYear, currentMonth, 1);
    const lastDay = new Date(currentYear, currentMonth + 1, 0);
    const totalDays = lastDay.getDate();
    const startingDay = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1;
    
    // Добавляем пустые ячейки для дней до первого дня месяца
    for (let i = 0; i < startingDay; i++) {
        const emptyDay = document.createElement('div');
        emptyDay.className = 'calendar-day other-month';
        calendarGrid.appendChild(emptyDay);
    }
    
    // Добавляем дни месяца
    const today = new Date();
    for (let day = 1; day <= totalDays; day++) {
        const dayElement = document.createElement('div');
        dayElement.className = 'calendar-day';
        dayElement.textContent = day;
        
        // Проверяем, является ли сегодня
        if (currentYear === today.getFullYear() && 
            currentMonth === today.getMonth() && 
            day === today.getDate()) {
            dayElement.classList.add('today');
        }
        
        // Проверяем, есть ли активность
        const dateKey = `${currentYear}-${currentMonth + 1}-${day}`;
        if (userData.completedDays && userData.completedDays[dateKey]) {
            dayElement.classList.add('has-activity', 'completed');
        }
        
        // Добавляем событие клика
        dayElement.addEventListener('click', function() {
            showDayDetails(dateKey, day);
        });
        
        calendarGrid.appendChild(dayElement);
    }
}

// Показ деталей дня
function showDayDetails(dateKey, day) {
    const dayDetails = document.getElementById('dayDetails');
    const monthNames = [
        'Января', 'Февраля', 'Марта', 'Апреля', 'Мая', 'Июня',
        'Июля', 'Августа', 'Сентября', 'Октября', 'Ноября', 'Декабря'
    ];
    
    if (userData.completedDays && userData.completedDays[dateKey]) {
        const dayData = userData.completedDays[dateKey];
        dayDetails.innerHTML = `
            <h4>${day} ${monthNames[currentMonth]} ${currentYear}</h4>
            <p><strong>Уроков пройдено:</strong> ${dayData.lessonsCompleted}</p>
            <p><strong>Время обучения:</strong> ${dayData.studyTime} часов</p>
            <p><strong>Получено баллов:</strong> ${dayData.pointsEarned}</p>
            <button class="start-btn" onclick="showSection('lessons')">Продолжить обучение</button>
        `;
    } else {
        dayDetails.innerHTML = `
            <h4>${day} ${monthNames[currentMonth]} ${currentYear}</h4>
            <p>В этот день уроки не проходились</p>
            <button class="start-btn" onclick="showSection('lessons')">Начать обучение</button>
        `;
    }
}

// Функциональность раздела FAQ
function initializeFAQ() {
    const faqItems = document.querySelectorAll('.faq-item');
    
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        
        question.addEventListener('click', function() {
            // Переключение активного класса
            item.classList.toggle('active');
        });
    });
}

// Система уроков
function startLesson(lessonType) {
    // Отмечаем сегодняшний день как пройденный
    const today = new Date();
    const dateKey = `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
    
    if (!userData.completedDays) {
        userData.completedDays = {};
    }
    
    if (!userData.completedDays[dateKey]) {
        userData.completedDays[dateKey] = {
            lessonsCompleted: 0,
            studyTime: 0,
            pointsEarned: 0
        };
    }
    
    // Обновляем прогресс пользователя
    userData.lessonsCompleted++;
    userData.streak = Math.max(userData.streak, 1);
    userData.points += 50;
    userData.studyTime += 0.5;
    
    userData.completedDays[dateKey].lessonsCompleted++;
    userData.completedDays[dateKey].studyTime += 0.5;
    userData.completedDays[dateKey].pointsEarned += 50;
    
    // Сохраняем и обновляем интерфейс
    saveUserData();
    updateUI();
    generateCalendar(); // Обновляем календарь, чтобы показать новую активность
    
    // Показать сообщение о завершении урока
    alert(`🎉 Отлично! Урок "${getLessonName(lessonType)}" завершен!\n+50 баллов`);
}

function getLessonName(lessonType) {
    const lessons = {
        'handwriting': 'Прописные буквы Хангыль',
        'typing': 'Электронные буквы Хангыль'
    };
    return lessons[lessonType] || 'Урок корейского';
}

// Переключатель мобильного меню (для будущего использования)
function toggleMobileMenu() {
    const sidebar = document.querySelector('.sidebar');
    sidebar.classList.toggle('active');
}

('hangulLessons');
