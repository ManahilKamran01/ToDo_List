define([
  "knockout",
  "ojs/ojarraydataprovider",
  "ojs/ojknockout",
  "ojs/ojbutton",
  "ojs/ojtable",
  "ojs/ojformlayout",
  "ojs/ojinputtext"
], function (ko, ArrayDataProvider) {

  function TodoViewModel() {
    var self = this;

    const BASE_URL = "http://localhost:3000/tasks";

    // Observables
    self.inputTitle = ko.observable("");
    self.inputDescription = ko.observable("");
    self.taskList = ko.observableArray([]);

    // DataProvider for <oj-table>
    // self.dataProvider = ko.pureComputed(function () {
    //   return new ArrayDataProvider(self.taskList(), { keyAttributes: "id" });
    // });
    self.dataProvider = new ArrayDataProvider(self.taskList, { keyAttributes: "id" });


    // Helpers
    function clearInputs() {
      self.inputTitle("");
      self.inputDescription("");
    }

    function fromServerTask(srv) {
      return {
        id: srv.id,
        taskId: srv.taskId ?? srv.id,
        taskTitle: srv.taskTitle,
        taskDescription: srv.taskDescription,
        status: srv.status || "Pending"
      };
    }

    // ---- CRUD ----
    self.loadTasks = function () {
      fetch(BASE_URL)
        .then(r => r.json())
        .then(data => {
          self.taskList((Array.isArray(data) ? data : []).map(fromServerTask));
        })
        .catch(err => console.error("GET /tasks failed:", err));
    };

    self.addTask = function () {
      const title = (self.inputTitle() || "").trim();
      const desc = (self.inputDescription() || "").trim();
      if (!title) return;

      const payload = { taskTitle: title, taskDescription: desc, status: "Pending" };

      fetch(BASE_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      })
      .then(r => r.json())
      .then(created => {
        if (!created.taskId) created.taskId = created.id;
        self.taskList.push(fromServerTask(created));
        clearInputs();
      })
      .catch(err => console.error("POST /tasks failed:", err));
    };

    self.completeTask = function (task) {
      if (!task || task.status === "Completed") return;
      const updated = { ...task, status: "Completed" };

      fetch(`${BASE_URL}/${task.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated)
      })
      .then(r => r.json())
      .then(saved => {
        const idx = self.taskList().findIndex(t => t.id === task.id);
        if (idx > -1) self.taskList.splice(idx, 1, fromServerTask(saved));
      })
      .catch(err => console.error("PUT /tasks/:id failed:", err));
    };

    self.deleteTask = function (task) {
      if (!task) return;

      fetch(`${BASE_URL}/${task.id}`, { method: "DELETE" })
        .then(() => self.taskList.remove(t => t.id === task.id))
        .catch(err => console.error("DELETE /tasks/:id failed:", err));
    };


    // Init
    self.connected = function () {
      self.loadTasks();
    };
  }

  return TodoViewModel;
});
