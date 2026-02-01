import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { apolloClient } from '../apollo/client'
import { ADD_TODO, DELETE_TODO, GET_TODOS, TODOS_SUB, TOGGLE_TODO } from '../graphql/todos'

export type Todo = {
  id: string
  title: string
  is_done: boolean
  created_at: string
}

export const useTodoStore = defineStore('todo', () => {
  const todos = ref<Todo[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  // --- GETTERS ---
  const countTodos = computed(() => {
    return todos.value.filter(t => !t.is_done).length
  })
  
  // Fetch Logic
  async function fetchTodos() {
    loading.value = true
    try {
      const { data } = await apolloClient.query({
        query: GET_TODOS,
        fetchPolicy: 'network-only',
      })
      todos.value = data.todos
    } catch (e: any) {
      error.value = e.message
    } finally {
      loading.value = false
    }
  }

  // Mutations
  async function addTodo(title: string) {
    if (!title.trim()) return
    await apolloClient.mutate({ mutation: ADD_TODO, variables: { title } })
    await fetchTodos()
  }

  async function toggleTodo(todo: Todo) {
    await apolloClient.mutate({ 
      mutation: TOGGLE_TODO, 
      variables: { id: todo.id, done: !todo.is_done } 
    })
    await fetchTodos()
  }

  async function deleteTodo(id: string) {
    await apolloClient.mutate({ mutation: DELETE_TODO, variables: { id } })
    await fetchTodos()
  }


  async function clearAll() {
    loading.value = true
    try {
      

      const ids = todos.value.map(t => t.id)
      await Promise.all(
        ids.map(id => 
          apolloClient.mutate({ mutation: DELETE_TODO, variables: { id } })
        )
      )
      
      // Refresh list
      todos.value = []
    } catch (e: any) {
      error.value = e.message
    } finally {
      loading.value = false
    }
  }

  // Real-time Subscription
  function startRealtime() {
    const obs = apolloClient.subscribe({ query: TODOS_SUB })
    const sub = obs.subscribe({
      next: ({ data }) => {
        if (data?.todos) todos.value = data.todos
      },
      error: (e) => console.error(e),
    })
    return () => sub.unsubscribe()
  }

  return { 
    todos, 
    loading, 
    error, 
    countTodos, // Export the computed property
    fetchTodos, 
    addTodo, 
    toggleTodo, 
    deleteTodo, 
    clearAll,   // Export the new action
    startRealtime 
  }
})