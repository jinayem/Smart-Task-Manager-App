// Access DOM elements
const addTaskBtn = document.getElementById('add-task-btn');
const taskInputField = document.getElementById('task-input-field');
const prioritySelect = document.getElementById('priority-select');
const tasksContainer = document.getElementById('tasks-container');
const searchInput = document.getElementById('search-input');
const filterSelect = document.getElementById('filter-select');

// Load tasks from localStorage (if any)
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

// Function to save tasks to localStorage
const saveTasks = () => {
  console.log('Saving tasks:', tasks); // Debugging log
  localStorage.setItem('tasks', JSON.stringify(tasks));
};

// --- Migration: ensure every task has a stable id and required fields ---
const migrateTasksIfNeeded = () => {
  if (!Array.isArray(tasks)) return; // nothing to do

  let changed = false;

  tasks = tasks.map((t) => {
    // ensure we handle invalid entries safely
    if (!t || typeof t !== 'object') {
      changed = true;
      return {
        id: Date.now().toString(36) + Math.random().toString(36).slice(2),
        text: String(t || ''),
        priority: 'low',
        deadline: '',
        completed: false,
        expanded: false
      };
    }

    const task = { ...t };

    // id: create if missing
    if (!task.id) {
      task.id = Date.now().toString(36) + Math.random().toString(36).slice(2);
      changed = true;
    }

    // completed: coerce to boolean (old values like "true" or 1 handled)
    if (typeof task.completed !== 'boolean') {
      task.completed = !!task.completed;
      changed = true;
    }

    // expanded: ensure default false
    if (typeof task.expanded !== 'boolean') {
      task.expanded = false;
      changed = true;
    }

    // priority: default to low if missing
    if (!task.priority) {
      task.priority = 'low';
      changed = true;
    }

    // deadline: ensure string
    if (!task.deadline) {
      task.deadline = '';
    }

    // text: ensure string
    if (typeof task.text !== 'string') {
      task.text = String(task.text || '');
      changed = true;
    }

    return task;
  });

  if (changed) {
    saveTasks(); // write migrated data back to localStorage
    console.log('Migrated tasks to include id/completed/expanded fields.');
  }
};

// Function to filter tasks based on search input and priority filter
const filterTasks = () => {
  const searchText = searchInput.value.toLowerCase();
  const filterPriority = filterSelect.value;

  // Filter tasks based on search text and priority
  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.text.toLowerCase().includes(searchText);
    const matchesPriority = filterPriority === 'all' || task.priority === filterPriority;
    return matchesSearch && matchesPriority;
  });

  return filteredTasks;
};

// Function to calculate the countdown (days remaining)
const getCountdown = (deadline) => {
  const currentDate = new Date();
  const taskDeadline = new Date(deadline);
  const timeDifference = taskDeadline - currentDate;
  const daysRemaining = Math.ceil(timeDifference / (1000 * 3600 * 24));
  return daysRemaining;
};

// Function to update progress statistics
const updateProgress = () => {
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(task => task.completed).length;

  const progressBar = document.getElementById('progress-bar');
  const progressText = document.getElementById('progress-text');

  const progressPercent = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

  if (progressBar) {
    progressBar.style.width = `${progressPercent}%`;
  }

  if (progressText) {
    progressText.textContent = `${completedTasks} of ${totalTasks} tasks completed (${Math.round(progressPercent)}%)`;
  }
};

