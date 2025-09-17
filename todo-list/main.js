document.addEventListener('DOMContentLoaded', () => {
    const taskInput = document.getElementById('taskInput');
    const addTaskBtn = document.getElementById('addTaskBtn');
    const taskList = document.getElementById('taskList');
    const pendingTasksSpan = document.getElementById('pendingTasks');
    const clearAllBtn = document.getElementById('clearAllBtn');

    let tasks = JSON.parse(localStorage.getItem('tasks')) || []; // Load tasks from localStorage

    // Function to render tasks
    function renderTasks() {
        taskList.innerHTML = ''; // Clear current tasks
        if (tasks.length === 0) {
            taskList.innerHTML = '<p class="empty-list-message">Your to-do list is empty. Add some tasks!</p>';
            pendingTasksSpan.textContent = '0 pending tasks';
            return;
        }

        tasks.forEach((task, index) => {
            const li = document.createElement('li');
            li.classList.add('task-item');
            if (task.completed) {
                li.classList.add('completed');
            }

            li.innerHTML = `
                <input type="checkbox" ${task.completed ? 'checked' : ''} data-index="${index}">
                <span class="task-text" contenteditable="false">${task.text}</span>
                <div class="task-actions">
                    <button class="edit-btn" data-index="${index}"><i class="fas fa-edit"></i></button>
                    <button class="delete-btn" data-index="${index}"><i class="fas fa-trash-alt"></i></button>
                </div>
            `;
            taskList.appendChild(li);

            // Add animation class for newly added tasks
            if (!task.rendered) {
                setTimeout(() => {
                    li.classList.add('added');
                    task.rendered = true; // Mark as rendered to prevent re-animation on reload
                }, 10); // Small delay for rendering
            }
        });
        updatePendingTasks();
        saveTasks(); // Save after rendering
    }

    // Function to add a new task
    addTaskBtn.addEventListener('click', () => {
        const taskText = taskInput.value.trim();
        if (taskText !== '') {
            const newTask = { text: taskText, completed: false, rendered: false };
            tasks.push(newTask);
            taskInput.value = '';
            renderTasks(); // Re-render to show new task with animation
            // Scroll to the new task (optional)
            taskList.lastElementChild?.scrollIntoView({ behavior: 'smooth', block: 'end' });
        } else {
            alert('Task cannot be empty!'); // Basic validation
        }
    });

    // Allow adding task with Enter key
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTaskBtn.click();
        }
    });

    // Event delegation for task actions (checkbox, edit, delete)
    taskList.addEventListener('click', (e) => {
        const target = e.target;
        
        // Mark as completed
        if (target.type === 'checkbox') {
            const index = target.dataset.index;
            tasks[index].completed = target.checked;
            target.closest('.task-item').classList.toggle('completed', target.checked);
            updatePendingTasks();
            saveTasks();
        }

        // Edit task
        if (target.classList.contains('edit-btn') || target.closest('.edit-btn')) {
            const button = target.closest('.edit-btn');
            const index = button.dataset.index;
            const taskTextSpan = button.closest('.task-item').querySelector('.task-text');
            
            if (taskTextSpan.contentEditable === 'false') {
                taskTextSpan.contentEditable = 'true';
                taskTextSpan.focus();
                taskTextSpan.classList.add('editing');
                button.innerHTML = '<i class="fas fa-save"></i>'; // Change icon to save
            } else {
                taskTextSpan.contentEditable = 'false';
                taskTextSpan.classList.remove('editing');
                tasks[index].text = taskTextSpan.textContent.trim();
                button.innerHTML = '<i class="fas fa-edit"></i>'; // Change icon back to edit
                saveTasks();
                renderTasks(); // Re-render to ensure no issues with contenteditable
            }
        }

        // Delete task
        if (target.classList.contains('delete-btn') || target.closest('.delete-btn')) {
            const button = target.closest('.delete-btn');
            const index = button.dataset.index;
            const taskItem = button.closest('.task-item');
            
            // Add removal animation before deleting
            taskItem.classList.add('removed');
            taskItem.addEventListener('animationend', () => {
                tasks.splice(index, 1);
                renderTasks(); // Re-render after deletion
            }, { once: true });
        }
    });

    // Update pending tasks count
    function updatePendingTasks() {
        const pending = tasks.filter(task => !task.completed).length;
        pendingTasksSpan.textContent = `${pending} pending tasks`;
    }

    // Clear all tasks
    clearAllBtn.addEventListener('click', () => {
        if (confirm('Are you sure you want to clear all tasks?')) {
            // Apply animation to all tasks before clearing
            const allTaskItems = document.querySelectorAll('.task-item');
            if (allTaskItems.length > 0) {
                allTaskItems.forEach(item => item.classList.add('removed'));
                let animationsCompleted = 0;
                allTaskItems.forEach(item => {
                    item.addEventListener('animationend', () => {
                        animationsCompleted++;
                        if (animationsCompleted === allTaskItems.length) {
                            tasks = [];
                            renderTasks();
                        }
                    }, { once: true });
                });
            } else { // If no tasks, clear immediately
                tasks = [];
                renderTasks();
            }
        }
    });

    // Save tasks to Local Storage
    function saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }

    // Initial render when page loads
    renderTasks();
});