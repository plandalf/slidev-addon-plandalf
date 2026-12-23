<script setup lang="ts">
import { component } from "../src/component";
defineOptions({ inheritAttrs: false });
const Content = component("BuyButton");
</script>
<template><Content v-bind="$attrs" /></template>
