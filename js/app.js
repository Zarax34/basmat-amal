// Data Storage
let currentUser = null;

let users = {};
let courses = [];
let announcements = [];
let centerSettings = {};
let registrationRequests = [];
let notifications = [];
let attendance = {};

// Fetch data from db.json
async function fetchData() {
    try {
        const response = await fetch('db.json');
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        const data = await response.json();
        users = data.users;
        courses = data.courses;
        announcements = data.announcements;
        centerSettings = data.centerSettings;
        registrationRequests = data.registrationRequests;
        notifications = data.notifications;
        attendance = data.attendance;
    } catch (error) {
        console.error('Error fetching data:', error);
        showNotification('خطأ في تحميل البيانات. يرجى المحاولة مرة أخرى.', 'error');
    }
}

// Update UI with center settings
function updateCenterBranding() {
    // Update page title
    document.getElementById('pageTitle').textContent = centerSettings.centerName + ' للتدريب';

    // Update login page
    document.getElementById('loginCenterName').textContent = centerSettings.centerName;

    // Update header
    document.getElementById('headerCenterName').textContent = centerSettings.centerName;

    // Update logos
    if (centerSettings.logo) {
        document.getElementById('defaultLoginLogo').classList.add('hidden');
        document.getElementById('customLoginLogo').classList.remove('hidden');
        document.getElementById('customLoginLogo').src = centerSettings.logo;

        document.getElementById('defaultHeaderLogo').classList.add('hidden');
        document.getElementById('customHeaderLogo').classList.remove('hidden');
        document.getElementById('customHeaderLogo').src = centerSettings.logo;
    } else {
        document.getElementById('defaultLoginLogo').classList.remove('hidden');
        document.getElementById('customLoginLogo').classList.add('hidden');

        document.getElementById('defaultHeaderLogo').classList.remove('hidden');
        document.getElementById('customHeaderLogo').classList.add('hidden');
    }
}

