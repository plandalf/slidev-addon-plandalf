<script setup lang="ts">
import { component } from "../src/component";
defineOptions({ inheritAttrs: false });
const Content = component("DeadlineTimer");
</script>
<template><Content v-bind="$attrs" /></template>
