<template>
  <div class="flex gap-2">
    <select
      v-model="globalStore.sortProperty"
      @change="onSortChange"
      class="px-3 py-2 text-sm border border-gray-300 rounded-md bg-white"
    >
      <option value="createdAt">{{ $t('client.sort_date') }}</option>
      <option value="name">{{ $t('client.sort_name') }}</option>
    </select>
    <BasePrimaryButton @click="toggleSort">
      <IconsArrowDown
        v-if="globalStore.sortClient === true"
        class="w-4 md:mr-2"
      />
      <IconsArrowUp v-else class="w-4 md:mr-2" />
      <span class="text-sm max-md:hidden"> {{ $t('client.sort') }}</span>
    </BasePrimaryButton>
  </div>
</template>

<script setup lang="ts">
const globalStore = useGlobalStore();
const clientsStore = useClientsStore();

function toggleSort() {
  globalStore.sortClient = !globalStore.sortClient;
  clientsStore.refresh().catch(console.error);
}

function onSortChange() {
  clientsStore.refresh().catch(console.error);
}
</script>
