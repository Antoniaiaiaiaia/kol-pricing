import { createRouter, createWebHistory } from "vue-router";
import Home from "@/pages/Home.vue";
import Result from "@/pages/Result.vue";
import Records from "@/pages/Records.vue";

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/", name: "home", component: Home },
    { path: "/k/:handle", name: "result", component: Result, props: true },
    { path: "/records", name: "records", component: Records },
  ],
});

export default router;
