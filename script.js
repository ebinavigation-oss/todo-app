document.addEventListener('DOMContentLoaded', () => {
    // Initialize feather icons
    feather.replace();

    // DOM Elements
    const todoForm = document.getElementById('todoForm');
    const todoInput = document.getElementById('todoInput');
    const startDateInput = document.getElementById('startDate');
    const endDateInput = document.getElementById('endDate');
    const todoList = document.getElementById('todoList');
    const itemsLeft = document.getElementById('itemsLeft');
    const clearCompletedBtn = document.getElementById('clearCompleted');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const dateDisplay = document.getElementById('dateDisplay');

    // State
    let todos = JSON.parse(localStorage.getItem('todos')) || [];
    let currentFilter = 'all';

    // Set Header Date and Default Input Dates
    const setDate = () => {
        const options = { weekday: 'long', month: 'short', day: 'numeric' };
        const today = new Date();
        dateDisplay.textContent = today.toLocaleDateString('en-US', options);

        // Standardized date for inputs
        const todayStr = today.toISOString().split('T')[0];
        if (startDateInput && endDateInput) {
            startDateInput.value = todayStr;
            endDateInput.value = todayStr;
        }
    };
    setDate();

    // Save to LocalStorage
    const saveTodos = () => {
        localStorage.setItem('todos', JSON.stringify(todos));
        updateItemsLeft();
    };

    // Render Todos
    const renderTodos = () => {
        todoList.innerHTML = '';

        let filteredTodos = todos;
        if (currentFilter === 'active') {
            filteredTodos = todos.filter(t => !t.completed);
        } else if (currentFilter === 'completed') {
            filteredTodos = todos.filter(t => t.completed);
        }

        if (filteredTodos.length === 0) {
            const emptyState = document.createElement('div');
            emptyState.className = 'todo-item';
            emptyState.style.justifyContent = 'center';
            emptyState.style.color = 'var(--text-muted)';
            emptyState.style.border = '1px dashed var(--panel-border)';
            emptyState.textContent = 'No tasks found';
            todoList.appendChild(emptyState);
            return;
        }

        filteredTodos.forEach(todo => {
            const li = document.createElement('li');
            li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
            li.dataset.id = todo.id;

            li.innerHTML = `
                <div class="checkbox-wrapper">
                    <input type="checkbox" class="checkbox-input" ${todo.completed ? 'checked' : ''}>
                    <div class="checkbox-custom">
                        <i data-feather="check" class="checkbox-icon"></i>
                    </div>
                </div>
                <div class="todo-content">
                    <span class="todo-text">${escapeHTML(todo.text)}</span>
                    <div class="todo-dates">
                        <i data-feather="calendar" class="date-icon"></i>
                        <span>${escapeHTML(todo.startDate || 'No date')} to ${escapeHTML(todo.endDate || 'No date')}</span>
                    </div>
                </div>
                <button class="delete-btn" aria-label="Delete">
                    <i data-feather="trash-2"></i>
                </button>
            `;

            // Toggle Checkbox
            const checkbox = li.querySelector('.checkbox-input');
            checkbox.addEventListener('change', () => toggleTodo(todo.id));

            // Delete Button
            const deleteBtn = li.querySelector('.delete-btn');
            deleteBtn.addEventListener('click', () => deleteTodo(todo.id, li));

            todoList.appendChild(li);
        });

        // Re-initialize feather icons for new elements
        feather.replace();
    };

    // Add Todo
    todoForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = todoInput.value.trim();
        const startDate = startDateInput.value;
        const endDate = endDateInput.value;

        if (text && startDate && endDate) {
            const newTodo = {
                id: Date.now().toString(),
                text,
                startDate,
                endDate,
                completed: false
            };
            todos.unshift(newTodo);
            saveTodos();
            renderTodos();
            todoInput.value = '';

            // Reset to today after add
            const todayStr = new Date().toISOString().split('T')[0];
            startDateInput.value = todayStr;
            endDateInput.value = todayStr;
        }
    });

    // Toggle Todo
    const toggleTodo = (id) => {
        todos = todos.map(t =>
            t.id === id ? { ...t, completed: !t.completed } : t
        );
        saveTodos();
        renderTodos();
    };

    // Delete Todo
    const deleteTodo = (id, element) => {
        element.classList.add('fade-out');
        setTimeout(() => {
            todos = todos.filter(t => t.id !== id);
            saveTodos();
            renderTodos();
        }, 300); // Wait for animation to finish
    };

    // Clear Completed
    clearCompletedBtn.addEventListener('click', () => {
        const completedItems = Array.from(todoList.querySelectorAll('.todo-item.completed'));
        completedItems.forEach(item => item.classList.add('fade-out'));

        setTimeout(() => {
            todos = todos.filter(t => !t.completed);
            saveTodos();
            renderTodos();
        }, 300);
    });

    // Filters
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            renderTodos();
        });
    });

    // Update Items Left Counter
    const updateItemsLeft = () => {
        const activeCount = todos.filter(t => !t.completed).length;
        itemsLeft.textContent = `${activeCount} item${activeCount === 1 ? '' : 's'} left`;
    };

    // Utility: HTML Escape to prevent XSS
    const escapeHTML = (str) => {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    };

    // Initial Render
    renderTodos();
    updateItemsLeft();
});

// Register Service Worker for PWA
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('sw.js')
            .then(reg => console.log('ServiceWorker registered'))
            .catch(err => console.log('ServiceWorker registration failed: ', err));
    });
}
