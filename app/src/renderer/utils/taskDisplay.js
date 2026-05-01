export function formatTaskForDisplay(task) {
  return task
}

export function formatTasksForDisplay(_adapterId, tasks = []) {
  return Array.isArray(tasks) ? tasks : []
}
