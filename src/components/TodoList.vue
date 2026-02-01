<template>
  <ul class="todo-list">
    <li v-for="todo in filteredTodos" :key="todo.id" class="todo-item">
      <input 
        type="checkbox" 
        :checked="todo.is_done" 
        @change="store.toggleTodo(todo)"
      />
      
      <span :class="{ done: todo.is_done }">{{ todo.title }}</span>
      
      <button class="delete-btn" @click="store.deleteTodo(todo.id)">
        <i class="uil uil-trash-alt"></i> Delete
      </button>
    </li>

    <li v-if="filteredTodos.length === 0" class="empty-msg">
      No {{ status }} tasks.
    </li>
  </ul>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useTodoStore } from '../stores/todo.store'

const props = defineProps<{
  status: 'pending' | 'completed'
}>()

const store = useTodoStore()

// Filter 
const filteredTodos = computed(() => {
  if (props.status === 'completed') {
    return store.todos.filter(t => t.is_done)
  } else {
    return store.todos.filter(t => !t.is_done)
  }
})
</script>

<style scoped>
.todo-list {
  list-style: none;
  padding: 0;
}
.todo-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px;
  background: #f4f4f4;
  margin-bottom: 8px;
  border-radius: 4px;
}
.done {
  text-decoration: line-through;
  color: #888;
}
.delete-btn {
  background: transparent;
  border: none;
  color: red;
  cursor: pointer;
}
.empty-msg {
  color: #888;
  font-style: italic;
  font-size: 0.9rem;
}
</style>