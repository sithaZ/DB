<template>
  <div class="container">
    <AddTodo @added="onAdd" />

    <h3>Pending Tasks:</h3>
    <TodoLists status="pending" />

    <h3>Completed Tasks:</h3>
    <TodoLists status="completed" />

    <div class="pending-tasks">
      <span>
        You have <span class="pending-num"> {{ store.countTodos }} </span> tasks pending.
      </span>
      <button class="clear-button" @click="store.clearAll()">Clear All</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onBeforeUnmount } from 'vue'
import { useTodoStore } from './stores/todo.store' 
import AddTodo from './components/AddTodo.vue'
import TodoLists from './components/TodoList.vue'

const store = useTodoStore()
let stopRealtime: null | (() => void) = null

// 1. Fetch data when app loads
onMounted(async () => {
  await store.fetchTodos()
  // Optional: Enable Realtime
  stopRealtime = store.startRealtime()
})

// 2. Cleanup subscription
onBeforeUnmount(() => {
  if (stopRealtime) stopRealtime()
})

// 3. Handle Add 
function onAdd(title: string) {
  store.addTodo(title)
}
</script>

<style>
@import "https://unicons.iconscout.com/release/v4.0.0/css/line.css";

.container {
  max-width: 600px;
  margin: 0 auto;
  padding: 20px;
  font-family: sans-serif;
}
.pending-tasks {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 20px;
}
.clear-button {
  background: #ff4d4d;
  color: white;
  border: none;
  padding: 5px 10px;
  border-radius: 4px;
  cursor: pointer;
}
</style>