// Function to render tasks in the UI
const renderTasks = () => {
  console.log('Rendering tasks:', tasks); // Debugging log

  const filteredTasks = filterTasks(); // Get filtered tasks based on search and priority

  tasksContainer.innerHTML = ''; // Clear existing tasks

  // Sort filtered tasks by priority (High, Medium, Low)
  filteredTasks.sort((a, b) => {
    const priorityOrder = { high: 1, medium: 2, low: 3 };
    return priorityOrder[a.priority] - priorityOrder[b.priority];
  });

  // Render each task in the list
  filteredTasks.forEach((task, index) => {
    const taskElement = document.createElement('div');
    taskElement.classList.add('task-card');
  
    const countdown = task.deadline ? getCountdown(task.deadline) : null;
    const deadlineText = task.deadline ? `Deadline: ${task.deadline}` : `No Deadline`;
    const countdownText = countdown !== null ? `(${countdown} day${countdown === 1 ? '' : 's'} left)` : '';

    const taskText = task.text;
    const isLong = taskText.length > 80;
    const isExpanded = !!task.expanded; // safe boolean
    const collapsedClass = (isLong && !isExpanded) ? 'collapsed' : '';
    
    taskElement.innerHTML = `
      <input type="checkbox" class="task-checkbox toggle-complete" data-id="${task.id}" ${task.completed ? 'checked' : ''}>

      <div class="task-content">
        <span class="task-text ${collapsedClass} ${task.completed ? 'line-through text-gray-400' : ''}" data-id="${task.id}">${taskText}</span>
        <span class="task-priority">
          ${task.priority.charAt(0).toUpperCase() + task.priority.slice(1)} Priority
        </span>
        <span class="task-deadline">${deadlineText} ${countdownText}</span>
        ${isLong ? `<span class="btn-toggle" data-id="${task.id}">${isExpanded ? 'Collapse' : 'Expand'}</span>` : ''}
      </div>

      <button class="btn-remove remove-task" data-id="${task.id}">Remove</button>
    `;

    tasksContainer.appendChild(taskElement);
  });

  updateProgress();
};

// Add Task Event
addTaskBtn.addEventListener('click', () => {
  console.log('Button clicked!'); // Debugging log
  const taskText = taskInputField.value.trim();
  const priority = prioritySelect.value;
  const deadline = document.getElementById('deadline-input').value;

  console.log('Task Text:', taskText); // Check input text
  console.log('Priority:', priority); // Check selected priority

  if (taskText !== '') {
    const newTask = { id: Date.now().toString(36) + Math.random().toString(36).slice(2), text: taskText, priority: priority, deadline: deadline, completed: false, expanded: false }; // Task object with unique ID
    console.log('New Task:', newTask); // Check new task object
    tasks.push(newTask); // Add new task to the tasks array
    saveTasks(); // Save updated tasks to localStorage
    taskInputField.value = ''; // Clear the input field
    renderTasks(); // Re-render tasks
  } else {
    console.log('Invalid task or priority');
  }
});

// Remove Task Event
tasksContainer.addEventListener('click', (e) => {
  if (e.target.classList.contains('remove-task')) {
    const id = e.target.getAttribute('data-id');
    const index = tasks.findIndex(t => t.id === id);
    if (index === -1) return; //Task not found, exit
    tasks.splice(index, 1); // Remove task from array
    saveTasks(); // Save updated tasks to localStorage
    renderTasks(); // Re-render tasks
  }
});

// Toggle Completion Event
tasksContainer.addEventListener('change', (e) => {
  if (e.target.classList.contains('toggle-complete')) {
    const id = e.target.getAttribute('data-id');
    const index = tasks.findIndex(t => t.id === id);
    if (index === -1) return; // Task not found, exit
    tasks[index].completed = e.target.checked; // update task completion
    saveTasks(); // save updated tasks
    renderTasks(); // re-render tasks
  }
});

// Add Event Listener for Expand/Collapse
tasksContainer.addEventListener('click', (e) => {
  // persistent handler
  if (e.target.classList.contains('btn-toggle')) {
    const id = e.target.getAttribute('data-id');
    const index = tasks.findIndex(t => t.id === id);
    if (index === -1) return; // Task not found, exit
    tasks[index].expanded = !tasks[index].expanded; // Toggle expanded state
    saveTasks();       // persist expanded state
    renderTasks();     // re-render to reflect new state
  }
});

// Add event listener for search input
searchInput.addEventListener('input', renderTasks);

// Add event listener for filter select
filterSelect.addEventListener('change', renderTasks);

// Initialize tasks when the page loads
document.addEventListener('DOMContentLoaded', () => {
  migrateTasksIfNeeded(); // Migrate old tasks if needed (adds id/completed/expanded fields)
  renderTasks(); // Initial render
  updateProgress(); // Refresh progress stats
});