// Notification System
function showNotification(message, type = 'success') {
    const container = document.getElementById('notificationContainer');
    const notification = document.createElement('div');
    notification.className = `notification px-6 py-4 rounded-lg shadow-lg text-white ${
        type === 'success' ? 'bg-green-500' :
        type === 'error' ? 'bg-red-500' :
        'bg-blue-500'
    }`;
    notification.textContent = message;
    container.appendChild(notification);

    setTimeout(() => {
        notification.style.opacity = '0';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Login
function login() {
    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;
    const user = users[username];

    if (user && user.password === password) {
        currentUser = user;
        showDashboard();
        showNotification('تم تسجيل الدخول بنجاح');
    } else {
        showNotification('اسم المستخدم أو كلمة المرور غير صحيحة', 'error');
    }
}

function logout() {
    currentUser = null;
    document.getElementById('dashboard').classList.add('hidden');
    document.getElementById('loginPage').classList.remove('hidden');
    showNotification('تم تسجيل الخروج بنجاح');
}

// Registration
function showRegistrationForm() {
    document.getElementById('loginPage').classList.add('hidden');
    document.getElementById('registrationPage').classList.remove('hidden');
}

function hideRegistrationForm() {
    document.getElementById('registrationPage').classList.add('hidden');
    document.getElementById('loginPage').classList.remove('hidden');
}

function submitRegistration() {
    const formData = {
        id: Date.now(),
        name: document.getElementById('regName').value,
        phone: document.getElementById('regPhone').value,
        age: document.getElementById('regAge').value,
        gender: document.getElementById('regGender').value,
        location: document.getElementById('regLocation').value,
        email: document.getElementById('regEmail').value,
        education: document.getElementById('regEducation').value,
        interest: document.getElementById('regInterest').value,
        notes: document.getElementById('regNotes').value,
        status: 'pending',
        submittedDate: new Date().toISOString()
    };

    if (!formData.name || !formData.phone || !formData.age || !formData.gender || !formData.location || !formData.email) {
        showNotification('يرجى ملء جميع الحقول المطلوبة', 'error');
        return;
    }

    registrationRequests.push(formData);
    showNotification('تم إرسال طلبك بنجاح! سيتم مراجعته قريباً');
    hideRegistrationForm();

    // Clear form
    document.getElementById('regName').value = '';
    document.getElementById('regPhone').value = '';
    document.getElementById('regAge').value = '';
    document.getElementById('regGender').value = '';
    document.getElementById('regLocation').value = '';
    document.getElementById('regEmail').value = '';
    document.getElementById('regEducation').value = '';
    document.getElementById('regInterest').value = '';
    document.getElementById('regNotes').value = '';
}

// Dashboard
function showDashboard() {
    document.getElementById('loginPage').classList.add('hidden');
    document.getElementById('dashboard').classList.remove('hidden');

    document.getElementById('userName').textContent = currentUser.name;
    document.getElementById('userType').textContent =
        currentUser.role === 'admin' ? 'مسؤول' :
        currentUser.role === 'teacher' ? 'معلم' : 'طالب';

    renderNavigation();

    // Show announcements or courses based on role
    if (currentUser.role === 'student' && announcements.length > 0) {
        navigateTo('announcements');
    } else {
        showCoursesPage();
    }
}

function renderNavigation() {
    const topNavTabs = document.getElementById('navTabs');
    const bottomNavTabs = document.getElementById('bottomNavTabs');
    topNavTabs.innerHTML = '';
    bottomNavTabs.innerHTML = '';

    const icons = {
        'courses': '<path d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"></path>',
        'finishedcourses': '<path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"></path>',
        'announcements': '<path d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.148-6.15M18 13a3 3 0 100-6 3 3 0 000 6z" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"></path>',
        'requests': '<path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"></path>',
        'students': '<path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a3.001 3.001 0 015.688 0M12 12a3 3 0 100-6 3 3 0 000 6z" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"></path>',
        'teachers': '<path d="M21 13.629l-9-5.25-9 5.25M3 18.371l9-5.25 9 5.25M21 9l-9-5.25L3 9m18 4.629v4.742a2 2 0 01-2 2H5a2 2 0 01-2-2v-4.742" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"></path>',
        'users': '<path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"></path>',
        'reports': '<path d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"></path>',
        'settings': '<path d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"></path><path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"></path>',
        'mycourses': '<path d="M5 19.15V4.85a2.002 2.002 0 011.601-1.984l9.33-2.11a1 1 0 011.07 1.07l-2.11 9.33a2 2 0 01-1.984 1.602H5z" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"></path><path d="M5 19.15a2 2 0 01-2 2V6a2 2 0 012-2v15.15z" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"></path>',
        'attendance': '<path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"></path>',
        'certificates': '<path d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"></path>'
    };

    let tabs = [];
    if (currentUser.role === 'admin') {
        tabs = [
            { id: 'courses', label: 'الدورات', icon: '📚' },
            { id: 'finishedcourses', label: 'الدورات المنتهية', icon: '✅' },
            { id: 'announcements', label: 'الإعلانات', icon: '📢', badge: announcements.length },
            { id: 'requests', label: 'طلبات التسجيل', icon: '📝', badge: registrationRequests.filter(r => r.status === 'pending').length },
            { id: 'students', label: 'الطلاب', icon: '👥' },
            { id: 'teachers', label: 'المعلمين', icon: '👨‍🏫' },
            { id: 'users', label: 'المستخدمين', icon: '👤' },
            { id: 'reports', label: 'التقارير', icon: '📊' },
            { id: 'settings', label: 'الإعدادات', icon: '⚙️' }
        ];
    } else if (currentUser.role === 'teacher') {
        tabs = [
            { id: 'announcements', label: 'الإعلانات', icon: '📢', badge: announcements.length },
            { id: 'courses', label: 'الدورات', icon: '📚' },
            { id: 'mycourses', label: 'دوراتي', icon: '📖' },
            { id: 'attendance', label: 'الحضور', icon: '✓' },
            { id: 'students', label: 'الطلاب', icon: '👥' }
        ];
    } else {
        tabs = [
            { id: 'announcements', label: 'الإعلانات', icon: '📢', badge: announcements.length },
            { id: 'courses', label: 'الدورات المتاحة', icon: '📚' },
            { id: 'mycourses', label: 'دوراتي', icon: '📖' },
            { id: 'certificates', label: 'الشهادات', icon: '🎓' }
        ];
    }

    tabs.forEach(tab => {
        // Top nav (desktop)
        topNavTabs.innerHTML += `
            <button onclick="navigateTo('${tab.id}')"
                class="px-6 py-3 font-semibold transition relative hover:bg-gray-100"
                id="tab-${tab.id}">
                ${tab.icon} ${tab.label}
                ${tab.badge && tab.badge > 0 ? `<span class="absolute -top-1 -left-1 bg-red-500 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center">${tab.badge}</span>` : ''}
            </button>
        `;
        // Bottom nav (mobile)
        bottomNavTabs.innerHTML += `
            <button onclick="navigateTo('${tab.id}')"
                class="flex flex-col items-center justify-center text-gray-600 hover:text-purple-600 mx-2 transition-transform duration-200 ease-in-out hover:scale-105 focus:outline-none focus:ring-2 focus:ring-purple-500 rounded-full w-12 h-12"
                id="bottom-tab-${tab.id}">
                <svg stroke="currentColor" viewBox="0 0 24 24" fill="none" class="h-5 w-5" xmlns="http://www.w3.org/2000/svg">
                    ${icons[tab.id]}
                </svg>
                <span class="text-xs mt-1">${tab.label}</span>
                ${tab.badge && tab.badge > 0 ? `<span class="absolute top-0 right-0 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center"></span>` : ''}
            </button>
        `;
    });
}

function navigateTo(page) {
    // Reset all tabs
    document.querySelectorAll('[id^="tab-"], [id^="bottom-tab-"]').forEach(tab => {
        tab.classList.remove('bg-purple-50', 'border-b-4', 'border-purple-600', 'text-purple-600', 'scale-105');
    });

    // Set active tab for top nav
    const activeTab = document.getElementById(`tab-${page}`);
    if (activeTab) {
        activeTab.classList.add('bg-purple-50', 'border-b-4', 'border-purple-600', 'text-purple-600');
    }

    // Set active tab for bottom nav
    const activeBottomTab = document.getElementById(`bottom-tab-${page}`);
    if (activeBottomTab) {
        activeBottomTab.classList.add('text-purple-600', 'scale-105');
    }

    switch(page) {
        case 'courses':
            showCoursesPage();
            break;
        case 'finishedcourses':
            showFinishedCoursesPage();
            break;
        case 'announcements':
            showAnnouncementsPage();
            break;
        case 'requests':
            showRequestsPage();
            break;
        case 'students':
            showStudentsPage();
            break;
        case 'teachers':
            showTeachersPage();
            break;
        case 'users':
            showUsersPage();
            break;
        case 'reports':
            showReportsPage();
            break;
        case 'mycourses':
            showMyCoursesPage();
            break;
        case 'attendance':
            showAttendancePage();
            break;
        case 'certificates':
            showCertificatesPage();
            break;
        case 'settings':
            showSettingsPage();
            break;
    }
}

// Send Email Function (simulation)
function sendEmail(to, subject, body) {
    console.log('='.repeat(50));
    console.log('📧 إرسال بريد إلكتروني');
    console.log('='.repeat(50));
    console.log('إلى:', to);
    console.log('الموضوع:', subject);
    console.log('المحتوى:');
    console.log(body);
    console.log('='.repeat(50));
}

// Generate Random Password
function generatePassword() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let password = '';
    for (let i = 0; i < 8; i++) {
        password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
}

// Announcements Page
function showAnnouncementsPage() {
    const content = document.getElementById('contentArea');

    let html = `
        <div class="mb-6 flex justify-between items-center">
            <h2 class="text-3xl font-bold text-gray-800">الإعلانات والأخبار</h2>
            ${currentUser.role === 'admin' ? `
                <button onclick="showAddAnnouncementModal()" class="bg-gradient-to-r from-green-600 to-teal-600 text-white px-6 py-3 rounded-lg font-semibold hover:shadow-lg transition">
                    + إضافة إعلان جديد
                </button>
            ` : ''}
        </div>
    `;

    if (announcements.length === 0) {
        html += '<div class="bg-white rounded-xl shadow p-8 text-center text-gray-500">لا توجد إعلانات حالياً</div>';
    } else {
        html += '<div class="space-y-6">';
        announcements.slice().reverse().forEach(announcement => {
            html += `
                <div class="bg-white rounded-xl shadow-lg p-6">
                    ${announcement.image ? `<img src="${announcement.image}" alt="${announcement.title}" class="w-full h-64 object-cover rounded-lg mb-4">` : ''}
                    <h3 class="text-2xl font-bold text-gray-800 mb-3">${announcement.title}</h3>
                    <p class="text-gray-600 mb-4 whitespace-pre-line">${announcement.description}</p>
                    <div class="grid md:grid-cols-3 gap-4 text-sm">
                        ${announcement.date ? `<div class="flex items-center gap-2"><span class="font-semibold">📅 التاريخ:</span><span>${announcement.date}</span></div>` : ''}
                        ${announcement.time ? `<div class="flex items-center gap-2"><span class="font-semibold">🕐 الوقت:</span><span>${announcement.time}</span></div>` : ''}
                        ${announcement.location ? `<div class="flex items-center gap-2"><span class="font-semibold">📍 المكان:</span><span>${announcement.location}</span></div>` : ''}
                    </div>
                    <div class="mt-4 text-xs text-gray-400">
                        نُشر في: ${new Date(announcement.createdAt).toLocaleDateString('ar-SA')}
                    </div>
                    ${currentUser.role === 'admin' ? `
                        <button onclick="deleteAnnouncement(${announcement.id})" class="mt-4 bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition">
                            حذف الإعلان
                        </button>
                    ` : ''}
                </div>
            `;
        });
        html += '</div>';
    }

    content.innerHTML = html;
}

function showAddAnnouncementModal() {
    const modal = `
        <div class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onclick="closeModal(event)">
            <div class="bg-white rounded-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto fade-in" onclick="event.stopPropagation()">
                <h3 class="text-2xl font-bold mb-6">إضافة إعلان جديد</h3>

                <div class="space-y-4">
                    <div>
                        <label class="block font-semibold mb-2">عنوان الإعلان *</label>
                        <input type="text" id="announcementTitle" class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none">
                    </div>

                    <div>
                        <label class="block font-semibold mb-2">الوصف *</label>
                        <textarea id="announcementDescription" rows="4" class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none"></textarea>
                    </div>

                    <div>
                        <label class="block font-semibold mb-2">صورة الإعلان</label>
                        <input type="file" id="announcementImage" accept="image/*" class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none">
                    </div>

                    <div class="grid md:grid-cols-3 gap-4">
                        <div>
                            <label class="block font-semibold mb-2">التاريخ</label>
                            <input type="date" id="announcementDate" class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none">
                        </div>

                        <div>
                            <label class="block font-semibold mb-2">الوقت</label>
                            <input type="time" id="announcementTime" class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none">
                        </div>

                        <div>
                            <label class="block font-semibold mb-2">المكان</label>
                            <input type="text" id="announcementLocation" class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none">
                        </div>
                    </div>
                </div>

                <div class="flex gap-4 mt-6">
                    <button onclick="saveAnnouncement()" class="flex-1 bg-green-500 text-white py-3 rounded-lg font-semibold hover:bg-green-600 transition">
                        نشر الإعلان
                    </button>
                    <button onclick="closeModal()" class="flex-1 bg-gray-400 text-white py-3 rounded-lg font-semibold hover:bg-gray-500 transition">
                        إلغاء
                    </button>
                </div>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modal);
}

function saveAnnouncement() {
    const title = document.getElementById('announcementTitle').value;
    const description = document.getElementById('announcementDescription').value;
    const date = document.getElementById('announcementDate').value;
    const time = document.getElementById('announcementTime').value;
    const location = document.getElementById('announcementLocation').value;
    const imageFile = document.getElementById('announcementImage').files[0];

    if (!title || !description) {
        showNotification('يرجى ملء العنوان والوصف', 'error');
        return;
    }

    const announcement = {
        id: announcements.length + 1,
        title,
        description,
        date,
        time,
        location,
        image: '',
        createdAt: new Date().toISOString()
    };

    if (imageFile) {
        const reader = new FileReader();
        reader.onload = function(e) {
            announcement.image = e.target.result;
            announcements.push(announcement);
            closeModal();
            showAnnouncementsPage();
            renderNavigation();
            showNotification('تم نشر الإعلان بنجاح');
        };
        reader.readAsDataURL(imageFile);
    } else {
        announcements.push(announcement);
        closeModal();
        showAnnouncementsPage();
        renderNavigation();
        showNotification('تم نشر الإعلان بنجاح');
    }
}

function deleteAnnouncement(id) {
    if (confirm('هل أنت متأكد من حذف هذا الإعلان؟')) {
        announcements = announcements.filter(a => a.id !== id);
        showAnnouncementsPage();
        renderNavigation();
        showNotification('تم حذف الإعلان بنجاح');
    }
}

// Courses Page (shows only active courses)
function showCoursesPage() {
    const content = document.getElementById('contentArea');

    let html = `
        <div class="mb-6 flex justify-between items-center">
            <h2 class="text-3xl font-bold text-gray-800">الدورات ${currentUser.role === 'student' ? 'المتاحة' : 'النشطة'}</h2>
            ${currentUser.role === 'admin' ? `
                <button onclick="showAddCourseModal()" class="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:shadow-lg transition">
                    + إضافة دورة جديدة
                </button>
            ` : ''}
        </div>

        <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
    `;

    const activeCourses = courses.filter(c => c.status === 'active');

    if (activeCourses.length === 0) {
        html += '<div class="col-span-full bg-white rounded-xl shadow p-8 text-center text-gray-500">لا توجد دورات نشطة حالياً</div>';
    }

    activeCourses.forEach(course => {
        const isEnrolled = course.enrolledStudents.includes(currentUser?.username);
        const availableSeats = course.seats - course.enrolledStudents.length;

        html += `
            <div class="course-card bg-white rounded-xl shadow-lg overflow-hidden">
                <div class="bg-gradient-to-r from-purple-500 to-blue-500 text-white p-4">
                    <h3 class="text-xl font-bold mb-2">${course.title}</h3>
                    <div class="flex gap-2 flex-wrap">
                        <span class="bg-white/20 px-3 py-1 rounded-full text-sm">${course.category}</span>
                        ${course.isOnline ? '<span class="bg-green-500 px-3 py-1 rounded-full text-sm">🌐 عن بُعد</span>' : '<span class="bg-blue-500 px-3 py-1 rounded-full text-sm">📍 حضوري</span>'}
                    </div>
                </div>

                <div class="p-6">
                    <p class="text-gray-600 mb-4">${course.description}</p>

                    <div class="space-y-2 text-sm mb-4">
                        <div class="flex items-center gap-2">
                            <span class="font-semibold">👨‍🏫 المدرب:</span>
                            <span>${course.instructor}</span>
                        </div>
                        <div class="flex items-center gap-2">
                            <span class="font-semibold">⏱️ المدة:</span>
                            <span>${course.duration}</span>
                        </div>
                        <div class="flex items-center gap-2">
                            <span class="font-semibold">📅 المواعيد:</span>
                            <span>${course.schedule}</span>
                        </div>
                        <div class="flex items-center gap-2">
                            <span class="font-semibold">🎯 المستوى:</span>
                            <span>${course.level}</span>
                        </div>
                        <div class="flex items-center gap-2">
                            <span class="font-semibold">💰 السعر:</span>
                            <span class="text-green-600 font-bold">${course.price}</span>
                        </div>
                        <div class="flex items-center gap-2">
                            <span class="font-semibold">🪑 المقاعد المتاحة:</span>
                            <span class="${availableSeats < 5 ? 'text-red-600' : 'text-green-600'} font-bold">
                                ${availableSeats} / ${course.seats}
                            </span>
                        </div>
                        ${course.isOnline && course.meetingLink && isEnrolled ? `
                            <div class="flex items-center gap-2 mt-3 p-2 bg-green-50 rounded">
                                <span class="font-semibold">🔗 رابط الدخول:</span>
                                <a href="${course.meetingLink}" target="_blank" class="text-blue-600 hover:underline truncate">${course.meetingLink}</a>
                            </div>
                        ` : ''}
                    </div>

                    ${currentUser.role === 'student' ? `
                        ${isEnrolled ? `
                            <button class="w-full bg-green-500 text-white py-2 rounded-lg font-semibold cursor-not-allowed" disabled>
                                ✓ مسجل في الدورة
                            </button>
                        ` : `
                            <button onclick="enrollInCourse(${course.id})"
                                class="w-full bg-blue-500 text-white py-2 rounded-lg font-semibold hover:bg-blue-600 transition"
                                ${availableSeats === 0 ? 'disabled' : ''}>
                                ${availableSeats === 0 ? 'الدورة مكتملة' : 'التسجيل في الدورة'}
                            </button>
                        `}
                    ` : ''}

                    ${currentUser.role === 'admin' ? `
                        <div class="flex gap-2 mt-4">
                            <button onclick="markCourseCompleted(${course.id})" class="flex-1 bg-green-500 text-white py-2 rounded-lg hover:bg-green-600 transition text-sm">
                                ✓ إنهاء
                            </button>
                            <button onclick="deleteCourse(${course.id})" class="flex-1 bg-red-500 text-white py-2 rounded-lg hover:bg-red-600 transition text-sm">
                                حذف
                            </button>
                        </div>
                        <button onclick="viewCourseStudents(${course.id})" class="w-full mt-2 bg-purple-500 text-white py-2 rounded-lg hover:bg-purple-600 transition">
                            عرض الطلاب (${course.enrolledStudents.length})
                        </button>
                    ` : ''}
                </div>
            </div>
        `;
    });

    html += '</div>';
    content.innerHTML = html;
}

// Finished Courses Page
function showFinishedCoursesPage() {
    const content = document.getElementById('contentArea');

    let html = `
        <div class="mb-6">
            <h2 class="text-3xl font-bold text-gray-800">الدورات المنتهية</h2>
        </div>

        <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
    `;

    const completedCourses = courses.filter(c => c.status === 'completed');

    if (completedCourses.length === 0) {
        html += '<div class="col-span-full bg-white rounded-xl shadow p-8 text-center text-gray-500">لا توجد دورات منتهية</div>';
    }

    completedCourses.forEach(course => {
        html += `
            <div class="course-card bg-white rounded-xl shadow-lg overflow-hidden opacity-75">
                <div class="bg-gradient-to-r from-gray-500 to-gray-700 text-white p-4">
                    <h3 class="text-xl font-bold mb-2">${course.title}</h3>
                    <span class="bg-green-500 px-3 py-1 rounded-full text-sm">✓ منتهية</span>
                </div>

                <div class="p-6">
                    <p class="text-gray-600 mb-4">${course.description}</p>

                    <div class="space-y-2 text-sm">
                        <div class="flex items-center gap-2">
                            <span class="font-semibold">👨‍🏫 المدرب:</span>
                            <span>${course.instructor}</span>
                        </div>
                        <div class="flex items-center gap-2">
                            <span class="font-semibold">📅 تاريخ الانتهاء:</span>
                            <span>${course.endDate || 'غير محدد'}</span>
                        </div>
                        <div class="flex items-center gap-2">
                            <span class="font-semibold">👥 عدد الطلاب:</span>
                            <span>${course.enrolledStudents.length}</span>
                        </div>
                    </div>

                    ${currentUser.role === 'admin' ? `
                        <div class="flex gap-2 mt-4">
                            <button onclick="reactivateCourse(${course.id})" class="flex-1 bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 transition">
                                إعادة تفعيل
                            </button>
                            <button onclick="viewCourseStudents(${course.id})" class="flex-1 bg-purple-500 text-white py-2 rounded-lg hover:bg-purple-600 transition">
                                الطلاب
                            </button>
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
    });

    html += '</div>';
    content.innerHTML = html;
}

function markCourseCompleted(courseId) {
    if (confirm('هل أنت متأكد من إنهاء هذه الدورة؟')) {
        const course = courses.find(c => c.id === courseId);
        if (course) {
            course.status = 'completed';
            course.endDate = new Date().toISOString().split('T')[0];
            showCoursesPage();
            showNotification('تم إنهاء الدورة بنجاح');
        }
    }
}

function reactivateCourse(courseId) {
    const course = courses.find(c => c.id === courseId);
    if (course) {
        course.status = 'active';
        showFinishedCoursesPage();
        showNotification('تم إعادة تفعيل الدورة بنجاح');
    }
}

// Add Course Modal
function showAddCourseModal() {
    const modalHTML = `
        <div class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onclick="closeModal(event)">
            <div class="bg-white rounded-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto fade-in" onclick="event.stopPropagation()">
                <h3 class="text-2xl font-bold mb-6">إضافة دورة جديدة</h3>

                <div class="space-y-4">
                    <div>
                        <label class="block font-semibold mb-2">عنوان الدورة *</label>
                        <input type="text" id="courseTitle" class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none">
                    </div>

                    <div>
                        <label class="block font-semibold mb-2">الوصف *</label>
                        <textarea id="courseDescription" rows="3" class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"></textarea>
                    </div>

                    <div class="grid md:grid-cols-2 gap-4">
                        <div>
                            <label class="block font-semibold mb-2">المدرب *</label>
                            <input type="text" id="courseInstructor" class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none">
                        </div>

                        <div>
                            <label class="block font-semibold mb-2">المدة *</label>
                            <input type="text" id="courseDuration" class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none" placeholder="مثال: 6 أسابيع">
                        </div>

                        <div>
                            <label class="block font-semibold mb-2">التصنيف *</label>
                            <select id="courseCategory" class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none">
                                <option value="برمجة">برمجة</option>
                                <option value="تسويق">تسويق</option>
                                <option value="تصميم">تصميم</option>
                                <option value="أعمال">أعمال</option>
                                <option value="لغات">لغات</option>
                                <option value="أخرى">أخرى</option>
                            </select>
                        </div>

                        <div>
                            <label class="block font-semibold mb-2">المستوى *</label>
                            <select id="courseLevel" class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none">
                                <option value="مبتدئ">مبتدئ</option>
                                <option value="متوسط">متوسط</option>
                                <option value="متقدم">متقدم</option>
                            </select>
                        </div>

                        <div>
                            <label class="block font-semibold mb-2">عدد المقاعد *</label>
                            <input type="number" id="courseSeats" class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none">
                        </div>

                        <div>
                            <label class="block font-semibold mb-2">السعر *</label>
                            <input type="text" id="coursePrice" class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none" placeholder="مثال: 500 ريال">
                        </div>
                    </div>

                    <div>
                        <label class="block font-semibold mb-2">الجدول الزمني *</label>
                        <input type="text" id="courseSchedule" class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none" placeholder="مثال: السبت والثلاثاء 5:00 - 7:00 مساءً">
                    </div>

                    <div>
                        <label class="block font-semibold mb-2">تاريخ البدء *</label>
                        <input type="date" id="courseStartDate" class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none">
                    </div>

                    <div class="border-t pt-4">
                        <label class="flex items-center gap-2 mb-2">
                            <input type="checkbox" id="courseIsOnline" class="w-5 h-5 text-purple-600 cursor-pointer" onchange="toggleMeetingLink()">
                            <span class="font-semibold">دورة عن بُعد (أونلاين)</span>
                        </label>
                        <div id="meetingLinkContainer" class="hidden mt-2">
                            <label class="block font-semibold mb-2">رابط الدخول إلى الدورة *</label>
                            <input type="url" id="courseMeetingLink" class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none" placeholder="مثال: https://zoom.us/j/123456789">
                        </div>
                    </div>
                </div>

                <div class="flex gap-4 mt-6">
                    <button onclick="saveCourse()" class="flex-1 bg-green-500 text-white py-3 rounded-lg font-semibold hover:bg-green-600 transition">
                        حفظ الدورة
                    </button>
                    <button onclick="closeModal()" class="flex-1 bg-gray-400 text-white py-3 rounded-lg font-semibold hover:bg-gray-500 transition">
                        إلغاء
                    </button>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

function toggleMeetingLink() {
    const checkbox = document.getElementById('courseIsOnline');
    const container = document.getElementById('meetingLinkContainer');
    if (checkbox && container) {
        container.classList.toggle('hidden', !checkbox.checked);
    }
}

function saveCourse() {
    const isOnline = document.getElementById('courseIsOnline')?.checked || false;
    const course = {
        id: courses.length + 1,
        title: document.getElementById('courseTitle').value,
        description: document.getElementById('courseDescription').value,
        instructor: document.getElementById('courseInstructor').value,
        duration: document.getElementById('courseDuration').value,
        category: document.getElementById('courseCategory').value,
        level: document.getElementById('courseLevel').value,
        seats: parseInt(document.getElementById('courseSeats').value),
        price: document.getElementById('coursePrice').value,
        schedule: document.getElementById('courseSchedule').value,
        startDate: document.getElementById('courseStartDate').value,
        endDate: '',
        enrolledStudents: [],
        status: 'active',
        isOnline: isOnline,
        meetingLink: isOnline ? (document.getElementById('courseMeetingLink')?.value || '') : ''
    };

    if (!course.title || !course.description || !course.instructor || !course.duration || !course.seats || !course.price || !course.schedule || !course.startDate) {
        showNotification('يرجى ملء جميع الحقول المطلوبة', 'error');
        return;
    }

    if (isOnline && !course.meetingLink) {
        showNotification('يرجى إدخال رابط الدخول للدورة عن بُعد', 'error');
        return;
    }

    courses.push(course);
    closeModal();
    showCoursesPage();
    showNotification('تم إضافة الدورة بنجاح');
}

function enrollInCourse(courseId) {
    const course = courses.find(c => c.id === courseId);
    if (course && !course.enrolledStudents.includes(currentUser.username)) {
        course.enrolledStudents.push(currentUser.username);
        showCoursesPage();
        showNotification('تم التسجيل في الدورة بنجاح');
    }
}

function deleteCourse(courseId) {
    if (confirm('هل أنت متأكد من حذف هذه الدورة؟')) {
        courses = courses.filter(c => c.id !== courseId);
        showCoursesPage();
        showNotification('تم حذف الدورة بنجاح');
    }
}

function viewCourseStudents(courseId) {
    const course = courses.find(c => c.id === courseId);
    const studentsList = course.enrolledStudents.map(username => {
        const student = users[username];
        return student ? student.name : username;
    }).join('، ') || 'لا يوجد طلاب مسجلين';

    const modalDiv = document.createElement('div');
    modalDiv.className = 'fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4';
    modalDiv.onclick = closeModal;

    const modalContent = document.createElement('div');
    modalContent.className = 'bg-white rounded-2xl p-8 max-w-md w-full fade-in';
    modalContent.onclick = (e) => e.stopPropagation();

    modalContent.innerHTML = '<h3 class="text-2xl font-bold mb-4">طلاب دورة: ' + course.title + '</h3><p class="text-gray-700 mb-6">عدد الطلاب: ' + course.enrolledStudents.length + '</p><p class="text-gray-600">' + studentsList + '</p><button onclick="closeModal()" class="w-full mt-6 bg-purple-500 text-white py-3 rounded-lg font-semibold hover:bg-purple-600 transition">إغلاق</button>';

    modalDiv.appendChild(modalContent);
    document.body.appendChild(modalDiv);
}

// Registration Requests Page
function showRequestsPage() {
    const content = document.getElementById('contentArea');

    let html = '<div class="mb-6"><h2 class="text-3xl font-bold text-gray-800">طلبات التسجيل</h2></div><div class="space-y-4">';

    const pendingRequests = registrationRequests.filter(r => r.status === 'pending');

    if (pendingRequests.length === 0) {
        html += '<div class="bg-white rounded-xl shadow p-8 text-center text-gray-500">لا توجد طلبات معلقة</div>';
    } else {
        pendingRequests.forEach(request => {
            html += '<div class="bg-white rounded-xl shadow-lg p-6"><div class="grid md:grid-cols-2 gap-4 mb-4"><div><span class="font-semibold">الاسم:</span> ' + request.name + '</div><div><span class="font-semibold">رقم الهاتف:</span> ' + request.phone + '</div><div><span class="font-semibold">العمر:</span> ' + request.age + '</div><div><span class="font-semibold">الجنس:</span> ' + (request.gender === 'male' ? 'ذكر' : 'أنثى') + '</div><div><span class="font-semibold">مكان الإقامة:</span> ' + request.location + '</div><div><span class="font-semibold">البريد الإلكتروني:</span> ' + (request.email || 'غير محدد') + '</div><div><span class="font-semibold">المؤهل الدراسي:</span> ' + (request.education || 'غير محدد') + '</div><div><span class="font-semibold">المجال المهتم:</span> ' + (request.interest || 'غير محدد') + '</div></div>' + (request.notes ? '<div class="mb-4"><span class="font-semibold">ملاحظات:</span> ' + request.notes + '</div>' : '') + '<div class="flex gap-4"><button onclick="approveRequest(' + request.id + ')" class="flex-1 bg-green-500 text-white py-2 rounded-lg hover:bg-green-600 transition">✓ قبول الطلب</button><button onclick="rejectRequest(' + request.id + ')" class="flex-1 bg-red-500 text-white py-2 rounded-lg hover:bg-red-600 transition">✗ رفض الطلب</button></div></div>';
        });
    }

    html += '</div>';
    content.innerHTML = html;
}

function approveRequest(requestId) {
    const request = registrationRequests.find(r => r.id === requestId);
    if (request) {
        request.status = 'approved';

        const username = 'student' + Object.keys(users).length;
        const password = generatePassword();

        users[username] = {
            username: username,
            password: password,
            role: 'student',
            name: request.name,
            phone: request.phone,
            age: request.age,
            location: request.location,
            email: request.email,
            gender: request.gender,
            education: request.education
        };

        if (request.email) {
            const emailSubject = 'تم قبول طلبك في ' + centerSettings.centerName;
            const emailBody = `
مرحباً ${request.name}،

تم قبول طلب التسجيل الخاص بك في ${centerSettings.centerName}!

معلومات الدخول الخاصة بك:
اسم المستخدم: ${username}
كلمة المرور: ${password}

يمكنك الآن تسجيل الدخول والتسجيل في الدورات المتاحة.

مع تحيات،
إدارة ${centerSettings.centerName}
                    `;
            sendEmail(request.email, emailSubject, emailBody);
        }

        showNotification('تم قبول الطلب وإرسال بيانات الدخول عبر البريد الإلكتروني إلى ' + request.name);
        renderNavigation();
        showRequestsPage();
    }
}

function rejectRequest(requestId) {
    const request = registrationRequests.find(r => r.id === requestId);
    if (request && confirm('هل أنت متأكد من رفض هذا الطلب؟')) {
        request.status = 'rejected';
        showNotification('تم رفض الطلب');
        renderNavigation();
        showRequestsPage();
    }
}

// Students Page with Excel Export
function showStudentsPage() {
    const content = document.getElementById('contentArea');
    const students = Object.values(users).filter(u => u.role === 'student');

    let html = `
        <div class="mb-6 flex justify-between items-center">
            <h2 class="text-3xl font-bold text-gray-800">الطلاب المسجلين</h2>
            ${currentUser.role === 'admin' ? `
                <button onclick="exportStudentsToExcel()" class="bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700 transition">
                    📥 تصدير إلى Excel
                </button>
            ` : ''}
        </div>
        <div class="bg-white rounded-xl shadow-lg overflow-hidden">
            <table class="w-full">
                <thead class="bg-gradient-to-r from-purple-600 to-blue-600 text-white">
                    <tr>
                        <th class="px-6 py-4 text-right">الاسم</th>
                        <th class="px-6 py-4 text-right">اسم المستخدم</th>
                        <th class="px-6 py-4 text-right">البريد الإلكتروني</th>
                        <th class="px-6 py-4 text-right">رقم الهاتف</th>
                        <th class="px-6 py-4 text-right">العمر</th>
                        <th class="px-6 py-4 text-right">الموقع</th>
                        <th class="px-6 py-4 text-right">الجنس</th>
                        <th class="px-6 py-4 text-right">المؤهل</th>
                        <th class="px-6 py-4 text-right">الدورات</th>
                    </tr>
                </thead>
                <tbody>
    `;

    students.forEach((student, index) => {
        const enrolledCourses = courses.filter(c => c.enrolledStudents.includes(student.username)).length;
        html += `
            <tr class="${index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}">
                <td class="px-6 py-4">${student.name}</td>
                <td class="px-6 py-4">${student.username}</td>
                <td class="px-6 py-4">${student.email || 'غير محدد'}</td>
                <td class="px-6 py-4">${student.phone || 'غير محدد'}</td>
                <td class="px-6 py-4">${student.age || 'غير محدد'}</td>
                <td class="px-6 py-4">${student.location || 'غير محدد'}</td>
                <td class="px-6 py-4">${student.gender === 'male' ? 'ذكر' : student.gender === 'female' ? 'أنثى' : 'غير محدد'}</td>
                <td class="px-6 py-4">${student.education || 'غير محدد'}</td>
                <td class="px-6 py-4">${enrolledCourses}</td>
            </tr>
        `;
    });

    html += '</tbody></table></div>';
    content.innerHTML = html;
}

function exportStudentsToExcel() {
    const students = Object.values(users).filter(u => u.role === 'student');

    const data = students.map(student => {
        const enrolledCourses = courses.filter(c => c.enrolledStudents.includes(student.username));
        return {
            'الاسم': student.name,
            'اسم المستخدم': student.username,
            'البريد الإلكتروني': student.email || 'غير محدد',
            'رقم الهاتف': student.phone || 'غير محدد',
            'العمر': student.age || 'غير محدد',
            'مكان الإقامة': student.location || 'غير محدد',
            'الجنس': student.gender === 'male' ? 'ذكر' : student.gender === 'female' ? 'أنثى' : 'غير محدد',
            'المؤهل الدراسي': student.education || 'غير محدد',
            'عدد الدورات المسجلة': enrolledCourses.length,
            'الدورات': enrolledCourses.map(c => c.title).join('، ') || 'لا يوجد'
        };
    });

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'الطلاب');

    XLSX.writeFile(wb, 'طلاب_' + centerSettings.centerName.replace(/\s/g, '_') + '_' + new Date().toISOString().split('T')[0] + '.xlsx');
    showNotification('تم تصدير بيانات الطلاب بنجاح');
}

// Users Management Page
function showUsersPage() {
    const content = document.getElementById('contentArea');

    let html = `
        <div class="mb-6 flex justify-between items-center">
            <h2 class="text-3xl font-bold text-gray-800">إدارة المستخدمين</h2>
            <button onclick="showAddUserModal()" class="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:shadow-lg transition">
                + إضافة مستخدم جديد
            </button>
        </div>

        <div class="grid gap-4">
    `;

    Object.values(users).forEach(user => {
        const roleText = user.role === 'admin' ? 'مسؤول' : user.role === 'teacher' ? 'معلم' : 'طالب';
        const roleColor = user.role === 'admin' ? 'bg-red-500' : user.role === 'teacher' ? 'bg-blue-500' : 'bg-green-500';

        html += `
            <div class="bg-white rounded-xl shadow-lg p-6">
                <div class="flex justify-between items-start">
                    <div class="flex-1">
                        <div class="flex items-center gap-3 mb-3">
                            <h3 class="text-xl font-bold text-gray-800">${user.name}</h3>
                            <span class="${roleColor} text-white px-3 py-1 rounded-full text-sm">${roleText}</span>
                        </div>
                        <div class="grid md:grid-cols-2 gap-3 text-sm">
                            <div><span class="font-semibold">اسم المستخدم:</span> ${user.username}</div>
                            <div><span class="font-semibold">كلمة المرور:</span> ••••••••</div>
                            ${user.email ? `<div><span class="font-semibold">البريد:</span> ${user.email}</div>` : ''}
                            ${user.phone ? `<div><span class="font-semibold">الهاتف:</span> ${user.phone}</div>` : ''}
                            ${user.specialty ? `<div><span class="font-semibold">التخصص:</span> ${user.specialty}</div>` : ''}
                        </div>
                    </div>
                    <div class="flex gap-2">
                        <button onclick="editUser('${user.username}')" class="bg-yellow-500 text-white px-4 py-2 rounded-lg hover:bg-yellow-600 transition text-sm">
                            تعديل
                        </button>
                        ${user.username !== 'admin' ? `
                            <button onclick="deleteUser('${user.username}')" class="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition text-sm">
                                حذف
                            </button>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;
    });

    html += '</div>';
    content.innerHTML = html;
}

function showAddUserModal() {
    const modal = `
        <div class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onclick="closeModal(event)">
            <div class="bg-white rounded-2xl p-8 max-w-md w-full fade-in" onclick="event.stopPropagation()">
                <h3 class="text-2xl font-bold mb-6">إضافة مستخدم جديد</h3>

                <div class="space-y-4">
                    <div>
                        <label class="block font-semibold mb-2">الاسم الكامل *</label>
                        <input type="text" id="newUserName" class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
                    </div>

                    <div>
                        <label class="block font-semibold mb-2">اسم المستخدم *</label>
                        <input type="text" id="newUserUsername" class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
                    </div>

                    <div>
                        <label class="block font-semibold mb-2">كلمة المرور *</label>
                        <input type="password" id="newUserPassword" class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
                    </div>

                    <div>
                        <label class="block font-semibold mb-2">نوع الحساب *</label>
                        <select id="newUserRole" class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
                            <option value="student">طالب</option>
                            <option value="teacher">معلم</option>
                            <option value="admin">مسؤول</option>
                        </select>
                    </div>

                    <div>
                        <label class="block font-semibold mb-2">البريد الإلكتروني</label>
                        <input type="email" id="newUserEmail" class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
                    </div>
                </div>

                <div class="flex gap-4 mt-6">
                    <button onclick="saveNewUser()" class="flex-1 bg-blue-500 text-white py-3 rounded-lg font-semibold hover:bg-blue-600 transition">
                        إضافة
                    </button>
                    <button onclick="closeModal()" class="flex-1 bg-gray-400 text-white py-3 rounded-lg font-semibold hover:bg-gray-500 transition">
                        إلغاء
                    </button>
                </div>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modal);
}

function saveNewUser() {
    const name = document.getElementById('newUserName').value;
    const username = document.getElementById('newUserUsername').value;
    const password = document.getElementById('newUserPassword').value;
    const role = document.getElementById('newUserRole').value;
    const email = document.getElementById('newUserEmail').value;

    if (!name || !username || !password) {
        showNotification('يرجى ملء جميع الحقول المطلوبة', 'error');
        return;
    }

    if (users[username]) {
        showNotification('اسم المستخدم موجود مسبقاً', 'error');
        return;
    }

    users[username] = {
        username,
        password,
        role,
        name,
        email
    };

    closeModal();
    showUsersPage();
    showNotification('تم إضافة المستخدم بنجاح');
}

function editUser(username) {
    const user = users[username];
    if (!user) return;

    const modal = `
        <div class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onclick="closeModal(event)">
            <div class="bg-white rounded-2xl p-8 max-w-md w-full fade-in" onclick="event.stopPropagation()">
                <h3 class="text-2xl font-bold mb-6">تعديل المستخدم</h3>

                <div class="space-y-4">
                    <div>
                        <label class="block font-semibold mb-2">الاسم الكامل</label>
                        <input type="text" id="editUserName" value="${user.name}" class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-yellow-500 outline-none">
                    </div>

                    <div>
                        <label class="block font-semibold mb-2">اسم المستخدم</label>
                        <input type="text" value="${user.username}" disabled class="w-full px-4 py-2 border rounded-lg bg-gray-100">
                    </div>

                    <div>
                        <label class="block font-semibold mb-2">كلمة المرور الجديدة (اتركه فارغاً لعدم التغيير)</label>
                        <input type="password" id="editUserPassword" class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-yellow-500 outline-none">
                    </div>

                    <div>
                        <label class="block font-semibold mb-2">البريد الإلكتروني</label>
                        <input type="email" id="editUserEmail" value="${user.email || ''}" class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-yellow-500 outline-none">
                    </div>
                </div>

                <div class="flex gap-4 mt-6">
                    <button onclick="saveEditUser('${username}')" class="flex-1 bg-yellow-500 text-white py-3 rounded-lg font-semibold hover:bg-yellow-600 transition">
                        حفظ التغييرات
                    </button>
                    <button onclick="closeModal()" class="flex-1 bg-gray-400 text-white py-3 rounded-lg font-semibold hover:bg-gray-500 transition">
                        إلغاء
                    </button>
                </div>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modal);
}

function saveEditUser(username) {
    const user = users[username];
    const newName = document.getElementById('editUserName').value;
    const newPassword = document.getElementById('editUserPassword').value;
    const newEmail = document.getElementById('editUserEmail').value;

    if (newName) user.name = newName;
    if (newPassword) user.password = newPassword;
    if (newEmail) user.email = newEmail;

    closeModal();
    showUsersPage();
    showNotification('تم تحديث بيانات المستخدم بنجاح');
}

function deleteUser(username) {
    if (confirm('هل أنت متأكد من حذف هذا المستخدم؟')) {
        delete users[username];
        showUsersPage();
        showNotification('تم حذف المستخدم بنجاح');
    }
}

// Teachers Page
function showTeachersPage() {
    const content = document.getElementById('contentArea');
    const teachers = Object.values(users).filter(u => u.role === 'teacher');

    let html = '<div class="mb-6"><h2 class="text-3xl font-bold text-gray-800">المعلمين</h2></div><div class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">';

    teachers.forEach(teacher => {
        const teacherCourses = courses.filter(c => c.instructor === teacher.name).length;
        html += '<div class="bg-white rounded-xl shadow-lg p-6"><div class="text-center mb-4"><div class="bg-gradient-to-r from-purple-500 to-blue-500 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-3"><span class="text-3xl text-white">👨‍🏫</span></div><h3 class="text-xl font-bold">' + teacher.name + '</h3><p class="text-gray-600">' + (teacher.specialty || 'معلم') + '</p></div><div class="space-y-2 text-sm"><div class="flex justify-between"><span class="text-gray-600">اسم المستخدم:</span><span class="font-semibold">' + teacher.username + '</span></div><div class="flex justify-between"><span class="text-gray-600">عدد الدورات:</span><span class="font-semibold">' + teacherCourses + '</span></div></div></div>';
    });

    html += '</div>';
    content.innerHTML = html;
}

// My Courses Page
function showMyCoursesPage() {
    const content = document.getElementById('contentArea');
    let myCourses = [];

    if (currentUser.role === 'student') {
        myCourses = courses.filter(c => c.enrolledStudents.includes(currentUser.username));
    } else if (currentUser.role === 'teacher') {
        myCourses = courses.filter(c => c.instructor === currentUser.name);
    }

    let html = '<div class="mb-6"><h2 class="text-3xl font-bold text-gray-800">' + (currentUser.role === 'student' ? 'دوراتي' : 'الدورات التي أدرّسها') + '</h2></div>';

    if (myCourses.length === 0) {
        html += '<div class="bg-white rounded-xl shadow p-8 text-center text-gray-500">لا توجد دورات</div>';
    } else {
        html += '<div class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">';
        myCourses.forEach(course => {
            html += '<div class="bg-white rounded-xl shadow-lg overflow-hidden"><div class="bg-gradient-to-r from-green-500 to-teal-500 text-white p-4"><h3 class="text-xl font-bold">' + course.title + '</h3></div><div class="p-6"><p class="text-gray-600 mb-4">' + course.description + '</p><div class="space-y-2 text-sm"><div><span class="font-semibold">المدرب:</span> ' + course.instructor + '</div><div><span class="font-semibold">المواعيد:</span> ' + course.schedule + '</div><div><span class="font-semibold">تاريخ البدء:</span> ' + course.startDate + '</div>' + (currentUser.role === 'teacher' ? '<div><span class="font-semibold">عدد الطلاب:</span> ' + course.enrolledStudents.length + '</div>' : '') + (course.isOnline && course.meetingLink ? '<div class="mt-2 p-2 bg-green-50 rounded"><span class="font-semibold">🔗 رابط الدخول:</span><br><a href="' + course.meetingLink + '" target="_blank" class="text-blue-600 hover:underline break-all">' + course.meetingLink + '</a></div>' : '') + '</div></div></div>';
        });
        html += '</div>';
    }

    content.innerHTML = html;
}

// Attendance Page
function showAttendancePage() {
    const content = document.getElementById('contentArea');
    const teacherCourses = courses.filter(c => c.instructor === currentUser.name);

    let html = '<div class="mb-6"><h2 class="text-3xl font-bold text-gray-800">إدارة الحضور والغياب</h2></div>';

    if (teacherCourses.length === 0) {
        html += '<div class="bg-white rounded-xl shadow p-8 text-center text-gray-500">لا توجد دورات</div>';
    }

    teacherCourses.forEach(course => {
        html += '<div class="bg-white rounded-xl shadow-lg p-6 mb-6"><h3 class="text-xl font-bold mb-4">' + course.title + '</h3><div class="overflow-x-auto"><table class="w-full"><thead class="bg-gray-100"><tr><th class="px-4 py-3 text-right">اسم الطالب</th><th class="px-4 py-3 text-center">الحضور</th></tr></thead><tbody>';

        course.enrolledStudents.forEach(username => {
            const student = users[username];
            const attendanceKey = course.id + '-' + username;
            const isPresent = attendance[attendanceKey] || false;

            html += '<tr class="border-t"><td class="px-4 py-3">' + (student?.name || username) + '</td><td class="px-4 py-3 text-center"><input type="checkbox" ' + (isPresent ? 'checked' : '') + ' onchange="toggleAttendance(\'' + attendanceKey + '\')" class="w-5 h-5 text-green-500 cursor-pointer"></td></tr>';
        });

        html += '</tbody></table></div></div>';
    });

    content.innerHTML = html;
}

function toggleAttendance(key) {
    attendance[key] = !attendance[key];
    showNotification('تم تحديث الحضور');
}

// Certificates Page
function showCertificatesPage() {
    const content = document.getElementById('contentArea');
    const studentCourses = courses.filter(c => c.enrolledStudents.includes(currentUser.username));

    let html = '<div class="mb-6"><h2 class="text-3xl font-bold text-gray-800">شهاداتي</h2></div><div class="grid md:grid-cols-2 gap-6">';

    studentCourses.forEach(course => {
        html += '<div class="bg-gradient-to-br from-yellow-50 to-orange-50 border-4 border-yellow-400 rounded-xl p-8 shadow-xl"><div class="text-center"><div class="text-5xl mb-4">🎓</div><h3 class="text-2xl font-bold text-gray-800 mb-2">شهادة إتمام</h3><p class="text-lg text-gray-700 mb-4">' + course.title + '</p><div class="border-t-2 border-yellow-400 pt-4 mt-4"><p class="font-semibold text-gray-800">' + currentUser.name + '</p><p class="text-sm text-gray-600 mt-2">المدرب: ' + course.instructor + '</p><p class="text-sm text-gray-600">' + centerSettings.centerName + '</p></div><button onclick="downloadCertificate(\'' + course.title + '\')" class="mt-6 bg-yellow-500 text-white px-6 py-2 rounded-lg hover:bg-yellow-600 transition">تحميل الشهادة</button></div></div>';
    });

    if (studentCourses.length === 0) {
        html = '<div class="bg-white rounded-xl shadow p-8 text-center text-gray-500">لا توجد شهادات متاحة</div>';
    }

    content.innerHTML = html;
}

function downloadCertificate(courseTitle) {
    showNotification('جاري تحميل الشهادة...', 'info');
}

// Reports Page
function showReportsPage() {
    const content = document.getElementById('contentArea');

    const totalCourses = courses.length;
    const activeCourses = courses.filter(c => c.status === 'active').length;
    const completedCourses = courses.filter(c => c.status === 'completed').length;
    const totalStudents = Object.values(users).filter(u => u.role === 'student').length;
    const totalTeachers = Object.values(users).filter(u => u.role === 'teacher').length;
    const totalEnrollments = courses.reduce((sum, c) => sum + c.enrolledStudents.length, 0);
    const pendingRequests = registrationRequests.filter(r => r.status === 'pending').length;

    let html = '<div class="mb-6"><h2 class="text-3xl font-bold text-gray-800">التقارير والإحصائيات</h2></div><div class="grid md:grid-cols-3 gap-6 mb-8"><div class="bg-gradient-to-br from-purple-500 to-purple-700 text-white rounded-xl p-6 shadow-lg"><div class="flex items-center justify-between"><div><p class="text-purple-100 mb-2">إجمالي الدورات</p><p class="text-4xl font-bold">' + totalCourses + '</p><p class="text-sm text-purple-100 mt-2">نشط: ' + activeCourses + ' | منتهي: ' + completedCourses + '</p></div><div class="text-5xl opacity-50">📚</div></div></div><div class="bg-gradient-to-br from-blue-500 to-blue-700 text-white rounded-xl p-6 shadow-lg"><div class="flex items-center justify-between"><div><p class="text-blue-100 mb-2">إجمالي الطلاب</p><p class="text-4xl font-bold">' + totalStudents + '</p><p class="text-sm text-blue-100 mt-2">تسجيلات: ' + totalEnrollments + '</p></div><div class="text-5xl opacity-50">👥</div></div></div><div class="bg-gradient-to-br from-green-500 to-green-700 text-white rounded-xl p-6 shadow-lg"><div class="flex items-center justify-between"><div><p class="text-green-100 mb-2">إجمالي المعلمين</p><p class="text-4xl font-bold">' + totalTeachers + '</p><p class="text-sm text-green-100 mt-2">نشط</p></div><div class="text-5xl opacity-50">👨‍🏫</div></div></div><div class="bg-gradient-to-br from-yellow-500 to-yellow-700 text-white rounded-xl p-6 shadow-lg"><div class="flex items-center justify-between"><div><p class="text-yellow-100 mb-2">طلبات معلقة</p><p class="text-4xl font-bold">' + pendingRequests + '</p><p class="text-sm text-yellow-100 mt-2">تحتاج مراجعة</p></div><div class="text-5xl opacity-50">📝</div></div></div><div class="bg-gradient-to-br from-red-500 to-red-700 text-white rounded-xl p-6 shadow-lg"><div class="flex items-center justify-between"><div><p class="text-red-100 mb-2">متوسط الطلاب لكل دورة</p><p class="text-4xl font-bold">' + (totalCourses > 0 ? Math.round(totalEnrollments / totalCourses) : 0) + '</p><p class="text-sm text-red-100 mt-2">طالب</p></div><div class="text-5xl opacity-50">📊</div></div></div><div class="bg-gradient-to-br from-indigo-500 to-indigo-700 text-white rounded-xl p-6 shadow-lg"><div class="flex items-center justify-between"><div><p class="text-indigo-100 mb-2">معدل الإشغال</p><p class="text-4xl font-bold">' + (totalCourses > 0 ? Math.round((totalEnrollments / courses.reduce((sum, c) => sum + c.seats, 0)) * 100) : 0) + '%</p><p class="text-sm text-indigo-100 mt-2">من المقاعد</p></div><div class="text-5xl opacity-50">🎯</div></div></div></div><div class="bg-white rounded-xl shadow-lg p-6"><h3 class="text-xl font-bold mb-4">الدورات الأكثر شعبية</h3><div class="space-y-3">';

    const sortedCourses = [...courses].sort((a, b) => b.enrolledStudents.length - a.enrolledStudents.length).slice(0, 5);

    sortedCourses.forEach(course => {
        const percentage = (course.enrolledStudents.length / course.seats) * 100;
        html += '<div><div class="flex justify-between mb-1"><span class="font-semibold">' + course.title + '</span><span class="text-gray-600">' + course.enrolledStudents.length + ' / ' + course.seats + '</span></div><div class="w-full bg-gray-200 rounded-full h-3"><div class="bg-gradient-to-r from-purple-600 to-blue-600 h-3 rounded-full" style="width: ' + percentage + '%"></div></div></div>';
    });

    html += '</div></div>';
    content.innerHTML = html;
}

// Settings Page
function showSettingsPage() {
    const content = document.getElementById('contentArea');

    let html = `
        <div class="mb-6">
            <h2 class="text-3xl font-bold text-gray-800">إعدادات المركز</h2>
        </div>

        <div class="bg-white rounded-xl shadow-lg p-8">
            <div class="space-y-6">
                <div>
                    <label class="block font-semibold mb-2 text-lg">شعار المركز</label>
                    ${centerSettings.logo ? `
                        <div class="mb-4">
                            <img src="${centerSettings.logo}" class="logo-preview border rounded-lg" alt="شعار المركز">
                        </div>
                    ` : ''}
                    <div class="flex items-center gap-4">
                        <input type="file" id="logoUpload" accept="image/*" class="hidden">
                        <button onclick="document.getElementById('logoUpload').click()" class="bg-purple-500 text-white px-6 py-3 rounded-lg hover:bg-purple-600 transition">
                            ${centerSettings.logo ? 'تغيير الشعار' : 'اختيار صورة'}
                        </button>
                        ${centerSettings.logo ? `
                            <button onclick="removeLogo()" class="bg-red-500 text-white px-6 py-3 rounded-lg hover:bg-red-600 transition">
                                إزالة الشعار
                            </button>
                        ` : ''}
                        <span id="logoFileName" class="text-gray-600"></span>
                    </div>
                    <p class="text-sm text-gray-500 mt-2">الحجم المفضل: 200x200 بكسل</p>
                </div>

                <div>
                    <label class="block font-semibold mb-2 text-lg">اسم المركز</label>
                    <input type="text" id="centerNameInput" value="${centerSettings.centerName}" class="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none">
                </div>

                <button onclick="saveSettings()" class="bg-green-500 text-white px-8 py-3 rounded-lg font-semibold hover:bg-green-600 transition">
                    حفظ التغييرات
                </button>
            </div>
        </div>
    `;

    content.innerHTML = html;

    setTimeout(() => {
        document.getElementById('logoUpload').addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                document.getElementById('logoFileName').textContent = file.name;

                const reader = new FileReader();
                reader.onload = function(event) {
                    centerSettings.logo = event.target.result;
                    updateCenterBranding();
                    showSettingsPage();
                };
                reader.readAsDataURL(file);
            }
        });
    }, 100);
}

function saveSettings() {
    centerSettings.centerName = document.getElementById('centerNameInput').value;
    updateCenterBranding();
    showNotification('تم حفظ الإعدادات بنجاح');
}

function removeLogo() {
    if (confirm('هل أنت متأكد من إزالة الشعار؟')) {
        centerSettings.logo = '';
        updateCenterBranding();
        showSettingsPage();
        showNotification('تم إزالة الشعار بنجاح');
    }
}

// Utility Functions
function closeModal(event) {
    if (event) {
        if (event.target === event.currentTarget) {
            event.currentTarget.remove();
        }
    } else {
        document.querySelector('.fixed.inset-0')?.remove();
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', async function() {
    await fetchData();
    updateCenterBranding();

    document.getElementById('loginUsername').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') login();
    });

    document.getElementById('loginPassword').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') login();
    });

    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('Service Worker registered with scope:', registration.scope);
            })
            .catch(error => {
                console.error('Service Worker registration failed:', error);
            });
    }
});
