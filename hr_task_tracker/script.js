document.addEventListener('DOMContentLoaded', () => {
    const calendarEl = document.getElementById('calendar');
    const currentMonthYearEl = document.getElementById('currentMonthYear');
    const prevMonthBtn = document.getElementById('prevMonth');
    const nextMonthBtn = document.getElementById('nextMonth');
    const addTaskBtn = document.getElementById('addTaskBtn');
    const addTaskModal = document.getElementById('addTaskModal');
    const dailyTaskModal = document.getElementById('dailyTaskModal');
    const closeBtns = document.querySelectorAll('.close-btn');
    const taskForm = document.getElementById('taskForm');
    const dailyTaskTitleEl = document.getElementById('dailyTaskTitle');
    const dailyTaskListEl = document.getElementById('dailyTaskList');

    let currentMonth = new Date().getMonth();
    let currentYear = new Date().getFullYear();

    // Load tasks from LocalStorage
    let tasks = JSON.parse(localStorage.getItem('hrTasks')) || [];

    function renderCalendar() {
        const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();
        const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

        currentMonthYearEl.textContent = new Date(currentYear, currentMonth).toLocaleDateString('th-TH', { month: 'long', year: 'numeric' });
        calendarEl.innerHTML = '';

        // Add empty cells for the first days of the week
        for (let i = 0; i < firstDayOfMonth; i++) {
            const emptyDay = document.createElement('div');
            emptyDay.classList.add('day');
            calendarEl.appendChild(emptyDay);
        }

        // Add days of the month
        for (let day = 1; day <= daysInMonth; day++) {
            const dayEl = document.createElement('div');
            dayEl.classList.add('day');
            dayEl.innerHTML = `<span class="day-number">${day}</span>`;

            const dateString = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const tasksForDay = tasks.filter(task => {
                const taskDate = new Date(task.taskDate);
                const taskDayString = `${taskDate.getFullYear()}-${String(taskDate.getMonth() + 1).padStart(2, '0')}-${String(taskDate.getDate()).padStart(2, '0')}`;
                return taskDayString === dateString;
            });

            if (tasksForDay.length > 0) {
                dayEl.classList.add('has-task');
                dayEl.innerHTML += `<div class="task-dot"></div>`;
            }

            dayEl.addEventListener('click', () => {
                showDailyTasks(dateString);
            });

            calendarEl.appendChild(dayEl);
        }
    }

    function showDailyTasks(dateString) {
        const dateObj = new Date(dateString);
        dailyTaskTitleEl.textContent = `งานของวันที่ ${dateObj.toLocaleDateString('th-TH', { dateStyle: 'long' })}`;
        dailyTaskListEl.innerHTML = '';

        const tasksForDay = tasks.filter(task => {
            const taskDate = new Date(task.taskDate);
            const taskDayString = `${taskDate.getFullYear()}-${String(taskDate.getMonth() + 1).padStart(2, '0')}-${String(taskDate.getDate()).padStart(2, '0')}`;
            return taskDayString === dateString;
        });

        if (tasksForDay.length === 0) {
            dailyTaskListEl.innerHTML = '<p>ไม่มีงานสำหรับวันนี้</p>';
        } else {
            tasksForDay.forEach(task => {
                const taskItem = document.createElement('div');
                taskItem.classList.add('task-item');
                taskItem.innerHTML = `
                    <h4>${task.taskDetails}</h4>
                    <p><strong>เวลา:</strong> ${new Date(task.taskDate).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })}</p>
                    <p><strong>ประเภท:</strong> ${task.taskType}</p>
                    <p><strong>ส่งให้:</strong> ${task.taskRecipient}</p>
                    <p><strong>ความสำคัญ:</strong> ${task.taskPriority}</p>
                    ${task.taskNotes ? `<p><strong>หมายเหตุ:</strong> ${task.taskNotes}</p>` : ''}
                `;
                dailyTaskListEl.appendChild(taskItem);
            });
        }
        dailyTaskModal.style.display = 'block';
    }

    // Event Listeners
    prevMonthBtn.addEventListener('click', () => {
        currentMonth--;
        if (currentMonth < 0) {
            currentMonth = 11;
            currentYear--;
        }
        renderCalendar();
    });

    nextMonthBtn.addEventListener('click', () => {
        currentMonth++;
        if (currentMonth > 11) {
            currentMonth = 0;
            currentYear++;
        }
        renderCalendar();
    });

    addTaskBtn.addEventListener('click', () => {
        addTaskModal.style.display = 'block';
    });

    closeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            addTaskModal.style.display = 'none';
            dailyTaskModal.style.display = 'none';
        });
    });

    window.addEventListener('click', (event) => {
        if (event.target === addTaskModal) {
            addTaskModal.style.display = 'none';
        }
        if (event.target === dailyTaskModal) {
            dailyTaskModal.style.display = 'none';
        }
    });

    taskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const newTask = {
            taskDate: document.getElementById('taskDate').value,
            taskDetails: document.getElementById('taskDetails').value,
            taskType: document.getElementById('taskType').value,
            taskRecipient: document.getElementById('taskRecipient').value,
            taskPriority: document.getElementById('taskPriority').value,
            taskNotes: document.getElementById('taskNotes').value,
        };
        tasks.push(newTask);
        localStorage.setItem('hrTasks', JSON.stringify(tasks));
        addTaskModal.style.display = 'none';
        taskForm.reset();
        renderCalendar();
    });

    renderCalendar();
});