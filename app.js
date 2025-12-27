// TODOアプリケーション
class TodoApp {
    constructor() {
        this.tasks = [];
        this.currentFilter = 'all';
        this.init();
    }

    init() {
        this.loadTasks();
        this.setupEventListeners();
        this.renderTasks();
        this.updateStats();
    }

    setupEventListeners() {
        // フォーム送信イベント
        const form = document.getElementById('add-task-form');
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTask();
        });

        // フィルターボタン
        const filterButtons = document.querySelectorAll('.filter-btn');
        filterButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.setFilter(e.target.dataset.filter);
            });
        });
    }

    addTask() {
        const title = document.getElementById('task-title').value.trim();
        const priority = document.getElementById('task-priority').value;
        const dueDate = document.getElementById('task-due-date').value;
        const category = document.getElementById('task-category').value.trim();

        if (!title) {
            alert('タスク名を入力してください');
            return;
        }

        const task = {
            id: Date.now(),
            title: title,
            priority: priority,
            dueDate: dueDate,
            category: category,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.tasks.push(task);
        this.saveTasks();
        this.renderTasks();
        this.updateStats();
        this.clearForm();
    }

    deleteTask(id) {
        if (confirm('このタスクを削除してもよろしいですか？')) {
            this.tasks = this.tasks.filter(task => task.id !== id);
            this.saveTasks();
            this.renderTasks();
            this.updateStats();
        }
    }

    toggleTask(id) {
        const task = this.tasks.find(task => task.id === id);
        if (task) {
            task.completed = !task.completed;
            this.saveTasks();
            this.renderTasks();
            this.updateStats();
        }
    }

    setFilter(filter) {
        this.currentFilter = filter;

        // フィルターボタンのアクティブ状態を更新
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.filter === filter) {
                btn.classList.add('active');
            }
        });

        this.renderTasks();
    }

    getFilteredTasks() {
        switch (this.currentFilter) {
            case 'active':
                return this.tasks.filter(task => !task.completed);
            case 'completed':
                return this.tasks.filter(task => task.completed);
            case 'high':
                return this.tasks.filter(task => task.priority === 'high');
            default:
                return this.tasks;
        }
    }

    renderTasks() {
        const tasksList = document.getElementById('tasks-list');
        const noTasksMessage = document.getElementById('no-tasks-message');
        const filteredTasks = this.getFilteredTasks();

        if (filteredTasks.length === 0) {
            tasksList.innerHTML = '';
            noTasksMessage.style.display = 'block';
            return;
        }

        noTasksMessage.style.display = 'none';
        tasksList.innerHTML = filteredTasks.map(task => this.createTaskHTML(task)).join('');

        // イベントリスナーを追加
        filteredTasks.forEach(task => {
            const taskElement = document.querySelector(`[data-task-id="${task.id}"]`);

            // チェックボックス
            const checkbox = taskElement.querySelector('.task-checkbox');
            checkbox.addEventListener('change', () => this.toggleTask(task.id));

            // 削除ボタン
            const deleteBtn = taskElement.querySelector('.btn-danger');
            deleteBtn.addEventListener('click', () => this.deleteTask(task.id));
        });
    }

    createTaskHTML(task) {
        const priorityLabel = {
            'high': '高',
            'medium': '中',
            'low': '低'
        };

        let dueDateBadge = '';
        if (task.dueDate) {
            const dueDate = new Date(task.dueDate);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const isOverdue = dueDate < today && !task.completed;

            dueDateBadge = `
                <span class="task-badge due-date-badge ${isOverdue ? 'overdue' : ''}">
                    期限: ${this.formatDate(task.dueDate)}
                    ${isOverdue ? '(期限切れ)' : ''}
                </span>
            `;
        }

        const categoryBadge = task.category ? `
            <span class="task-badge category-badge">${task.category}</span>
        ` : '';

        return `
            <div class="task-item priority-${task.priority} ${task.completed ? 'completed' : ''}" data-task-id="${task.id}">
                <div class="task-main">
                    <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
                    <div class="task-content">
                        <div class="task-title">${this.escapeHTML(task.title)}</div>
                        <div class="task-meta">
                            <span class="task-badge priority-badge ${task.priority}">
                                優先度: ${priorityLabel[task.priority]}
                            </span>
                            ${dueDateBadge}
                            ${categoryBadge}
                        </div>
                    </div>
                    <button class="btn btn-danger">削除</button>
                </div>
            </div>
        `;
    }

    updateStats() {
        const total = this.tasks.length;
        const active = this.tasks.filter(task => !task.completed).length;
        const completed = this.tasks.filter(task => task.completed).length;

        document.getElementById('total-tasks').textContent = `総数: ${total}`;
        document.getElementById('active-tasks').textContent = `未完了: ${active}`;
        document.getElementById('completed-tasks').textContent = `完了: ${completed}`;
    }

    clearForm() {
        document.getElementById('task-title').value = '';
        document.getElementById('task-priority').value = 'medium';
        document.getElementById('task-due-date').value = '';
        document.getElementById('task-category').value = '';
    }

    // ローカルストレージ関連
    saveTasks() {
        localStorage.setItem('todoApp_tasks', JSON.stringify(this.tasks));
    }

    loadTasks() {
        const savedTasks = localStorage.getItem('todoApp_tasks');
        if (savedTasks) {
            try {
                this.tasks = JSON.parse(savedTasks);
            } catch (e) {
                console.error('タスクの読み込みに失敗しました:', e);
                this.tasks = [];
            }
        }
    }

    // ユーティリティ関数
    formatDate(dateString) {
        const date = new Date(dateString);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}/${month}/${day}`;
    }

    escapeHTML(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }
}

// アプリケーション起動
document.addEventListener('DOMContentLoaded', () => {
    new TodoApp();
});
