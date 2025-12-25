const fs = require('fs');
const path = require('path');

const TASKS_FILE = path.join(process.cwd(), 'tasks.json');

function loadTasks() {
  try {
    if (!fs.existsSync(TASKS_FILE)) {
      return [];
    }
    const data = fs.readFileSync(TASKS_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    if (error instanceof SyntaxError) {
      return [];
    }
    console.error(`Error loading tasks: ${error.message}`);
    return [];
  }
}

function saveTasks(tasks) {
  try {
    fs.writeFileSync(TASKS_FILE, JSON.stringify(tasks, null, 2), 'utf8');
  } catch (error) {
    console.error(`Error saving tasks: ${error.message}`);
    process.exit(1);
  }
}

function getNextId(tasks) {
  if (tasks.length === 0) {
    return 1;
  }
  return Math.max(...tasks.map(task => task.id)) + 1;
}

function addTask(description) {
  if (!description || description.trim() === '') {
    console.error('Error: Task description cannot be empty');
    process.exit(1);
  }

  const tasks = loadTasks();
  const taskId = getNextId(tasks);
  const now = new Date().toISOString();

  const newTask = {
    id: taskId,
    description: description,
    status: 'todo',
    createdAt: now,
    updatedAt: now
  };

  tasks.push(newTask);
  saveTasks(tasks);
  console.log(`Task added successfully (ID: ${taskId})`);
}

function updateTask(taskId, newDescription) {
  if (!newDescription || newDescription.trim() === '') {
    console.error('Error: Task description cannot be empty');
    process.exit(1);
  }

  const id = parseInt(taskId);
  if (isNaN(id)) {
    console.error('Error: Task ID must be a number');
    process.exit(1);
  }

  const tasks = loadTasks();
  const task = tasks.find(t => t.id === id);

  if (!task) {
    console.error(`Error: Task with ID ${id} not found`);
    process.exit(1);
  }

  task.description = newDescription;
  task.updatedAt = new Date().toISOString();

  saveTasks(tasks);
  console.log(`Task ${id} updated successfully`);
}

function deleteTask(taskId) {
  const id = parseInt(taskId);
  if (isNaN(id)) {
    console.error('Error: Task ID must be a number');
    process.exit(1);
  }

  const tasks = loadTasks();
  const initialLength = tasks.length;
  const filteredTasks = tasks.filter(t => t.id !== id);

  if (filteredTasks.length === initialLength) {
    console.error(`Error: Task with ID ${id} not found`);
    process.exit(1);
  }

  saveTasks(filteredTasks);
  console.log(`Task ${id} deleted successfully`);
}

function markTask(taskId, status) {
  const id = parseInt(taskId);
  if (isNaN(id)) {
    console.error('Error: Task ID must be a number');
    process.exit(1);
  }

  const validStatuses = ['todo', 'in-progress', 'done'];
  if (!validStatuses.includes(status)) {
    console.error(`Error: Invalid status '${status}'`);
    process.exit(1);
  }

  const tasks = loadTasks();
  const task = tasks.find(t => t.id === id);

  if (!task) {
    console.error(`Error: Task with ID ${id} not found`);
    process.exit(1);
  }

  task.status = status;
  task.updatedAt = new Date().toISOString();

  saveTasks(tasks);
  console.log(`Task ${id} marked as ${status}`);
}

function listTasks(statusFilter) {
  let tasks = loadTasks();

  if (tasks.length === 0) {
    console.log('No tasks found');
    return;
  }

  if (statusFilter) {
    tasks = tasks.filter(t => t.status === statusFilter);
    if (tasks.length === 0) {
      console.log(`No tasks with status '${statusFilter}' found`);
      return;
    }
  }

  tasks.forEach(task => {
    const statusDisplay = task.status.toUpperCase();
    console.log(`[${task.id}] ${task.description} - ${statusDisplay}`);
    console.log(`    Created: ${task.createdAt}`);
    console.log(`    Updated: ${task.updatedAt}`);
    console.log();
  });
}

function printUsage() {
  const usage = `
Task Tracker CLI - Manage your tasks from the command line

Usage:
    node task-cli.js add <description>              Add a new task
    node task-cli.js update <id> <description>      Update a task
    node task-cli.js delete <id>                    Delete a task
    node task-cli.js mark-in-progress <id>          Mark task as in progress
    node task-cli.js mark-done <id>                 Mark task as done
    node task-cli.js list                           List all tasks
    node task-cli.js list done                      List completed tasks
    node task-cli.js list todo                      List pending tasks
    node task-cli.js list in-progress               List tasks in progress

Examples:
    node task-cli.js add "Buy groceries"
    node task-cli.js update 1 "Buy groceries and cook dinner"
    node task-cli.js mark-in-progress 1
    node task-cli.js mark-done 1
    node task-cli.js delete 1
    node task-cli.js list
    node task-cli.js list done
`;
  console.log(usage);
}

function main() {
  const args = process.argv.slice(2);

  if (args.length === 0) {
    printUsage();
    process.exit(1);
  }

  const command = args[0];

  try {
    switch (command) {
      case 'add':
        if (args.length < 2) {
          console.error('Error: Missing task description');
          console.log('Usage: node task-cli.js add <description>');
          process.exit(1);
        }
        addTask(args[1]);
        break;

      case 'update':
        if (args.length < 3) {
          console.error('Error: Missing task ID or description');
          console.log('Usage: node task-cli.js update <id> <description>');
          process.exit(1);
        }
        updateTask(args[1], args[2]);
        break;

      case 'delete':
        if (args.length < 2) {
          console.error('Error: Missing task ID');
          console.log('Usage: node task-cli.js delete <id>');
          process.exit(1);
        }
        deleteTask(args[1]);
        break;

      case 'mark-in-progress':
        if (args.length < 2) {
          console.error('Error: Missing task ID');
          console.log('Usage: node task-cli.js mark-in-progress <id>');
          process.exit(1);
        }
        markTask(args[1], 'in-progress');
        break;

      case 'mark-done':
        if (args.length < 2) {
          console.error('Error: Missing task ID');
          console.log('Usage: node task-cli.js mark-done <id>');
          process.exit(1);
        }
        markTask(args[1], 'done');
        break;

      case 'list':
        if (args.length === 1) {
          listTasks();
        } else if (args.length === 2) {
          const status = args[1];
          const validStatuses = ['done', 'todo', 'in-progress'];
          if (!validStatuses.includes(status)) {
            console.error(`Error: Invalid status '${status}'`);
            console.log('Valid statuses: done, todo, in-progress');
            process.exit(1);
          }
          listTasks(status);
        } else {
          console.error('Error: Too many arguments');
          console.log('Usage: node task-cli.js list [done|todo|in-progress]');
          process.exit(1);
        }
        break;

      default:
        console.error(`Error: Unknown command '${command}'`);
        printUsage();
        process.exit(1);
    }
  } catch (error) {
    console.error(`An unexpected error occurred: ${error.message}`);
    process.exit(1);
  }
}

main();