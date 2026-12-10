<script setup lang="ts">
import { computed, type Component } from 'vue'
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'
import {
  LayoutDashboard,
  User,
  GraduationCap,
  LogOut,
  ShieldCheck,
  BookOpenText,
  Briefcase,
} from '@lucide/vue'
import { Separator } from '@/components/ui/separator'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from '@/components/ui/sidebar'
import { useAuthStore } from '@/identity/application/authStore'
import type { Role } from '@/identity/domain/Role'

interface MenuItem {
  title: string
  icon: Component
  path: string
  roles: Role[]
}

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const homePath = computed(() =>
  auth.role === 'student' && auth.user?.learnersId
    ? `/students/${auth.user.learnersId}`
    : '/dashboard'
)

const items = computed<MenuItem[]>(() => {
  if (auth.role === 'student') {
    return [
      {
        title: 'My Profile',
        icon: User,
        path: `/students/${auth.user?.learnersId ?? ''}`,
        roles: ['student'],
      },
      {
        title: 'Section',
        icon: GraduationCap,
        path: '/my-section',
        roles: ['student'],
      },
    ]
  }

  const staffMenu: MenuItem[] = [
    { title: 'Dashboard', icon: LayoutDashboard, path: '/dashboard', roles: ['admin', 'teacher'] },
    { title: 'Students', icon: User, path: '/students', roles: ['admin', 'teacher'] },
  ]

  return staffMenu.filter((item) => (auth.role ? item.roles.includes(auth.role) : false))
})

function handleLogout() {
  auth.logout()
  router.push('/login')
}

const isActive = (path: string) => route.path === path || route.path.startsWith(path + '/')
</script>

<template>
  <SidebarProvider>
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" as-child>
              <RouterLink :to="homePath">
                <div
                  class="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground select-none"
                >
                  <GraduationCap class="size-4" />
                </div>
                <span class="font-semibold">ComEs</span>
              </RouterLink>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent class="select-none">
        <SidebarGroup>
          <SidebarGroupLabel></SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem v-for="item in items" :key="item.path">
                <SidebarMenuButton as-child :is-active="isActive(item.path)" :tooltip="item.title">
                  <RouterLink :to="item.path">
                    <component :is="item.icon" />
                    <span>{{ item.title }}</span>
                  </RouterLink>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="Log out" class="cursor-pointer" @click="handleLogout">
              <LogOut />
              <span>Log out</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>

    <SidebarInset class="flex min-h-svh flex-col">
      <!-- Sticky Top Header -->
      <header class="sticky top-0 z-20 flex h-14 items-center justify-between border-b bg-background/95 px-4 backdrop-blur-xs">
        <div class="flex items-center gap-2">
          <SidebarTrigger class="-ml-1 cursor-pointer" />
          <Separator orientation="vertical" class="mr-2 hidden h-4 md:block" />
          <RouterLink :to="homePath" class="flex items-center gap-1.5 font-semibold md:hidden">
            <GraduationCap class="size-4 text-primary" />
            <span>ComEs</span>
          </RouterLink>
        </div>

        <div v-if="auth.user" class="flex items-center gap-2 text-sm text-muted-foreground">
          <div class="flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs sm:text-sm">
            <ShieldCheck
              v-if="auth.role === 'admin'"
              :size="15"
              :stroke-width="2"
              class="shrink-0 text-primary"
            />
            <Briefcase
              v-else-if="auth.role === 'teacher'"
              :size="15"
              :stroke-width="2"
              class="shrink-0 text-blue-600"
            />
            <BookOpenText
              v-else-if="auth.role === 'student'"
              :size="15"
              :stroke-width="2"
              class="shrink-0 text-primary"
            />
            <span class="max-w-[120px] truncate font-semibold text-foreground sm:max-w-none">
              {{ auth.user.name }}
            </span>
          </div>

          <!-- Quick Log Out on Mobile -->
          <button
            type="button"
            title="Log out"
            class="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground md:hidden"
            @click="handleLogout"
          >
            <LogOut class="size-4" />
          </button>
        </div>
      </header>

      <!-- Main Content (extra bottom padding on mobile so bottom nav never covers content) -->
      <main class="flex-1 bg-muted/40 pb-20 md:pb-0">
        <RouterView />
      </main>

      <!-- Mobile Bottom Navigation Bar (< 768px) -->
      <nav class="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t bg-background/95 py-2 backdrop-blur-xs md:hidden">
        <RouterLink
          v-for="item in items"
          :key="item.path"
          :to="item.path"
          class="flex flex-1 flex-col items-center gap-1 py-1 text-xs font-medium transition"
          :class="isActive(item.path) ? 'text-primary' : 'text-muted-foreground hover:text-foreground'"
        >
          <component :is="item.icon" class="size-5" />
          <span>{{ item.title }}</span>
        </RouterLink>
      </nav>
    </SidebarInset>
  </SidebarProvider>
</template>
