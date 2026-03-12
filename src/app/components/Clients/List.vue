<template>
  <div>
    <div
      v-for="client in clientsStore.paginatedClients"
      :key="client.id"
      class="relative overflow-hidden border-b border-solid border-gray-100 last:border-b-0 dark:border-neutral-600"
    >
      <ClientCard :client="client" />
    </div>

    <div
      v-if="clientsStore.totalPages > 1"
      class="flex items-center justify-center gap-2 mt-6 mb-4"
    >
      <BasePrimaryButton
        :disabled="clientsStore.currentPage === 1"
        @click="clientsStore.prevPage()"
      >
        Previous
      </BasePrimaryButton>

      <span class="text-sm text-gray-600 dark:text-gray-400">
        Page {{ clientsStore.currentPage }} of {{ clientsStore.totalPages }}
      </span>

      <BasePrimaryButton
        :disabled="clientsStore.currentPage === clientsStore.totalPages"
        @click="clientsStore.nextPage()"
      >
        Next
      </BasePrimaryButton>
    </div>
  </div>
</template>

<script setup lang="ts">
const clientsStore = useClientsStore();
</script>
