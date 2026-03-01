document.addEventListener('DOMContentLoaded', () => {
    feather.replace();

    // DOM Elements
    const scheduleList = document.getElementById('scheduleList');
    const calendarGrid = document.getElementById('calendarGrid');
    const currentMonthDisplay = document.getElementById('currentMonthDisplay');
    const prevMonthBtn = document.getElementById('prevMonth');
    const nextMonthBtn = document.getElementById('nextMonth');

    // State
    let todos = JSON.parse(localStorage.getItem('todos')) || [];
    let currentDate = new Date(); // Use today's date for current month

    // Helper: Calculate diff in days between today and target date
    const getDaysDifference = (dateString) => {
        if (!dateString) return Infinity; // No date -> far future

        // Strip time to just compare the dates
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const targetDate = new Date(dateString);
        targetDate.setHours(0, 0, 0, 0);

        const diffTime = targetDate - today;
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    };

    // Helper: Determine deadline class
    const getDeadlineClass = (endDate) => {
        if (!endDate) return '';
        const daysDiff = getDaysDifference(endDate);

        if (daysDiff < 0) return 'deadline-danger'; // Overdue stays red
        if (daysDiff <= 3) return 'deadline-danger';
        if (daysDiff <= 7) return 'deadline-warning';
        return '';
    };

    // Render Left Pane: Sorted Task List
    const renderScheduleList = () => {
        scheduleList.innerHTML = '';

        // Filter out completed tasks and sort by end date
        const activeTodos = todos.filter(t => !t.completed);

        // Sort: items with closest end date first
        activeTodos.sort((a, b) => {
            const dateA = a.endDate ? new Date(a.endDate) : new Date(8640000000000000); // Max date if no date
            const dateB = b.endDate ? new Date(b.endDate) : new Date(8640000000000000);
            return dateA - dateB;
        });

        if (activeTodos.length === 0) {
            scheduleList.innerHTML = '<div class="todo-item" style="justify-content:center;color:var(--text-muted);border:1px dashed var(--panel-border);">No pending tasks</div>';
            return;
        }

        activeTodos.forEach(todo => {
            const li = document.createElement('li');
            const deadlineClass = getDeadlineClass(todo.endDate);
            li.className = `todo-item readonly-item ${deadlineClass}`;

            li.innerHTML = `
                <div class="todo-content">
                    <span class="todo-text">${escapeHTML(todo.text)}</span>
                    <div class="todo-dates">
                        <i data-feather="calendar" class="date-icon"></i>
                        <span>End: ${escapeHTML(todo.endDate || 'No limit')}</span>
                    </div>
                </div>
            `;
            scheduleList.appendChild(li);
        });
        feather.replace();
    };

    // Render Right Pane: Calendar
    const renderCalendar = () => {
        calendarGrid.innerHTML = '';

        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();

        // Display Month Year
        const options = { month: 'long', year: 'numeric' };
        currentMonthDisplay.textContent = currentDate.toLocaleDateString('en-US', options);

        // Calculate days
        const firstDayOfMonth = new Date(year, month, 1).getDay(); // 0 (Sun) to 6 (Sat)
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        // Padding days for previous month
        for (let i = 0; i < firstDayOfMonth; i++) {
            const padDiv = document.createElement('div');
            padDiv.className = 'calendar-day padding-day';
            calendarGrid.appendChild(padDiv);
        }

        // Only care about active tasks for the calendar
        const activeTodos = todos.filter(t => !t.completed);

        // Generate days
        const todayObj = new Date();
        const todayStr = `${todayObj.getFullYear()}-${String(todayObj.getMonth() + 1).padStart(2, '0')}-${String(todayObj.getDate()).padStart(2, '0')}`;

        for (let day = 1; day <= daysInMonth; day++) {
            const dayDiv = document.createElement('div');
            dayDiv.className = 'calendar-day';

            // Format current cell date to YYYY-MM-DD
            const cellDateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

            if (cellDateStr === todayStr) {
                dayDiv.classList.add('today');
            }

            // HTML structure for the day cell
            dayDiv.innerHTML = `<span class="day-number">${day}</span>`;

            // Find tasks that end on this day
            const tasksOnThisDay = activeTodos.filter(t => t.endDate === cellDateStr);

            const taskContainer = document.createElement('div');
            taskContainer.className = 'day-tasks';

            tasksOnThisDay.forEach(task => {
                const taskPill = document.createElement('div');
                const deadlineClass = getDeadlineClass(task.endDate);
                taskPill.className = `task-pill ${deadlineClass}`;
                taskPill.textContent = task.text;
                taskPill.title = task.text; // For full text on hover
                taskContainer.appendChild(taskPill);
            });

            dayDiv.appendChild(taskContainer);
            calendarGrid.appendChild(dayDiv);
        }
    };

    // Event Listeners for Calendar Navigation
    prevMonthBtn.addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() - 1);
        renderCalendar();
    });

    nextMonthBtn.addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() + 1);
        renderCalendar();
    });

    // Utility
    const escapeHTML = (str) => {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    };

    // Init
    renderScheduleList();
    renderCalendar();
});
