document.addEventListener('DOMContentLoaded', () => {
    const todoForm = document.getElementById('todo-form');
    const todoInput = document.getElementById('todo-input');
    const todoList = document.getElementById('todo-list');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const subtitle = document.getElementById('task-subtitle');
    
    let todos = JSON.parse(localStorage.getItem('todos')) || [];
    let currentFilter = 'all';

    // Initial render
    renderTodos();
    updateSubtitle();

    // Event Listeners
    todoForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = todoInput.value.trim();
        if (text !== '') {
            addTodo(text);
            todoInput.value = '';
        }
    });

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            renderTodos();
        });
    });

    // Functions
    function addTodo(text) {
        const newTodo = {
            id: Date.now().toString(),
            text,
            completed: false
        };
        todos.unshift(newTodo);
        saveTodos();
        renderTodos();
        updateSubtitle();
    }

    function toggleTodo(id) {
        todos = todos.map(todo => {
            if (todo.id === id) {
                return { ...todo, completed: !todo.completed };
            }
            return todo;
        });
        saveTodos();
        renderTodos();
        updateSubtitle();
    }

    function deleteTodo(id, element) {
        // Add fade out animation before deleting
        element.classList.add('fadeOut');
        
        setTimeout(() => {
            todos = todos.filter(todo => todo.id !== id);
            saveTodos();
            renderTodos();
            updateSubtitle();
        }, 300); // Wait for animation to finish
    }

    function saveTodos() {
        localStorage.setItem('todos', JSON.stringify(todos));
    }

    function getFilteredTodos() {
        switch (currentFilter) {
            case 'active':
                return todos.filter(todo => !todo.completed);
            case 'completed':
                return todos.filter(todo => todo.completed);
            default:
                return todos;
        }
    }

    function renderTodos() {
        const filteredTodos = getFilteredTodos();
        
        // Clear list
        todoList.innerHTML = '';
        
        if (filteredTodos.length === 0) {
            const emptyState = document.createElement('div');
            emptyState.className = 'empty-state show';
            emptyState.innerHTML = `
                <i class='bx bx-list-check'></i>
                <p>No tasks found. Enjoy your day!</p>
            `;
            todoList.appendChild(emptyState);
            return;
        }

        filteredTodos.forEach(todo => {
            const li = document.createElement('li');
            li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
            li.dataset.id = todo.id;

            li.innerHTML = `
                <div class="todo-content">
                    <label class="checkbox-container">
                        <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''}>
                        <span class="checkmark"></span>
                    </label>
                    <span class="todo-text">${escapeHTML(todo.text)}</span>
                </div>
                <button class="delete-btn" aria-label="Delete task">
                    <i class='bx bx-trash'></i>
                </button>
            `;

            // Add event listeners to newly created elements
            const checkbox = li.querySelector('.todo-checkbox');
            checkbox.addEventListener('change', () => toggleTodo(todo.id));

            const deleteBtn = li.querySelector('.delete-btn');
            deleteBtn.addEventListener('click', () => deleteTodo(todo.id, li));

            todoList.appendChild(li);
        });
    }

    function updateSubtitle() {
        const activeCount = todos.filter(todo => !todo.completed).length;
        if (todos.length === 0) {
            subtitle.textContent = "You don't have any tasks yet.";
        } else if (activeCount === 0) {
            subtitle.textContent = "All caught up! Great job.";
        } else {
            subtitle.textContent = `You have ${activeCount} task${activeCount !== 1 ? 's' : ''} remaining.`;
        }
    }

    // Basic HTML escaping to prevent XSS
    function escapeHTML(str) {
        return str.replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag])
        );
    }
});
