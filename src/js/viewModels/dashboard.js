define([
  "knockout",
  "ojs/ojbutton",
  "ojs/ojinputtext",
  "ojs/ojformlayout"
], function (ko) {
  function DashboardViewModel() {
    var self = this;
    const BASE_URL = "http://localhost:3000/tasks";

    self.inputTitle = ko.observable("");
    self.inputDescription = ko.observable("");
    self.taskList = ko.observableArray([]);

    function clearInputs() {
      self.inputTitle("");
      self.inputDescription("");
    }

    self.loadTasks = function () {
      fetch(BASE_URL)
        .then(r => r.json())
        .then(data => {
          const tasksWithObservables = data.map(task => {
            return Object.assign({}, task, { status: ko.observable(task.status) });
          });
          self.taskList(tasksWithObservables);
        })
        .catch(err => console.error("GET tasks failed:", err));
    };

    self.addTask = function () {
      const title = self.inputTitle().trim();
      const desc = self.inputDescription().trim();
      if (!title) return;

      const payload = { taskTitle: title, taskDescription: desc, status: "Pending" };
      fetch(BASE_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      })
        .then(r => r.json())
        .then(newTask => {
          newTask.status = ko.observable(newTask.status);
          self.taskList.push(newTask);
          clearInputs();
        })
        .catch(err => console.error("POST task failed:", err));
    };

    self.completeTask = function (task) {
      if (!task || task.status() === "Completed") return;
      task.status("Completed");
      fetch(`${BASE_URL}/${task.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...task, status: "Completed" })
      }).catch(err => console.error("PUT task failed:", err));
    };

    self.deleteTask = function (task) {
      if (!task) return;
      fetch(`${BASE_URL}/${task.id}`, { method: "DELETE" })
        .then(() => self.taskList.remove(task))
        .catch(err => console.error("DELETE task failed:", err));
    };

    self.loadTasks();
  }

  return DashboardViewModel;
});
